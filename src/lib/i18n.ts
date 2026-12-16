export type Lang = 'de' | 'en' | 'es'

export const SUPPORTED_LANGS: Lang[] = ['de', 'en', 'es']

export function normalizeLang(value?: string | null): Lang {
  return (SUPPORTED_LANGS as string[]).includes(value ?? '') ? (value as Lang) : 'en'
}

// --- Branchenneutrales Label-System: "Tisch"/"Schicht" sind pro Venue umbenennbar ---
// (ein Hotel nennt es vielleicht "Zimmer", ein Club "Loge", eine Küche "Station" usw.)

export interface TerminologyConfig {
  unit_singular: Record<Lang, string>
  unit_plural: Record<Lang, string>
  shift_singular: Record<Lang, string>
  shift_plural: Record<Lang, string>
}

export const DEFAULT_TERMINOLOGY: TerminologyConfig = {
  unit_singular: { de: 'Tisch', en: 'Table', es: 'Mesa' },
  unit_plural: { de: 'Tische', en: 'Tables', es: 'Mesas' },
  shift_singular: { de: 'Schicht', en: 'Shift', es: 'Turno' },
  shift_plural: { de: 'Schichten', en: 'Shifts', es: 'Turnos' }
}

function lcFirst(lang: Lang, word: string): string {
  // Deutsche Nomen bleiben großgeschrieben, EN/ES klein für natürlichen Satzbau.
  return lang === 'de' ? word : word.charAt(0).toLowerCase() + word.slice(1)
}

export const terminology = {
  tableNrPlaceholder(lang: Lang, tc: TerminologyConfig): string {
    const u = tc.unit_singular[lang]
    if (lang === 'de') return `${u}-Nr.`
    if (lang === 'es') return `N.º de ${lcFirst(lang, u)}`
    return `${u} no.`
  },
  tableSelectPlaceholder(lang: Lang, tc: TerminologyConfig): string {
    const u = tc.unit_singular[lang]
    if (lang === 'de') return `${u} wählen …`
    if (lang === 'es') return `Elegir ${lcFirst(lang, u)} …`
    return `Choose ${lcFirst(lang, u)} …`
  },
  noTable(lang: Lang, tc: TerminologyConfig): string {
    const u = tc.unit_singular[lang]
    if (lang === 'de') return `Ohne ${u}`
    if (lang === 'es') return `Sin ${lcFirst(lang, u)}`
    return `No ${lcFirst(lang, u)}`
  },
  tablesTitle(lang: Lang, tc: TerminologyConfig): string {
    const p = tc.unit_plural[lang]
    if (lang === 'de') return `${p} & Bereiche`
    if (lang === 'es') return `${p} y zonas`
    return `${p} & areas`
  },
  tablesAddButton(lang: Lang, tc: TerminologyConfig): string {
    return `+ ${tc.unit_singular[lang]}`
  },
  tablesLink(lang: Lang, tc: TerminologyConfig): string {
    const p = tc.unit_plural[lang]
    if (lang === 'de') return `${p} & Bereiche verwalten`
    if (lang === 'es') return `Gestionar ${lcFirst(lang, p)} y zonas`
    return `Manage ${lcFirst(lang, p)} & areas`
  },
  tablesNoneYet(lang: Lang, tc: TerminologyConfig): string {
    const p = lcFirst(lang, tc.unit_plural[lang])
    const singular = lcFirst(lang, tc.unit_singular[lang])
    if (lang === 'de') return `Noch keine ${tc.unit_plural[lang]} angelegt. Solange keine existieren, wird in „Neue Bewertung" ein freies Textfeld angezeigt.`
    if (lang === 'es') return `Aún no hay ${p}. Mientras no existan, "Nueva valoración" mostrará un campo de texto libre.`
    return `No ${p} yet. Until ${singular}s exist, "New rating" shows a free-text field instead.`
  },
  shiftSelectPlaceholder(lang: Lang, tc: TerminologyConfig): string {
    const s = tc.shift_singular[lang]
    if (lang === 'de') return `${s} wählen …`
    if (lang === 'es') return `Elegir ${lcFirst(lang, s)} …`
    return `Choose ${lcFirst(lang, s)} …`
  },
  shiftsTitle(lang: Lang, tc: TerminologyConfig): string {
    const p = tc.shift_plural[lang]
    if (lang === 'de') return `${p} & Öffnungszeiten`
    if (lang === 'es') return `${p} y horarios`
    return `${p} & opening hours`
  },
  shiftsUsesLabel(lang: Lang, tc: TerminologyConfig): string {
    const p = tc.shift_plural[lang]
    if (lang === 'de') return `${p} verwenden`
    if (lang === 'es') return `Usar ${lcFirst(lang, p)}`
    return `Use ${lcFirst(lang, p)}`
  },
  shiftsUsesHint(lang: Lang, tc: TerminologyConfig): string {
    const s = lcFirst(lang, tc.shift_singular[lang])
    if (lang === 'de') return `Wenn aus, wird bei neuen Bewertungen keine ${tc.shift_singular[lang]} abgefragt.`
    if (lang === 'es') return `Si está desactivado, las nuevas valoraciones no pedirán un ${s}.`
    return `If off, new ratings won’t ask for a ${s}.`
  },
  shiftsHeading(lang: Lang, tc: TerminologyConfig): string {
    return tc.shift_plural[lang]
  },
  shiftsAddButton(lang: Lang, tc: TerminologyConfig): string {
    return `+ ${tc.shift_singular[lang]}`
  },
  shiftScope(lang: Lang, tc: TerminologyConfig): string {
    const s = tc.shift_singular[lang]
    if (lang === 'de') return `Diese ${s}`
    if (lang === 'es') return `Este ${lcFirst(lang, s)}`
    return `This ${lcFirst(lang, s)}`
  },
  shiftLoading(lang: Lang, tc: TerminologyConfig): string {
    const s = tc.shift_singular[lang]
    if (lang === 'de') return `Werte ${s} aus …`
    if (lang === 'es') return `Analizando el ${lcFirst(lang, s)} …`
    return `Crunching ${lcFirst(lang, s)} data …`
  },
  shiftHighlightsTitle(lang: Lang, tc: TerminologyConfig): string {
    const s = tc.shift_singular[lang]
    if (lang === 'de') return `Highlights der ${s}`
    if (lang === 'es') return `Lo más destacado del ${lcFirst(lang, s)}`
    return `${s} highlights`
  }
}

