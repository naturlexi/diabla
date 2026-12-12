import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { normalizeLang, t } from '../lib/i18n'

export default function Sprachnotiz() {
  const { profile } = useAuth()
  const lang = normalizeLang(profile?.language)
  const [recording, setRecording] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const toggle = () => {
    if (recording) {
      if (timerRef.current) clearInterval(timerRef.current)
      setRecording(false)
    } else {
      setSeconds(0)
      timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000)
      setRecording(true)
    }
  }

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0')
  const ss = String(seconds % 60).padStart(2, '0')

  return (
    <div className="mx-auto flex max-w-md flex-col items-center p-5">
      <header className="flex w-full items-center justify-between py-3">
        <h1 className="text-lg font-semibold">{t(lang, 'sprachnotiz.title')}</h1>
        <Link to="/neue-bewertung" className="text-sm text-diabla-muted">{t(lang, 'common.back')}</Link>
      </header>

      <p className="mt-6 text-center text-sm text-diabla-muted">{t(lang, 'sprachnotiz.intro')}</p>

      <button
        type="button"
        onClick={toggle}
        className={`mt-10 flex h-24 w-24 items-center justify-center rounded-full text-3xl transition ${
          recording ? 'bg-diabla-red animate-pulse' : 'bg-diabla-gold'
        }`}
        aria-label={recording ? t(lang, 'sprachnotiz.stop') : t(lang, 'sprachnotiz.start')}
        title={recording ? t(lang, 'sprachnotiz.stop') : t(lang, 'sprachnotiz.start')}
      >
        {recording ? '⏹' : '🎙️'}
      </button>

      <div className="mt-4 font-mono text-xl text-diabla-ivory">
        {mm}:{ss}
      </div>

      <button
        type="button"
        disabled={seconds === 0 || recording}
        className="mt-10 w-full rounded-lg bg-diabla-gold py-2.5 font-semibold text-diabla-bg disabled:opacity-40"
      >
        {t(lang, 'sprachnotiz.attach')}
      </button>
    </div>
  )
}
