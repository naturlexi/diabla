import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { normalizeLang, t } from '../lib/i18n'
import { uploadRatingPhoto } from '../lib/supabase'

type PhotoState = 'idle' | 'picked' | 'uploading'

const MAX_DIMENSION = 1600
const JPEG_QUALITY = 0.82

/**
 * Verkleinert und komprimiert ein aufgenommenes/ausgewähltes Foto client-seitig auf dem Canvas,
 * bevor es hochgeladen wird – Handykameras liefern oft 3-10 MB pro Bild, für einen Kontext-Schnappschuss
 * (kaputtes Glas, überfüllter Eingang, Beleg) reichen max. 1600px Kantenlänge als komprimiertes JPEG
 * locker, spart aber auf schwacher Hotel-/Restaurant-WLAN-Verbindung spürbar Zeit und Datenvolumen.
 */
async function downscaleToJpeg(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height))
  const width = Math.round(bitmap.width * scale)
  const height = Math.round(bitmap.height * scale)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas-context')
  ctx.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('toBlob-failed'))), 'image/jpeg', JPEG_QUALITY)
  })
}

export default function Foto() {
  const { profile } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const lang = normalizeLang(profile?.language)

  // Gleiche Weiterreich-Kette wie bei Sprachnotiz.tsx: Telefonnummer und ggf. schon aufgenommene
  // Sprachnotiz dürfen nicht verloren gehen, nur weil zusätzlich noch ein Foto gemacht wird.
  const navState = location.state as { phone?: string; audioPath?: string } | null
  const incomingPhone = navState?.phone ?? ''
  const incomingAudioPath = navState?.audioPath ?? ''

  const [state, setState] = useState<PhotoState>('idle')
  const [error, setError] = useState<string | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const blobRef = useRef<Blob | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    setError(null)
    try {
      const jpeg = await downscaleToJpeg(file)
      blobRef.current = jpeg
      if (previewUrl) URL.revokeObjectURL(previewUrl)
      setPreviewUrl(URL.createObjectURL(jpeg))
      setState('picked')
    } catch {
      setError(t(lang, 'foto.processError'))
    }
  }

  const retake = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setPreviewUrl(null)
    blobRef.current = null
    setState('idle')
    if (inputRef.current) inputRef.current.value = ''
  }

  const attach = async () => {
    if (!profile || !blobRef.current) return
    setState('uploading')
    setError(null)
    try {
      const photoPath = await uploadRatingPhoto(profile.venue_id, blobRef.current)
      navigate('/neue-bewertung', {
        state: { phone: incomingPhone || undefined, audioPath: incomingAudioPath || undefined, photoPath }
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'foto.uploadError'))
      setState('picked')
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col items-center p-5">
      <header className="flex w-full items-center justify-between py-3">
        <h1 className="text-lg font-semibold">{t(lang, 'foto.title')}</h1>
        <Link
          to="/neue-bewertung"
          state={{ phone: incomingPhone || undefined, audioPath: incomingAudioPath || undefined }}
          className="text-sm text-diabla-muted"
        >
          {t(lang, 'common.back')}
        </Link>
      </header>

      <p className="mt-6 text-center text-sm text-diabla-muted">{t(lang, 'foto.intro')}</p>

      {error && <p className="mt-4 text-center text-sm text-diabla-red">{error}</p>}

      {/* capture="environment" öffnet auf dem Handy direkt die Rückkamera statt der Galerie-Auswahl;
          auf dem Desktop (kein Kamera-Attribut-Support) fällt der Browser automatisch auf den
          normalen Dateidialog zurück – kein Sonderfall nötig. */}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {previewUrl && (state === 'picked' || state === 'uploading') ? (
        <img src={previewUrl} alt="" className="mt-6 max-h-80 w-full rounded-xl object-contain" />
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-10 flex h-24 w-24 items-center justify-center rounded-full bg-diabla-gold text-3xl"
          aria-label={t(lang, 'foto.takeButton')}
          title={t(lang, 'foto.takeButton')}
        >
          📷
        </button>
      )}

      {state === 'picked' && (
        <button type="button" onClick={retake} className="mt-3 text-xs text-diabla-muted underline">
          {t(lang, 'foto.retake')}
        </button>
      )}

      <button
        type="button"
        onClick={attach}
        disabled={state !== 'picked'}
        className="mt-10 w-full rounded-lg bg-diabla-gold py-2.5 font-semibold text-diabla-bg disabled:opacity-40"
      >
        {state === 'uploading' ? t(lang, 'foto.uploading') : t(lang, 'foto.attach')}
      </button>
    </div>
  )
}
