import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { normalizeLang, t } from '../lib/i18n'

const HIGHLIGHTS = [
  { icon: '😈', text: 'Tisch 12 — Luis P.' },
  { icon: '😇', text: 'Tisch 3 — Maria G.' },
  { icon: '😈', text: 'Tisch 7 — Maria G.' }
]

export default function Schichtuebergabe() {
  const { profile } = useAuth()
  const lang = normalizeLang(profile?.language)

  return (
    <div className="mx-auto max-w-md p-5">
      <header className="py-3">
        <Link to="/verlauf" className="text-sm text-diabla-muted">← {t(lang, 'nav.verlauf')}</Link>
        <h1 className="mt-1 text-lg font-semibold">{t(lang, 'schicht.title')}</h1>
        <p className="text-xs text-diabla-muted">{t(lang, 'schicht.subtitle')}</p>
      </header>

      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-xl border border-diabla-outline/40 p-3 text-center">
          <div className="text-xs text-diabla-muted">{t(lang, 'schicht.ratings')}</div>
          <div className="mt-1 text-xl font-semibold">47</div>
        </div>
        <div className="rounded-xl border border-diabla-red/40 bg-diabla-red/10 p-3 text-center">
          <div className="text-xs text-diabla-muted">{t(lang, 'schicht.problemGuests')}</div>
          <div className="mt-1 text-xl font-semibold">2</div>
        </div>
        <div className="rounded-xl border border-diabla-gold/40 bg-diabla-gold/10 p-3 text-center">
          <div className="text-xs text-diabla-muted">{t(lang, 'schicht.dreamGuest')}</div>
          <div className="mt-1 text-xl font-semibold">1</div>
        </div>
      </div>

      <h2 className="mt-5 text-sm font-semibold text-diabla-muted">{t(lang, 'schicht.highlightsTitle')}</h2>
      <ul className="mt-2 space-y-2">
        {HIGHLIGHTS.map((h, i) => (
          <li key={i} className="flex items-center gap-2 rounded-xl border border-diabla-outline/40 p-3 text-sm">
            <span>{h.icon}</span>
            <span>{h.text}</span>
          </li>
        ))}
      </ul>

      <div className="mt-5 rounded-xl border border-diabla-gold/40 bg-diabla-gold/10 p-3 text-sm text-diabla-ivory">
        {t(lang, 'schicht.summary')}
      </div>

      <Link
        to="/verlauf"
        className="mt-5 block w-full rounded-lg bg-diabla-gold py-2.5 text-center font-semibold text-diabla-bg"
      >
        {t(lang, 'schicht.confirmRead')}
      </Link>
    </div>
  )
}
