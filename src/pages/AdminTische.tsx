import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import QRCode from 'qrcode'
import { useAuth } from '../context/AuthContext'
import {
  createTable,
  DEFAULT_TERMINOLOGY,
  fetchTables,
  fetchVenue,
  updateTable,
  type TerminologyConfig,
  type VenueTable
} from '../lib/supabase'
import { normalizeLang, t, terminology } from '../lib/i18n'

/** Link, den der QR-Code codiert: öffnet Neue Bewertung mit vorbelegtem Tisch (Login weiterhin nötig). */
function tableRatingUrl(tableName: string): string {
  return `${window.location.origin}/neue-bewertung?tisch=${encodeURIComponent(tableName)}`
}

export default function AdminTische() {
  const { profile } = useAuth()
  const lang = normalizeLang(profile?.language)
  const isAdmin = profile?.role === 'manager' || profile?.role === 'inhaber'

  const [tables, setTables] = useState<VenueTable[]>([])
  const [tc, setTc] = useState<TerminologyConfig>(DEFAULT_TERMINOLOGY)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const [showAdd, setShowAdd] = useState(false)
  const [name, setName] = useState('')
  const [area, setArea] = useState('')
  const [seats, setSeats] = useState('')
  const [creating, setCreating] = useState(false)

  const [qrForId, setQrForId] = useState<string | null>(null)
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null)
  const [qrError, setQrError] = useState<string | null>(null)

  const toggleQr = async (tbl: VenueTable) => {
    if (qrForId === tbl.id) {
      setQrForId(null)
      setQrDataUrl(null)
      return
    }
    setQrForId(tbl.id)
    setQrDataUrl(null)
    setQrError(null)
    try {
      const dataUrl = await QRCode.toDataURL(tableRatingUrl(tbl.name), { margin: 1, width: 320 })
      setQrDataUrl(dataUrl)
    } catch {
      setQrError(t(lang, 'tables.qrError'))
    }
  }

  const load = () => {
    if (!profile) return
    setLoading(true)
    Promise.all([fetchTables(profile.venue_id, { includeInactive: true }), fetchVenue(profile.venue_id)])
      .then(([tbls, venue]) => {
        setTables(tbls)
        setTc(venue?.terminology ?? DEFAULT_TERMINOLOGY)
      })
      .catch((err) => setError(err instanceof Error ? err.message : t(lang, 'categories.loadError')))
      .finally(() => setLoading(false))
  }

  useEffect(load, [profile?.venue_id])

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md p-5">
        <header className="flex items-center justify-between py-3">
          <h1 className="text-lg font-semibold">{t(lang, 'tables.title')}</h1>
          <Link to="/verlauf" className="text-sm text-diabla-muted">{t(lang, 'common.back')}</Link>
        </header>
        <p className="mt-4 text-sm text-diabla-muted">{t(lang, 'categories.noAccess')}</p>
      </div>
    )
  }

  const handleCreate = async () => {
    if (!profile || !name.trim()) return
    setCreating(true)
    setError(null)
    try {
      const maxSort = tables.reduce((m, tb) => Math.max(m, tb.sort_order), 0)
      await createTable({
        venue_id: profile.venue_id,
        name: name.trim(),
        area: area.trim() || undefined,
        seats: seats.trim() ? Number(seats.trim()) : undefined,
        sort_order: maxSort + 1
      })
      setName(''); setArea(''); setSeats('')
      setShowAdd(false)
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'categories.actionError'))
    } finally {
      setCreating(false)
    }
  }

  const toggleActive = async (tbl: VenueTable) => {
    setBusyId(tbl.id)
    setError(null)
    try {
      await updateTable(tbl.id, { is_active: !tbl.is_active })
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'categories.actionError'))
    } finally {
      setBusyId(null)
    }
  }

  const moveTable = async (tbl: VenueTable, direction: -1 | 1) => {
    const sorted = [...tables].sort((a, b) => a.sort_order - b.sort_order)
    const idx = sorted.findIndex((x) => x.id === tbl.id)
    const swapWith = sorted[idx + direction]
    if (!swapWith) return
    setBusyId(tbl.id)
    setError(null)
    try {
      await Promise.all([
        updateTable(tbl.id, { sort_order: swapWith.sort_order }),
        updateTable(swapWith.id, { sort_order: tbl.sort_order })
      ])
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'categories.actionError'))
    } finally {
      setBusyId(null)
    }
  }

  const sorted = [...tables].sort((a, b) => a.sort_order - b.sort_order)

  return (
    <div className="mx-auto max-w-md p-5">
      <header className="py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold">{terminology.tablesTitle(lang, tc)}</h1>
          <Link to="/admin" className="text-sm text-diabla-muted">{t(lang, 'common.back')}</Link>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <Link to="/hilfe#tische" aria-label={t(lang, 'nav.hilfe')} title={t(lang, 'nav.hilfe')} className="rounded-full border border-diabla-outline px-2 py-0.5 text-sm">❔</Link>
        </div>
      </header>

      {error && <p className="mt-2 text-sm text-diabla-red">{error}</p>}
      {loading && <p className="mt-4 text-sm text-diabla-muted">{t(lang, 'common.loading')}</p>}
      {!loading && tables.length === 0 && !showAdd && (
        <p className="mt-4 text-xs text-diabla-muted">{terminology.tablesNoneYet(lang, tc)}</p>
      )}

      <button
        type="button"
        onClick={() => setShowAdd((v) => !v)}
        className="mt-3 w-full rounded-lg border border-diabla-gold/50 py-2 text-sm font-semibold text-diabla-gold"
      >
        {terminology.tablesAddButton(lang, tc)}
      </button>

      {showAdd && (
        <div className="mt-3 space-y-2 rounded-xl border border-diabla-outline/40 p-4">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t(lang, 'tables.name')} className="w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-2 text-sm" />
          <input value={area} onChange={(e) => setArea(e.target.value)} placeholder={t(lang, 'tables.area')} className="w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-2 text-sm" />
          <input
            value={seats}
            onChange={(e) => setSeats(e.target.value.replace(/[^0-9]/g, ''))}
            placeholder={t(lang, 'tables.seats')}
            inputMode="numeric"
            className="w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-2 text-sm"
          />
          <div className="flex gap-2">
            <button type="button" onClick={() => setShowAdd(false)} className="flex-1 rounded-lg border border-diabla-outline py-2 text-sm text-diabla-muted">
              {t(lang, 'categories.cancel')}
            </button>
            <button
              type="button"
              onClick={handleCreate}
              disabled={creating || !name.trim()}
              className="flex-1 rounded-lg bg-diabla-gold py-2 text-sm font-semibold text-diabla-bg disabled:opacity-50"
            >
              {creating ? t(lang, 'categories.creating') : t(lang, 'categories.create')}
            </button>
          </div>
        </div>
      )}

      <ul className="mt-3 space-y-2">
        {sorted.map((tbl, i) => (
          <li key={tbl.id} className={`rounded-xl border border-diabla-outline/40 p-3 ${!tbl.is_active ? 'opacity-50' : ''}`}>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium">{tbl.name}</div>
                <div className="text-xs text-diabla-muted">
                  {[tbl.area, tbl.seats ? `${tbl.seats} 👤` : null].filter(Boolean).join(' · ')}
                  {!tbl.is_active && <> · {t(lang, 'categories.inactiveBadge')}</>}
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button type="button" disabled={busyId === tbl.id || i === 0} onClick={() => moveTable(tbl, -1)} className="h-7 w-7 rounded-full border border-diabla-outline text-xs disabled:opacity-30">
                  {t(lang, 'categories.moveUp')}
                </button>
                <button type="button" disabled={busyId === tbl.id || i === sorted.length - 1} onClick={() => moveTable(tbl, 1)} className="h-7 w-7 rounded-full border border-diabla-outline text-xs disabled:opacity-30">
                  {t(lang, 'categories.moveDown')}
                </button>
                <button
                  type="button"
                  onClick={() => toggleQr(tbl)}
                  className={`ml-1 rounded-lg border px-2 py-1 text-xs ${qrForId === tbl.id ? 'border-diabla-gold text-diabla-gold' : 'border-diabla-outline text-diabla-muted'}`}
                >
                  🔳 {t(lang, 'tables.qrButton')}
                </button>
                <button
                  type="button"
                  disabled={busyId === tbl.id}
                  onClick={() => toggleActive(tbl)}
                  className="ml-1 rounded-lg border border-diabla-outline px-2 py-1 text-xs text-diabla-muted disabled:opacity-50"
                >
                  {tbl.is_active ? t(lang, 'categories.deactivate') : t(lang, 'categories.reactivate')}
                </button>
              </div>
            </div>

            {qrForId === tbl.id && (
              <div className="mt-3 flex flex-col items-center gap-2 border-t border-diabla-outline/30 pt-3">
                {qrError && <p className="text-xs text-diabla-red">{qrError}</p>}
                {!qrError && !qrDataUrl && <p className="text-xs text-diabla-muted">{t(lang, 'common.loading')}</p>}
                {qrDataUrl && (
                  <>
                    <img src={qrDataUrl} alt={tbl.name} className="h-40 w-40 rounded-lg bg-white p-2" />
                    <p className="text-center text-xs text-diabla-muted">{t(lang, 'tables.qrHint')}</p>
                    <a
                      href={qrDataUrl}
                      download={`qr-${tbl.name.replace(/[^a-z0-9]+/gi, '-')}.png`}
                      className="rounded-lg border border-diabla-gold px-3 py-1.5 text-xs font-semibold text-diabla-gold"
                    >
                      {t(lang, 'tables.qrDownload')}
                    </a>
                  </>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
