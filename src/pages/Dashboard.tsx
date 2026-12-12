import { Link } from 'react-router-dom'
import Diablito from '../components/icons/Diablito'
import Engelchen from '../components/icons/Engelchen'
import { useAuth } from '../context/AuthContext'
import { normalizeLang, t } from '../lib/i18n'

export default function Dashboard() {
  const { profile } = useAuth()
  const lang = normalizeLang(profile?.language)

  return (
    <div className="mx-auto max-w-md p-5">
      <header className="flex items-center justify-between py-3">
        <h1 className="text-lg font-semibold">Dashboard</h1>
        <Link to="/verlauf" className="text-sm text-diabla-muted">{t(lang, 'nav.verlauf')}</Link>
      </header>

      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-xl border border-diabla-outline/40 p-3 text-center">
          <div className="flex items-center justify-center gap-1 text-xs text-diabla-muted">
            <Diablito size={14} /> {t(lang, 'dashboard.avgMood')}
          </div>
          <div className="mt-1 text-xl font-semibold">3.2</div>
        </div>
        <div className="rounded-xl border border-diabla-outline/40 p-3 text-center">
          <div className="text-xs text-diabla-muted">{t(lang, 'dashboard.ratingsToday')}</div>
          <div className="mt-1 text-xl font-semibold">47</div>
        </div>
        <div className="rounded-xl border border-diabla-outline/40 p-3 text-center">
          <div className="text-xs text-diabla-muted">{t(lang, 'dashboard.openFlags')}</div>
          <div className="mt-1 text-xl font-semibold">2</div>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-4 rounded-2xl border border-diabla-gold/35 bg-gradient-to-br from-diabla-gold/10 to-diabla-red/5 p-4">
        <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-diabla-gold">
          <Engelchen size={22} filled color="#141212" />
        </div>
        <div className="flex-1">
          <div className="text-sm font-bold">{t(lang, 'dashboard.employeeOfMonth')}</div>
          <div className="mt-0.5 text-xs text-diabla-muted">{t(lang, 'dashboard.employeeOfMonthSub')}</div>
        </div>
        <span className="flex-shrink-0 whitespace-nowrap rounded-full bg-diabla-gold px-3 py-1 text-xs font-semibold text-diabla-bg">
          {t(lang, 'dashboard.sentBadge')}
        </span>
      </div>

      <h2 className="mt-5 text-sm font-semibold text-diabla-muted">{t(lang, 'dashboard.openFlagsTitle')}</h2>
      <ul className="mt-2 space-y-2">
        <li className="rounded-xl border border-diabla-outline/40 p-3 text-sm">{t(lang, 'dashboard.flag1')}</li>
        <li className="rounded-xl border border-diabla-outline/40 p-3 text-sm">{t(lang, 'dashboard.flag2')}</li>
      </ul>
    </div>
  )
}
