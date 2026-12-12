export type Lang = 'de' | 'en' | 'es'

export const SUPPORTED_LANGS: Lang[] = ['de', 'en', 'es']

export function normalizeLang(value?: string | null): Lang {
  return (SUPPORTED_LANGS as string[]).includes(value ?? '') ? (value as Lang) : 'de'
}

const dict = {
  'rating.good': { de: 'Gut', en: 'Good', es: 'Bueno' },
  'rating.bad': { de: 'Schlecht', en: 'Bad', es: 'Malo' },

  'nav.schichtuebergabe': { de: 'Schichtübergabe', en: 'Shift handover', es: 'Relevo de turno' },
  'nav.neueBewertung': { de: 'Neue Bewertung', en: 'New rating', es: 'Nueva valoración' },

  'neueBewertung.title': { de: 'Neue Bewertung', en: 'New rating', es: 'Nueva valoración' },
  'neueBewertung.cancel': { de: 'Abbrechen', en: 'Cancel', es: 'Cancelar' },
  'neueBewertung.tablePlaceholder': { de: 'Tisch-Nr.', en: 'Table no.', es: 'N.º de mesa' },
  'neueBewertung.online': { de: 'Online', en: 'Online', es: 'En línea' },
  'neueBewertung.offline': { de: 'Offline', en: 'Offline', es: 'Sin conexión' },
  'neueBewertung.offlineHint': {
    de: '📴 Offline – wird lokal gespeichert und automatisch synchronisiert, sobald wieder Netz da ist.',
    en: '📴 Offline – saved locally and synced automatically once you’re back online.',
    es: '📴 Sin conexión – se guarda localmente y se sincroniza en cuanto vuelva la red.'
  },
  'neueBewertung.commentPlaceholder': { de: 'Kommentar (optional)', en: 'Comment (optional)', es: 'Comentario (opcional)' },
  'neueBewertung.save': { de: 'Bewertung speichern', en: 'Save rating', es: 'Guardar valoración' },
  'neueBewertung.saving': { de: 'Speichert …', en: 'Saving …', es: 'Guardando …' },
  'neueBewertung.loadingCategories': { de: 'Kategorien laden …', en: 'Loading categories …', es: 'Cargando categorías …' },
  'neueBewertung.toastEngel': {
    de: '😇 Volltreffer! Dieser Gast verdient einen Orden.',
    en: '😇 Bullseye! This guest deserves a medal.',
    es: '😇 ¡En el blanco! Este cliente merece una medalla.'
  },
  'neueBewertung.toastTeufel': {
    de: '😈 Teufelsmodus aktiviert! Durchatmen nicht vergessen.',
    en: '😈 Devil mode activated! Remember to breathe.',
    es: '😈 ¡Modo diablo activado! No olvides respirar hondo.'
  },
  'neueBewertung.saveError': {
    de: 'Bewertung konnte nicht gespeichert werden',
    en: 'Rating could not be saved',
    es: 'No se pudo guardar la valoración'
  },

  'onboarding.welcome': { de: 'Willkommen bei Diabla', en: 'Welcome to Diabla', es: 'Bienvenido a Diabla' },
  'onboarding.codeHint': {
    de: 'Gib den Betriebs-Code ein, den du von deiner Managerin / deinem Chef bekommen hast.',
    en: 'Enter the venue code you got from your manager.',
    es: 'Introduce el código del establecimiento que te dio tu encargado/a.'
  },
  'onboarding.codeNotFound': {
    de: 'Kein Betrieb mit diesem Code gefunden. Bitte beim Team erfragen.',
    en: 'No venue found for this code. Please check with your team.',
    es: 'No se encontró ningún establecimiento con este código. Consulta con tu equipo.'
  },
  'onboarding.checkError': { de: 'Fehler bei der Prüfung', en: 'Error checking the code', es: 'Error al comprobar el código' },
  'onboarding.next': { de: 'Weiter', en: 'Next', es: 'Siguiente' },
  'onboarding.checking': { de: 'Prüfe…', en: 'Checking…', es: 'Comprobando…' },
  'onboarding.venueLabel': { de: 'Betrieb', en: 'Venue', es: 'Local' },
  'onboarding.nameLabel': { de: 'Dein Name', en: 'Your name', es: 'Tu nombre' },
  'onboarding.roleLabel': { de: 'Rolle', en: 'Role', es: 'Rol' },
  'onboarding.languageLabel': { de: 'Sprache', en: 'Language', es: 'Idioma' },
  'onboarding.start': { de: 'Los geht’s', en: 'Let’s go', es: '¡Vamos!' },
  'onboarding.starting': { de: 'Einen Moment…', en: 'One moment…', es: 'Un momento…' },
  'onboarding.profileError': {
    de: 'Profil konnte nicht angelegt werden',
    en: 'Profile could not be created',
    es: 'No se pudo crear el perfil'
  },

  'profil.title': { de: 'Mein Profil', en: 'My profile', es: 'Mi perfil' },
  'profil.back': { de: 'Zurück', en: 'Back', es: 'Atrás' },
  'profil.fairnessHinweis': {
    de: 'Fairness-Hinweis: Auch dein eigenes Bewertungsverhalten wird auf Muster geprüft (z. B. immer gleiche Werte) — das schützt alle Gäste und Kolleg:innen gleichermaßen.',
    en: 'Fairness note: your own rating behavior is also checked for patterns (e.g. always the same values) — this protects guests and colleagues alike.',
    es: 'Nota de equidad: tu propio comportamiento al valorar también se revisa en busca de patrones (p. ej. siempre los mismos valores), lo que protege por igual a clientes y compañeros.'
  },
  'profil.name': { de: 'Name', en: 'Name', es: 'Nombre' },
  'profil.role': { de: 'Rolle', en: 'Role', es: 'Rol' },
  'profil.email': { de: 'E-Mail', en: 'Email', es: 'Correo electrónico' },
  'profil.language': { de: 'Sprache', en: 'Language', es: 'Idioma' },
  'profil.languageSaved': { de: 'Gespeichert', en: 'Saved', es: 'Guardado' },
  'profil.signOut': { de: 'Abmelden', en: 'Sign out', es: 'Cerrar sesión' }
} as const

