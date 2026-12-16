import { createClient, type Session } from '@supabase/supabase-js'
import { DEFAULT_TERMINOLOGY, type TerminologyConfig } from './i18n'

const url = import.meta.env.VITE_SUPABASE_URL as string
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

if (!url || !anonKey) {
  // eslint-disable-next-line no-console
  console.warn('Supabase-Umgebungsvariablen fehlen – .env.local prüfen (siehe .env.example).')
}

export const supabase = createClient(url, anonKey)

// --- Typen, die dem Supabase-Schema (siehe README) entsprechen ---

export type Polarity = 'engel' | 'teufel'

export type StaffRole =
  | 'kellner' | 'barkeeper' | 'host' | 'spueler' | 'kuechenhilfe' | 'koch'
  | 'sous_chef' | 'kuechenchef' | 'schichtleiter' | 'manager' | 'inhaber' | 'azubi'

/**
 * Optionale Abteilungstrennung für größere Betriebe (z. B. Hotels: Front Office vs. F&B).
 * null = keine Einschränkung – betrifft kleine Venues wie Gustos standardmäßig gar nicht:
 * Mitarbeiter:innen ohne department sehen weiterhin alle Kategorien, Kategorien ohne
 * department sind weiterhin für alle sichtbar.
 */
export type Department = 'front_office' | 'f_b'

export interface RatingCategory {
  id: string
  venue_id: string
  key: string
  label_de: string
  label_en: string
  label_es: string
  sort_order: number
  is_active: boolean
  department: Department | null
}

export interface RatingTag {
  id: string
  venue_id: string
  key: string
  label_de: string
  label_en: string
  label_es: string
  is_active: boolean
}

export interface RatingScoreInput {
  category_id: string
  polarity: Polarity
  magnitude: 1 | 2 | 3 | 4 | 5
}

export interface NewRatingInput {
  venue_id: string
  created_by: string
  table_ref?: string
  guest_id?: string
  guest_phone_hash?: string
  comment?: string
  audio_url?: string
  photo_url?: string
  shift?: string
  scores: RatingScoreInput[]
  tag_ids?: string[]
}

export interface RatingListItem {
  id: string
  table_ref: string | null
  created_at: string
  guest_id: string | null
  guest_name: string | null
  guest_nickname: string | null
  top_score: { polarity: Polarity; magnitude: number } | null
  is_demo?: boolean
}

export interface RatingDetail {
  id: string
  venue_id: string
  table_ref: string | null
  comment: string | null
  created_at: string
  created_by: string | null
  created_by_name: string | null
  guest_id: string | null
  guest_name: string | null
  guest_nickname: string | null
  /** Pfad im "voice-notes"-Storage-Bucket (nicht die fertige URL) – siehe getSignedVoiceNoteUrl(). */
  audio_url: string | null
  /** Pfad im "rating-photos"-Storage-Bucket (nicht die fertige URL) – siehe getSignedRatingPhotoUrl(). */
  photo_url: string | null
  scores: { category_key: string; label_de: string; label_en: string; label_es: string; polarity: Polarity; magnitude: number }[]
  tags: string[]
  flag: RatingFlagRecord | null
}

export interface Profile {
  id: string
  venue_id: string
  name: string
  role: StaffRole
  language: string
  created_at: string
  is_active?: boolean
  login_email?: string | null
  department?: Department | null
  is_demo?: boolean
}

export interface ScoringConfig {
  problem_magnitude: 1 | 2 | 3 | 4 | 5
  problem_min_categories: number
  super_magnitude: 1 | 2 | 3 | 4 | 5
  super_min_categories: number
}

export const DEFAULT_SCORING_CONFIG: ScoringConfig = {
  problem_magnitude: 4,
  problem_min_categories: 1,
  super_magnitude: 4,
  super_min_categories: 1
}

export interface BrandingConfig {
  primary_color: string
  logo_path: string | null
  /** Zweite Markenfarbe (ersetzt den sonst fest verdrahteten Teufelsrot-Akzent, siehe
   * tailwind.config.js "diabla.red" + applyBranding()). Optional, Default bleibt das bisherige Rot. */
  secondary_color?: string
  /** Optionales Banner-Bild oben im Verlauf (dem täglichen Startbildschirm nach dem Login) –
   * bewusst NICHT auf der Login-Seite, die läuft vor der Venue-Zuordnung (E-Mail-Login). */
  hero_image_path?: string | null
  /** Optionales eigenes Browser-Tab-Icon, wird zur Laufzeit per JS gesetzt (applyBranding()) –
   * ersetzt NICHT das App-Icon beim PWA-Installieren (ein gemeinsames manifest.json für alle Venues). */
  favicon_path?: string | null
}

export const DEFAULT_BRANDING: BrandingConfig = {
  primary_color: '#D4AF37',
  logo_path: null,
  secondary_color: '#8C0F26',
  hero_image_path: null,
  favicon_path: null
}

export interface Venue {
  id: string
  name: string
  venue_type: string
  location: string | null
  // invite_code bewusst NICHT hier: seit 2026-12-13 clientseitig nicht mehr lesbar
  // (siehe fetchVenue/fetchVenueByInviteCode), kein Code liest es ohnehin aus.
  uses_shifts?: boolean
  scoring_config?: ScoringConfig
  terminology?: TerminologyConfig
  branding?: BrandingConfig
  features?: FeatureFlags
}

export interface VenueTable {
  id: string
  venue_id: string
  name: string
  area: string | null
  seats: number | null
  sort_order: number
  is_active: boolean
}

export interface VenueShift {
  id: string
  venue_id: string
  name: string
  start_time: string // 'HH:MM:SS'
  end_time: string
  sort_order: number
  is_active: boolean
}

export interface OpeningHour {
  id: string
  venue_id: string
  weekday: number // 0=Sonntag .. 6=Samstag
  is_closed: boolean
  open_time: string | null
  close_time: string | null
}

type TranslatableEntity = 'rating_category' | 'rating_tag'

interface LabelSet {
  label_de: string
  label_en: string
  label_es: string
}

/**
 * Übersetzungen (siehe Tabelle "translations") für eine Reihe von Entity-IDs auf einmal laden.
 * Normalisiert die früher festen label_de/en/es-Spalten von rating_categories/rating_tags_catalog
 * in eine generische, erweiterbare Tabelle – neue Sprachen brauchen künftig keine Schema-Änderung.
 */
