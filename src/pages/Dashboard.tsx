import { Link } from 'react-router-dom'
import Diablito from '../components/icons/Diablito'
import Engelchen from '../components/icons/Engelchen'

export default function Dashboard() {
  return (
    <div className="mx-auto max-w-md p-5">
      <header className="flex items-center justify-between py-3">
        <h1 className="text-lg font-semibold">Dashboard</h1>
        <Link to="/verlauf" className="text-sm text-diabla-muted">Verlauf</Link>
      </header>

      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-xl border border-diabla-outline/40 p-3 text-center">
          <div className="flex items-center justify-center gap-1 text-xs text-diabla-muted">
            <Diablito size={14} /> Ø Gesamtstimmung
          </div>
          <div className="mt-1 text-xl font-semibold">3.2</div>
        </div>
        <div className="rounded-xl border border-diabla-outline/40 p-3 text-center">
          <div className="text-xs text-diabla-muted">Bewertungen heute</div>
          <div className="mt-1 text-xl font-semibold">47</div>
        </div>
        <div className="rounded-xl border border-diabla-outline/40 p-3 text-center">
          <div className="text-xs text-diabla-muted">Offene Flags</div>
          <div className="mt-1 text-xl font-semibold">2</div>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-4 rounded-2xl border border-diabla-gold/35 bg-gradient-to-br from-diabla-gold/10 to-diabla-red/5 p-4">
        <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-diabla-gold">
          <Engelchen size={22} filled className="[&_rect]:fill-diabla-bg [&_polygon]:fill-diabla-bg" />
        </div>
        <div className="flex-1">
          <div className="text-sm font-bold">🏆 Komplize des Monats: „Die Aufräumerin" (Tisch 3)</div>
          <div className="mt-0.5 text-xs text-diabla-muted">5 Engelchen Ø über 6 Besuche · Gutschein automatisch ausgestellt</div>
        </div>
        <span className="flex-shrink-0 whitespace-nowrap rounded-full bg-diabla-gold px-3 py-1 text-xs font-semibold text-diabla-bg">
          Gesendet ✓
        </span>
      </div>

      <h2 className="mt-5 text-sm font-semibold text-diabla-muted">Offene Flags zur Prüfung</h2>
      <ul className="mt-2 space-y-2">
        <li className="rounded-xl border border-diabla-outline/40 p-3 text-sm">Tisch 12 — Luis P. · wiederholtes Problemverhalten</li>
        <li className="rounded-xl border border-diabla-outline/40 p-3 text-sm">Tisch 9 — unbekannter Gast · Trinkgeld-Streit</li>
      </ul>
    </div>
  )
}
