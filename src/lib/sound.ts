/**
 * Sound-Easter-Egg bei einer 5er-Wertung (siehe README "Noch offen").
 * Statt eine Audiodatei mitzuschleppen (Repo-Gewicht, Ladezeit, Lizenzfragen), werden die Töne
 * synthetisch per Web Audio API erzeugt – kein Asset nötig, funktioniert offline, winzig im Bundle.
 */

let sharedCtx: AudioContext | null = null

function getAudioContext(): AudioContext | null {
  // Safari nennt es noch webkitAudioContext; manche Umgebungen (SSR, sehr alte Browser) haben keins.
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  if (!sharedCtx) sharedCtx = new Ctor()
  // Browser setzen einen frisch erzeugten Context oft auf "suspended", bis eine Nutzerinteraktion
  // ihn freigibt – der Tastendruck/Slider-Dreh, der diese Funktion auslöst, zählt als genau das.
  if (sharedCtx.state === 'suspended') void sharedCtx.resume()
  return sharedCtx
}

function tone(ctx: AudioContext, frequency: number, startTime: number, duration: number, peakGain: number, type: OscillatorType = 'sine') {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(frequency, startTime)
  gain.gain.setValueAtTime(0, startTime)
  gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(startTime)
  osc.stop(startTime + duration + 0.02)
}

/** Fröhlicher Dreiklang aufwärts für eine 5× Engelchen-Wertung ("Traumgast-Moment"). */
export function playEngelchenChime(): void {
  const ctx = getAudioContext()
  if (!ctx) return
  const now = ctx.currentTime
  tone(ctx, 523.25, now, 0.18, 0.1) // C5
  tone(ctx, 659.25, now + 0.09, 0.18, 0.1) // E5
  tone(ctx, 987.77, now + 0.18, 0.3, 0.12) // B5
}

/** Tiefer, kurzer "Sting" für eine 5× Teufel-Wertung – unheilvoll statt alarmierend. */
export function playTeufelSting(): void {
  const ctx = getAudioContext()
  if (!ctx) return
  const now = ctx.currentTime
  tone(ctx, 110, now, 0.3, 0.14, 'sawtooth') // A2
  tone(ctx, 103.83, now + 0.12, 0.35, 0.12, 'sawtooth') // leicht tiefer, dissonant
}