async function fetchLabelsFor(entityType: TranslatableEntity, entityIds: string[]): Promise<Map<string, LabelSet>> {
  const map = new Map<string, LabelSet>()
  if (entityIds.length === 0) return map
  const { data, error } = await supabase
    .from('translations')
    .select('entity_id, locale, label')
    .eq('entity_type', entityType)
    .in('entity_id', entityIds)
  if (error) throw error
  for (const row of data ?? []) {
    const labels = map.get(row.entity_id) ?? { label_de: '?', label_en: '?', label_es: '?' }
    if (row.locale === 'de') labels.label_de = row.label
    else if (row.locale === 'en') labels.label_en = row.label
    else if (row.locale === 'es') labels.label_es = row.label
    map.set(row.entity_id, labels)
  }
  return map
}

async function writeLabels(entityType: TranslatableEntity, entityId: string, labels: LabelSet): Promise<void> {
  const rows = [
    { entity_type: entityType, entity_id: entityId, locale: 'de', label: labels.label_de },
    { entity_type: entityType, entity_id: entityId, locale: 'en', label: labels.label_en },
    { entity_type: entityType, entity_id: entityId, locale: 'es', label: labels.label_es }
  ]
  const { error } = await supabase.from('translations').upsert(rows, { onConflict: 'entity_type,entity_id,locale' })
  if (error) throw error
}

/** Kategorien der eigenen Venue. Für die Bewertungs-Erfassung nur aktive, fürs Admin-Panel alle. */
export async function fetchCategories(venueId: string, opts: { includeInactive?: boolean } = {}): Promise<RatingCategory[]> {
  let query = supabase.from('rating_categories').select('id, venue_id, key, sort_order, is_active, department').eq('venue_id', venueId).order('sort_order', { ascending: true })
  if (!opts.includeInactive) query = query.eq('is_active', true)
  const { data, error } = await query
  if (error) throw error
  const rows = data ?? []
  const labels = await fetchLabelsFor('rating_category', rows.map((r) => r.id))
  return rows.map((r) => ({ ...r, ...(labels.get(r.id) ?? { label_de: '?', label_en: '?', label_es: '?' }) }))
}

export async function fetchTags(venueId: string, opts: { includeInactive?: boolean } = {}): Promise<RatingTag[]> {
  let query = supabase.from('rating_tags_catalog').select('id, venue_id, key, is_active').eq('venue_id', venueId)
  if (!opts.includeInactive) query = query.eq('is_active', true)
  const { data, error } = await query
  if (error) throw error
  const rows = data ?? []
  const labels = await fetchLabelsFor('rating_tag', rows.map((r) => r.id))
  return rows.map((r) => ({ ...r, ...(labels.get(r.id) ?? { label_de: '?', label_en: '?', label_es: '?' }) }))
}

export async function createCategory(input: { venue_id: string; key: string; label_de: string; label_en: string; label_es: string; sort_order: number; department?: Department | null }): Promise<RatingCategory> {
  const { label_de, label_en, label_es, ...rest } = input
  const { data, error } = await supabase.from('rating_categories').insert(rest).select('id, venue_id, key, sort_order, is_active, department').single()
  if (error) throw error
  await writeLabels('rating_category', data.id, { label_de, label_en, label_es })
  return { ...data, label_de, label_en, label_es }
}

export async function updateCategory(id: string, patch: Partial<Pick<RatingCategory, 'label_de' | 'label_en' | 'label_es' | 'sort_order' | 'is_active' | 'department'>>) {
  const { label_de, label_en, label_es, ...rest } = patch
  if (Object.keys(rest).length > 0) {
    const { error } = await supabase.from('rating_categories').update(rest).eq('id', id)
    if (error) throw error
  }
  if (label_de !== undefined || label_en !== undefined || label_es !== undefined) {
    // translations hat keine Teilspalten – für ein Teil-Update erst die aktuellen Labels holen.
    const current = (await fetchLabelsFor('rating_category', [id])).get(id) ?? { label_de: '', label_en: '', label_es: '' }
    await writeLabels('rating_category', id, {
      label_de: label_de ?? current.label_de,
      label_en: label_en ?? current.label_en,
      label_es: label_es ?? current.label_es
    })
  }
}

export async function createTag(input: { venue_id: string; key: string; label_de: string; label_en: string; label_es: string }): Promise<RatingTag> {
  const { label_de, label_en, label_es, ...rest } = input
  const { data, error } = await supabase.from('rating_tags_catalog').insert(rest).select('id, venue_id, key, is_active').single()
  if (error) throw error
  await writeLabels('rating_tag', data.id, { label_de, label_en, label_es })
  return { ...data, label_de, label_en, label_es }
}

export async function updateTag(id: string, patch: Partial<Pick<RatingTag, 'label_de' | 'label_en' | 'label_es' | 'is_active'>>) {
  const { label_de, label_en, label_es, ...rest } = patch
  if (Object.keys(rest).length > 0) {
    const { error } = await supabase.from('rating_tags_catalog').update(rest).eq('id', id)
    if (error) throw error
  }
  if (label_de !== undefined || label_en !== undefined || label_es !== undefined) {
    const current = (await fetchLabelsFor('rating_tag', [id])).get(id) ?? { label_de: '', label_en: '', label_es: '' }
    await writeLabels('rating_tag', id, {
      label_de: label_de ?? current.label_de,
      label_en: label_en ?? current.label_en,
      label_es: label_es ?? current.label_es
    })
  }
}

/**
 * Normalisiert eine Telefonnummer (nur Ziffern) und hasht sie mit SHA-256, gesalzen mit der venue_id.
 * Dadurch ist der Hash innerhalb einer Venue stabil (gleiche Nummer -> gleicher Hash, wiedererkennbar),
 * aber nicht trivial über Venues hinweg korrelierbar oder ohne Weiteres zur Nummer zurückzurechnen.
 * Nutzt die Web Crypto API, die in allen modernen Browsern/PWAs verfügbar ist.
 */
export async function hashPhone(venueId: string, rawPhone: string): Promise<string | null> {
  const digits = rawPhone.replace(/\D/g, '')
  if (digits.length < 4) return null
  const bytes = new TextEncoder().encode(`${venueId}:${digits}`)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('')
}

export interface PhoneCheckHit {
  created_at: string
  created_by_name: string | null
}

/**
 * Echter Doppel-Erfassungs-Schutz: sucht frühere Bewertungen derselben Venue mit demselben
 * guest_phone_hash (statt der alten Platzhalter-Logik, die nur die Eingabelänge prüfte).
 */