export type TranslationKey = keyof typeof dict

export function t(lang: Lang, key: TranslationKey): string {
  return dict[key][lang] ?? dict[key].de
}

export const STAFF_ROLE_LABELS: Record<string, Record<Lang, string>> = {
  kellner: { de: 'Kellner:in', en: 'Server', es: 'Camarero/a' },
  barkeeper: { de: 'Barkeeper:in', en: 'Bartender', es: 'Barman/Barwoman' },
  host: { de: 'Host', en: 'Host', es: 'Anfitrión/a' },
  spueler: { de: 'Spüler:in', en: 'Dishwasher', es: 'Lavaplatos' },
  kuechenhilfe: { de: 'Küchenhilfe', en: 'Kitchen help', es: 'Ayudante de cocina' },
  koch: { de: 'Koch/Köchin', en: 'Cook', es: 'Cocinero/a' },
  sous_chef: { de: 'Sous-Chef', en: 'Sous chef', es: 'Sous chef' },
  kuechenchef: { de: 'Küchenchef:in', en: 'Head chef', es: 'Jefe/a de cocina' },
  schichtleiter: { de: 'Schichtleiter:in', en: 'Shift lead', es: 'Jefe/a de turno' },
  manager: { de: 'Manager:in', en: 'Manager', es: 'Gerente' },
  inhaber: { de: 'Inhaber:in', en: 'Owner', es: 'Propietario/a' },
  azubi: { de: 'Azubi', en: 'Trainee', es: 'Aprendiz' }
}

export function roleLabel(role: string, lang: Lang): string {
  return STAFF_ROLE_LABELS[role]?.[lang] ?? role
}

export const LANGUAGE_NAMES: Record<Lang, string> = { de: 'Deutsch', en: 'English', es: 'Español' }
