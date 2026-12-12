import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { detectLang, t } from '../lib/i18n'

export default function RequireAuth({ children }: { children: JSX.Element }) {
  const { session, profile, loading } = useAuth()

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center text-sm text-diabla-muted">{t(detectLang(), 'common.loading')}</div>
  }
  if (!session) {
    return <Navigate to="/login" replace />
  }
  if (!profile) {
    return <Navigate to="/onboarding" replace />
  }
  return children
}