export async function findPriorRatingsByPhone(venueId: string, phoneHash: string, limit = 5): Promise<PhoneCheckHit[]> {
  const { data, error } = await supabase
    .from('ratings')
    .select('created_at, created_by')
    .eq('venue_id', venueId)
    .eq('guest_phone_hash', phoneHash)
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  const rows = data ?? []

  // Namen der Ersteller:innen in einem Rutsch nachladen (statt Embed, s. fetchRatingDetail: gleiche Strategie
  // vermeidet Mehrdeutigkeiten, falls "profiles" über mehrere Spalten mit "ratings" verknüpft ist).
  const creatorIds = [...new Set(rows.map((r) => r.created_by).filter((id): id is string => !!id))]
  const namesById = new Map<string, string | null>()
  if (creatorIds.length) {
    const { data: creators, error: creatorsErr } = await supabase.from('profiles').select('id, name').in('id', creatorIds)
    if (creatorsErr) throw creatorsErr
    for (const c of creators ?? []) namesById.set(c.id, c.name)
  }

  return rows.map((r) => ({
    created_at: r.created_at,
    created_by_name: r.created_by ? namesById.get(r.created_by) ?? null : null
  }))
}

const VOICE_NOTES_BUCKET = 'voice-notes'

/**
 * Lädt eine aufgenommene Sprachnotiz in den privaten "voice-notes"-Bucket hoch.
 * Gibt den Objekt-Pfad zurück (NICHT die URL) – der gehört als audio_url ans Rating und wird
 * erst bei Bedarf über getSignedVoiceNoteUrl() in eine kurzlebige, abspielbare URL verwandelt.
 */
