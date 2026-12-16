import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import RatingFlame, { scoreToValue } from '../components/RatingFlame'
import { playEngelchenChime, playTeufelSting } from '../lib/sound'
import { enqueueRating } from '../lib/offlineQueue'
import {
  computeRatingFlag,
  createGuest,
  createRating,
  currentShiftFor,
  DEFAULT_FEATURES,
  DEFAULT_SCORING_CONFIG,
  DEFAULT_TERMINOLOGY,
  fetchCategories,
  fetchShifts,
  fetchTables,
  fetchVenue,
  guestDisplayName,
  hashPhone,
  persistRatingFlag,
  searchGuests,
  type FeatureFlags,
  type Guest,
  type NewRatingInput,
  type Polarity,
  type RatingCategory,
  type RatingScoreInput,
  type ScoringConfig,
  type TerminologyConfig,
  type VenueShift,
  type VenueTable
} from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { normalizeLang, t, terminology } from '../lib/i18n'

function categoryLabel(c: RatingCategory, lang: 'de' | 'en' | 'es') {
  if (lang === 'en') return c.label_en
  if (lang === 'es') return c.label_es
  return c.label_de
}

// Zwischenspeicherung des Formular-Entwurfs: "Neue Bewertung" wird beim Navigieren zu
// /sprachnotiz oder /foto komplett unmontiert (React-State geht verloren) und beim Zurückkommen
// neu gemountet. Ohne diesen Zwischenspeicher wären Tisch, Schicht, Kommentar, bereits gesetzte
// Kategorie-Wertungen und der ausgewählte Gast nach dem Anhängen einer Sprachnotiz/eines Fotos
// einfach weg – genau der Fall, den ein Nutzer gemeldet hat. sessionStorage (nicht localStorage):
// der Entwurf soll das Gerät/den Tab nicht dauerhaft überleben, nur den kurzen Ausflug zur
// Anhang-Seite und zurück.
const DRAFT_KEY = 'diabla:neueBewertung:draft'

interface NeueBewertungDraft {
  tableRef: string
  shiftName: string
  comment: string
  scores: Record<string, RatingScoreInput>
  selectedGuest: Guest | null
}

function loadDraft(): NeueBewertungDraft | null {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY)
    return raw ? (JSON.parse(raw) as NeueBewertungDraft) : null
  } catch {
    return null
  }
}

function saveDraft(draft: NeueBewertungDraft) {
  try {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
  } catch {
    // Speicher voll oder deaktiviert (z.B. privater Modus): Entwurf geht dann verloren,
    // aber die Bewertung selbst lässt sich trotzdem ganz normal weiter ausfüllen und speichern.
  }
}

function clearDraft() {
  try {
    sessionStorage.removeItem(DRAFT_KEY)
  } catch {
    // s.o.
  }
}

