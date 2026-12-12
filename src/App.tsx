import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import RequireAuth from './components/RequireAuth'
import Login from './pages/Login'
import Register from './pages/Register'
import PinLogin from './pages/PinLogin'
import Onboarding from './pages/Onboarding'
import Profil from './pages/Profil'
import AdminHome from './pages/AdminHome'
import AdminMitarbeiter from './pages/AdminMitarbeiter'
import AdminKategorien from './pages/AdminKategorien'
import AdminKriterien from './pages/AdminKriterien'
import AdminTische from './pages/AdminTische'
import AdminSchichten from './pages/AdminSchichten'
import AdminBezeichnungen from './pages/AdminBezeichnungen'
import Gaeste from './pages/Gaeste'
import GastProfil from './pages/GastProfil'
import Hilfe from './pages/Hilfe'
import NeueBewertung from './pages/NeueBewertung'
import Sprachnotiz from './pages/Sprachnotiz'
import Verlauf from './pages/Verlauf'
import GastCheck from './pages/GastCheck'
import Dashboard from './pages/Dashboard'
import BewertungDetail from './pages/BewertungDetail'
import Schichtuebergabe from './pages/Schichtuebergabe'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="relative min-h-screen overflow-x-hidden bg-diabla-bg text-diabla-ivory font-sans">
          {/* App-weiter Glow-Hintergrund: Teufelsrot oben links, Engelsgold oben rechts – auf jeder Seite sichtbar */}
          <div className="pointer-events-none fixed -left-24 -top-24 -z-10 h-72 w-72 rounded-full bg-diabla-red/25 blur-3xl" />
          <div className="pointer-events-none fixed -right-24 top-10 -z-10 h-72 w-72 rounded-full bg-diabla-gold/20 blur-3xl" />

          <Routes>
            <Route path="/" element={<Navigate to="/verlauf" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/pin" element={<PinLogin />} />
            <Route path="/onboarding" element={<Onboarding />} />

            <Route path="/profil" element={<RequireAuth><Profil /></RequireAuth>} />
            <Route path="/admin" element={<RequireAuth><AdminHome /></RequireAuth>} />
            <Route path="/admin/mitarbeiter" element={<RequireAuth><AdminMitarbeiter /></RequireAuth>} />
            <Route path="/admin/kategorien" element={<RequireAuth><AdminKategorien /></RequireAuth>} />
            <Route path="/admin/kriterien" element={<RequireAuth><AdminKriterien /></RequireAuth>} />
            <Route path="/admin/tische" element={<RequireAuth><AdminTische /></RequireAuth>} />
            <Route path="/admin/schichten" element={<RequireAuth><AdminSchichten /></RequireAuth>} />
            <Route path="/admin/bezeichnungen" element={<RequireAuth><AdminBezeichnungen /></RequireAuth>} />
            <Route path="/gaeste" element={<RequireAuth><Gaeste /></RequireAuth>} />
            <Route path="/gast/:id" element={<RequireAuth><GastProfil /></RequireAuth>} />
            <Route path="/hilfe" element={<RequireAuth><Hilfe /></RequireAuth>} />
            <Route path="/neue-bewertung" element={<RequireAuth><NeueBewertung /></RequireAuth>} />
            <Route path="/sprachnotiz" element={<RequireAuth><Sprachnotiz /></RequireAuth>} />
            <Route path="/verlauf" element={<RequireAuth><Verlauf /></RequireAuth>} />
            <Route path="/gast-check" element={<RequireAuth><GastCheck /></RequireAuth>} />
            <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
            <Route path="/bewertung/:id" element={<RequireAuth><BewertungDetail /></RequireAuth>} />
            <Route path="/schichtuebergabe" element={<RequireAuth><Schichtuebergabe /></RequireAuth>} />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  )
}
