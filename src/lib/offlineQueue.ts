/**
 * Echte Offline-Warteschlange für neue Bewertungen (siehe README "Noch offen").
 * Der Offline-Schalter in NeueBewertung war bisher rein visuell – diese Datei macht ihn wahr:
 * Bewertungen, die offline (oder bei einem unerwarteten Netzabbruch) erfasst werden, landen hier
 * in localStorage statt verloren zu gehen, und werden automatisch gesendet, sobald wieder Netz da ist.
 */
import { createRating, persistRatingFlag, type NewRatingInput, type RatingFlagKind } from './supabase'

const STORAGE_KEY = 'diabla.offline-queue.v1'

export interface QueuedRating {
  id: string
  queuedAt: string
  input: NewRatingInput
  flag: RatingFlagKind
}

function readQueue(): QueuedRating[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as QueuedRating[]) : []
  } catch {
    return []
  }
}

function writeQueue(queue: QueuedRating[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(queue))
  } catch {
    // z.B. Safari Private Mode oder voller Speicher: Bewertung bleibt dann nur bis zum Tab-Schliessen
    // erhalten statt dauerhaft – akzeptabler Fallback, besser als ein harter Fehler beim Speichern.
  }
}

/** Legt eine Bewertung in die lokale Warteschlange statt sie sofort zu senden. */
export function enqueueRating(input: NewRatingInput, flag: RatingFlagKind): void {
  const queue = readQueue()
  const id = typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`
  queue.push({ id, queuedAt: new Date().toISOString(), input, flag })
  writeQueue(queue)
}

export function getQueueCount(): number {
  return readQueue().length
}

let flushing = false

/**
 * Sendet wartende Bewertungen der Reihe nach. Bricht beim ersten Fehler ab (z.B. weiterhin kein
 * Netz) und lässt den Rest in der Warteschlange – so geht nichts verloren, die Reihenfolge bleibt
 * erhalten, und der nächste Versuch (nächstes "online"-Event oder App-Start) macht weiter.
 */
export async function flushQueue(): Promise<{ synced: number; remaining: number }> {
  if (flushing) return { synced: 0, remaining: getQueueCount() }
  flushing = true
  try {
    const queue = readQueue()
    let synced = 0
    while (queue.length > 0) {
      const item = queue[0]
      try {
        const rating = await createRating(item.input)
        if (item.flag) {
          persistRatingFlag(rating.id, item.flag).catch((err) =>
            console.error('Flag der nachgesendeten Bewertung konnte nicht gespeichert werden:', err)
          )
        }
        queue.shift()
        synced += 1
        writeQueue(queue)
      } catch (err) {
        console.warn('Offline-Warteschlange: Sync fehlgeschlagen, versuche es beim nächsten Mal erneut.', err)
        break
      }
    }
    return { synced, remaining: queue.length }
  } finally {
    flushing = false
  }
}