export default function NeueBewertung() {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const { session, profile } = useAuth()
  const lang = normalizeLang(profile?.language)

  // Von einem Tisch-QR-Code übergebener Tischname (siehe Admin → Tische): wählt den Tisch
  // vorab aus, damit beim Scannen am Tisch nicht mehr manuell ausgewählt werden muss.
  const tischFromQr = searchParams.get('tisch') ?? ''

  // Von /gast-check übergebene Telefonnummer (Doppel-Erfassungs-Schutz): wird beim Speichern
  // als guest_phone_hash mitgeschrieben, damit künftige Gast-Checks diese Bewertung finden.
  // Von /sprachnotiz übergebener Storage-Pfad der aufgenommenen Sprachnotiz (siehe audio_url).
  // Von /foto übergebener Storage-Pfad eines angehängten Fotos (siehe photo_url).
  const navState = location.state as { phone?: string; audioPath?: string; photoPath?: string } | null
  const incomingPhone = navState?.phone ?? ''
  const incomingAudioPath = navState?.audioPath ?? ''
  const incomingPhotoPath = navState?.photoPath ?? ''

  // Nur ein Rücksprung von /sprachnotiz oder /foto (beide reichen IMMER einen der beiden Schlüssel
  // durch, auch mit Wert undefined) gilt als Fortsetzung eines bereits laufenden Entwurfs. Jeder
  // andere Einstieg (Verlauf "+", QR-Scan, Gast-Check) ist ein bewusster Neustart – dort muss ein
  // liegengebliebener Entwurf einer früher abgebrochenen Bewertung verworfen werden, sonst würde er
  // beim nächsten Anhängen eines Fotos/einer Sprachnotiz plötzlich wieder auftauchen.
  const cameFromAttachmentFlow = !!navState && ('audioPath' in navState || 'photoPath' in navState)
  const draftRef = useRef<NeueBewertungDraft | null>()
  if (draftRef.current === undefined) {
    draftRef.current = cameFromAttachmentFlow ? loadDraft() : (clearDraft(), null)
  }
  const draft = draftRef.current

  const [categories, setCategories] = useState<RatingCategory[]>([])
  const [loadingCategories, setLoadingCategories] = useState(true)
  const [tables, setTables] = useState<VenueTable[]>([])
  const [shifts, setShifts] = useState<VenueShift[]>([])
  const [usesShifts, setUsesShifts] = useState(true)
  const [scoring, setScoring] = useState<ScoringConfig>(DEFAULT_SCORING_CONFIG)
  const [tc, setTc] = useState<TerminologyConfig>(DEFAULT_TERMINOLOGY)
  const [features, setFeatures] = useState<FeatureFlags>(DEFAULT_FEATURES)
  const [tableRef, setTableRef] = useState(draft?.tableRef ?? tischFromQr)
  const [shiftName, setShiftName] = useState(draft?.shiftName ?? '')
  const [comment, setComment] = useState(draft?.comment ?? '')
  const [offline, setOffline] = useState(() => (typeof navigator !== 'undefined' ? !navigator.onLine : false))
  const [toast, setToast] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [scores, setScores] = useState<Record<string, RatingScoreInput>>(draft?.scores ?? {})

  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(draft?.selectedGuest ?? null)
  const [guestQuery, setGuestQuery] = useState('')
  const [guestResults, setGuestResults] = useState<Guest[]>([])
  const [guestSearchOpen, setGuestSearchOpen] = useState(false)
  const [showNewGuestForm, setShowNewGuestForm] = useState(false)
  const [newGuestName, setNewGuestName] = useState('')
  const [newGuestNickname, setNewGuestNickname] = useState('')
  const [newGuestDescription, setNewGuestDescription] = useState('')
  const [creatingGuest, setCreatingGuest] = useState(false)

  useEffect(() => {
    // Folgt dem tatsächlichen Verbindungsstatus automatisch; der Schalter unten bleibt trotzdem
    // manuell umschaltbar (z.B. um "unzuverlässiges WLAN" vorsorglich als offline zu behandeln).
    const onOnline = () => setOffline(false)
    const onOffline = () => setOffline(true)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  useEffect(() => {
    if (!profile || !guestSearchOpen) return
    const handle = setTimeout(() => {
      searchGuests(profile.venue_id, guestQuery).then(setGuestResults).catch(() => setGuestResults([]))
    }, 200)
    return () => clearTimeout(handle)
  }, [guestQuery, guestSearchOpen, profile?.venue_id])

  // Mind. eines der drei Felder muss ausgefüllt sein – bewusst KEINE Pflicht auf Name/Spitzname:
  // bei Laufkundschaft ohne Telefonnummer und ohne genannten Namen ist ein reines Erkennungsmerkmal
  // in der Beschreibung ("rote Jacke, laute Gruppe") die einzige Möglichkeit, den Gast überhaupt
  // anzulegen. Anzeige ohne Namen läuft über guestDisplayName() ?? t(lang, 'guestProfil.unnamed').
  const canCreateGuest = !!(newGuestName.trim() || newGuestNickname.trim() || newGuestDescription.trim())

  const handleCreateGuest = async () => {
    if (!profile || !canCreateGuest) return
    setCreatingGuest(true)
    setError(null)
    try {
      const guest = await createGuest({
        venue_id: profile.venue_id,
        name: newGuestName.trim() || undefined,
        nickname: newGuestNickname.trim() || undefined,
        description: newGuestDescription.trim() || undefined
      })
      setSelectedGuest(guest)
      setShowNewGuestForm(false)
      setGuestSearchOpen(false)
      setNewGuestName(''); setNewGuestNickname(''); setNewGuestDescription('')
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'neueBewertung.saveError'))
    } finally {
      setCreatingGuest(false)
    }
  }

  useEffect(() => {
    if (!profile) return
    Promise.all([
      fetchCategories(profile.venue_id),
      fetchTables(profile.venue_id),
      fetchShifts(profile.venue_id),
      fetchVenue(profile.venue_id)
    ])
      .then(([cats, tbls, shfts, venueData]) => {
        // Abteilungstrennung (Front Office/F&B) ist optional: ohne eigene department-Zuweisung
        // sieht man weiterhin alle Kategorien (Standardfall für kleine Venues wie Gustos).
        const myDepartment = profile.department
        const visibleCats = myDepartment
          ? cats.filter((c) => !c.department || c.department === myDepartment)
          : cats
        setCategories(visibleCats)
        setTables(tbls)
        setShifts(shfts)
        const usesShiftsNow = venueData?.uses_shifts ?? true
        setUsesShifts(usesShiftsNow)
        setScoring(venueData?.scoring_config ?? DEFAULT_SCORING_CONFIG)
        setTc(venueData?.terminology ?? DEFAULT_TERMINOLOGY)
        setFeatures(venueData?.features ?? DEFAULT_FEATURES)
        // Beim Rücksprung aus /sprachnotiz oder /foto bereits wiederhergestellte Schicht nicht
        // durch die automatische "aktuelle Schicht"-Erkennung überschreiben – sonst würde eine
        // manuell abweichend gewählte Schicht nach dem Anhängen eines Fotos stillschweigend wieder
        // auf die gerade laufende Schicht zurückspringen.
        if (usesShiftsNow && !draft) {
          const current = currentShiftFor(shfts)
          if (current) setShiftName(current.name)
        }
      })
      .catch((err) => setError(err instanceof Error ? err.message : String(err)))
      .finally(() => setLoadingCategories(false))
  }, [profile?.venue_id])

  // Laufend den aktuellen Stand sichern, damit er einen Abstecher zu /sprachnotiz oder /foto
  // übersteht (s. draftRef oben). Günstige sessionStorage-Schreibzugriffe, kein Debounce nötig.
  useEffect(() => {
    saveDraft({ tableRef, shiftName, comment, scores, selectedGuest })
  }, [tableRef, shiftName, comment, scores, selectedGuest])

  const handleChange = (categoryId: string) => (polarity: Polarity, magnitude: number) => {
    setScores((prev) => ({ ...prev, [categoryId]: { category_id: categoryId, polarity, magnitude: magnitude as 1 | 2 | 3 | 4 | 5 } }))
    if (magnitude === 5) {
      setToast(t(lang, polarity === 'engel' ? 'neueBewertung.toastEngel' : 'neueBewertung.toastTeufel'))
      if (polarity === 'engel') playEngelchenChime()
      else playTeufelSting()
    } else {
      setToast(null)
    }
  }

  const handleSave = async () => {
    if (!session || !profile) return
    if (!selectedGuest) {
      setError(t(lang, 'neueBewertung.guestRequiredToSave'))
      return
    }
    setError(null)
    setSaving(true)
    try {
      const guestPhoneHash = incomingPhone ? (await hashPhone(profile.venue_id, incomingPhone)) ?? undefined : undefined
      const scoreValues = Object.values(scores)
      const ratingInput: NewRatingInput = {
        venue_id: profile.venue_id,
        created_by: session.user.id,
        table_ref: tableRef || undefined,
        guest_id: selectedGuest?.id,
        guest_phone_hash: guestPhoneHash,
        audio_url: incomingAudioPath || undefined,
        photo_url: incomingPhotoPath || undefined,
        shift: usesShifts ? shiftName || undefined : undefined,
        comment: comment || undefined,
        scores: scoreValues
      }
      const flag = computeRatingFlag(scoreValues, scoring)

      // Manuell als offline markiert, oder das Gerät hat laut Browser tatsächlich kein Netz:
      // direkt in die lokale Warteschlange statt einen Request zu versuchen, der eh scheitert.
      if (offline || !navigator.onLine) {
        enqueueRating(ratingInput, flag)
        clearDraft()
        navigate('/verlauf')
        return
      }

      try {
        const rating = await createRating(ratingInput)
        if (flag) {
          // Nicht blockierend: Die Bewertung selbst ist schon sicher gespeichert, das Flag ist eine
          // nachgelagerte Zusatzinfo. Ein Fehler hier soll das Team nicht am Weiterarbeiten hindern.
          persistRatingFlag(rating.id, flag).catch((err) => console.error('Flag konnte nicht gespeichert werden:', err))
        }
      } catch (err) {
        // Unerwarteter Netzabbruch mitten im Speichern (z.B. WLAN wackelt, obwohl navigator.onLine
        // noch "true" meldete): Bewertung nicht verwerfen, sondern in die Warteschlange legen statt
        // dem Team einen harten Fehler zu zeigen.
        const looksLikeNetworkError =
          err instanceof TypeError || (err instanceof Error && /fetch|network/i.test(err.message))
        if (looksLikeNetworkError) {
          enqueueRating(ratingInput, flag)
        } else {
          throw err
        }
      }

      clearDraft()
      navigate('/verlauf')
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'neueBewertung.saveError'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-md p-5">
      <header className="flex items-center justify-between py-3">
        <h1 className="text-lg font-semibold">{t(lang, 'neueBewertung.title')}</h1>
        <Link to="/verlauf" onClick={clearDraft} className="text-sm text-diabla-muted">{t(lang, 'neueBewertung.cancel')}</Link>
      </header>

      {incomingPhone && (
        <p className="mb-2 text-xs text-diabla-muted">{t(lang, 'neueBewertung.phoneLinkedHint')}</p>
      )}
      {tischFromQr && (
        <p className="mb-2 text-xs text-diabla-muted">{t(lang, 'neueBewertung.tableFromQrHint', { table: tischFromQr })}</p>
      )}

      <div className="flex items-center gap-2">
        {tables.length > 0 ? (
          <select
            value={tableRef}
            onChange={(e) => setTableRef(e.target.value)}
            className="w-32 rounded-lg border border-diabla-outline bg-transparent px-2 py-1.5 text-sm"
          >
            <option value="">{terminology.tableSelectPlaceholder(lang, tc)}</option>
            {tables.map((tbl) => (
              <option key={tbl.id} value={tbl.name}>
                {tbl.name}{tbl.area ? ` (${tbl.area})` : ''}
              </option>
            ))}
          </select>
        ) : (
          <input
            value={tableRef}
            onChange={(e) => setTableRef(e.target.value)}
            placeholder={terminology.tableNrPlaceholder(lang, tc)}
            className="w-28 rounded-lg border border-diabla-outline bg-transparent px-3 py-1.5 text-sm"
          />
        )}
        <span className="text-xs text-diabla-muted">
          {new Date().toLocaleTimeString(lang === 'de' ? 'de-DE' : lang === 'es' ? 'es-PA' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
        </span>
        <button
          type="button"
          onClick={() => setOffline((v) => !v)}
          className={`ml-auto rounded-full border px-3 py-1 text-xs ${offline ? 'border-diabla-muted text-diabla-muted' : 'border-diabla-gold text-diabla-gold'}`}
        >
          {offline ? `📴 ${t(lang, 'neueBewertung.offline')}` : `📶 ${t(lang, 'neueBewertung.online')}`}
        </button>
      </div>

      {usesShifts && shifts.length > 0 && (
        <select
          value={shiftName}
          onChange={(e) => setShiftName(e.target.value)}
          className="mt-2 w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-1.5 text-sm"
        >
          <option value="">{terminology.shiftSelectPlaceholder(lang, tc)}</option>
          {shifts.map((s) => (
            <option key={s.id} value={s.name}>{s.name}</option>
          ))}
        </select>
      )}

      <div className="mt-3">
        <div className="text-xs text-diabla-muted">{t(lang, 'neueBewertung.guestLabel')}</div>
        {selectedGuest ? (
          <div className="mt-1 flex items-start justify-between rounded-lg border border-diabla-outline/40 p-2.5">
            <div>
              <div className="text-sm font-medium">{guestDisplayName(selectedGuest)}</div>
              {selectedGuest.description && (
                <div className="mt-0.5 text-xs text-diabla-muted">{selectedGuest.description}</div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setSelectedGuest(null)}
              className="ml-2 shrink-0 text-xs text-diabla-muted underline"
            >
              {t(lang, 'neueBewertung.guestClear')}
            </button>
          </div>
        ) : (
          <div className="mt-1">
            {/* Gast ist seit Dez. 2026 ein Pflichtfeld (mind. Name, Spitzname oder Merkmal) – sonst
                landen Bewertungen als "Ohne Tisch"/nicht zuordenbar im Verlauf, ohne dass sie sich
                später irgendwem zuordnen lassen. Siehe handleSave()/canCreateGuest weiter unten. */}
            <p className="mb-1 text-xs text-diabla-muted">
              {t(lang, incomingPhone ? 'neueBewertung.guestRequiredHint' : 'neueBewertung.noPhoneGuestHint')}
            </p>
            <input
              value={guestQuery}
              onChange={(e) => setGuestQuery(e.target.value)}
              onFocus={() => setGuestSearchOpen(true)}
              placeholder={t(lang, incomingPhone ? 'neueBewertung.guestSearchPlaceholder' : 'neueBewertung.guestSearchPlaceholderNoPhone')}
              className="w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-1.5 text-sm"
            />
            {guestSearchOpen && (
              <div className="mt-1 rounded-lg border border-diabla-outline/40 p-1.5">
                {guestResults.length === 0 ? (
                  <p className="px-1.5 py-1 text-xs text-diabla-muted">{t(lang, 'neueBewertung.guestNoResults')}</p>
                ) : (
                  guestResults.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => { setSelectedGuest(g); setGuestSearchOpen(false); setGuestQuery('') }}
                      className="block w-full rounded-md px-1.5 py-1 text-left text-sm hover:bg-diabla-outline/20"
                    >
                      {guestDisplayName(g)}
                    </button>
                  ))
                )}
                <button
                  type="button"
                  onClick={() => { setShowNewGuestForm(true); setNewGuestName(guestQuery) }}
                  className="mt-1 block w-full rounded-md px-1.5 py-1 text-left text-sm font-semibold text-diabla-gold"
                >
                  {t(lang, 'neueBewertung.guestNewButton')}
                </button>
              </div>
            )}
          </div>
        )}

        {showNewGuestForm && (
          <div className="mt-2 space-y-2 rounded-xl border border-diabla-outline/40 p-3">
            <input value={newGuestName} onChange={(e) => setNewGuestName(e.target.value)} placeholder={t(lang, 'neueBewertung.guestNameInput')} className="w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-1.5 text-sm" />
            <input value={newGuestNickname} onChange={(e) => setNewGuestNickname(e.target.value)} placeholder={t(lang, 'neueBewertung.guestNicknameInput')} className="w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-1.5 text-sm" />
            <textarea value={newGuestDescription} onChange={(e) => setNewGuestDescription(e.target.value)} placeholder={t(lang, 'neueBewertung.guestDescriptionInput')} rows={2} className="w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-1.5 text-sm" />
            <p className="text-xs text-diabla-muted">{t(lang, 'guests.privacyHint')}</p>
            <div className="flex gap-2">
              <button type="button" onClick={() => setShowNewGuestForm(false)} className="flex-1 rounded-lg border border-diabla-outline py-2 text-sm text-diabla-muted">
                {t(lang, 'categories.cancel')}
              </button>
              <button
                type="button"
                onClick={handleCreateGuest}
                disabled={creatingGuest || !canCreateGuest}
                className="flex-1 rounded-lg bg-diabla-gold py-2 text-sm font-semibold text-diabla-bg disabled:opacity-50"
              >
                {t(lang, 'neueBewertung.guestCreateButton')}
              </button>
            </div>
          </div>
        )}
      </div>

      {offline && (
        <div className="mt-3 rounded-lg bg-diabla-outline/20 p-3 text-xs text-diabla-muted">
          {t(lang, 'neueBewertung.offlineHint')}
        </div>
      )}

      {loadingCategories ? (
        <p className="mt-4 text-sm text-diabla-muted">{t(lang, 'neueBewertung.loadingCategories')}</p>
      ) : (
        <div className="mt-4 divide-y divide-diabla-outline/30 rounded-xl border border-diabla-outline/40 px-3">
          {categories.map((c) => {
            const s = scores[c.id]
            return (
              <RatingFlame
                key={c.id}
                label={categoryLabel(c, lang)}
                lang={lang}
                value={s ? scoreToValue(s.polarity, s.magnitude) : 0}
                onChange={handleChange(c.id)}
              />
            )
          })}
        </div>
      )}

      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder={t(lang, 'neueBewertung.commentPlaceholder')}
        className="mt-4 w-full rounded-lg border border-diabla-outline bg-transparent p-3 text-sm"
        rows={3}
      />

      {(features.audio_attachments || features.photo_attachments) && (
        <div className="mt-2 flex gap-2">
          {features.audio_attachments && (
            <button
              type="button"
              onClick={() =>
                navigate('/sprachnotiz', { state: { phone: incomingPhone || undefined, photoPath: incomingPhotoPath || undefined } })
              }
              className={`flex-1 rounded-lg border py-2 text-sm ${
                incomingAudioPath ? 'border-diabla-gold text-diabla-gold' : 'border-diabla-outline text-diabla-muted'
              }`}
            >
              {t(lang, incomingAudioPath ? 'neueBewertung.audioLinkedButton' : 'neueBewertung.addAudioButton')}
            </button>
          )}
          {features.photo_attachments && (
            <button
              type="button"
              onClick={() =>
                navigate('/foto', { state: { phone: incomingPhone || undefined, audioPath: incomingAudioPath || undefined } })
              }
              className={`flex-1 rounded-lg border py-2 text-sm ${
                incomingPhotoPath ? 'border-diabla-gold text-diabla-gold' : 'border-diabla-outline text-diabla-muted'
              }`}
            >
              {t(lang, incomingPhotoPath ? 'neueBewertung.photoLinkedButton' : 'neueBewertung.addPhotoButton')}
            </button>
          )}
        </div>
      )}

      {error && <p className="mt-3 text-sm text-diabla-red">{error}</p>}

      {!selectedGuest && Object.keys(scores).length > 0 && (
        <p className="mt-3 text-xs text-diabla-red">{t(lang, 'neueBewertung.guestRequiredToSave')}</p>
      )}

      <button
        type="button"
        onClick={handleSave}
        disabled={saving || Object.keys(scores).length === 0 || !selectedGuest}
        className="mt-4 w-full rounded-lg bg-diabla-gold py-2.5 font-semibold text-diabla-bg disabled:opacity-50"
      >
        {saving ? t(lang, 'neueBewertung.saving') : t(lang, 'neueBewertung.save')}
      </button>

      {toast && (
        <div className="fixed inset-x-4 bottom-6 mx-auto flex max-w-md items-center justify-between rounded-lg bg-diabla-red px-4 py-3 text-sm shadow-lg">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast(null)} aria-label="Close" title="Close" className="ml-3 text-lg leading-none">
            ×
          </button>
        </div>
      )}
    </div>
  )
}
