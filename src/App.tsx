import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Profil from './pages/Profil'
import NeueBewertung from './pages/NeueBewertung'
import Sprachnotiz from './pages/Sprachnotiz'
import Verlauf from './pages/Verlauf'
import GastCheck from './pages/GastCheck'
import Dashboard from './pages/Dashboard'
import BewertungDetail from './pages/BewertungDetail'
import Schichtuebergabe from './pages/Schichtuebergabe'

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-diabla-bg text-diabla-ivory font-sans">
        <Routes>
          <Route path="/" element={<Navigate to="/verlauf" replace />} />
          <Route path="/profil" element={<Profil />} />
          <Route path="/neue-bewertung" element={<NeueBewertung />} />
          <Route path="/sprachnotiz" element={<Sprachnotiz />} />
          <Route path="/verlauf" element={<Verlauf />} />
          <Route path="/gast-check" element={<GastCheck />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/bewertung/:id" element={<BewertungDetail />} />
          <Route path="/schichtuebergabe" element={<Schichtuebergabe />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}