export async function uploadVoiceNote(venueId: string, blob: Blob): Promise<string> {
  const ext = blob.type.includes('mp4') ? 'm4a' : 'webm'
  const path = `${venueId}/${Date.now()}-${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage.from(VOICE_NOTES_BUCKET).upload(path, blob, { contentType: blob.type })
  if (error) throw error
  return path
}

/** Erzeugt aus einem gespeicherten audio_url-Pfad eine zeitlich begrenzte, abspielbare URL. */
export async function getSignedVoiceNoteUrl(path: string, expiresInSeconds = 3600): Promise<string> {
  const { data, error } = await supabase.storage.from(VOICE_NOTES_BUCKET).createSignedUrl(path, expiresInSeconds)
  if (error) throw error
  return data.signedUrl
}

const RATING_PHOTOS_BUCKET = 'rating-photos'

/**
 * Lädt ein Foto (bereits client-seitig auf max. 1600px herunterskaliert und als JPEG komprimiert,
 * siehe Foto.tsx) in den privaten "rating-photos"-Bucket hoch – gleiches Muster wie uploadVoiceNote:
 * Pfad-Präfix = venue_id (RLS-Scope), Rückgabewert ist der Objekt-Pfad (NICHT die URL), der als
 * photo_url ans Rating gehört und erst bei Bedarf über getSignedRatingPhotoUrl() aufgelöst wird.
 */
export async function uploadRatingPhoto(venueId: string, blob: Blob): Promise<string> {
  const path = `${venueId}/${Date.now()}-${crypto.randomUUID()}.jpg`
  const { error } = await supabase.storage.from(RATING_PHOTOS_BUCKET).upload(path, blob, { contentType: 'image/jpeg' })
  if (error) throw error
  return path
}

/** Erzeugt aus einem gespeicherten photo_url-Pfad eine zeitlich begrenzte, anzeigbare Bild-URL. */
export async function getSignedRatingPhotoUrl(path: string, expiresInSeconds = 3600): Promise<string> {
  const { data, error } = await supabase.storage.from(RATING_PHOTOS_BUCKET).createSignedUrl(path, expiresInSeconds)
  if (error) throw error
  return data.signedUrl
}

export async function createRating(input: NewRatingInput) {
  const { data: rating, error: ratingErr } = await supabase
    .from('ratings')
    .insert({
      venue_id: input.venue_id,
      created_by: input.created_by,
      table_ref: input.table_ref,
      guest_id: input.guest_id,
      guest_phone_hash: input.guest_phone_hash,
      comment: input.comment,
      audio_url: input.audio_url,
      photo_url: input.photo_url,
      shift: input.shift
    })
    .select()
    .single()
  if (ratingErr) throw ratingErr

  if (input.scores.length) {
    const { error: scoresErr } = await supabase.from('rating_scores').insert(
      input.scores.map((s) => ({
        rating_id: rating.id,
        category_id: s.category_id,
        polarity: s.polarity,
        magnitude: s.magnitude
      }))
    )
    if (scoresErr) throw scoresErr
  }

  if (input.tag_ids?.length) {
    const { error: tagsErr } = await supabase.from('rating_tag_links').insert(
      input.tag_ids.map((tag_id) => ({ rating_id: rating.id, tag_id }))
    )
    if (tagsErr) throw tagsErr
  }

  return rating
}

/** Verlauf-Liste: neueste Bewertungen der eigenen Venue, mit dem stärksten Score als Badge. */
export async function fetchRatings(venueId: string, limit = 50): Promise<RatingListItem[]> {
  const { data, error } = await supabase
    .from('ratings')
    .select('id, table_ref, created_at, guest_id, is_demo, guests(name, nickname), rating_scores(polarity, magnitude)')
    .eq('venue_id', venueId)
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error

  return (data ?? []).map((r) => {
    const scores = (r.rating_scores ?? []) as { polarity: Polarity; magnitude: number }[]
    const top = scores.reduce<{ polarity: Polarity; magnitude: number } | null>((best, s) => {
      if (!best || s.magnitude > best.magnitude) return s
      return best
    }, null)
    const guest = r.guests as unknown as { name: string | null; nickname: string | null } | null
    return {
      id: r.id,
      table_ref: r.table_ref,
      created_at: r.created_at,
      guest_id: r.guest_id,
      guest_name: guest?.name ?? null,
      guest_nickname: guest?.nickname ?? null,
      top_score: top,
      is_demo: Boolean(r.is_demo)
    }
  })
}

/** Eine einzelne Bewertung mit allen Kategorie-Scores, Tags und dem Namen des Erfassers. */
export async function fetchRatingDetail(ratingId: string): Promise<RatingDetail | null> {
  const { data: rating, error: ratingErr } = await supabase
    .from('ratings')
    .select('id, venue_id, table_ref, comment, audio_url, photo_url, created_at, created_by, guest_id, guests(name, nickname)')
    .eq('id', ratingId)
    .maybeSingle()
  if (ratingErr) throw ratingErr
  if (!rating) return null
  const guest = rating.guests as unknown as { name: string | null; nickname: string | null } | null

  const [{ data: scores, error: scoresErr }, { data: tagLinks, error: tagsErr }, categories, { data: flagRow, error: flagErr }] = await Promise.all([
    supabase.from('rating_scores').select('category_id, polarity, magnitude').eq('rating_id', ratingId),
    supabase.from('rating_tag_links').select('tag_id').eq('rating_id', ratingId),
    fetchCategories(rating.venue_id, { includeInactive: true }),
    supabase.from('rating_flags').select('id, reason, status').eq('rating_id', ratingId).maybeSingle()
  ])
  if (scoresErr) throw scoresErr
  if (tagsErr) throw tagsErr
  if (flagErr) throw flagErr

  let createdByName: string | null = null
  if (rating.created_by) {
    const { data: creator } = await supabase.from('profiles').select('name').eq('id', rating.created_by).maybeSingle()
    createdByName = creator?.name ?? null
  }

  const categoryById = new Map(categories.map((c) => [c.id, c]))

  return {
    id: rating.id,
    venue_id: rating.venue_id,
    table_ref: rating.table_ref,
    comment: rating.comment,
    audio_url: rating.audio_url,
    photo_url: rating.photo_url,
    created_at: rating.created_at,
    created_by: rating.created_by,
    created_by_name: createdByName,
    guest_id: rating.guest_id,
    guest_name: guest?.name ?? null,
    guest_nickname: guest?.nickname ?? null,
    scores: (scores ?? []).map((s) => {
      const cat = categoryById.get(s.category_id)
      return {
        category_key: cat?.key ?? s.category_id,
        label_de: cat?.label_de ?? '?',
        label_en: cat?.label_en ?? '?',
        label_es: cat?.label_es ?? '?',
        polarity: s.polarity as Polarity,
        magnitude: s.magnitude
      }
    }),
    tags: (tagLinks ?? []).map((t) => t.tag_id),
    flag: flagRow ? { id: flagRow.id, reason: flagRow.reason as RatingFlagKind, status: flagRow.status as RatingFlagStatus } : null
  }
}

// --- Auth & Onboarding ---

export async function getSession(): Promise<Session | null> {
  const { data } = await supabase.auth.getSession()
  return data.session
}

export async function signUpWithPassword(email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({ email, password })
  if (error) throw error
  return data
}

export async function signInWithPassword(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export async function fetchOwnProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle()
  if (error) throw error
  return data
}

export async function updateScoringConfig(venueId: string, config: ScoringConfig): Promise<void> {
  const { error } = await supabase.from('venues').update({ scoring_config: config }).eq('id', venueId)
  if (error) throw error
}

export async function updateTerminology(venueId: string, config: TerminologyConfig): Promise<void> {
  const { error } = await supabase.from('venues').update({ terminology: config }).eq('id', venueId)
  if (error) throw error
}

export { DEFAULT_TERMINOLOGY }
export type { TerminologyConfig }

/**
 * Funktions-Schalter pro Venue ("nichts muss, viel kann"): rein additive, optionale Module, die
 * NICHT zum Kernablauf gehören (Gästepflicht, Tische, Schichtauswahl bleiben bewusst außen vor –
 * die sind entweder Pflicht oder schon über eigene Mechanismen optional, s. uses_shifts). Jede
 * Seite/Komponente prüft ihr eigenes Flag und blendet sich selbst aus, wenn deaktiviert.
 */
export interface FeatureFlags {
  leaderboard: boolean
  shift_handover: boolean
  analytics: boolean
  photo_attachments: boolean
  audio_attachments: boolean
}

export const DEFAULT_FEATURES: FeatureFlags = {
  leaderboard: true,
  shift_handover: true,
  analytics: true,
  photo_attachments: true,
  audio_attachments: true
}

export async function updateFeatures(venueId: string, features: FeatureFlags): Promise<void> {
  const { error } = await supabase.from('venues').update({ features }).eq('id', venueId)
  if (error) throw error
}

export async function updateBranding(venueId: string, config: BrandingConfig): Promise<void> {
  const { error } = await supabase.from('venues').update({ branding: config }).eq('id', venueId)
  if (error) throw error
}

const VENUE_LOGOS_BUCKET = 'venue-logos'

/** Lädt ein neues Venue-Logo hoch (öffentlicher Bucket, da Branding-Material) und gibt den öffentlichen Pfad zurück. */
export async function uploadVenueLogo(venueId: string, file: Blob, extHint: string): Promise<string> {
  const ext = extHint || 'png'
  const path = `${venueId}/logo-${Date.now()}.${ext}`
  const { error } = await supabase.storage.from(VENUE_LOGOS_BUCKET).upload(path, file, { contentType: file.type, upsert: true })
  if (error) throw error
  return path
}

export function venueLogoPublicUrl(path: string): string {
  return supabase.storage.from(VENUE_LOGOS_BUCKET).getPublicUrl(path).data.publicUrl
}

/** Hero-Banner und Favicon teilen sich denselben öffentlichen Bucket wie das Logo – gleiches
 * Prinzip, nur mit eigenem Dateinamens-Präfix statt "logo-". */
export async function uploadVenueHeroImage(venueId: string, file: Blob, extHint: string): Promise<string> {
  const ext = extHint || 'jpg'
  const path = `${venueId}/hero-${Date.now()}.${ext}`
  const { error } = await supabase.storage.from(VENUE_LOGOS_BUCKET).upload(path, file, { contentType: file.type, upsert: true })
  if (error) throw error
  return path
}

export async function uploadVenueFavicon(venueId: string, file: Blob, extHint: string): Promise<string> {
  const ext = extHint || 'png'
  const path = `${venueId}/favicon-${Date.now()}.${ext}`
  const { error } = await supabase.storage.from(VENUE_LOGOS_BUCKET).upload(path, file, { contentType: file.type, upsert: true })
  if (error) throw error
  return path
}

/** Gemeinsame public-URL-Auflösung für alle drei Branding-Assets (Logo/Hero/Favicon) im selben Bucket. */
export function venueAssetPublicUrl(path: string): string {
  return supabase.storage.from(VENUE_LOGOS_BUCKET).getPublicUrl(path).data.publicUrl
}

export type RatingFlagKind = 'problem' | 'super' | null

/** Entscheidet anhand der (einstellbaren) Venue-Kriterien, ob eine Bewertung als Problem- oder Traumgast markiert wird. */
export function computeRatingFlag(scores: { polarity: Polarity; magnitude: number }[], config: ScoringConfig): RatingFlagKind {
  const problemCount = scores.filter((s) => s.polarity === 'teufel' && s.magnitude >= config.problem_magnitude).length
  const superCount = scores.filter((s) => s.polarity === 'engel' && s.magnitude >= config.super_magnitude).length
  const isProblem = problemCount >= config.problem_min_categories
  const isSuper = superCount >= config.super_min_categories
  if (isProblem && isSuper) return problemCount >= superCount ? 'problem' : 'super'
  if (isProblem) return 'problem'
  if (isSuper) return 'super'
  return null
}

export type RatingFlagStatus = 'offen' | 'unauffaellig' | 'eskaliert'

export interface RatingFlagRecord {
  id: string
  reason: RatingFlagKind
  status: RatingFlagStatus
}

/**
 * Schreibt das zum Erfassungszeitpunkt berechnete Flag dauerhaft fest (Tabelle existierte im Schema
 * schon, wurde bisher aber nie befüllt – computeRatingFlag() lief nur live/clientseitig). So bleibt
 * nachvollziehbar, welche Bewertung warum geflaggt wurde, auch wenn die Kriterien sich später ändern,
 * und Admins können ein Flag im Nachhinein als "unauffällig" oder "eskaliert" einordnen.
 */
export async function persistRatingFlag(ratingId: string, reason: 'problem' | 'super'): Promise<void> {
  const { error } = await supabase.from('rating_flags').insert({ rating_id: ratingId, reason })
  if (error) throw error
}

export async function updateRatingFlagStatus(flagId: string, status: RatingFlagStatus, resolvedBy: string): Promise<void> {
  const { error } = await supabase
    .from('rating_flags')
    .update({ status, resolved_by: resolvedBy, resolved_at: new Date().toISOString() })
    .eq('id', flagId)
  if (error) throw error
}

export interface RatingSummaryScore {
  polarity: Polarity
  magnitude: number
  category_key: string
  label_de: string
  label_en: string
  label_es: string
}

export interface RatingSummaryItem {
  id: string
  table_ref: string | null
  shift: string | null
  created_at: string
  created_by: string | null
  scores: RatingSummaryScore[]
}

/** Gibt den stärksten Score aus, der das übergebene Flag ausgelöst hat (für die Highlight-Anzeige). */
export function topFlagCategoryLabel(scores: RatingSummaryScore[], flag: RatingFlagKind, lang: 'de' | 'en' | 'es'): string | null {
  if (!flag) return null
  const polarity: Polarity = flag === 'problem' ? 'teufel' : 'engel'
  const relevant = scores.filter((s) => s.polarity === polarity).sort((a, b) => b.magnitude - a.magnitude)
  const top = relevant[0]
  if (!top) return null
  return lang === 'en' ? top.label_en : lang === 'es' ? top.label_es : top.label_de
}

/** Bewertungen der Venue seit einem Zeitpunkt, mit vollen Scores inkl. Kategorie-Labels (für Schichtübergabe-Auswertung). */
export async function fetchRatingsSince(venueId: string, sinceISO: string): Promise<RatingSummaryItem[]> {
  const [{ data, error }, categories] = await Promise.all([
    supabase
      .from('ratings')
      .select('id, table_ref, shift, created_at, created_by, rating_scores(category_id, polarity, magnitude)')
      .eq('venue_id', venueId)
      .gte('created_at', sinceISO)
      .order('created_at', { ascending: false }),
    fetchCategories(venueId, { includeInactive: true })
  ])
  if (error) throw error
  const categoryById = new Map(categories.map((c) => [c.id, c]))

  return (data ?? []).map((r) => {
    const rawScores = (r.rating_scores ?? []) as unknown as { category_id: string; polarity: Polarity; magnitude: number }[]
    return {
      id: r.id,
      table_ref: r.table_ref,
      shift: r.shift,
      created_at: r.created_at,
      created_by: r.created_by,
      scores: rawScores.map((s) => {
        const cat = categoryById.get(s.category_id)
        return {
          polarity: s.polarity,
          magnitude: s.magnitude,
          category_key: cat?.key ?? '',
          label_de: cat?.label_de ?? '?',
          label_en: cat?.label_en ?? '?',
          label_es: cat?.label_es ?? '?'
        }
      })
    }
  })
}

export interface LeaderboardEntry {
  profile_id: string
  name: string
  role: StaffRole
  ratingCount: number
  points: number
  avgMood: number
  superCount: number
  /** Eigene Problemgast-Treffer im Zeitraum – zusammen mit superCount Basis für die
   * Flagging-Kalibrierung in Analytics.tsx (wie oft flaggt diese Person im Verhältnis
   * zu ihren eigenen Bewertungen, verglichen mit dem Team-Durchschnitt). */
  problemCount: number
}

/**
 * Echtes Gamification-Leaderboard: rankt Mitarbeiter:innen nach den Bewertungen, die sie selbst
 * erfasst haben (created_by) – "Punkte" = Summe aus Engelchen-Magnitude minus Teufel-Magnitude
 * über alle eigenen Bewertungen im Zeitraum, plus Ø-Stimmung und Traumgast-Treffer als Zusatzinfo.
 * Nur Bewertungen mit mind. 1 Score fließen ein; wer im Zeitraum nichts erfasst hat, taucht nicht auf.
 */
export async function fetchStaffLeaderboard(venueId: string, sinceISO: string, config: ScoringConfig): Promise<LeaderboardEntry[]> {
  const [ratings, staff] = await Promise.all([fetchRatingsSince(venueId, sinceISO), fetchStaff(venueId)])
  const staffById = new Map(staff.map((s) => [s.id, s]))

  const byStaff = new Map<string, { points: number; moodSum: number; moodN: number; ratingCount: number; superCount: number; problemCount: number }>()
  for (const r of ratings) {
    if (!r.created_by || !r.scores.length) continue
    const entry = byStaff.get(r.created_by) ?? { points: 0, moodSum: 0, moodN: 0, ratingCount: 0, superCount: 0, problemCount: 0 }
    entry.ratingCount += 1
    for (const s of r.scores) {
      const signed = s.polarity === 'engel' ? s.magnitude : -s.magnitude
      entry.points += signed
      entry.moodSum += signed
      entry.moodN += 1
    }
    const flag = computeRatingFlag(r.scores, config)
    if (flag === 'super') entry.superCount += 1
    if (flag === 'problem') entry.problemCount += 1
    byStaff.set(r.created_by, entry)
  }

  const result: LeaderboardEntry[] = []
  for (const [profileId, agg] of byStaff) {
    const p = staffById.get(profileId)
    if (!p) continue // z.B. deaktiviertes/gelöschtes Profil
    result.push({
      profile_id: profileId,
      name: p.name,
      role: p.role,
      ratingCount: agg.ratingCount,
      points: agg.points,
      avgMood: agg.moodN ? agg.moodSum / agg.moodN : 0,
      superCount: agg.superCount,
      problemCount: agg.problemCount
    })
  }
  return result.sort((a, b) => b.points - a.points)
}

// Bewusst OHNE invite_code: die Spalte ist seit der RLS-Härtung (2026-12-13) weder für
// anon noch authenticated per Tabellen-SELECT lesbar (nur noch über venue_by_invite_code()
// unten). Ein '*'-Select auf venues würde seitdem hart mit "permission denied" scheitern.
const VENUE_PUBLIC_COLUMNS =
  'id, name, venue_type, location, network_opt_in, created_at, uses_shifts, scoring_config, terminology, branding, features'

/** Füllt branding/features mit den aktuellen Defaults auf – ältere Venue-Zeilen (oder Zeilen, die
 * vor Einführung eines neuen Branding-/Feature-Felds angelegt wurden) haben dieses Feld im
 * gespeicherten JSON schlicht noch nicht. Ohne diesen Merge würde z. B. branding.secondary_color
 * für Bestandsvenues als undefined ankommen statt mit dem Default-Rot. */
function withConfigDefaults(venue: Venue | null): Venue | null {
  if (!venue) return venue
  return {
    ...venue,
    branding: { ...DEFAULT_BRANDING, ...venue.branding },
    features: { ...DEFAULT_FEATURES, ...venue.features }
  }
}

export async function fetchVenue(venueId: string): Promise<Venue | null> {
  const { data, error } = await supabase.from('venues').select(VENUE_PUBLIC_COLUMNS).eq('id', venueId).maybeSingle()
  if (error) throw error
  return withConfigDefaults(data as Venue | null)
}

/** Löst einen Einladungscode über die SECURITY DEFINER RPC venue_by_invite_code auf (nie per direktem
 * Tabellen-Select: der Code selbst darf clientseitig nicht enumerierbar sein, siehe Migration
 * restrict_invite_code_column_access_fix). Die RPC gibt den Code im Ergebnis absichtlich nicht zurück. */
export async function fetchVenueByInviteCode(code: string): Promise<Venue | null> {
  const { data, error } = await supabase.rpc('venue_by_invite_code', { p_code: code.trim().toUpperCase() })
  if (error) throw error
  const rows = (data ?? []) as Venue[]
  return withConfigDefaults(rows[0] ?? null)
}

export async function createOwnProfile(input: { id: string; venue_id: string; name: string; role: StaffRole; language: string }) {
  const { data, error } = await supabase.from('profiles').insert(input).select().single()
  if (error) throw error
  return data as Profile
}

export async function updateOwnLanguage(userId: string, language: string) {
  const { data, error } = await supabase.from('profiles').update({ language }).eq('id', userId).select().single()
  if (error) throw error
  return data as Profile
}

// --- Admin: Mitarbeiterverwaltung ---

export async function fetchStaff(venueId: string): Promise<Profile[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('venue_id', venueId)
    .order('name', { ascending: true })
  if (error) throw error
  return data ?? []
}

export async function setStaffActive(profileId: string, isActive: boolean): Promise<void> {
  const { error } = await supabase.from('profiles').update({ is_active: isActive }).eq('id', profileId)
  if (error) throw error
}

export async function setStaffRole(profileId: string, role: StaffRole): Promise<void> {
  const { error } = await supabase.from('profiles').update({ role }).eq('id', profileId)
  if (error) throw error
}

/** department: null = keine Einschränkung (sieht weiterhin alle Kategorien). */
export async function setStaffDepartment(profileId: string, department: Department | null): Promise<void> {
  const { error } = await supabase.from('profiles').update({ department }).eq('id', profileId)
  if (error) throw error
}

export interface CreateStaffResult {
  profile_id: string
  name: string
  role: StaffRole
  pin: string
}

export async function createStaffWithPin(input: { name: string; role: StaffRole; language: string; department?: Department | null }): Promise<CreateStaffResult> {
  const { data, error } = await supabase.functions.invoke('admin-create-staff', {
    body: { action: 'create', ...input }
  })
  if (error) throw error
  if (data?.error) throw new Error(data.error)
  return data as CreateStaffResult
}

export interface DemoSeedResult {
  staff: { name: string; role: StaffRole; pin: string }[]
  venue_invite_code: string | null
}

/**
 * Legt (oder erneuert) drei anschauliche, klar als "Demo" markierte Testeinträge an – Personal
 * verschiedener Rollen/Abteilungen, Gäste, Bewertungen (positiv/negativ/wiederkehrend) – damit
 * neue Nutzer:innen durch die App klicken können, bevor echte Daten vorhanden sind. Räumt dafür
 * zuerst eventuell vorhandene alte Demo-Daten auf (idempotent, kein Duplikat-Wachstum bei erneutem Klick).
 */
export async function seedDemoData(): Promise<DemoSeedResult> {
  const { data, error } = await supabase.functions.invoke('admin-demo-data', { body: { action: 'seed' } })
  if (error) throw error
  if (data?.error) throw new Error(data.error)
  return data as DemoSeedResult
}

/** Entfernt alle mit is_demo=true markierten Mitarbeiter, Gäste und Bewertungen wieder vollständig. */
export async function clearDemoData(): Promise<void> {
  const { data, error } = await supabase.functions.invoke('admin-demo-data', { body: { action: 'clear' } })
  if (error) throw error
  if (data?.error) throw new Error(data.error)
}

export async function resetStaffPin(profileId: string): Promise<{ pin: string }> {
  const { data, error } = await supabase.functions.invoke('admin-create-staff', {
    body: { action: 'reset_pin', profile_id: profileId }
  })
  if (error) throw error
  if (data?.error) throw new Error(data.error)
  return data as { pin: string }
}

// --- PIN-Login (vor dem Einloggen, daher ohne auth.uid()) ---

export interface StaffDirectoryEntry {
  id: string
  name: string
  role: StaffRole
  login_email: string
}

export async function fetchStaffDirectory(venueId: string): Promise<StaffDirectoryEntry[]> {
  const { data, error } = await supabase.rpc('staff_directory', { p_venue_id: venueId })
  if (error) throw error
  return (data ?? []) as StaffDirectoryEntry[]
}

// --- Admin: Tische & Bereiche ---

export async function fetchTables(venueId: string, opts: { includeInactive?: boolean } = {}): Promise<VenueTable[]> {
  let query = supabase.from('venue_tables').select('*').eq('venue_id', venueId).order('sort_order', { ascending: true })
  if (!opts.includeInactive) query = query.eq('is_active', true)
  const { data, error } = await query
  if (error) throw error
  return data ?? []
}

export async function createTable(input: { venue_id: string; name: string; area?: string; seats?: number; sort_order: number }) {
  const { data, error } = await supabase.from('venue_tables').insert(input).select().single()
  if (error) throw error
  return data as VenueTable
}

export async function updateTable(id: string, patch: Partial<Pick<VenueTable, 'name' | 'area' | 'seats' | 'sort_order' | 'is_active'>>) {
  const { error } = await supabase.from('venue_tables').update(patch).eq('id', id)
  if (error) throw error
}

// --- Admin: Schichten ---

export async function fetchShifts(venueId: string, opts: { includeInactive?: boolean } = {}): Promise<VenueShift[]> {
  let query = supabase.from('venue_shifts').select('*').eq('venue_id', venueId).order('sort_order', { ascending: true })
  if (!opts.includeInactive) query = query.eq('is_active', true)
  const { data, error } = await query
  if (error) throw error
  return data ?? []
}

export async function createShift(input: { venue_id: string; name: string; start_time: string; end_time: string; sort_order: number }) {
  const { data, error } = await supabase.from('venue_shifts').insert(input).select().single()
  if (error) throw error
  return data as VenueShift
}

export async function updateShift(id: string, patch: Partial<Pick<VenueShift, 'name' | 'start_time' | 'end_time' | 'sort_order' | 'is_active'>>) {
  const { error } = await supabase.from('venue_shifts').update(patch).eq('id', id)
  if (error) throw error
}

/** Ermittelt anhand der Uhrzeit, welche definierte Schicht gerade läuft (falls eine passt). */
export function currentShiftFor(shifts: VenueShift[], now: Date = new Date()): VenueShift | null {
  const nowMinutes = now.getHours() * 60 + now.getMinutes()
  const toMinutes = (t: string) => {
    const [h, m] = t.split(':').map(Number)
    return h * 60 + m
  }
  for (const s of shifts) {
    const start = toMinutes(s.start_time)
    const end = toMinutes(s.end_time)
    if (start <= end) {
      if (nowMinutes >= start && nowMinutes < end) return s
    } else {
      // Schicht geht über Mitternacht (z. B. 18:00–02:00)
      if (nowMinutes >= start || nowMinutes < end) return s
    }
  }
  return null
}

export async function setVenueUsesShifts(venueId: string, usesShifts: boolean): Promise<void> {
  const { error } = await supabase.from('venues').update({ uses_shifts: usesShifts }).eq('id', venueId)
  if (error) throw error
}

// --- Admin: Öffnungszeiten ---

export async function fetchOpeningHours(venueId: string): Promise<OpeningHour[]> {
  const { data, error } = await supabase.from('venue_opening_hours').select('*').eq('venue_id', venueId).order('weekday', { ascending: true })
  if (error) throw error
  return data ?? []
}

export async function upsertOpeningHour(input: { venue_id: string; weekday: number; is_closed: boolean; open_time: string | null; close_time: string | null }) {
  const { error } = await supabase.from('venue_opening_hours').upsert(input, { onConflict: 'venue_id,weekday' })
  if (error) throw error
}

// --- Gästeprofile (Name/Spitzname/Beschreibung statt nur Telefon-Hash) ---

export interface Guest {
  id: string
  venue_id: string
  name: string | null
  nickname: string | null
  description: string | null
  is_active: boolean
  created_at: string
  updated_at: string
  is_demo?: boolean
}

/**
 * Sucht Gäste der eigenen Venue per Name/Spitzname ODER Beschreibung (für die Auswahl in
 * „Neue Bewertung"). Die Beschreibung ist bewusst mit durchsucht: für Laufkundschaft ohne
 * Telefonnummer und ohne genannten Namen ist ein kurzes Erkennungsmerkmal ("rote Jacke, laute
 * Gruppe") oft die einzige Möglichkeit, einen wiederkehrenden Problem-/Traumgast überhaupt
 * wiederzufinden – siehe guestDisplayName()/'guestProfil.unnamed' für die Anzeige ohne Namen.
 */
export async function searchGuests(venueId: string, query: string, limit = 8): Promise<Guest[]> {
  let q = supabase.from('guests').select('*').eq('venue_id', venueId).eq('is_active', true)
  if (query.trim()) {
    const term = `%${query.trim()}%`
    q = q.or(`name.ilike.${term},nickname.ilike.${term},description.ilike.${term}`)
  }
  const { data, error } = await q.order('updated_at', { ascending: false }).limit(limit)
  if (error) throw error
  return data ?? []
}

export async function fetchGuests(venueId: string): Promise<Guest[]> {
  const { data, error } = await supabase
    .from('guests')
    .select('*')
    .eq('venue_id', venueId)
    .eq('is_active', true)
    .order('updated_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function fetchGuest(guestId: string): Promise<Guest | null> {
  const { data, error } = await supabase.from('guests').select('*').eq('id', guestId).maybeSingle()
  if (error) throw error
  return data
}

export async function createGuest(input: { venue_id: string; name?: string; nickname?: string; description?: string }): Promise<Guest> {
  const { data, error } = await supabase
    .from('guests')
    .insert({
      venue_id: input.venue_id,
      name: input.name || null,
      nickname: input.nickname || null,
      description: input.description || null
    })
    .select()
    .single()
  if (error) throw error
  return data as Guest
}

export async function updateGuest(id: string, patch: Partial<Pick<Guest, 'name' | 'nickname' | 'description' | 'is_active'>>) {
  const { error } = await supabase.from('guests').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', id)
  if (error) throw error
}

export interface GuestWithActivity extends Guest {
  last_rating_at: string | null
  rating_count: number
}

/**
 * Gästeliste inkl. Aktivitäts-Kennzahlen (letzte Bewertung, Anzahl) – Basis für die
 * Admin-Übersicht, die beim Aufräumen alter/doppelter Profile hilft (siehe adminGaeste.*
 * in i18n.ts und AdminGaeste.tsx). Lädt Ratings client-seitig und aggregiert, analog zu
 * fetchGuestOfTheMonth() – bei der Datenmenge eines einzelnen Betriebs unproblematisch,
 * spart eine eigene SQL-Funktion/View.
 */
export async function fetchGuestsWithActivity(venueId: string, opts: { includeInactive?: boolean } = {}): Promise<GuestWithActivity[]> {
  let guestsQuery = supabase.from('guests').select('*').eq('venue_id', venueId)
  if (!opts.includeInactive) guestsQuery = guestsQuery.eq('is_active', true)

  const [{ data: guests, error: guestsErr }, { data: ratings, error: ratingsErr }] = await Promise.all([
    guestsQuery.order('updated_at', { ascending: false }),
    supabase.from('ratings').select('guest_id, created_at').eq('venue_id', venueId).not('guest_id', 'is', null)
  ])
  if (guestsErr) throw guestsErr
  if (ratingsErr) throw ratingsErr

  const activity = new Map<string, { last: string; count: number }>()
  for (const r of ratings ?? []) {
    const guestId = r.guest_id as string | null
    if (!guestId) continue
    const entry = activity.get(guestId) ?? { last: r.created_at, count: 0 }
    entry.count += 1
    if (r.created_at > entry.last) entry.last = r.created_at
    activity.set(guestId, entry)
  }

  return (guests ?? []).map((g) => {
    const a = activity.get(g.id)
    return { ...g, last_rating_at: a?.last ?? null, rating_count: a?.count ?? 0 }
  })
}

/**
 * Löscht ein Gästeprofil endgültig, pseudonymisiert aber zuerst dessen Bewertungen statt sie
 * mitzulöschen: guest_id + guest_phone_hash werden auf den betroffenen ratings-Zeilen auf NULL
 * gesetzt (ratings.guest_id hat KEIN ON DELETE CASCADE, siehe Schema) – die Bewertungsdaten selbst
 * (Scores, Kommentar, Tisch, Zeitpunkt) bleiben als anonyme Datenpunkte erhalten, damit Analytics/
 * Leaderboard/Schichtübergabe rückwirkend nicht verfälscht werden. Entspricht dem im Backlog
 * vermerkten DSGVO-Ansatz "Pseudonymisierung statt Hard-Delete". Unwiderruflich.
 *
 * Bekannte Grenze: comment/audio_url/photo_url der betroffenen Bewertungen können weiterhin
 * identifizierende Angaben enthalten (z. B. ein genannter Name im Kommentarfeld oder ein Foto) –
 * das löst diese Funktion bewusst nicht automatisch mit, da das Freitext-/Bildinhalte beträfe.
 */
export async function deleteGuestPseudonymized(guestId: string): Promise<void> {
  const { error: unlinkErr } = await supabase
    .from('ratings')
    .update({ guest_id: null, guest_phone_hash: null })
    .eq('guest_id', guestId)
  if (unlinkErr) throw unlinkErr

  const { error: deleteErr } = await supabase.from('guests').delete().eq('id', guestId)
  if (deleteErr) throw deleteErr
}

export function guestDisplayName(guest: Pick<Guest, 'name' | 'nickname'> | null | undefined): string | null {
  if (!guest) return null
  if (guest.name && guest.nickname) return `${guest.name} („${guest.nickname}")`
  return guest.name ?? guest.nickname ?? null
}

export interface GuestOfMonth {
  guest_id: string
  name: string
  avg_engel: number
  visits: number
}

/**
 * Ermittelt den "Gast des Monats": unter allen Gästen mit Namen/Spitznamen und mind. `minVisits`
 * Besuchen seit `sinceISO`, wer im Schnitt die höchsten Engelchen-Werte eingesammelt hat.
 * Teufel-Scores fließen bewusst nicht negativ ein (reine "Traumgast"-Prämie, kein Gesamtsaldo) –
 * ein Gast mit gemischten Bewertungen zählt trotzdem, solange genug Engelchen-Scores dabei sind.
 */
export async function fetchGuestOfTheMonth(
  venueId: string,
  sinceISO: string,
  minVisits = 3
): Promise<GuestOfMonth | null> {
  const { data, error } = await supabase
    .from('ratings')
    .select('guest_id, guests(name, nickname), rating_scores(polarity, magnitude)')
    .eq('venue_id', venueId)
    .gte('created_at', sinceISO)
    .not('guest_id', 'is', null)
  if (error) throw error

  const byGuest = new Map<string, { name: string | null; nickname: string | null; sum: number; count: number }>()

  for (const r of data ?? []) {
    const guestId = r.guest_id as string | null
    if (!guestId) continue
    const guest = r.guests as unknown as { name: string | null; nickname: string | null } | null
    const scores = (r.rating_scores ?? []) as { polarity: Polarity; magnitude: number }[]
    const engelScores = scores.filter((s) => s.polarity === 'engel')
    if (!engelScores.length) continue

    const avgThisRating = engelScores.reduce((sum, s) => sum + s.magnitude, 0) / engelScores.length
    const entry = byGuest.get(guestId) ?? { name: guest?.name ?? null, nickname: guest?.nickname ?? null, sum: 0, count: 0 }
    entry.sum += avgThisRating
    entry.count += 1
    byGuest.set(guestId, entry)
  }

  let best: GuestOfMonth | null = null
  for (const [guestId, e] of byGuest) {
    if (e.count < minVisits) continue
    const avg = e.sum / e.count
    if (!best || avg > best.avg_engel) {
      const displayName = guestDisplayName({ name: e.name, nickname: e.nickname })
      if (!displayName) continue
      best = { guest_id: guestId, name: displayName, avg_engel: avg, visits: e.count }
    }
  }
  return best
}

/** Alle Bewertungen eines Gästeprofils, inkl. Scores (für Gastprofil-Historie + Flag-Statistik). */
export async function fetchRatingsForGuest(guestId: string): Promise<RatingSummaryItem[]> {
  const { data, error } = await supabase
    .from('ratings')
    .select('id, venue_id, table_ref, shift, created_at, created_by, rating_scores(category_id, polarity, magnitude)')
    .eq('guest_id', guestId)
    .order('created_at', { ascending: false })
  if (error) throw error
  const rows = data ?? []
  if (rows.length === 0) return []

  // Alle Bewertungen eines Gastprofils gehören zur selben Venue (guests ist venue-scoped).
  const categories = await fetchCategories(rows[0].venue_id, { includeInactive: true })
  const categoryById = new Map(categories.map((c) => [c.id, c]))

  return rows.map((r) => {
    const rawScores = (r.rating_scores ?? []) as unknown as { category_id: string; polarity: Polarity; magnitude: number }[]
    return {
      id: r.id,
      table_ref: r.table_ref,
      shift: r.shift,
      created_at: r.created_at,
      created_by: r.created_by,
      scores: rawScores.map((s) => {
        const cat = categoryById.get(s.category_id)
        return {
          polarity: s.polarity,
          magnitude: s.magnitude,
          category_key: cat?.key ?? '',
          label_de: cat?.label_de ?? '?',
          label_en: cat?.label_en ?? '?',
          label_es: cat?.label_es ?? '?'
        }
      })
    }
  })
}