const dict = {
  'rating.good': { de: 'Gut', en: 'Good', es: 'Bueno' },
  'rating.bad': { de: 'Schlecht', en: 'Bad', es: 'Malo' },

  'nav.schichtuebergabe': { de: 'Schichtübergabe', en: 'Shift handover', es: 'Relevo de turno' },
  'nav.neueBewertung': { de: 'Neue Bewertung', en: 'New rating', es: 'Nueva valoración' },
  'nav.gaeste': { de: 'Gäste', en: 'Guests', es: 'Clientes' },
  'nav.gastCheck': { de: 'Gast-Check', en: 'Guest check', es: 'Verificación de cliente' },
  'nav.hilfe': { de: 'Hilfe', en: 'Help', es: 'Ayuda' },
  'nav.profil': { de: 'Profil', en: 'Profile', es: 'Perfil' },

  'neueBewertung.title': { de: 'Neue Bewertung', en: 'New rating', es: 'Nueva valoración' },
  'neueBewertung.cancel': { de: 'Abbrechen', en: 'Cancel', es: 'Cancelar' },
  'neueBewertung.phoneLinkedHint': {
    de: '📞 Telefonnummer aus Gast-Check wird mit dieser Bewertung verknüpft.',
    en: '📞 Phone number from guest check will be linked to this rating.',
    es: '📞 El número de teléfono de la verificación se vinculará a esta valoración.'
  },
  'neueBewertung.tableFromQrHint': {
    de: '🔳 Tisch „{{table}}" wurde per QR-Code vorausgewählt.',
    en: '🔳 Table "{{table}}" was pre-selected via QR code.',
    es: '🔳 La mesa «{{table}}» se seleccionó automáticamente desde el código QR.'
  },
  'neueBewertung.audioLinkedButton': {
    de: '🎙️ Sprachnotiz angehängt — ersetzen',
    en: '🎙️ Voice note attached — replace',
    es: '🎙️ Nota de voz adjunta — reemplazar'
  },
  'neueBewertung.addAudioButton': {
    de: '🎙️ Sprachnotiz aufnehmen',
    en: '🎙️ Record voice note',
    es: '🎙️ Grabar nota de voz'
  },
  'neueBewertung.photoLinkedButton': {
    de: '📷 Foto angehängt — ersetzen',
    en: '📷 Photo attached — replace',
    es: '📷 Foto adjunta — reemplazar'
  },
  'neueBewertung.addPhotoButton': {
    de: '📷 Foto hinzufügen',
    en: '📷 Add photo',
    es: '📷 Añadir foto'
  },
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
  'profil.signOut': { de: 'Abmelden', en: 'Sign out', es: 'Cerrar sesión' },
  'profil.pushTitle': { de: 'Problemgast-Alarm', en: 'Problem-guest alerts', es: 'Alertas de huésped problemático' },
  'profil.pushHint': {
    de: 'Sofortige Benachrichtigung auf diesem Gerät, sobald ein Team-Mitglied einen Problemgast flaggt.',
    en: 'Instant notification on this device whenever a team member flags a problem guest.',
    es: 'Notificación instantánea en este dispositivo cuando alguien del equipo marque a un huésped problemático.'
  },
  'profil.pushEnable': { de: 'Aktivieren', en: 'Enable', es: 'Activar' },
  'profil.pushDisable': { de: 'Deaktivieren', en: 'Disable', es: 'Desactivar' },
  'profil.pushActive': { de: 'Aktiv auf diesem Gerät', en: 'Active on this device', es: 'Activo en este dispositivo' },
  'profil.pushDenied': {
    de: 'Benachrichtigungen sind für diese App im Browser blockiert. Bitte in den Browser-/System-Einstellungen erlauben.',
    en: 'Notifications are blocked for this app in the browser. Please allow them in your browser/system settings.',
    es: 'Las notificaciones están bloqueadas para esta app en el navegador. Actívalas en los ajustes del navegador/sistema.'
  },
  'profil.pushUnsupported': {
    de: 'Push-Benachrichtigungen werden auf diesem Gerät/Browser nicht unterstützt. Auf dem iPhone: App zum Home-Bildschirm hinzufügen (iOS 16.4+) und von dort öffnen.',
    en: 'Push notifications aren’t supported on this device/browser. On iPhone: add the app to your Home Screen (iOS 16.4+) and open it from there.',
    es: 'Las notificaciones push no son compatibles con este dispositivo/navegador. En iPhone: añade la app a la pantalla de inicio (iOS 16.4+) y ábrela desde ahí.'
  },
  'profil.pushError': { de: 'Konnte Push-Benachrichtigungen nicht aktivieren.', en: 'Could not enable push notifications.', es: 'No se pudieron activar las notificaciones push.' },

  'common.back': { de: 'Zurück', en: 'Back', es: 'Atrás' },
  'common.loading': { de: 'Lädt …', en: 'Loading …', es: 'Cargando …' },
  'common.today': { de: 'heute', en: 'today', es: 'hoy' },

  'nav.verlauf': { de: 'Verlauf', en: 'History', es: 'Historial' },

  'login.heroTagline': { de: 'Heiligenschein oder Hörner — jeder Gast bekommt sein Urteil.', en: 'Halo or horns — every guest gets judged.', es: 'Aureola o cuernos — cada huésped recibe su veredicto.' },
  'login.heroSubtitle': {
    de: 'Die Gästebewertungs-App fürs Service-Team: Traumgäste feiern, Problemgäste im Blick behalten — in Sekunden, direkt am Tisch.',
    en: 'The guest-rating app for hospitality teams: celebrate the dream guests, keep an eye on the nightmares — in seconds, right at the table.',
    es: 'La app de valoración de huéspedes para equipos de hostelería: celebra a los clientes soñados, vigila a los problemáticos — en segundos, en la misma mesa.'
  },
  'login.subtitle': { de: 'Melde dich mit deinem Team-Account an.', en: 'Sign in with your team account.', es: 'Inicia sesión con tu cuenta de equipo.' },
  'login.email': { de: 'E-Mail', en: 'Email', es: 'Correo electrónico' },
  'login.emailPlaceholder': { de: 'du@beispiel.com', en: 'you@example.com', es: 'tu@ejemplo.com' },
  'login.password': { de: 'Passwort', en: 'Password', es: 'Contraseña' },
  'login.submit': { de: 'Anmelden', en: 'Sign in', es: 'Iniciar sesión' },
  'login.submitting': { de: 'Einen Moment…', en: 'One moment…', es: 'Un momento…' },
  'login.noAccount': { de: 'Noch kein Konto?', en: 'No account yet?', es: '¿Aún no tienes cuenta?' },
  'login.registerLink': { de: 'Registrieren', en: 'Register', es: 'Regístrate' },
  'login.error': { de: 'Login fehlgeschlagen', en: 'Login failed', es: 'Error al iniciar sesión' },

  'register.title': { de: 'Konto erstellen', en: 'Create account', es: 'Crear cuenta' },
  'register.subtitle': { de: 'Im nächsten Schritt wählst du deinen Betrieb.', en: 'In the next step you’ll choose your venue.', es: 'En el siguiente paso eliges tu local.' },
  'register.submit': { de: 'Weiter', en: 'Next', es: 'Siguiente' },
  'register.error': { de: 'Registrierung fehlgeschlagen', en: 'Registration failed', es: 'No se pudo completar el registro' },
  'register.hasAccount': { de: 'Schon ein Konto?', en: 'Already have an account?', es: '¿Ya tienes una cuenta?' },
  'register.loginLink': { de: 'Anmelden', en: 'Sign in', es: 'Iniciar sesión' },
  'register.confirmTitle': { de: 'Fast geschafft', en: 'Almost there', es: 'Casi listo' },
  'register.confirmBody': {
    de: 'Wir haben dir eine Bestätigungs-E-Mail an {{email}} geschickt. Klick auf den Link darin und melde dich danach hier an.',
    en: 'We’ve sent a confirmation email to {{email}}. Click the link in it, then sign in here.',
    es: 'Te enviamos un correo de confirmación a {{email}}. Haz clic en el enlace y luego inicia sesión aquí.'
  },
  'register.confirmToLogin': { de: 'Zur Anmeldung', en: 'Go to sign-in', es: 'Ir a iniciar sesión' },

  'schicht.title': { de: 'Schichtübergabe', en: 'Shift handover', es: 'Relevo de turno' },
  'schicht.subtitle': { de: 'Spätschicht · heute 16:00–23:00', en: 'Evening shift · today 16:00–23:00', es: 'Turno de tarde · hoy 16:00–23:00' },
  'schicht.ratings': { de: 'Bewertungen', en: 'Ratings', es: 'Valoraciones' },
  'schicht.problemGuests': { de: 'Problemgäste', en: 'Problem guests', es: 'Clientes problemáticos' },
  'schicht.dreamGuest': { de: 'Traumgast', en: 'Dream guest', es: 'Cliente soñado' },
  'schicht.highlightsTitle': { de: 'Highlights der Schicht', en: 'Shift highlights', es: 'Lo más destacado del turno' },
  'schicht.confirmRead': { de: 'Als gelesen bestätigen', en: 'Mark as read', es: 'Confirmar lectura' },
  'schicht.ttsSummaryBase': {
    de: '{{count}} Bewertungen in dieser Schicht, davon {{problem}} herausfordernd und {{dream}} Traumgäste.',
    en: '{{count}} ratings this shift, including {{problem}} challenging and {{dream}} dream guests.',
    es: '{{count}} valoraciones en este turno, incluidas {{problem}} difíciles y {{dream}} clientes soñados.'
  },
  'schicht.ttsSummaryTables': { de: 'Im Blick behalten: {{tables}}.', en: 'Keep an eye on: {{tables}}.', es: 'Vigilar: {{tables}}.' },
  'schicht.ttsSummaryNone': { de: 'Keine Bewertungen in dieser Schicht.', en: 'No ratings this shift.', es: 'Sin valoraciones en este turno.' },
  'schicht.readAloud': { de: '🔊 Zusammenfassung vorlesen', en: '🔊 Read summary aloud', es: '🔊 Leer resumen en voz alta' },
  'schicht.stopReading': { de: '⏹ Stopp', en: '⏹ Stop', es: '⏹ Detener' },

  'gastcheck.title': { de: 'Gast-Check', en: 'Guest check', es: 'Verificación de cliente' },
  'gastcheck.intro': {
    de: 'Telefonnummer oder Reservierungsnamen eingeben, um zu sehen, ob dieser Gast schon bewertet wurde.',
    en: 'Enter a phone number or reservation name to see if this guest has already been rated.',
    es: 'Introduce un número de teléfono o el nombre de la reserva para ver si este cliente ya ha sido valorado.'
  },
  'gastcheck.check': { de: 'Prüfen', en: 'Check', es: 'Comprobar' },
  'gastcheck.alsoRatedBy': {
    de: '👥 Auch bewertet von {{name}} — verknüpfte Perspektive, kein Duplikat',
    en: '👥 Also rated by {{name}} — linked perspective, not a duplicate',
    es: '👥 También valorado por {{name}} — perspectiva vinculada, no es un duplicado'
  },
  'gastcheck.notFound': {
    de: 'Noch keine Bewertung zu diesem Gast gefunden.',
    en: 'No rating found for this guest yet.',
    es: 'Aún no se encontró ninguna valoración para este cliente.'
  },
  'gastcheck.alsoRatedByMore': {
    de: '+ {{count}} weitere Einträge',
    en: '+ {{count}} more entries',
    es: '+ {{count}} entradas más'
  },
  'gastcheck.checking': { de: 'Prüfe …', en: 'Checking …', es: 'Comprobando …' },
  'gastcheck.tooShort': {
    de: 'Mindestens 4 Ziffern eingeben, um zu prüfen.',
    en: 'Enter at least 4 digits to check.',
    es: 'Introduce al menos 4 dígitos para comprobar.'
  },
  'gastcheck.checkError': {
    de: 'Prüfung fehlgeschlagen',
    en: 'Check failed',
    es: 'La comprobación falló'
  },
  'gastcheck.continueButton': {
    de: 'Weiter zu „Neue Bewertung"',
    en: 'Continue to new rating',
    es: 'Continuar a nueva valoración'
  },

  'sprachnotiz.title': { de: 'Sprachnotiz', en: 'Voice note', es: 'Nota de voz' },
  'sprachnotiz.intro': {
    de: 'Statt zu tippen: kurz einsprechen, was an diesem Gast besonders war.',
    en: 'Instead of typing: quickly say what stood out about this guest.',
    es: 'En lugar de escribir: graba brevemente qué fue especial de este cliente.'
  },
  'sprachnotiz.start': { de: 'Aufnahme starten', en: 'Start recording', es: 'Iniciar grabación' },
  'sprachnotiz.stop': { de: 'Aufnahme stoppen', en: 'Stop recording', es: 'Detener grabación' },
  'sprachnotiz.attach': { de: 'An Bewertung anhängen', en: 'Attach to rating', es: 'Adjuntar a la valoración' },
  'sprachnotiz.uploading': { de: 'Wird hochgeladen …', en: 'Uploading …', es: 'Subiendo …' },
  'sprachnotiz.rerecord': { de: 'Neu aufnehmen', en: 'Re-record', es: 'Grabar de nuevo' },
  'sprachnotiz.permissionError': {
    de: 'Mikrofon-Zugriff nicht möglich. Bitte in den Browser-/App-Einstellungen erlauben.',
    en: 'Could not access the microphone. Please allow it in your browser/app settings.',
    es: 'No se pudo acceder al micrófono. Permítelo en los ajustes del navegador/app.'
  },
  'sprachnotiz.uploadError': {
    de: 'Hochladen fehlgeschlagen',
    en: 'Upload failed',
    es: 'Error al subir'
  },

  'foto.title': { de: 'Foto', en: 'Photo', es: 'Foto' },
  'foto.intro': {
    de: 'Ein Foto sagt mehr als Worte: kaputtes Geschirr, überfüllter Eingang, besonderer Anlass — was auch immer wichtig war.',
    en: 'A picture says more than words: broken dishware, a crowded entrance, a special occasion — whatever mattered.',
    es: 'Una foto dice más que palabras: vajilla rota, entrada abarrotada, una ocasión especial — lo que haya sido importante.'
  },
  'foto.takeButton': { de: 'Foto aufnehmen', en: 'Take photo', es: 'Tomar foto' },
  'foto.retake': { de: 'Neu aufnehmen', en: 'Retake', es: 'Tomar de nuevo' },
  'foto.attach': { de: 'An Bewertung anhängen', en: 'Attach to rating', es: 'Adjuntar a la valoración' },
  'foto.uploading': { de: 'Wird hochgeladen …', en: 'Uploading …', es: 'Subiendo …' },
  'foto.processError': {
    de: 'Foto konnte nicht verarbeitet werden. Bitte ein anderes versuchen.',
    en: 'Could not process the photo. Please try a different one.',
    es: 'No se pudo procesar la foto. Prueba con otra.'
  },
  'foto.uploadError': {
    de: 'Hochladen fehlgeschlagen',
    en: 'Upload failed',
    es: 'Error al subir'
  },

  'dashboard.avgMood': { de: 'Ø Gesamtstimmung', en: 'Avg. overall mood', es: 'Ánimo medio general' },
  'dashboard.ratingsToday': { de: 'Bewertungen heute', en: 'Ratings today', es: 'Valoraciones hoy' },
  'dashboard.openFlags': { de: 'Offene Flags', en: 'Open flags', es: 'Alertas abiertas' },
  'dashboard.guestOfMonth': {
    de: '🏆 Komplize des Monats: „{{name}}"',
    en: '🏆 Accomplice of the month: “{{name}}”',
    es: '🏆 Cómplice del mes: «{{name}}»'
  },
  'dashboard.guestOfMonthSub': {
    de: '{{avg}} Engelchen Ø über {{visits}} Besuche',
    en: '{{avg}} angels avg. over {{visits}} visits',
    es: '{{avg}} ángeles de media en {{visits}} visitas'
  },
  'dashboard.noGuestOfMonth': {
    de: 'Noch kein Komplize des Monats – es fehlen noch ein paar Engelchen-Bewertungen.',
    en: 'No accomplice of the month yet – needs a few more angel ratings first.',
    es: 'Aún no hay cómplice del mes – hacen falta más valoraciones de ángeles.'
  },
  'dashboard.openFlagsTitle': { de: 'Offene Flags zur Prüfung', en: 'Open flags to review', es: 'Alertas abiertas para revisar' },
  'dashboard.openFlagsEmpty': {
    de: 'Keine offenen Flags heute – ruhiger Tag.',
    en: 'No open flags today – a quiet day.',
    es: 'Sin alertas abiertas hoy – un día tranquilo.'
  },

  'verlauf.empty': { de: 'Noch keine Bewertungen. Leg mit „+“ los.', en: 'No ratings yet. Tap “+” to start.', es: 'Aún no hay valoraciones. Toca «+» para empezar.' },
  'verlauf.noTable': { de: 'Ohne Tisch', en: 'No table', es: 'Sin mesa' },
  'verlauf.loadError': {
    de: 'Verlauf konnte nicht geladen werden',
    en: 'History could not be loaded',
    es: 'No se pudo cargar el historial'
  },
  'verlauf.pendingSync': {
    de: '{{count}} Bewertung(en) warten auf Synchronisierung',
    en: '{{count}} rating(s) waiting to sync',
    es: '{{count}} valoración(es) esperando sincronizarse'
  },
  'verlauf.syncNow': { de: 'Jetzt senden', en: 'Sync now', es: 'Sincronizar ahora' },
  'verlauf.syncing': { de: 'Sendet …', en: 'Syncing …', es: 'Sincronizando …' },
  'verlauf.gastCheckCtaTitle': { de: 'Gast schon bekannt?', en: 'Guest already known?', es: '¿Cliente ya conocido?' },
  'verlauf.gastCheckCtaHint': {
    de: 'Vor der Bewertung kurz die Telefonnummer prüfen',
    en: 'Check the phone number before rating',
    es: 'Comprueba el número antes de valorar'
  },

  'bewertungDetail.title': { de: 'Bewertung', en: 'Rating', es: 'Valoración' },
  'bewertungDetail.notFound': { de: 'Nicht gefunden.', en: 'Not found.', es: 'No encontrado.' },
  'bewertungDetail.noScores': {
    de: 'Keine Kategorie-Bewertungen erfasst.',
    en: 'No category ratings recorded.',
    es: 'No se registraron valoraciones por categoría.'
  },
  'bewertungDetail.by': { de: 'von {{name}}', en: 'by {{name}}', es: 'de {{name}}' },
  'bewertungDetail.loadError': {
    de: 'Bewertung konnte nicht geladen werden',
    en: 'Rating could not be loaded',
    es: 'No se pudo cargar la valoración'
  },
  'bewertungDetail.flagProblem': { de: '😈 Herausfordernde Begegnung – zur Einordnung markiert', en: '😈 Challenging encounter – flagged for context', es: '😈 Encuentro difícil – marcado para contexto' },
  'bewertungDetail.flagSuper': { de: '😇 Als Traumgast geflaggt', en: '😇 Flagged as dream guest', es: '😇 Marcado como cliente soñado' },
  'bewertungDetail.flagStatus.offen': { de: 'offen', en: 'open', es: 'abierto' },
  'bewertungDetail.flagStatus.unauffaellig': { de: 'unauffällig eingestuft', en: 'marked as no action needed', es: 'marcado como sin incidencia' },
  'bewertungDetail.flagStatus.eskaliert': { de: 'eskaliert', en: 'escalated', es: 'escalado' },
  'bewertungDetail.resolveUnauffaellig': { de: 'Als unauffällig einstufen', en: 'Mark as no action needed', es: 'Marcar sin incidencia' },
  'bewertungDetail.resolveEskaliert': { de: 'Eskalieren', en: 'Escalate', es: 'Escalar' },
  'bewertungDetail.resolving': { de: 'Wird gespeichert …', en: 'Saving …', es: 'Guardando …' },
  'bewertungDetail.flagUpdateError': { de: 'Status konnte nicht geändert werden', en: 'Could not update status', es: 'No se pudo actualizar el estado' },
  'bewertungDetail.selfCorrect': { de: '↩︎ War ein Fehlgriff – zurücknehmen', en: '↩︎ Was a mistake – undo', es: '↩︎ Fue un error – deshacer' },
  'bewertungDetail.selfCorrectHint': {
    de: 'Du kannst dein eigenes Flag innerhalb von 15 Minuten direkt zurücknehmen.',
    en: 'You can undo your own flag yourself within 15 minutes.',
    es: 'Puedes deshacer tu propia marca tú mismo/a dentro de los primeros 15 minutos.'
  },

  'profil.adminLink': { de: 'Mitarbeiter verwalten', en: 'Manage staff', es: 'Gestionar personal' },

  'admin.title': { de: 'Mitarbeiter', en: 'Staff', es: 'Personal' },
  'admin.add': { de: '+ Mitarbeiter', en: '+ Staff', es: '+ Personal' },
  'admin.addTitle': { de: 'Neuer Mitarbeiter', en: 'New staff member', es: 'Nuevo miembro del personal' },
  'admin.nameLabel': { de: 'Name', en: 'Name', es: 'Nombre' },
  'admin.roleLabel': { de: 'Rolle', en: 'Role', es: 'Rol' },
  'admin.departmentLabel': { de: 'Abteilung', en: 'Department', es: 'Departamento' },
  'admin.departmentHint': {
    de: 'Optional, nur für größere Betriebe mit getrennten Bereichen relevant.',
    en: 'Optional, only relevant for larger properties with separate areas.',
    es: 'Opcional, solo relevante para propiedades grandes con áreas separadas.'
  },
  'department.none': { de: 'Keine Einschränkung', en: 'No restriction', es: 'Sin restricción' },
  'demo.badge': { de: 'Demo', en: 'Demo', es: 'Demo' },
  'admin.languageLabel': { de: 'Sprache', en: 'Language', es: 'Idioma' },
  'admin.create': { de: 'Anlegen', en: 'Create', es: 'Crear' },
  'admin.creating': { de: 'Lege an …', en: 'Creating …', es: 'Creando …' },
  'admin.cancel': { de: 'Abbrechen', en: 'Cancel', es: 'Cancelar' },
  'admin.pinCreatedTitle': { de: 'PIN erzeugt', en: 'PIN created', es: 'PIN creado' },
  'admin.pinCreatedHint': {
    de: 'Jetzt notieren und an {{name}} weitergeben — wird nicht wieder angezeigt.',
    en: 'Write it down now and give it to {{name}} — it won’t be shown again.',
    es: 'Anótalo ahora y entrégaselo a {{name}} — no volverá a mostrarse.'
  },
  'admin.close': { de: 'Schließen', en: 'Close', es: 'Cerrar' },
  'admin.resetPin': { de: 'PIN zurücksetzen', en: 'Reset PIN', es: 'Restablecer PIN' },
  'admin.deactivate': { de: 'Deaktivieren', en: 'Deactivate', es: 'Desactivar' },
  'admin.reactivate': { de: 'Reaktivieren', en: 'Reactivate', es: 'Reactivar' },
  'admin.inactiveBadge': { de: 'inaktiv', en: 'inactive', es: 'inactivo' },
  'admin.emailLoginBadge': { de: 'E-Mail-Login', en: 'Email login', es: 'Acceso por correo' },
  'admin.noAccess': {
    de: 'Dieser Bereich ist nur für Manager und Inhaber.',
    en: 'This area is for managers and owners only.',
    es: 'Esta sección es solo para gerentes y propietarios.'
  },
  'admin.loadError': { de: 'Mitarbeiter konnten nicht geladen werden', en: 'Staff could not be loaded', es: 'No se pudo cargar el personal' },
  'admin.actionError': { de: 'Aktion fehlgeschlagen', en: 'Action failed', es: 'La acción falló' },

  'pinLogin.title': { de: 'Mitarbeiter-Login', en: 'Staff login', es: 'Acceso del personal' },
  'pinLogin.codeHint': {
    de: 'Betriebs-Code eingeben, um deinen Namen auszuwählen.',
    en: 'Enter the venue code to select your name.',
    es: 'Introduce el código del local para seleccionar tu nombre.'
  },
  'pinLogin.codeNotFound': {
    de: 'Kein Betrieb mit diesem Code gefunden.',
    en: 'No venue found for this code.',
    es: 'No se encontró ningún local con este código.'
  },
  'pinLogin.chooseName': { de: 'Wer bist du?', en: 'Who are you?', es: '¿Quién eres?' },
  'pinLogin.enterPin': { de: 'PIN für {{name}}', en: 'PIN for {{name}}', es: 'PIN para {{name}}' },
  'pinLogin.wrongPin': { de: 'PIN falsch', en: 'Wrong PIN', es: 'PIN incorrecto' },
  'pinLogin.back': { de: '← Zurück', en: '← Back', es: '← Atrás' },
  'pinLogin.useEmailInstead': { de: 'Admin-Login mit E-Mail', en: 'Admin login with email', es: 'Acceso de administrador por correo' },

  'profil.categoriesLink': { de: 'Kategorien & Tags verwalten', en: 'Manage categories & tags', es: 'Gestionar categorías y etiquetas' },
  'categories.title': { de: 'Kategorien & Tags', en: 'Categories & tags', es: 'Categorías y etiquetas' },
  'categories.categoriesHeading': { de: 'Bewertungs-Kategorien', en: 'Rating categories', es: 'Categorías de valoración' },
  'categories.tagsHeading': { de: 'Tags', en: 'Tags', es: 'Etiquetas' },
  'categories.add': { de: '+ Kategorie', en: '+ Category', es: '+ Categoría' },
  'categories.addTag': { de: '+ Tag', en: '+ Tag', es: '+ Etiqueta' },
  'categories.labelDe': { de: 'Deutsch', en: 'German', es: 'Alemán' },
  'categories.labelEn': { de: 'Englisch', en: 'English', es: 'Inglés' },
  'categories.labelEs': { de: 'Spanisch', en: 'Spanish', es: 'Español' },
  'categories.create': { de: 'Anlegen', en: 'Create', es: 'Crear' },
  'categories.creating': { de: 'Lege an …', en: 'Creating …', es: 'Creando …' },
  'categories.cancel': { de: 'Abbrechen', en: 'Cancel', es: 'Cancelar' },
  'categories.deactivate': { de: 'Deaktivieren', en: 'Deactivate', es: 'Desactivar' },
  'categories.reactivate': { de: 'Reaktivieren', en: 'Reactivate', es: 'Reactivar' },
  'categories.inactiveBadge': { de: 'inaktiv', en: 'inactive', es: 'inactivo' },
  'categories.moveUp': { de: '↑', en: '↑', es: '↑' },
  'categories.moveDown': { de: '↓', en: '↓', es: '↓' },
  'categories.save': { de: 'Speichern', en: 'Save', es: 'Guardar' },
  'categories.edit': { de: 'Bearbeiten', en: 'Edit', es: 'Editar' },
  'categories.noAccess': {
    de: 'Dieser Bereich ist nur für Manager und Inhaber.',
    en: 'This area is for managers and owners only.',
    es: 'Esta sección es solo para gerentes y propietarios.'
  },
  'categories.loadError': { de: 'Konnte nicht geladen werden', en: 'Could not be loaded', es: 'No se pudo cargar' },
  'categories.actionError': { de: 'Aktion fehlgeschlagen', en: 'Action failed', es: 'La acción falló' },

  'profil.tablesLink': { de: 'Tische & Bereiche verwalten', en: 'Manage tables & areas', es: 'Gestionar mesas y zonas' },
  'profil.shiftsLink': { de: 'Schichten & Öffnungszeiten', en: 'Shifts & opening hours', es: 'Turnos y horarios' },

  'tables.title': { de: 'Tische & Bereiche', en: 'Tables & areas', es: 'Mesas y zonas' },
  'tables.add': { de: '+ Tisch', en: '+ Table', es: '+ Mesa' },
  'tables.name': { de: 'Name (z. B. Bar 4)', en: 'Name (e.g. Bar 4)', es: 'Nombre (p. ej. Bar 4)' },
  'tables.area': { de: 'Bereich (optional, z. B. Innen, Terrasse)', en: 'Area (optional, e.g. Indoor, Terrace)', es: 'Zona (opcional, p. ej. Interior, Terraza)' },
  'tables.seats': { de: 'Sitzplätze (optional)', en: 'Seats (optional)', es: 'Asientos (opcional)' },
  'tables.noneYet': {
    de: 'Noch keine Tische angelegt. Solange keine Tische existieren, wird in „Neue Bewertung" ein freies Textfeld angezeigt.',
    en: 'No tables yet. Until tables exist, "New rating" shows a free-text field instead.',
    es: 'Aún no hay mesas. Mientras no existan mesas, "Nueva valoración" mostrará un campo de texto libre.'
  },
  'tables.qrButton': { de: 'QR-Code', en: 'QR code', es: 'Código QR' },
  'tables.qrHint': {
    de: 'Ausdrucken und an den Tisch kleben/stellen: Scan öffnet „Neue Bewertung" mit vorbelegtem Tisch (Login bleibt nötig).',
    en: 'Print and place at the table: scanning opens "New rating" with the table pre-filled (staff login still required).',
    es: 'Imprime y colócalo en la mesa: al escanear se abre "Nueva valoración" con la mesa ya seleccionada (sigue requiriendo inicio de sesión).'
  },
  'tables.qrDownload': { de: 'Herunterladen', en: 'Download', es: 'Descargar' },
  'tables.qrError': { de: 'QR-Code konnte nicht erzeugt werden', en: 'Could not generate QR code', es: 'No se pudo generar el código QR' },

  'shifts.title': { de: 'Schichten & Öffnungszeiten', en: 'Shifts & opening hours', es: 'Turnos y horarios' },
  'shifts.usesShifts': { de: 'Schichten verwenden', en: 'Use shifts', es: 'Usar turnos' },
  'shifts.usesShiftsHint': {
    de: 'Wenn aus, wird bei neuen Bewertungen keine Schicht abgefragt.',
    en: 'If off, new ratings won’t ask for a shift.',
    es: 'Si está desactivado, las nuevas valoraciones no pedirán un turno.'
  },
  'shifts.heading': { de: 'Schichten', en: 'Shifts', es: 'Turnos' },
  'shifts.add': { de: '+ Schicht', en: '+ Shift', es: '+ Turno' },
  'shifts.name': { de: 'Name (z. B. Frühschicht)', en: 'Name (e.g. Morning shift)', es: 'Nombre (p. ej. Turno mañana)' },
  'shifts.start': { de: 'Beginn', en: 'Start', es: 'Inicio' },
  'shifts.end': { de: 'Ende', en: 'End', es: 'Fin' },
  'shifts.openingHeading': { de: 'Öffnungszeiten', en: 'Opening hours', es: 'Horarios de apertura' },
  'shifts.closed': { de: 'Geschlossen', en: 'Closed', es: 'Cerrado' },
  'shifts.weekday.0': { de: 'Sonntag', en: 'Sunday', es: 'Domingo' },
  'shifts.weekday.1': { de: 'Montag', en: 'Monday', es: 'Lunes' },
  'shifts.weekday.2': { de: 'Dienstag', en: 'Tuesday', es: 'Martes' },
  'shifts.weekday.3': { de: 'Mittwoch', en: 'Wednesday', es: 'Miércoles' },
  'shifts.weekday.4': { de: 'Donnerstag', en: 'Thursday', es: 'Jueves' },
  'shifts.weekday.5': { de: 'Freitag', en: 'Friday', es: 'Viernes' },
  'shifts.weekday.6': { de: 'Samstag', en: 'Saturday', es: 'Sábado' },

  'neueBewertung.tableSelectPlaceholder': { de: 'Tisch wählen …', en: 'Choose table …', es: 'Elegir mesa …' },
  'neueBewertung.shiftSelectPlaceholder': { de: 'Schicht wählen …', en: 'Choose shift …', es: 'Elegir turno …' },

  'scoring.heading': { de: 'Problemgast- & Traumgast-Kriterien', en: 'Problem-guest & dream-guest criteria', es: 'Criterios de cliente problemático y soñado' },
  'scoring.hint': {
    de: 'Legt fest, wann eine Bewertung automatisch als Problemfall oder Traumgast gilt (z. B. in der Schichtübergabe).',
    en: 'Decides when a rating automatically counts as a problem case or a dream guest (e.g. in the shift handover).',
    es: 'Decide cuándo una valoración cuenta automáticamente como problema o cliente soñado (p. ej. en el relevo de turno).'
  },
  'scoring.problemHeading': { de: '😈 Problemgast wenn …', en: '😈 Problem guest when …', es: '😈 Cliente problemático cuando …' },
  'scoring.superHeading': { de: '😇 Traumgast wenn …', en: '😇 Dream guest when …', es: '😇 Cliente soñado cuando …' },
  'scoring.magnitudeLabel': { de: 'mindestens Stufe', en: 'at least level', es: 'al menos nivel' },
  'scoring.minCategoriesLabel': { de: 'in mindestens … Kategorie(n)', en: 'in at least … categor(y/ies)', es: 'en al menos … categoría(s)' },
  'scoring.save': { de: 'Kriterien speichern', en: 'Save criteria', es: 'Guardar criterios' },
  'scoring.saving': { de: 'Speichert …', en: 'Saving …', es: 'Guardando …' },
  'scoring.saved': { de: 'Gespeichert ✓', en: 'Saved ✓', es: 'Guardado ✓' },

  'schicht.loading': { de: 'Werte Schicht aus …', en: 'Crunching shift data …', es: 'Analizando el turno …' },
  'schicht.noRatings': {
    de: 'Noch keine Bewertungen in diesem Zeitraum. Ruhig hier, der Teufel schläft.',
    en: 'No ratings yet in this window. Quiet — the devil is napping.',
    es: 'Aún no hay valoraciones en este periodo. Tranquilo, el diablo está durmiendo.'
  },
  'schicht.noHighlights': { de: 'Keine besonderen Vorkommnisse.', en: 'Nothing noteworthy yet.', es: 'Nada destacable todavía.' },
  'schicht.scopeShift': { de: 'Diese Schicht', en: 'This shift', es: 'Este turno' },
  'schicht.scopeToday': { de: 'Heute', en: 'Today', es: 'Hoy' },

  'neueBewertung.guestLabel': { de: 'Gast *', en: 'Guest *', es: 'Cliente *' },
  'neueBewertung.guestSearchPlaceholder': { de: 'Name oder Spitzname suchen …', en: 'Search name or nickname …', es: 'Buscar nombre o apodo …' },
  'neueBewertung.guestSearchPlaceholderNoPhone': {
    de: 'Name, Spitzname oder Merkmal suchen/eingeben …',
    en: 'Search or enter name, nickname or distinguishing feature …',
    es: 'Buscar o indicar nombre, apodo o rasgo distintivo …'
  },
  'neueBewertung.noPhoneGuestHint': {
    de: 'Kein Telefon angegeben: Trag wenigstens ein kurzes Merkmal ein (z. B. „rote Jacke, laute Gruppe"), damit du diesen Gast beim nächsten Mal wiedererkennst.',
    en: 'No phone given: jot down at least a short distinguishing feature (e.g. "red jacket, loud group") so you can recognize this guest next time.',
    es: 'Sin teléfono: anota al menos un rasgo distintivo breve (p. ej. "chaqueta roja, grupo ruidoso") para reconocer a este cliente la próxima vez.'
  },
  'neueBewertung.guestRequiredHint': {
    de: 'Pflichtfeld: ohne Gast (mind. Name, Spitzname oder ein Erkennungsmerkmal) lässt sich die Bewertung später niemandem zuordnen.',
    en: 'Required: without a guest (at least a name, nickname or distinguishing feature), this rating can\'t be matched to anyone later.',
    es: 'Obligatorio: sin un cliente (al menos nombre, apodo o un rasgo distintivo), esta valoración no se podrá asociar a nadie después.'
  },
  'neueBewertung.guestRequiredToSave': {
    de: 'Bitte zuerst einen Gast auswählen oder anlegen, um zu speichern.',
    en: 'Please select or create a guest first to save.',
    es: 'Selecciona o crea un cliente antes de guardar.'
  },
  'neueBewertung.guestNewButton': { de: '+ Neuer Gast', en: '+ New guest', es: '+ Nuevo cliente' },
  'neueBewertung.guestClear': { de: 'Entfernen', en: 'Remove', es: 'Quitar' },
  'neueBewertung.guestNameInput': { de: 'Name (optional)', en: 'Name (optional)', es: 'Nombre (opcional)' },
  'neueBewertung.guestNicknameInput': { de: 'Spitzname (optional)', en: 'Nickname (optional)', es: 'Apodo (opcional)' },
  'neueBewertung.guestDescriptionInput': {
    de: 'Beschreibung (z. B. Aussehen, Vorlieben, letzte Episode …)',
    en: 'Description (e.g. looks, preferences, last incident …)',
    es: 'Descripción (p. ej. aspecto, preferencias, último incidente …)'
  },
  'neueBewertung.guestCreateButton': { de: 'Anlegen & auswählen', en: 'Create & select', es: 'Crear y seleccionar' },
  'neueBewertung.guestNoResults': { de: 'Keine Treffer', en: 'No matches', es: 'Sin resultados' },

  'guests.title': { de: 'Gäste', en: 'Guests', es: 'Clientes' },
  'guests.searchPlaceholder': { de: 'Gast suchen …', en: 'Search guests …', es: 'Buscar cliente …' },
  'guests.noneYet': {
    de: 'Noch keine Gästeprofile. Lege beim nächsten „Neue Bewertung" einfach einen an.',
    en: 'No guest profiles yet. Create one next time you add a rating.',
    es: 'Aún no hay perfiles de cliente. Crea uno la próxima vez que añadas una valoración.'
  },
  'guests.noDescription': { de: 'Noch keine Beschreibung', en: 'No description yet', es: 'Sin descripción aún' },
  'guests.privacyHint': {
    de: '🔒 Nur fürs Team sichtbar – nie öffentlich. Bitte nur sachliche, dienstliche Notizen eintragen.',
    en: '🔒 Visible to your team only – never public. Please keep notes factual and work-related.',
    es: '🔒 Visible solo para el equipo – nunca público. Anota solo notas objetivas y de servicio.'
  },

  'guestProfil.title': { de: 'Gästeprofil', en: 'Guest profile', es: 'Perfil de cliente' },
  'guestProfil.unnamed': { de: 'Unbenannter Gast', en: 'Unnamed guest', es: 'Cliente sin nombre' },
  'guestProfil.nameLabel': { de: 'Name', en: 'Name', es: 'Nombre' },
  'guestProfil.nicknameLabel': { de: 'Spitzname', en: 'Nickname', es: 'Apodo' },
  'guestProfil.descriptionLabel': { de: 'Beschreibung', en: 'Description', es: 'Descripción' },
  'guestProfil.save': { de: 'Speichern', en: 'Save', es: 'Guardar' },
  'guestProfil.saved': { de: 'Gespeichert ✓', en: 'Saved ✓', es: 'Guardado ✓' },
  'guestProfil.historyHeading': { de: 'Bewertungshistorie', en: 'Rating history', es: 'Historial de valoraciones' },
  'guestProfil.noRatings': { de: 'Noch keine Bewertungen für diesen Gast.', en: 'No ratings for this guest yet.', es: 'Aún no hay valoraciones para este cliente.' },
  'guestProfil.deactivate': { de: 'Gast archivieren', en: 'Archive guest', es: 'Archivar cliente' },
  'guestProfil.notFound': { de: 'Gast nicht gefunden.', en: 'Guest not found.', es: 'Cliente no encontrado.' },
  'guestProfil.reactivate': { de: 'Gast reaktivieren', en: 'Reactivate guest', es: 'Reactivar cliente' },
  'guestProfil.archivedBadge': { de: 'archiviert', en: 'archived', es: 'archivado' },
  'guestProfil.deleteButton': { de: '🗑️ Gast endgültig löschen', en: '🗑️ Delete guest permanently', es: '🗑️ Eliminar cliente definitivamente' },
  'guestProfil.deleteConfirmTitle': { de: 'Gast wirklich endgültig löschen?', en: 'Really delete this guest permanently?', es: '¿Eliminar este cliente definitivamente?' },
  'guestProfil.deleteConfirmBody': {
    de: 'Name, Spitzname und Beschreibung werden unwiderruflich entfernt. Die {{count}} zugehörigen Bewertungen bleiben als anonyme Datenpunkte erhalten (ohne Gastbezug), damit Auswertungen nicht verfälscht werden. Das lässt sich nicht rückgängig machen.',
    en: 'Name, nickname and description are permanently removed. The {{count}} associated ratings remain as anonymous data points (with no guest link) so analytics stay accurate. This cannot be undone.',
    es: 'El nombre, apodo y descripción se eliminan de forma permanente. Las {{count}} valoraciones asociadas se conservan como datos anónimos (sin vínculo al cliente) para no distorsionar los análisis. Esto no se puede deshacer.'
  },
  'guestProfil.deleteConfirmButton': { de: 'Ja, endgültig löschen', en: 'Yes, delete permanently', es: 'Sí, eliminar definitivamente' },
  'guestProfil.deleteError': { de: 'Löschen fehlgeschlagen', en: 'Delete failed', es: 'Error al eliminar' },
  'guestProfil.adminOnlyHint': {
    de: 'Nur für Manager:innen/Inhaber:innen sichtbar.',
    en: 'Visible to managers/owners only.',
    es: 'Visible solo para gerentes/propietarios.'
  },

  'bezeichnung.heading': { de: 'Eigene Bezeichnung', en: 'Custom wording', es: 'Terminología propia' },
  'bezeichnung.hintTable': {
    de: 'Nennt ihr das anders als „Tisch"? Z. B. „Zimmer" im Hotel oder „Loge" im Club. Wirkt sich auf die ganze App aus.',
    en: 'Call it something other than "table"? E.g. "room" in a hotel or "booth" in a club. Affects the whole app.',
    es: '¿Lo llamáis de otra forma que "mesa"? P. ej. "habitación" en un hotel o "reservado" en un club. Afecta a toda la app.'
  },
  'bezeichnung.hintShift': {
    de: 'Nennt ihr das anders als „Schicht"? Wirkt sich auf die ganze App aus.',
    en: 'Call it something other than "shift"? Affects the whole app.',
    es: '¿Lo llamáis de otra forma que "turno"? Afecta a toda la app.'
  },
  'bezeichnung.singular': { de: 'Einzahl', en: 'Singular', es: 'Singular' },
  'bezeichnung.plural': { de: 'Mehrzahl', en: 'Plural', es: 'Plural' },
  'bezeichnung.save': { de: 'Bezeichnung speichern', en: 'Save wording', es: 'Guardar terminología' },
  'bezeichnung.saving': { de: 'Speichert …', en: 'Saving …', es: 'Guardando …' },
  'bezeichnung.saved': { de: 'Gespeichert ✓', en: 'Saved ✓', es: 'Guardado ✓' },

  // --- Admin-Übersicht: Kachel-Dashboard, nach Funktionsbereich gruppiert ---
  'adminHome.title': { de: 'Admin', en: 'Admin', es: 'Admin' },
  'adminHome.openLink': { de: 'Admin öffnen', en: 'Open admin', es: 'Abrir administración' },
  'adminHome.openLinkHint': { de: 'Team, Bewertungssystem, Betrieb & Bezeichnungen', en: 'Team, rating system, operations & wording', es: 'Equipo, sistema de valoración, operativa y terminología' },
  'adminHome.groupTeam': { de: 'Team & Zugang', en: 'Team & access', es: 'Equipo y acceso' },
  'adminHome.groupBewertung': { de: 'Bewertungssystem', en: 'Rating system', es: 'Sistema de valoración' },
  'adminHome.groupBetrieb': { de: 'Betrieb', en: 'Operations', es: 'Operativa' },
  'adminHome.groupBezeichnungen': { de: 'Bezeichnungen', en: 'Wording', es: 'Terminología' },
  'adminHome.tileMitarbeiterDesc': { de: 'Rollen, PINs, Einladungscode', en: 'Roles, PINs, invite code', es: 'Roles, PIN, código de invitación' },
  'adminHome.tileKategorienDesc': { de: 'Bewertungs-Kategorien & Tags', en: 'Rating categories & tags', es: 'Categorías y etiquetas de valoración' },
  'adminHome.tileKriterienDesc': { de: 'Ab wann Problem-/Traumgast', en: 'When a guest counts as problem/dream', es: 'Cuándo cuenta como problemático/soñado' },
  'adminHome.tileAnalyticsDesc': { de: 'Wann läuft’s gut/schlecht, welche Kategorien', en: 'When things go well/badly, which categories', es: 'Cuándo va bien/mal, qué categorías' },

  'analytics.title': { de: 'Trends & Auswertung', en: 'Trends & analytics', es: 'Tendencias y análisis' },
  'analytics.rangeDays': { de: '{{days}} Tage', en: '{{days}} days', es: '{{days}} días' },
  'analytics.loadError': { de: 'Auswertung konnte nicht geladen werden', en: 'Analytics could not be loaded', es: 'No se pudo cargar el análisis' },
  'analytics.empty': { de: 'Für diesen Zeitraum liegen noch keine Bewertungen vor.', en: 'No ratings yet for this time range.', es: 'Todavía no hay valoraciones para este período.' },
  'analytics.heatmapTitle': { de: 'Wann läuft’s gut, wann schwierig?', en: 'When do things go well or badly?', es: '¿Cuándo va bien, cuándo va mal?' },
  'analytics.heatmapHint': {
    de: 'Jede Zelle = Wochentag × Tageszeit. Farbe zeigt die durchschnittliche Stimmung, Deckkraft das Bewertungsvolumen.',
    en: 'Each cell = weekday × time of day. Color shows average mood, opacity shows rating volume.',
    es: 'Cada celda = día de la semana × hora del día. El color muestra el ánimo promedio, la opacidad el volumen.'
  },
  'analytics.legendBad': { de: 'eher schlecht', en: 'more negative', es: 'más negativo' },
  'analytics.legendGood': { de: 'eher gut', en: 'more positive', es: 'más positivo' },
  'analytics.legendOpacity': { de: '· blasser = weniger Bewertungen', en: '· fainter = fewer ratings', es: '· más tenue = menos valoraciones' },
  'analytics.categoriesTitle': { de: 'Kategorien im Fokus', en: 'Categories in focus', es: 'Categorías destacadas' },
  'analytics.categoriesHint': {
    de: 'Welche Kategorien am häufigsten ein Problem- (😈) bzw. Traumgast-Flag (😇) auslösen (nach euren eigenen Kriterien).',
    en: 'Which categories most often trigger a problem (😈) or dream-guest (😇) flag, based on your own criteria.',
    es: 'Qué categorías disparan más a menudo una marca de problema (😈) o de cliente soñado (😇), según vuestros criterios.'
  },
  'analytics.calibrationTitle': { de: 'Flagging-Kalibrierung', en: 'Flagging calibration', es: 'Calibración de marcado' },
  'analytics.calibrationHint': {
    de: 'Anteil der eigenen Bewertungen, die als Problem- oder Traumgast geflaggt wurden – hilft, unterschiedliche Maßstäbe im Team zu erkennen, bevor sie zu ungleicher Behandlung von Gästen führen.',
    en: 'Share of each person’s own ratings flagged as problem or dream guest – helps spot differing standards in the team before they lead to guests being treated unevenly.',
    es: 'Proporción de las propias valoraciones marcadas como cliente problemático o soñado: ayuda a detectar criterios distintos en el equipo antes de que generen un trato desigual a los clientes.'
  },
  'analytics.calibrationTeamAvg': { de: 'Team-Ø: {{rate}}%', en: 'Team avg: {{rate}}%', es: 'Media del equipo: {{rate}}%' },
  'analytics.calibrationOutlierHint': {
    de: 'Deutlich über dem Team-Durchschnitt – vielleicht ein Gespräch wert.',
    en: 'Notably above the team average – might be worth a conversation.',
    es: 'Notablemente por encima de la media del equipo: quizá valga la pena hablarlo.'
  },
  'adminHome.tileTischeDesc': { de: 'Benannte Plätze fürs Dropdown', en: 'Named spots for the dropdown', es: 'Puestos con nombre para el menú' },
  'adminHome.tileSchichtenDesc': { de: 'Zeitfenster & Öffnungszeiten', en: 'Time windows & opening hours', es: 'Franjas horarias y horarios' },
  'adminHome.tileGaesteDesc': { de: 'Aufräumen, archivieren, löschen', en: 'Clean up, archive, delete', es: 'Ordenar, archivar, eliminar' },
  'adminHome.tileFunktionenDesc': { de: 'Module an- und ausschalten', en: 'Turn modules on and off', es: 'Activar y desactivar módulos' },
  'adminHome.tileBezeichnungenDesc': { de: 'Tisch/Schicht individuell benennen', en: 'Rename table/shift to fit your venue', es: 'Renombrar mesa/turno a tu gusto' },
  'adminHome.groupTestdaten': { de: 'Testdaten', en: 'Test data', es: 'Datos de prueba' },
  'adminHome.tileTestdatenDesc': { de: 'Zum Ausprobieren anlegen/löschen', en: 'Create/remove for trying things out', es: 'Crear/eliminar para probar' },

  'demoData.title': { de: 'Testdaten', en: 'Test data', es: 'Datos de prueba' },
  'demoData.intro': {
    de: 'Legt drei anschauliche Testeinträge an – Mitarbeiter verschiedener Rollen, Gäste und Bewertungen (gut, schlecht, wiederkehrend) – damit ihr durch die App klicken könnt, bevor echte Daten da sind. Alle Testeinträge sind deutlich mit „Demo" markiert und lassen sich jederzeit mit einem Klick wieder vollständig entfernen, ohne echte Daten zu berühren.',
    en: 'Creates three illustrative test entries – staff with different roles, guests and ratings (good, bad, repeat visit) – so you can click through the app before real data exists. All test entries are clearly marked "Demo" and can be fully removed again with one click at any time, without touching real data.',
    es: 'Crea tres entradas de prueba ilustrativas – personal con distintos roles, huéspedes y valoraciones (buena, mala, visita repetida) – para que puedas recorrer la app antes de tener datos reales. Todas las entradas de prueba están claramente marcadas como "Demo" y pueden eliminarse por completo en cualquier momento con un clic, sin tocar datos reales.'
  },
  'demoData.seedButton': { de: '🧪 Testdaten anlegen', en: '🧪 Create test data', es: '🧪 Crear datos de prueba' },
  'demoData.clearButton': { de: 'Testdaten löschen', en: 'Delete test data', es: 'Eliminar datos de prueba' },
  'demoData.clearConfirm': {
    de: 'Wirklich alle Testdaten (Demo-Mitarbeiter, -Gäste, -Bewertungen) endgültig löschen? Echte Daten sind davon nicht betroffen.',
    en: 'Really permanently delete all test data (demo staff, guests, ratings)? Real data is not affected.',
    es: '¿Eliminar definitivamente todos los datos de prueba (personal, huéspedes y valoraciones demo)? Los datos reales no se ven afectados.'
  },
  'demoData.clearConfirmButton': { de: 'Ja, endgültig löschen', en: 'Yes, delete permanently', es: 'Sí, eliminar definitivamente' },
  'demoData.working': { de: 'Einen Moment …', en: 'One moment …', es: 'Un momento …' },
  'demoData.error': { de: 'Testdaten konnten nicht verarbeitet werden', en: 'Test data could not be processed', es: 'No se pudieron procesar los datos de prueba' },
  'demoData.doneTitle': { de: 'Testdaten angelegt ✓', en: 'Test data created ✓', es: 'Datos de prueba creados ✓' },
  'demoData.doneHint': {
    de: 'Mit diesen PINs über /pin als jeweilige Demo-Rolle einloggen, um die App aus deren Sicht zu sehen.',
    en: 'Log in via /pin with these PINs as the respective demo role to see the app from their perspective.',
    es: 'Inicia sesión vía /pin con estos PIN como el rol demo correspondiente para ver la app desde su perspectiva.'
  },
  'demoData.inviteCodeHint': { de: 'Betriebs-Code für /pin: {{code}}', en: 'Venue code for /pin: {{code}}', es: 'Código del local para /pin: {{code}}' },

  'adminHome.tileBrandingDesc': { de: 'Logo & Markenfarbe eures Betriebs', en: 'Logo & brand color for your venue', es: 'Logo y color de marca de tu local' },
  'adminBranding.title': { de: 'Branding', en: 'Branding', es: 'Identidad visual' },
  'adminBranding.hint': {
    de: 'Passt die App optisch an euren Betrieb an: eigenes Logo, zwei eigene Markenfarben, ein Banner-Bild im Verlauf und ein eigenes Browser-Tab-Icon statt der Diabla-Standardwerte. Wirkt überall dort, wo diese Elemente verwendet werden – sobald ihr eingeloggt seid.',
    en: 'Adapts the app\'s look to your venue: your own logo, two brand colors, a banner image in the history view and your own browser tab icon instead of the Diabla defaults. Applies everywhere those elements are used – once you\'re logged in.',
    es: 'Adapta el aspecto de la app a tu local: tu propio logo, dos colores de marca, una imagen de banner en el historial y tu propio icono de pestaña del navegador en lugar de los valores por defecto de Diabla. Se aplica en todos los lugares donde se usan esos elementos una vez que has iniciado sesión.'
  },
  'adminBranding.colorLabel': { de: 'Primärfarbe (Gold-Akzent)', en: 'Primary color (gold accent)', es: 'Color primario (acento dorado)' },
  'adminBranding.resetColor': { de: 'Zurücksetzen', en: 'Reset', es: 'Restablecer' },
  'adminBranding.secondaryColorLabel': { de: 'Sekundärfarbe (Warn-/Teufel-Akzent)', en: 'Secondary color (warning/devil accent)', es: 'Color secundario (acento de aviso/diablo)' },
  'adminBranding.secondaryColorHint': {
    de: 'Ersetzt das Standard-Rot, u. a. bei Problem-Gast-Markierungen und Warnhinweisen.',
    en: 'Replaces the default red, used e.g. for problem-guest flags and warning messages.',
    es: 'Reemplaza el rojo por defecto, usado p. ej. en marcas de cliente problemático y avisos.'
  },
  'adminBranding.logoLabel': { de: 'Logo', en: 'Logo', es: 'Logo' },
  'adminBranding.logoHint': { de: 'PNG, JPG, WebP oder SVG, am besten mit transparentem Hintergrund.', en: 'PNG, JPG, WebP or SVG, ideally with a transparent background.', es: 'PNG, JPG, WebP o SVG, idealmente con fondo transparente.' },
  'adminBranding.removeLogo': { de: 'Logo entfernen', en: 'Remove logo', es: 'Eliminar logo' },
  'adminBranding.heroLabel': { de: 'Banner im Verlauf', en: 'History banner', es: 'Banner en el historial' },
  'adminBranding.heroHint': {
    de: 'Optionales breites Bild oben im Verlauf – der Bildschirm, den euer Team nach dem Einloggen täglich zuerst sieht. PNG, JPG oder WebP, Querformat empfohlen.',
    en: 'Optional wide image at the top of the history view – the screen your team sees first every day after logging in. PNG, JPG or WebP, landscape recommended.',
    es: 'Imagen ancha opcional en la parte superior del historial – la pantalla que tu equipo ve primero cada día tras iniciar sesión. PNG, JPG o WebP, se recomienda formato apaisado.'
  },
  'adminBranding.removeHero': { de: 'Banner entfernen', en: 'Remove banner', es: 'Eliminar banner' },
  'adminBranding.faviconLabel': { de: 'Browser-Tab-Icon', en: 'Browser tab icon', es: 'Icono de pestaña del navegador' },
  'adminBranding.faviconHint': {
    de: 'Nur das kleine Icon im Browser-Tab (nicht das App-Icon beim Installieren als PWA – das ist für alle Betriebe gleich). PNG, ICO oder SVG.',
    en: 'Only the small icon in the browser tab (not the app icon when installing as a PWA – that stays shared across all venues). PNG, ICO or SVG.',
    es: 'Solo el pequeño icono en la pestaña del navegador (no el icono de la app al instalar como PWA, que sigue siendo el mismo para todos los locales). PNG, ICO o SVG.'
  },
  'adminBranding.removeFavicon': { de: 'Icon entfernen', en: 'Remove icon', es: 'Eliminar icono' },

  'leaderboard.title': { de: 'Bestenliste', en: 'Leaderboard', es: 'Clasificación' },
  'leaderboard.hint': {
    de: 'Rangliste nach euren eigenen Bewertungskriterien – Punkte = Summe aus allen erfassten Engelchen- minus Teufel-Werten.',
    en: 'Ranking by your own rating criteria – points = sum of all recorded dream minus problem scores.',
    es: 'Clasificación según vuestros propios criterios de valoración – puntos = suma de todos los puntos positivos menos los negativos registrados.'
  },
  'leaderboard.loadError': { de: 'Bestenliste konnte nicht geladen werden', en: 'Leaderboard could not be loaded', es: 'No se pudo cargar la clasificación' },
  'leaderboard.empty': { de: 'Für diesen Zeitraum liegen noch keine Bewertungen vor.', en: 'No ratings yet for this time range.', es: 'Todavía no hay valoraciones para este período.' },
  'leaderboard.youBadge': { de: 'Du', en: 'You', es: 'Tú' },
  'leaderboard.ratingCount': { de: '{{count}} Bewertungen', en: '{{count}} ratings', es: '{{count}} valoraciones' },
  'leaderboard.pointsLabel': { de: 'Punkte', en: 'points', es: 'puntos' },

  'adminKriterien.title': { de: 'Problemgast-/Traumgast-Kriterien', en: 'Problem-guest / dream-guest criteria', es: 'Criterios de cliente problemático / soñado' },

  'adminBezeichnungen.title': { de: 'Bezeichnungen', en: 'Custom wording', es: 'Terminología propia' },
  'adminBezeichnungen.hint': {
    de: 'Legt fest, wie euer Team die Standard-Begriffe „Tisch" und „Schicht" nennt. Wirkt sich sofort auf die ganze App aus — egal ob Restaurant, Hotel oder Club.',
    en: 'Sets what your team calls the default terms "table" and "shift". Applies immediately across the whole app — whether you run a restaurant, hotel or club.',
    es: 'Define cómo llama tu equipo a los términos estándar "mesa" y "turno". Se aplica de inmediato en toda la app, ya sea un restaurante, un hotel o un club.'
  },
  'adminBezeichnungen.tableHeading': { de: 'Statt „Tisch"', en: 'Instead of "table"', es: 'En vez de "mesa"' },
  'adminBezeichnungen.shiftHeading': { de: 'Statt „Schicht"', en: 'Instead of "shift"', es: 'En vez de "turno"' },

  'adminGaeste.title': { de: 'Gäste-Datenbank', en: 'Guest database', es: 'Base de datos de clientes' },
  'adminGaeste.hint': {
    de: 'Über die Zeit sammeln sich Profile von Laufkundschaft, Dubletten und Gästen, die nie wiederkommen. Hier behaltet ihr den Überblick, archiviert, was nicht mehr gebraucht wird, und löscht bei Bedarf endgültig.',
    en: 'Over time, profiles from walk-ins, duplicates and guests who never return pile up. Keep an overview here, archive what you no longer need, and permanently delete when necessary.',
    es: 'Con el tiempo se acumulan perfiles de clientes ocasionales, duplicados y clientes que nunca vuelven. Aquí mantienes la visión general, archivas lo que ya no necesitas y eliminas definitivamente cuando haga falta.'
  },
  'adminGaeste.searchPlaceholder': { de: 'Gast suchen …', en: 'Search guests …', es: 'Buscar cliente …' },
  'adminGaeste.filterAll': { de: 'Alle', en: 'All', es: 'Todos' },
  'adminGaeste.filterActive': { de: 'Aktiv', en: 'Active', es: 'Activos' },
  'adminGaeste.filterArchived': { de: 'Archiviert', en: 'Archived', es: 'Archivados' },
  'adminGaeste.filterStale': { de: 'Lange nicht gesehen', en: 'Not seen in a while', es: 'Sin ver hace tiempo' },
  'adminGaeste.sortLastSeen': { de: 'Sortiert nach: zuletzt gesehen (älteste zuerst)', en: 'Sorted by: last seen (oldest first)', es: 'Ordenado por: visto por última vez (más antiguos primero)' },
  'adminGaeste.lastSeenNever': { de: 'noch keine Bewertung', en: 'no rating yet', es: 'sin valoraciones aún' },
  'adminGaeste.lastSeenLabel': { de: 'Zuletzt gesehen: {{date}}', en: 'Last seen: {{date}}', es: 'Visto por última vez: {{date}}' },
  'adminGaeste.ratingCountLabel': { de: '{{count}} Bewertung(en)', en: '{{count}} rating(s)', es: '{{count}} valoración(es)' },
  'adminGaeste.staleBadge': { de: '{{months}}+ Monate still', en: '{{months}}+ months quiet', es: '{{months}}+ meses sin novedad' },
  'adminGaeste.archiveButton': { de: 'Archivieren', en: 'Archive', es: 'Archivar' },
  'adminGaeste.reactivateButton': { de: 'Reaktivieren', en: 'Reactivate', es: 'Reactivar' },
  'adminGaeste.deleteButton': { de: 'Löschen', en: 'Delete', es: 'Eliminar' },
  'adminGaeste.deleteConfirmTitle': { de: 'Gast wirklich endgültig löschen?', en: 'Really delete this guest permanently?', es: '¿Eliminar este cliente definitivamente?' },
  'adminGaeste.deleteConfirmBody': {
    de: 'Name, Spitzname und Beschreibung werden unwiderruflich entfernt. Die {{count}} zugehörigen Bewertungen bleiben als anonyme Datenpunkte erhalten (ohne Gastbezug), damit Auswertungen nicht verfälscht werden. Das lässt sich nicht rückgängig machen.',
    en: 'Name, nickname and description are permanently removed. The {{count}} associated ratings remain as anonymous data points (with no guest link) so analytics stay accurate. This cannot be undone.',
    es: 'El nombre, apodo y descripción se eliminan de forma permanente. Las {{count}} valoraciones asociadas se conservan como datos anónimos (sin vínculo al cliente) para no distorsionar los análisis. Esto no se puede deshacer.'
  },
  'adminGaeste.deleteConfirmButton': { de: 'Ja, endgültig löschen', en: 'Yes, delete permanently', es: 'Sí, eliminar definitivamente' },
  'adminGaeste.deleteError': { de: 'Löschen fehlgeschlagen', en: 'Delete failed', es: 'Error al eliminar' },
  'adminGaeste.actionError': { de: 'Aktion fehlgeschlagen', en: 'Action failed', es: 'La acción falló' },
  'adminGaeste.empty': { de: 'Keine Gäste in dieser Ansicht.', en: 'No guests in this view.', es: 'No hay clientes en esta vista.' },
  'adminGaeste.unnamedFallback': { de: 'Unbenannter Gast', en: 'Unnamed guest', es: 'Cliente sin nombre' },

  'adminFunktionen.title': { de: 'Funktionen', en: 'Features', es: 'Funciones' },
  'adminFunktionen.hint': {
    de: 'Optionale Module an- oder abschalten – nichts hier ist Pflicht, alles lässt sich jederzeit wieder umkehren. Ausgeblendete Module verlieren keine Daten, sie sind nur nicht mehr sichtbar.',
    en: 'Turn optional modules on or off – nothing here is required, and every change can be reversed any time. Hidden modules keep their data, they just stop showing up.',
    es: 'Activa o desactiva módulos opcionales – nada aquí es obligatorio y todo se puede revertir en cualquier momento. Los módulos ocultos no pierden datos, simplemente dejan de mostrarse.'
  },
  'adminFunktionen.leaderboardLabel': { de: 'Bestenliste', en: 'Leaderboard', es: 'Clasificación' },
  'adminFunktionen.leaderboardHint': { de: 'Rangliste im Dashboard, wer die meisten Engelchen/Teufel gesammelt hat.', en: 'Ranking in the dashboard of who collected the most angels/devils.', es: 'Clasificación en el panel de quién acumuló más ángeles/diablos.' },
  'adminFunktionen.shiftHandoverLabel': { de: 'Schichtübergabe', en: 'Shift handover', es: 'Relevo de turno' },
  'adminFunktionen.shiftHandoverHint': { de: 'Live-Statistikmodul für die laufende Schicht mit Highlight-Liste.', en: 'Live stats module for the current shift with a highlight list.', es: 'Módulo de estadísticas en vivo del turno actual con lista de destacados.' },
  'adminFunktionen.analyticsLabel': { de: 'Auswertung (Admin)', en: 'Analytics (admin)', es: 'Análisis (admin)' },
  'adminFunktionen.analyticsHint': { de: 'Admin-Kachel mit längerfristigen Trends und Kennzahlen.', en: 'Admin tile with longer-term trends and metrics.', es: 'Panel de administración con tendencias y métricas a más largo plazo.' },
  'adminFunktionen.photoLabel': { de: 'Foto-Anhang', en: 'Photo attachment', es: 'Adjuntar foto' },
  'adminFunktionen.photoHint': { de: 'Erlaubt, ein Foto an eine neue Bewertung anzuhängen.', en: 'Allows attaching a photo to a new rating.', es: 'Permite adjuntar una foto a una nueva valoración.' },
  'adminFunktionen.audioLabel': { de: 'Sprachnotiz-Anhang', en: 'Voice note attachment', es: 'Adjuntar nota de voz' },
  'adminFunktionen.audioHint': { de: 'Erlaubt, eine kurze Sprachnotiz an eine neue Bewertung anzuhängen.', en: 'Allows attaching a short voice note to a new rating.', es: 'Permite adjuntar una breve nota de voz a una nueva valoración.' },
  'adminFunktionen.actionError': { de: 'Aktion fehlgeschlagen', en: 'Action failed', es: 'La acción falló' }
} as const

