import type { Lang } from './i18n'

const BCP47_BY_LANG: Record<Lang, string> = { de: 'de-DE', en: 'en-US', es: 'es-PA' }

export function isTtsSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

/** Spricht den Text in der passenden Sprache vor; bricht eine evtl. laufende Vorlese-Ausgabe vorher ab. */
export function speak(text: string, lang: Lang, onEnd?: () => void): void {
  if (!isTtsSupported()) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  const targetLang = BCP47_BY_LANG[lang]
  utterance.lang = targetLang
  const voices = window.speechSynthesis.getVoices()
  const match = voices.find((v) => v.lang === targetLang) ?? voices.find((v) => v.lang.startsWith(targetLang.slice(0, 2)))
  if (match) utterance.voice = match
  if (onEnd) utterance.onend = onEnd
  window.speechSynthesis.speak(utterance)
}

export function stopSpeaking(): void {
  if (isTtsSupported()) window.speechSynthesis.cancel()
}
