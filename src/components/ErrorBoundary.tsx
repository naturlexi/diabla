import { Component, type ErrorInfo, type ReactNode } from 'react'
import { normalizeLang } from '../lib/i18n'

interface Props {
  children: ReactNode
}

interface State {
  error: Error | null
}

const MESSAGES = {
  de: {
    title: 'Etwas ist schiefgelaufen',
    body: 'Diabla ist auf einen unerwarteten Fehler gestoßen. Deine bisherigen Bewertungen und Daten sind davon nicht betroffen.',
    reload: 'Seite neu laden'
  },
  en: {
    title: 'Something went wrong',
    body: 'Diabla hit an unexpected error. Your existing ratings and data are not affected.',
    reload: 'Reload page'
  },
  es: {
    title: 'Algo salió mal',
    body: 'Diabla encontró un error inesperado. Tus valoraciones y datos existentes no se ven afectados.',
    reload: 'Recargar página'
  }
}

/**
 * App-weites Sicherheitsnetz: faengt Render-/Lifecycle-Fehler in der gesamten React-Baum-Tiefe ab,
 * damit ein Bug auf irgendeiner Seite nicht zu einem komplett weissen, toten Screen fuehrt (und das
 * Team dadurch z. B. mitten im Service nicht mehr an Verlauf/Neue-Bewertung herankommt). Bewusst als
 * Klassenkomponente: componentDidCatch/getDerivedStateFromError gibt es nur dort, nicht als Hook.
 * Faengt NICHT: Fehler in Event-Handlern (z. B. ein onClick, der wirft) und asynchrone Fehler ausserhalb
 * des Render-Zyklus – das ist eine React-Einschraenkung von Error Boundaries generell, keine Luecke hier.
 */
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // eslint-disable-next-line no-console
    console.error('ErrorBoundary hat einen Render-Fehler abgefangen:', error, info.componentStack)
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children

    const lang = normalizeLang(typeof navigator !== 'undefined' ? navigator.language?.slice(0, 2) : undefined)
    const t = MESSAGES[lang]

    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-diabla-bg px-6 text-center text-diabla-ivory">
        <div className="text-4xl">😈😇</div>
        <h1 className="text-xl font-semibold">{t.title}</h1>
        <p className="max-w-sm text-sm text-diabla-ivory/70">{t.body}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-2 rounded-full bg-diabla-gold px-5 py-2 text-sm font-medium text-diabla-bg"
        >
          {t.reload}
        </button>
      </div>
    )
  }
}