export type TranslationKey = keyof typeof dict

export function t(lang: Lang, key: TranslationKey, vars?: Record<string, string>): string {
  let text: string = dict[key][lang] ?? dict[key].de
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      text = text.replace(new RegExp(`{{${k}}}`, 'g'), v)
    }
  }
  return text
}

/** Wie t(), aber liefert das rohe Template samt {{platzhalter}} unersetzt – zum manuellen Zusammenbau in JSX. */
export function tRaw(lang: Lang, key: TranslationKey): string {
  return dict[key][lang] ?? dict[key].de
}

/** Für Komponenten ohne AuthContext (z. B. vor dem Login): App-Standardsprache ist immer Englisch.
 * Jede:r Mitarbeiter:in stellt die eigene Sprache danach im Profil um (dort gilt normalizeLang(profile.language)). */
export function detectLang(): Lang {
  return 'en'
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

export const ALL_STAFF_ROLES = Object.keys(STAFF_ROLE_LABELS)

export function roleLabel(role: string, lang: Lang): string {
  return STAFF_ROLE_LABELS[role]?.[lang] ?? role
}

export const LANGUAGE_NAMES: Record<Lang, string> = { de: 'Deutsch', en: 'English', es: 'Español' }

export const DEPARTMENT_LABELS: Record<string, Record<Lang, string>> = {
  front_office: { de: 'Front Office', en: 'Front Office', es: 'Recepción' },
  f_b: { de: 'Küche & Service (F&B)', en: 'Food & Beverage (F&B)', es: 'Alimentos y Bebidas (F&B)' }
}

export const ALL_DEPARTMENTS = Object.keys(DEPARTMENT_LABELS)

/** department === null/undefined -> "keine Einschränkung" statt eines falschen Labels. */
export function departmentLabel(department: string | null | undefined, lang: Lang): string {
  if (!department) return t(lang, 'department.none')
  return DEPARTMENT_LABELS[department]?.[lang] ?? department
}
