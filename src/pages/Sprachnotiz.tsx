import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { normalizeLang, t } from '../lib/i18n'
import { uploadVoiceNote } from '../lib/supabase'

type RecState = 'idle' | 'recording' | 'recorded' | 'uploading'

export default function Sprachnotiz() {
  const { profile } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const lang = normalizeLang(profile?.language)

  // Vom Gast-Check bzw. von "Neue Bewertung" mitgegebene Telefonnummer (und ein ggf. schon
  // angehängtes Foto, siehe Foto.tsx) werden beim Zurücknavigieren einfach weitergereicht, damit
  // die Kette Gast-Check -> Sprachnotiz -> Neue Bewertung nicht abreißt und kein Anhang verloren geht.
  const navState = location.state as { phone?: string; photoPath?: string } | null
  const incomingPhone = navState?.phone ?? ''
  const incomingPhotoPath = navState?.photoPath ?? ''

  const [state, setState] = useState<RecState>('idle')
  const [seconds, setSeconds] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [audioObjectUrl, setAudioObjectUrl] = useState<string | null>(null)

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const chunksRef = useRef<Blob[]>([])

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
      streamRef.current?.getTracks().forEach((tr) => tr.stop())
      if (audioObjectUrl) URL.revokeObjectURL(audioObjectUrl)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const start = async () => {
    setError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      chunksRef.current = []

      const recorder = new MediaRecorder(stream)
      mediaRecorderRef.current = recorder
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data)
      }
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' })
        setAudioObjectUrl(URL.createObjectURL(blob))
        streamRef.current?.getTracks().forEach((tr) => tr.stop())
        streamRef.current = null
      }
      recorder.start()

      setSeconds(0)
      timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000)
      setState('recording')
    } catch {
      setError(t(lang, 'sprachnotiz.permissionError'))
    }
  }

  const stop = () => {
    if (timerRef.current) clearInterval(timerRef.current)
    mediaRecorderRef.current?.stop()
    setState('recorded')
  }

  const rerecord = () => {
    if (audioObjectUrl) URL.revokeObjectURL(audioObjectUrl)
    setAudioObjectUrl(null)
    setSeconds(0)
    setState('idle')
  }

  const attach = async () => {
    if (!profile || !mediaRecorderRef.current) return
    const blob = new Blob(chunksRef.current, { type: mediaRecorderRef.current.mimeType || 'audio/webm' })
    setState('uploading')
    setError(null)
    try {
      const audioPath = await uploadVoiceNote(profile.venue_id, blob)
      navigate('/neue-bewertung', {
        state: { phone: incomingPhone || undefined, audioPath, photoPath: incomingPhotoPath || undefined }
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'sprachnotiz.uploadError'))
      setState('recorded')
    }
  }

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0')
  const ss = String(seconds % 60).padStart(2, '0')

  return (
    <div className="mx-auto flex max-w-md flex-col items-center p-5">
      <header className="flex w-full items-center justify-between py-3">
        <h1 className="text-lg font-semibold">{t(lang, 'sprachnotiz.title')}</h1>
        <Link
          to="/neue-bewertung"
          state={{ phone: incomingPhone || undefined, photoPath: incomingPhotoPath || undefined }}
          className="text-sm text-diabla-muted"
        >
          {t(lang, 'common.back')}
        </Link>
      </header>

      <p className="mt-6 text-center text-sm text-diabla-muted">{t(lang, 'sprachnotiz.intro')}</p>

      {error && <p className="mt-4 text-center text-sm text-diabla-red">{error}</p>}

      <button
        type="button"
        onClick={state === 'recording' ? stop : state === 'idle' ? start : undefined}
        disabled={state === 'recorded' || state === 'uploading'}
        className={`mt-10 flex h-24 w-24 items-center justify-center rounded-full text-3xl transition disabled:opacity-40 ${
          state === 'recording' ? 'bg-diabla-red animate-pulse' : 'bg-diabla-gold'
        }`}
        aria-label={state === 'recording' ? t(lang, 'sprachnotiz.stop') : t(lang, 'sprachnotiz.start')}
        title={state === 'recording' ? t(lang, 'sprachnotiz.stop') : t(lang, 'sprachnotiz.start')}
      >
        {state === 'recording' ? '⏹' : '🎙️'}
      </button>

      <div className="mt-4 font-mono text-xl text-diabla-ivory">
        {mm}:{ss}
      </div>

      {audioObjectUrl && (state === 'recorded' || state === 'uploading') && (
        <audio controls src={audioObjectUrl} className="mt-4 w-full" />
      )}

      {state === 'recorded' && (
        <button type="button" onClick={rerecord} className="mt-3 text-xs text-diabla-muted underline">
          {t(lang, 'sprachnotiz.rerecord')}
        </button>
      )}

      <button
        type="button"
        onClick={attach}
        disabled={state !== 'recorded'}
        className="mt-10 w-full rounded-lg bg-diabla-gold py-2.5 font-semibold text-diabla-bg disabled:opacity-40"
      >
        {state === 'uploading' ? t(lang, 'sprachnotiz.uploading') : t(lang, 'sprachnotiz.attach')}
      </button>
    </div>
  )
}
