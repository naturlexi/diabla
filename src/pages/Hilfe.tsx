import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { normalizeLang, t, type Lang } from '../lib/i18n'

type CategoryId = 'grundlagen' | 'betrieb' | 'admin-team' | 'admin-bewertung' | 'admin-betrieb' | 'admin-marke'

interface HelpSection {
  id: string
  category: CategoryId
  icon: string
  title: Record<Lang, string>
  body: Record<Lang, string[]>
}

interface HelpCategory {
  id: CategoryId
  icon: string
  title: Record<Lang, string>
  desc: Record<Lang, string>
}

// Spiegelt bewusst die Kacheln aus Admin → Übersicht (AdminHome.tsx: Team & Zugang,
// Bewertungssystem, Betrieb, Bezeichnungen), ergänzt um zwei Kategorien für Themen, die
// nicht admin-exklusiv sind: "Grundlagen" (Konzept, Sprachen) und "Täglicher Betrieb"
// (alles, was Servicekräfte im Alltag nutzen).
const CATEGORIES: HelpCategory[] = [
  {
    id: 'grundlagen',
    icon: '📖',
    title: { de: 'Grundlagen', en: 'Basics', es: 'Fundamentos' },
    desc: {
      de: 'Das Konzept dahinter und wie Sprachen funktionieren.',
      en: 'The concept behind it and how languages work.',
      es: 'El concepto detrás y cómo funcionan los idiomas.'
    }
  },
  {
    id: 'betrieb',
    icon: '🍽️',
    title: { de: 'Täglicher Betrieb', en: 'Daily operations', es: 'Operativa diaria' },
    desc: {
      de: 'Bewerten, Verlauf, Gast-Check, Gästeprofile, Schichtübergabe, Bestenliste.',
      en: 'Rating, history, guest check, guest profiles, shift handover, leaderboard.',
      es: 'Valorar, historial, verificación de cliente, perfiles, relevo de turno, clasificación.'
    }
  },
  {
    id: 'admin-team',
    icon: '👔',
    title: { de: 'Admin: Team & Zugang', en: 'Admin: team & access', es: 'Admin: equipo y acceso' },
    desc: {
      de: 'Admin-Übersicht, Mitarbeiter:innen und PIN-Login.',
      en: 'Admin overview, staff and PIN login.',
      es: 'Resumen de administración, personal y acceso por PIN.'
    }
  },
  {
    id: 'admin-bewertung',
    icon: '⚖️',
    title: { de: 'Admin: Bewertungssystem', en: 'Admin: rating system', es: 'Admin: sistema de valoración' },
    desc: {
      de: 'Kriterien, Kategorien & Tags, Auswertung, Abteilungstrennung.',
      en: 'Criteria, categories & tags, analytics, department split.',
      es: 'Criterios, categorías y etiquetas, análisis, separación por departamentos.'
    }
  },
  {
    id: 'admin-betrieb',
    icon: '🏢',
    title: { de: 'Admin: Betrieb', en: 'Admin: operations', es: 'Admin: operativa' },
    desc: {
      de: 'Tische & Bereiche, Schichten & Öffnungszeiten, Testdaten.',
      en: 'Tables & areas, shifts & opening hours, test data.',
      es: 'Mesas y zonas, turnos y horarios, datos de prueba.'
    }
  },
  {
    id: 'admin-marke',
    icon: '🎨',
    title: { de: 'Admin: Bezeichnungen & Branding', en: 'Admin: wording & branding', es: 'Admin: terminología e identidad' },
    desc: {
      de: 'Eigene Begriffe fürs Team, Logo & Farbe.',
      en: 'Custom wording for the team, logo & color.',
      es: 'Terminología propia para el equipo, logo y color.'
    }
  }
]

const SECTIONS: HelpSection[] = [
  {
    id: 'konzept',
    category: 'grundlagen',
    icon: '😈😇',
    title: { de: 'Das Konzept: Diablito & Engelchen', en: 'The concept: Diablito & Engelchen', es: 'El concepto: Diablito y Engelchen' },
    body: {
      de: [
        'Diabla bewertet Gäste auf einer durchgehenden Skala von 5× Teufel (richtig übel) bis 5× Engel (Traumgast) — ein einziger Schieberegler mit 10 Stufen statt getrennter Gut/Schlecht-Schalter.',
        'Jede Kategorie (z. B. „Freundlichkeit", „Trinkgeld") wird einzeln bewertet. Die Kategorien sind pro Betrieb frei definierbar — ein Hotel kann ganz andere anlegen als ein Restaurant.',
        'Der Witz ist Absicht: Das Tool soll dem Team Spaß machen, nicht wie eine humorlose Beschwerdeakte wirken. Trotzdem bleiben alle Einträge intern und dienen der besseren Betreuung der Gäste.'
      ],
      en: [
        'Diabla rates guests on one continuous scale from 5× devil (truly awful) to 5× angel (dream guest) — a single 10-step slider instead of separate good/bad switches.',
        'Each category (e.g. "friendliness", "tip") is rated individually. Categories are fully configurable per venue — a hotel can define completely different ones than a restaurant.',
        'The humor is intentional: the tool should be fun for the team, not feel like a humorless complaint file. Everything still stays internal and serves better guest care.'
      ],
      es: [
        'Diabla valora a los clientes en una escala continua de 5× diablo (realmente malo) a 5× ángel (cliente soñado) — un único control deslizante de 10 pasos en vez de interruptores separados de bueno/malo.',
        'Cada categoría (p. ej. "amabilidad", "propina") se valora por separado. Las categorías son totalmente configurables por local — un hotel puede definir otras completamente distintas a las de un restaurante.',
        'El humor es intencional: la herramienta debe ser divertida para el equipo, no sentirse como un expediente de quejas sin gracia. Todo sigue siendo interno y sirve para atender mejor a los clientes.'
      ]
    }
  },
  {
    id: 'neue-bewertung',
    category: 'betrieb',
    icon: '➕',
    title: { de: 'Neue Bewertung erfassen', en: 'Recording a new rating', es: 'Registrar una nueva valoración' },
    body: {
      de: [
        'Tisch (oder Zimmer/Platz, falls im Admin angelegt), Schicht (falls aktiviert) und optional ein Gast werden oben gewählt — darunter die Kategorien-Schieberegler, ganz unten ein optionaler Kommentar.',
        'Die Bewertung lässt sich erst speichern, sobald mindestens eine Kategorie bewertet wurde. Eine 5er-Wertung (egal welche Seite) löst einen kleinen Toast-Hinweis plus einen kurzen Sound aus (Engelchen-Chime bzw. Teufel-Sting) und wird — falls eure Kriterien es hergeben — als Problem- oder Traumgast-Flag dauerhaft festgehalten (siehe Abschnitt „Problemgast-/Traumgast-Kriterien").',
        'Unter dem Kommentarfeld lässt sich eine 🎙️ Sprachnotiz aufnehmen und zusätzlich ein 📷 Foto anhängen (z. B. kaputtes Geschirr, überfüllter Eingang, besonderer Anlass) — beides unabhängig voneinander, praktisch wenn für eine ausführliche Einschätzung gerade keine Zeit zum Tippen ist. Fotos werden vor dem Hochladen automatisch verkleinert, beide Anhänge sind später in der Bewertungsdetailansicht abrufbar.',
        '🔒 Fotos landen in einem privaten Speicherbereich, der nur fürs eigene Team sichtbar ist, genau wie Sprachnotizen und Gästeprofile — nie öffentlich.',
        'Offline-Schalter oben rechts erkennt den echten Verbindungsstatus automatisch, lässt sich aber auch manuell umschalten. Ohne Netz (oder bei einem Abbruch mitten im Speichern) landet die Bewertung in einer lokalen Warteschlange und wird automatisch nachgesendet, sobald wieder Netz da ist — ein Hinweis mit Anzahl erscheint dann oben im Verlauf, inkl. Button zum manuellen Anstoßen.'
      ],
      en: [
        'Table (or room/spot, if set up in admin), shift (if enabled) and optionally a guest are chosen at the top — below that the category sliders, and an optional comment at the bottom.',
        'A rating can only be saved once at least one category has been rated. A 5-level rating (either side) triggers a small toast plus a short sound (angel chime or devil sting), and — if your criteria match — gets permanently recorded as a problem or dream-guest flag (see "Problem-guest / dream-guest criteria" below).',
        'Below the comment field you can record a 🎙️ voice note and separately attach a 📷 photo (e.g. broken dishware, a crowded entrance, a special occasion) — both independent of each other, handy when there is no time to type a detailed impression. Photos are automatically shrunk before upload; both attachments are viewable later from the rating detail view.',
        '🔒 Photos land in a private storage area visible to your team only, just like voice notes and guest profiles — never public.',
        'The offline toggle top-right automatically follows the real connection status, but can also be switched manually. With no connection (or an unexpected drop mid-save), the rating is queued locally and sent automatically once back online — a notice with the pending count then appears at the top of the history view, with a button to trigger it manually.'
      ],
      es: [
        'Arriba se elige la mesa (o habitación/puesto, si está configurado en admin), el turno (si está activado) y, opcionalmente, un cliente — debajo los controles de categoría, y al final un comentario opcional.',
        'Una valoración solo se puede guardar cuando al menos una categoría tiene una puntuación. Una puntuación de nivel 5 (en cualquier lado) muestra un pequeño aviso junto con un breve sonido (campanilla de ángel o pulso de diablo) y, si vuestros criterios lo indican, queda registrada de forma permanente como marca de cliente problemático o soñado (ver "Criterios de cliente problemático / soñado" más abajo).',
        'Debajo del campo de comentario se puede grabar una 🎙️ nota de voz y, por separado, adjuntar una 📷 foto (p. ej. vajilla rota, entrada abarrotada, una ocasión especial) — ambos de forma independiente, útil cuando no hay tiempo de escribir una impresión detallada. Las fotos se reducen automáticamente antes de subirse; ambos adjuntos se pueden consultar luego desde el detalle de la valoración.',
        '🔒 Las fotos se guardan en un área privada visible solo para el equipo, igual que las notas de voz y los perfiles de cliente — nunca públicas.',
        'El interruptor "sin conexión" arriba a la derecha sigue automáticamente el estado real de la conexión, pero también se puede cambiar manualmente. Sin conexión (o ante un corte inesperado al guardar), la valoración se pone en una cola local y se envía automáticamente al volver la conexión — arriba en el historial aparece entonces un aviso con la cantidad pendiente y un botón para sincronizar manualmente.'
      ]
    }
  },
  {
    id: 'verlauf',
    category: 'betrieb',
    icon: '📜',
    title: { de: 'Verlauf & Bewertungsdetail', en: 'History & rating detail', es: 'Historial y detalle de valoración' },
    body: {
      de: [
        'Der Verlauf zeigt alle Bewertungen der eigenen Venue, neueste zuerst, mit dem stärksten Einzel-Score als Badge. Ein Klick öffnet die Detailansicht mit allen Kategorien, Kommentar und Ersteller.',
        'Wenn ein Gast verknüpft ist, erscheint sein Name/Spitzname oben und verlinkt direkt zum Gästeprofil.'
      ],
      en: [
        'The history shows all ratings of your venue, newest first, with the strongest single score as a badge. Tapping one opens the detail view with all categories, comment and creator.',
        'If a guest is linked, their name/nickname appears at the top and links straight to the guest profile.'
      ],
      es: [
        'El historial muestra todas las valoraciones de tu local, las más recientes primero, con la puntuación más alta como insignia. Al tocar una se abre el detalle con todas las categorías, el comentario y quién la creó.',
        'Si hay un cliente vinculado, su nombre o apodo aparece arriba y enlaza directamente a su perfil.'
      ]
    }
  },
  {
    id: 'gastcheck',
    category: 'betrieb',
    icon: '📞',
    title: { de: 'Gast-Check (Telefon-Hash)', en: 'Guest check (phone hash)', es: 'Verificación de cliente (hash de teléfono)' },
    body: {
      de: [
        'Schneller Check vor der Bewertung: Telefonnummer eingeben, Diabla prüft, ob dieselbe Nummer in dieser Venue schon einmal erfasst wurde — ohne die Nummer selbst zu speichern (es wird nur ein Einweg-Hash abgelegt, pro Venue gesalzen).',
        'Ein Treffer heißt nicht „Duplikat vermeiden", sondern „zweite Perspektive": mehrere Kolleg:innen dürfen denselben Gast unabhängig bewerten, das Tool zeigt nur an, wer schon mal dran war und wann.',
        'Egal ob Treffer oder nicht — ein Klick führt direkt weiter zu „Neue Bewertung", die Nummer wird dort automatisch mitgehasht und an die neue Bewertung angehängt.',
        'Erreichbar über einen großen Button direkt oben im Verlauf ("Gast schon bekannt?") — bewusst prominent, weil am Tisch oder an der Tür jede Sekunde zählt.'
      ],
      en: [
        'A quick check before rating: enter a phone number, Diabla checks whether the same number was already captured at this venue — without storing the number itself (only a one-way hash, salted per venue).',
        'A match doesn\'t mean "avoid duplicate" — it means "second perspective": several colleagues can independently rate the same guest; the tool just shows who already logged them and when.',
        'Hit or no hit, one tap continues straight to "New rating", where the number is automatically hashed again and attached to that new rating.',
        'Reachable via a large button right at the top of the history page ("Guest already known?") — deliberately prominent, since every second counts at the table or the door.'
      ],
      es: [
        'Comprobación rápida antes de valorar: introduce un número de teléfono y Diabla revisa si ese mismo número ya se registró en este local — sin guardar el número en sí (solo un hash unidireccional, salado por local).',
        'Un resultado no significa "evitar duplicado", sino "segunda perspectiva": varios compañeros pueden valorar al mismo cliente de forma independiente; la herramienta solo muestra quién ya lo hizo y cuándo.',
        'Haya o no coincidencia, un toque lleva directo a "Nueva valoración", donde el número se vuelve a hashear automáticamente y se adjunta a esa nueva valoración.',
        'Accesible mediante un botón grande arriba del todo en el historial ("¿Cliente ya conocido?") — deliberadamente prominente, porque en la mesa o en la puerta cada segundo cuenta.'
      ]
    }
  },
  {
    id: 'gaeste',
    category: 'betrieb',
    icon: '👥',
    title: { de: 'Gästeprofile (auch ohne Namen)', en: 'Guest profiles (even without a name)', es: 'Perfiles de clientes (incluso sin nombre)' },
    body: {
      de: [
        'Für den täglichen Gebrauch empfohlen: ein echtes Gästeprofil statt des rohen Telefon-Hashs (siehe vorheriger Abschnitt) — Name, Spitzname und Beschreibung sind alle drei optional, aber mindestens eines muss ausgefüllt sein.',
        'Für Laufkundschaft ohne Telefonnummer und ohne genannten Namen reicht ein reines Erkennungsmerkmal in der Beschreibung („rote Jacke, laute Gruppe, saß am Fenstertisch") — genau dafür fragt „Neue Bewertung" ohne verknüpfte Telefonnummer aktiv danach. Ein solches Profil erscheint in Listen als „Unbenannter Gast" mit der Beschreibung darunter.',
        'Die Gästesuche (in „Neue Bewertung" wie auch auf der Gästeliste) durchsucht Name, Spitzname UND Beschreibung — ein Merkmal wie „laute Gruppe" reicht also, um einen zuvor angelegten namenlosen Gast wiederzufinden.',
        '🔒 Wichtig: Diese Profile sind ausschließlich fürs Team sichtbar, nie öffentlich. Bitte nur sachliche, dienstliche Notizen eintragen — keine privaten, diskriminierenden oder unnötig persönlichen Angaben. Das Gästeprofil zeigt zusätzlich die komplette Bewertungshistorie sowie, wie oft dieser Gast als Problem- bzw. Traumgast eingestuft wurde.'
      ],
      en: [
        'For everyday use we recommend a real guest profile instead of the raw phone hash (see previous section): name, nickname and description are all optional, but at least one must be filled in.',
        'For walk-ins with no phone number and no name given, a plain distinguishing feature in the description ("red jacket, loud group, sat at the window table") is enough — "New rating" actively asks for exactly that whenever no phone is linked. Such a profile shows up in lists as "Unnamed guest" with the description underneath.',
        'Guest search (in "New rating" as well as the guest list) searches name, nickname AND description — so a trait like "loud group" is enough to find a previously created nameless guest again.',
        '🔒 Important: these profiles are visible to your team only, never public. Please keep notes factual and work-related — no private, discriminatory or needlessly personal details. The guest profile also shows the full rating history and how often this guest was flagged as a problem or dream guest.'
      ],
      es: [
        'Para el uso diario recomendamos un perfil real en vez del hash de teléfono puro (ver sección anterior): nombre, apodo y descripción son los tres opcionales, pero al menos uno debe completarse.',
        'Para clientes ocasionales sin teléfono y sin nombre dado, basta un simple rasgo distintivo en la descripción ("chaqueta roja, grupo ruidoso, sentados junto a la ventana") — "Nueva valoración" lo pide activamente siempre que no haya un teléfono vinculado. Ese perfil aparece en las listas como "Cliente sin nombre" con la descripción debajo.',
        'La búsqueda de clientes (tanto en "Nueva valoración" como en la lista de clientes) busca en nombre, apodo Y descripción — así que un rasgo como "grupo ruidoso" basta para volver a encontrar un cliente sin nombre creado antes.',
        '🔒 Importante: estos perfiles son visibles solo para el equipo, nunca públicos. Por favor anota solo notas objetivas y de servicio — nada privado, discriminatorio o innecesariamente personal. El perfil también muestra el historial completo de valoraciones y cuántas veces fue marcado como cliente problemático o soñado.'
      ]
    }
  },
  {
    id: 'schichtuebergabe',
    category: 'betrieb',
    icon: '📋',
    title: { de: 'Schichtübergabe (Statistikmodul)', en: 'Shift handover (stats module)', es: 'Relevo de turno (módulo de estadísticas)' },
    body: {
      de: [
        'Zeigt die Anzahl Bewertungen, Problemgäste und Traumgäste live — automatisch begrenzt auf die aktuell laufende Schicht (per Uhrzeit erkannt), oder auf den ganzen Tag, falls Schichten deaktiviert sind.',
        'Die Highlight-Liste zeigt die auffälligsten Bewertungen mit Tisch und der Kategorie, die den Ausschlag gegeben hat.',
        'Was „auffällig" genau bedeutet, legt ihr selbst fest — siehe nächster Abschnitt.'
      ],
      en: [
        'Shows the number of ratings, problem guests and dream guests live — automatically scoped to the currently running shift (detected by time of day), or to the whole day if shifts are disabled.',
        'The highlights list shows the most notable ratings with their table and the category that triggered the flag.',
        'What counts as "notable" is entirely up to you — see the next section.'
      ],
      es: [
        'Muestra el número de valoraciones, clientes problemáticos y clientes soñados en vivo — limitado automáticamente al turno en curso (detectado por la hora), o a todo el día si los turnos están desactivados.',
        'La lista de destacados muestra las valoraciones más notables con su mesa y la categoría que las provocó.',
        'Qué cuenta como "notable" lo decides tú — ver la siguiente sección.'
      ]
    }
  },
  {
    id: 'kriterien',
    category: 'admin-bewertung',
    icon: '⚖️',
    title: { de: 'Problemgast-/Traumgast-Kriterien', en: 'Problem-guest / dream-guest criteria', es: 'Criterios de cliente problemático / soñado' },
    body: {
      de: [
        'Unter Admin → „Problemgast-/Traumgast-Kriterien" stellt ihr ein, ab welcher Stufe (1–5) und in wie vielen Kategorien eine Bewertung automatisch als Problem- bzw. Traumgast zählt.',
        'Beispiel: „Problemgast ab Stufe 4 in mindestens 1 Kategorie" bedeutet: Sobald irgendeine Kategorie mit Teufel-4 oder Teufel-5 bewertet wurde, gilt die Bewertung als Problemfall. Höhere Mindestanzahl = strengeres Kriterium (erst bei mehreren schlechten Kategorien gleichzeitig).',
        'Diese Einstellung wirkt überall, wo Flags berechnet werden: Schichtübergabe und Gästeprofil-Statistik.',
        'Trifft eine Bewertung beim Speichern eines der Kriterien, wird das Flag dauerhaft in der Bewertungsdetailansicht festgehalten. Dort können Manager/Inhaber es anschließend als „unauffällig" einstufen oder eskalieren — der ursprüngliche Status bleibt als Verlauf erhalten.'
      ],
      en: [
        'Under Admin → "Problem-guest / dream-guest criteria" you set from which level (1–5) and in how many categories a rating automatically counts as a problem or dream guest.',
        'Example: "Problem guest from level 4 in at least 1 category" means: as soon as any category gets a devil-4 or devil-5, the rating counts as a problem case. A higher minimum count = a stricter rule (only triggers with several bad categories at once).',
        'This setting affects every place flags get calculated: shift handover and the guest-profile statistics.',
        'If a rating meets one of the criteria when it is saved, the flag is permanently recorded on the rating detail page. Managers/owners can then mark it as "no action needed" or escalate it there — the original flag stays on record either way.'
      ],
      es: [
        'En Admin → "Criterios de cliente problemático / soñado" configuras a partir de qué nivel (1–5) y en cuántas categorías una valoración cuenta automáticamente como cliente problemático o soñado.',
        'Ejemplo: "Cliente problemático desde nivel 4 en al menos 1 categoría" significa: en cuanto cualquier categoría reciba un diablo-4 o diablo-5, la valoración cuenta como caso problemático. Un número mínimo más alto = un criterio más estricto (solo se activa con varias categorías malas a la vez).',
        'Este ajuste afecta a todos los lugares donde se calculan las marcas: relevo de turno y estadísticas del perfil de cliente.',
        'Si una valoración cumple alguno de los criterios al guardarse, la marca queda registrada de forma permanente en el detalle de la valoración. Allí, gerentes/propietarios pueden marcarla como "sin incidencia" o escalarla — la marca original queda registrada de todos modos.'
      ]
    }
  },
  {
    id: 'analytics',
    category: 'admin-bewertung',
    icon: '📊',
    title: { de: 'Admin: Trends & Auswertung', en: 'Admin: trends & analytics', es: 'Admin: tendencias y análisis' },
    body: {
      de: [
        'Zeigt für einen wählbaren Zeitraum (7/30/90 Tage) zwei Auswertungen: eine Heatmap nach Wochentag × Tageszeit (Farbe = durchschnittliche Stimmung, Deckkraft = Anzahl Bewertungen), und eine Liste der Kategorien, die am häufigsten ein Problem- oder Traumgast-Flag ausgelöst haben.',
        'Nutzt dieselben Problem-/Traumgast-Kriterien wie unter „Problemgast-/Traumgast-Kriterien" eingestellt — eine Änderung dort wirkt sich auch hier aus.',
        'Dritter Abschnitt "Flagging-Kalibrierung": zeigt pro Mitarbeiter:in, welcher Anteil der eigenen Bewertungen geflaggt wurde, plus den Team-Durchschnitt als Vergleichslinie. Soll keine Mitarbeiter-Bewertung sein, sondern helfen zu erkennen, ob jemand deutlich strenger oder lockerer flaggt als der Rest — oft einfach andere Tische/Schichten, manchmal aber auch ein Gespräch wert (⚠️ markiert deutliche Ausreißer ab mind. 5 eigenen Bewertungen).',
        'Reine Lese-/Auswertungsseite, nur für Manager/Inhaber sichtbar.'
      ],
      en: [
        'Shows two analyses for a chosen time range (7/30/90 days): a heatmap by weekday × time of day (color = average mood, opacity = number of ratings), and a list of the categories that most often triggered a problem or dream-guest flag.',
        'Uses the same problem/dream-guest criteria set under "Problem-guest / dream-guest criteria" — a change there also affects this page.',
        'Third section "Flagging calibration": shows, per staff member, what share of their own ratings got flagged, plus the team average as a reference. Not meant as a staff scorecard — it helps spot whether someone flags noticeably more or less often than the rest, often just different tables/shifts, sometimes worth a conversation (⚠️ marks clear outliers once someone has at least 5 own ratings).',
        'Read-only analytics page, visible to managers/owners only.'
      ],
      es: [
        'Muestra dos análisis para un período elegido (7/30/90 días): un mapa de calor por día de la semana × hora del día (color = ánimo promedio, opacidad = número de valoraciones), y una lista de las categorías que con más frecuencia dispararon una marca de problema o de cliente soñado.',
        'Usa los mismos criterios configurados en "Criterios de cliente problemático / soñado" — un cambio allí también afecta esta página.',
        'Tercera sección "Calibración de marcado": muestra, por persona del equipo, qué proporción de sus propias valoraciones fue marcada, más la media del equipo como referencia. No pretende ser una evaluación del personal — ayuda a detectar si alguien marca notablemente más o menos que el resto, a menudo solo por mesas/turnos distintos, a veces vale la pena hablarlo (⚠️ marca casos claramente atípicos a partir de 5 valoraciones propias).',
        'Página de solo lectura, visible únicamente para gerentes/propietarios.'
      ]
    }
  },
  {
    id: 'push',
    category: 'admin-bewertung',
    icon: '🔔',
    title: { de: 'Problemgast-Alarm (Push)', en: 'Problem-guest alert (push)', es: 'Alerta de huésped problemático (push)' },
    body: {
      de: [
        'Jede:r Manager/Inhaber kann in seinem Profil eine Push-Benachrichtigung aktivieren: sobald irgendein Team-Mitglied einen Gast als Problemgast flaggt, kommt sofort eine Benachrichtigung auf diesem Gerät an — auch wenn Diabla gerade nicht geöffnet ist.',
        'Traumgast-Flags lösen bewusst keine Push aus, um die Benachrichtigungen selten und relevant zu halten.',
        'Die Aktivierung gilt pro Gerät/Browser — wer auf Handy und Laptop benachrichtigt werden möchte, aktiviert es auf beiden.',
        '🔒 Auf dem iPhone funktioniert das nur, wenn die App zuvor zum Home-Bildschirm hinzugefügt wurde (iOS 16.4 oder neuer) und von dort geöffnet wird — in Safari selbst unterstützt iOS keine Push-Benachrichtigungen für Web-Apps.'
      ],
      en: [
        'Any manager/owner can enable a push notification in their profile: as soon as any team member flags a guest as a problem guest, a notification arrives on that device right away — even when Diabla isn’t open.',
        'Dream-guest flags deliberately do not trigger a push, to keep notifications rare and relevant.',
        'Enabling it applies per device/browser — to get notified on both phone and laptop, enable it on both.',
        '🔒 On iPhone this only works if the app was added to the Home Screen first (iOS 16.4 or later) and opened from there — iOS does not support web push notifications inside Safari itself.'
      ],
      es: [
        'Cualquier gerente/propietario puede activar una notificación push en su perfil: en cuanto alguien del equipo marque a un huésped como problemático, llega una notificación a ese dispositivo de inmediato, incluso si Diabla no está abierto.',
        'Las marcas de huésped soñado no disparan push intencionalmente, para mantener las notificaciones poco frecuentes y relevantes.',
        'La activación es por dispositivo/navegador — para recibir avisos en el móvil y en el portátil, actívalo en ambos.',
        '🔒 En iPhone solo funciona si la app se añadió antes a la pantalla de inicio (iOS 16.4 o posterior) y se abre desde ahí — iOS no admite notificaciones push web dentro de Safari.'
      ]
    }
  },
  {
    id: 'admin',
    category: 'admin-team',
    icon: '🗂️',
    title: { de: 'Admin-Übersicht', en: 'Admin overview', es: 'Resumen de administración' },
    body: {
      de: [
        'Manager/Inhaber erreichen den Admin-Bereich über Profil → „Admin öffnen". Dort sind alle Einstellungen nach Funktionsbereich in Kacheln gruppiert: Team & Zugang, Bewertungssystem, Betrieb und Bezeichnungen.',
        'Jede Kachel führt direkt zur passenden Unterseite — Details dazu in den jeweils eigenen Abschnitten dieses Handbuchs.'
      ],
      en: [
        'Managers/owners reach the admin area via Profile → "Open admin". There, every setting is grouped by function into tiles: Team & access, Rating system, Operations and Wording.',
        'Each tile leads straight to the matching sub-page — details in that topic’s own section of this manual.'
      ],
      es: [
        'Los gerentes/propietarios acceden al área de administración desde Perfil → "Abrir administración". Allí todos los ajustes están agrupados por función en tarjetas: Equipo y acceso, Sistema de valoración, Operativa y Terminología.',
        'Cada tarjeta lleva directamente a la subpágina correspondiente — más detalles en la sección propia de cada tema en este manual.'
      ]
    }
  },
  {
    id: 'mitarbeiter',
    category: 'admin-team',
    icon: '👔',
    title: { de: 'Admin: Mitarbeiter & PIN-Login', en: 'Admin: staff & PIN login', es: 'Admin: personal y acceso por PIN' },
    body: {
      de: [
        'Manager/Inhaber legen Mitarbeiter mit Name + Rolle an. Statt E-Mail/Passwort bekommt jeder einen 6-stelligen PIN, mit dem er sich über /pin (Betriebs-Code eingeben, Name antippen, PIN eintippen) einloggt.',
        'Mitarbeiter werden nie gelöscht, nur deaktiviert — die historischen Bewertungen bleiben so immer korrekt zugeordnet. Ein PIN lässt sich jederzeit zurücksetzen.'
      ],
      en: [
        'Managers/owners create staff with a name + role. Instead of email/password, each gets a 6-digit PIN to log in via /pin (enter venue code, tap name, type PIN).',
        'Staff are never deleted, only deactivated — so historical ratings always stay correctly attributed. A PIN can be reset at any time.'
      ],
      es: [
        'Los gerentes/propietarios crean al personal con nombre + rol. En lugar de correo/contraseña, cada uno recibe un PIN de 6 dígitos para acceder vía /pin (código del local, tocar el nombre, escribir el PIN).',
        'El personal nunca se elimina, solo se desactiva — así las valoraciones históricas siempre quedan correctamente atribuidas. Un PIN puede restablecerse en cualquier momento.'
      ]
    }
  },
  {
    id: 'leaderboard',
    category: 'betrieb',
    icon: '🏆',
    title: { de: 'Bestenliste (Gamification)', en: 'Leaderboard (gamification)', es: 'Clasificación (gamificación)' },
    body: {
      de: [
        'Über das 🏆-Icon im Dashboard gelangt ihr zur Bestenliste: eine Rangliste des Teams nach den selbst erfassten Bewertungen (7/30/90 Tage wählbar). Punkte = Summe aller Engelchen- minus Teufel-Werte der eigenen Bewertungen, plus Anzeige der Traumgast-Treffer (😇).',
        'Nur Mitarbeiter:innen, die im gewählten Zeitraum selbst mindestens eine Bewertung erfasst haben, tauchen auf. Der eigene Platz ist golden hervorgehoben.'
      ],
      en: [
        'The 🏆 icon on the Dashboard opens the leaderboard: a team ranking based on the ratings each person recorded themselves (choose 7/30/90 days). Points = sum of all dream minus problem scores from your own ratings, plus a count of dream-guest hits (😇).',
        'Only staff who recorded at least one rating in the chosen range show up. Your own spot is highlighted in gold.'
      ],
      es: [
        'El icono 🏆 en el Dashboard abre la clasificación: un ranking del equipo según las valoraciones que cada persona registró (elige 7/30/90 días). Puntos = suma de todos los valores positivos menos los negativos de tus propias valoraciones, más el número de aciertos de cliente soñado (😇).',
        'Solo aparece el personal que registró al menos una valoración en el período elegido. Tu propio puesto se resalta en dorado.'
      ]
    }
  },
  {
    id: 'branding',
    category: 'admin-marke',
    icon: '🎨',
    title: { de: 'Admin: Branding (Logo, Farben, Banner, Icon)', en: 'Admin: branding (logo, colors, banner, icon)', es: 'Admin: identidad visual (logo, colores, banner, icono)' },
    body: {
      de: [
        'Unter Admin → „Branding" lässt sich das Standard-Gold und -Rot von Diabla durch zwei eigene Markenfarben ersetzen, ein eigenes Logo hochladen, ein Banner-Bild oben im Verlauf setzen und ein eigenes Browser-Tab-Icon hinterlegen — praktisch für Hotelketten oder Gruppen mit mehreren Venues, die ihr eigenes Erscheinungsbild wollen. Alles ist optional: ohne eigene Einstellungen läuft die App mit den Diabla-Standardwerten weiter.',
        'Die Primärfarbe (Gold) und Sekundärfarbe (Rot, u. a. bei Problem-Gast-Markierungen) wirken überall, wo bisher die Standardfarben verwendet wurden, direkt nach dem Speichern. Da die Farben erst nach dem Einloggen bekannt sind, bleibt der Login-Bildschirm selbst beim Diabla-Standarddesign.',
        'Das Banner-Bild erscheint stattdessen oben im Verlauf — dem Bildschirm, den das Team nach dem Einloggen täglich zuerst sieht.',
        'Das Browser-Tab-Icon ersetzt nur das kleine Icon im Browser-Tab, NICHT das App-Icon beim Installieren als PWA auf dem Homescreen — das ist technisch für alle Venues gemeinsam (ein gemeinsames manifest.json).'
      ],
      en: [
        'Under Admin → "Branding" you can replace Diabla\'s default gold and red with your own two brand colors, upload your own logo, set a banner image at the top of the history view, and set your own browser tab icon — handy for hotel chains or groups with multiple venues who want their own look. Everything is optional: without your own settings, the app keeps running with the Diabla defaults.',
        'The primary color (gold) and secondary color (red, used e.g. for problem-guest flags) apply everywhere the default colors were used before, right after saving. Since the colors are only known after logging in, the login screen itself stays on the Diabla default design.',
        'The banner image appears at the top of the history view instead — the screen the team sees first every day after logging in.',
        'The browser tab icon only replaces the small icon in the browser tab, NOT the app icon when installing as a PWA on the home screen – that is technically shared across all venues (one shared manifest.json).'
      ],
      es: [
        'En Admin → "Identidad visual" puedes reemplazar el dorado y el rojo por defecto de Diabla por dos colores de marca propios, subir tu propio logo, poner una imagen de banner en la parte superior del historial y definir tu propio icono de pestaña del navegador — útil para cadenas hoteleras o grupos con varios locales que quieren su propia imagen. Todo es opcional: sin ajustes propios, la app sigue funcionando con los valores por defecto de Diabla.',
        'El color primario (dorado) y el color secundario (rojo, usado p. ej. en marcas de cliente problemático) se aplican en todos los lugares donde antes se usaban los colores por defecto, justo después de guardar. Como los colores solo se conocen tras iniciar sesión, la pantalla de inicio de sesión en sí conserva el diseño por defecto de Diabla.',
        'La imagen de banner aparece en su lugar en la parte superior del historial — la pantalla que el equipo ve primero cada día tras iniciar sesión.',
        'El icono de pestaña del navegador solo reemplaza el pequeño icono de la pestaña, NO el icono de la app al instalarla como PWA en la pantalla de inicio — eso es técnicamente compartido entre todos los locales (un único manifest.json).'
      ]
    }
  },
  {
    id: 'admin-funktionen',
    category: 'admin-betrieb',
    icon: '🧩',
    title: { de: 'Admin: Funktionen (Module an/aus)', en: 'Admin: features (modules on/off)', es: 'Admin: funciones (módulos on/off)' },
    body: {
      de: [
        'Unter Admin → „Funktionen" lassen sich einzelne optionale Module ein- oder ausschalten: Bestenliste, Schichtübergabe, die Admin-Auswertung sowie Foto- und Sprachnotiz-Anhänge bei neuen Bewertungen.',
        'Das Prinzip: nichts hier ist Pflicht, alles lässt sich jederzeit wieder umkehren. Ein ausgeschaltetes Modul verliert keine Daten — es verschwindet nur aus Menüs und Buttons, bis es wieder eingeschaltet wird.',
        'Pflichtbestandteile wie die Gästezuordnung bei neuen Bewertungen, Tische oder Schichten sind bewusst NICHT Teil dieser Liste — die gehören entweder zum Kernablauf oder haben schon ihren eigenen Schalter (z. B. „Schichten verwenden" unter Admin → Schichten).'
      ],
      en: [
        'Under Admin → "Features" you can turn individual optional modules on or off: the leaderboard, shift handover, the admin analytics view, and photo/voice-note attachments on new ratings.',
        'The principle: nothing here is required, and everything can be reversed at any time. A turned-off module doesn\'t lose any data — it just disappears from menus and buttons until switched back on.',
        'Core parts such as guest attribution on new ratings, tables or shifts are deliberately NOT part of this list — those either belong to the core workflow or already have their own switch (e.g. "use shifts" under Admin → Shifts).'
      ],
      es: [
        'En Admin → "Funciones" puedes activar o desactivar módulos opcionales individuales: la clasificación, el relevo de turno, el panel de análisis de administración y los adjuntos de foto/nota de voz en nuevas valoraciones.',
        'El principio: nada aquí es obligatorio y todo se puede revertir en cualquier momento. Un módulo desactivado no pierde datos — solo desaparece de menús y botones hasta que se vuelve a activar.',
        'Partes esenciales como la asignación de cliente en nuevas valoraciones, las mesas o los turnos NO forman parte de esta lista a propósito — esas pertenecen al flujo principal o ya tienen su propio interruptor (p. ej. "usar turnos" en Admin → Turnos).'
      ]
    }
  },
  {
    id: 'testdaten',
    category: 'admin-betrieb',
    icon: '🧪',
    title: { de: 'Admin: Testdaten', en: 'Admin: test data', es: 'Admin: datos de prueba' },
    body: {
      de: [
        'Unter Admin → „Testdaten" lassen sich mit einem Klick drei anschauliche Beispiel-Einträge anlegen: Mitarbeiter verschiedener Rollen (inkl. PIN zum Einloggen), zwei Gäste und drei Bewertungen (ein Traumgast-Moment, eine Beschwerde mit Problem-Flag, ein versöhnlicher zweiter Besuch) — so lässt sich Dashboard, Verlauf, Analytics & Co. direkt ausprobieren, bevor echte Daten da sind.',
        'Alle Testeinträge sind überall mit einem goldenen „Demo"-Badge markiert. Über denselben Button lassen sie sich jederzeit wieder vollständig entfernen (inkl. der Demo-Logins) — echte Daten bleiben davon unberührt.'
      ],
      en: [
        'Under Admin → "Test data" you can create three illustrative example entries with one click: staff with different roles (incl. a PIN to log in), two guests, and three ratings (a dream-guest moment, a complaint with a problem flag, and a conciliatory second visit) — so you can try out the Dashboard, History, Analytics and more right away, before real data exists.',
        'Every test entry is marked everywhere with a gold "Demo" badge. The same button also removes them completely again at any time (including the demo logins) — real data stays untouched.'
      ],
      es: [
        'En Admin → "Datos de prueba" puedes crear con un clic tres entradas de ejemplo ilustrativas: personal con distintos roles (con PIN para iniciar sesión), dos huéspedes y tres valoraciones (un momento de cliente soñado, una queja con marca de problema, y una segunda visita conciliadora) — así puedes probar el Dashboard, el Historial, Analytics y más antes de tener datos reales.',
        'Todas las entradas de prueba están marcadas en todas partes con una insignia dorada "Demo". El mismo botón también las elimina por completo en cualquier momento (incluidos los accesos demo) — los datos reales no se ven afectados.'
      ]
    }
  },
  {
    id: 'abteilungen',
    category: 'admin-bewertung',
    icon: '🗂️',
    title: { de: 'Abteilungstrennung (Front Office/F&B)', en: 'Department split (Front Office/F&B)', es: 'Separación por departamentos (Front Office/F&B)' },
    body: {
      de: [
        'Für größere Betriebe (z. B. Hotels) lässt sich jede Kategorie und jeder Mitarbeiter optional einer Abteilung zuordnen: „Front Office" oder „Küche & Service (F&B)". In „Neue Bewertung" sieht man dann nur noch die Kategorien der eigenen Abteilung.',
        'Für kleine Betriebe wie Gustos ändert sich nichts: ohne Zuordnung (Standardeinstellung „Keine Einschränkung") sehen alle weiterhin alle Kategorien. Die Zuordnung erfolgt unter Admin → „Mitarbeiter" bzw. „Kategorien & Tags".'
      ],
      en: [
        'For larger properties (e.g. hotels), every category and staff member can optionally be assigned a department: "Front Office" or "Food & Beverage (F&B)". In "New rating" you then only see categories from your own department.',
        'For small venues like Gustos, nothing changes: with no assignment (default "No restriction"), everyone keeps seeing all categories. Assign departments under Admin → "Staff" or "Categories & tags".'
      ],
      es: [
        'Para propiedades más grandes (p. ej. hoteles), cada categoría y cada miembro del personal puede asignarse opcionalmente a un departamento: "Front Office" o "Alimentos y Bebidas (F&B)". En "Nueva valoración" solo verás entonces las categorías de tu propio departamento.',
        'Para locales pequeños como Gustos, nada cambia: sin asignación (por defecto "Sin restricción"), todos siguen viendo todas las categorías. La asignación se hace en Admin → "Personal" o "Categorías y etiquetas".'
      ]
    }
  },
  {
    id: 'kategorien',
    category: 'admin-bewertung',
    icon: '🏷️',
    title: { de: 'Admin: Kategorien & Tags', en: 'Admin: categories & tags', es: 'Admin: categorías y etiquetas' },
    body: {
      de: [
        'Kategorien (die Schieberegler in „Neue Bewertung") und Tags gehören jeweils zu eurem Betrieb — zwei Venues können völlig unterschiedliche oder gleichnamige Kategorien haben, ohne sich zu stören.',
        'Reihenfolge per ↑/↓, Übersetzung in DE/EN/ES beim Anlegen direkt mitpflegen. Deaktivieren statt löschen, damit alte Bewertungen weiter korrekt beschriftet bleiben.'
      ],
      en: [
        'Categories (the sliders in "New rating") and tags each belong to your venue — two venues can have completely different or identically-named categories without conflicting.',
        'Reorder with ↑/↓, maintain DE/EN/ES translations right when creating one. Deactivate rather than delete, so old ratings stay correctly labeled.'
      ],
      es: [
        'Las categorías (los controles en "Nueva valoración") y las etiquetas pertenecen a tu local — dos locales pueden tener categorías totalmente distintas o con el mismo nombre sin interferir entre sí.',
        'Reordena con ↑/↓, mantén las traducciones DE/EN/ES al crearlas. Desactiva en lugar de eliminar, para que las valoraciones antiguas sigan correctamente etiquetadas.'
      ]
    }
  },
  {
    id: 'coaching',
    category: 'betrieb',
    icon: '🌱',
    title: { de: 'Problemfälle: Coaching statt Bestrafung', en: 'Problem cases: coaching, not punishment', es: 'Casos problemáticos: coaching, no castigo' },
    body: {
      de: [
        'Wenn eine Bewertung als herausfordernde Begegnung markiert wird (Bewertungsdetail und Schichtübergabe), erscheint zusätzlich ein kurzer, konkreter Tipp, wie eine ähnliche Situation beim nächsten Mal gut gemeistert werden kann — statt nur "Problemfall" anzuzeigen.',
        'Ziel ist, aus jeder schwierigen Begegnung etwas fürs Team mitzunehmen, nicht jemanden bloßzustellen. Der Tipp richtet sich nach der am stärksten betroffenen Kategorie der Bewertung.'
      ],
      en: [
        'When a rating is flagged as a challenging encounter (rating detail and shift handover), a short, concrete tip appears for how to handle a similar situation well next time — instead of just showing "problem case".',
        'The goal is for the team to take something useful from every difficult encounter, not to call anyone out. The tip is based on the rating\'s most strongly affected category.'
      ],
      es: [
        'Cuando una valoración se marca como un encuentro difícil (detalle de la valoración y relevo de turno), aparece además un consejo breve y concreto sobre cómo manejar bien una situación similar la próxima vez — en vez de solo mostrar "caso problemático".',
        'El objetivo es que el equipo aprenda algo útil de cada encuentro difícil, no señalar a nadie. El consejo se basa en la categoría más afectada de la valoración.'
      ]
    }
  },
  {
    id: 'vorlesen',
    category: 'betrieb',
    icon: '🔊',
    title: { de: 'Schichtübergabe vorlesen lassen', en: 'Have the shift handover read aloud', es: 'Escuchar el relevo de turno' },
    body: {
      de: [
        'Über „🔊 Zusammenfassung vorlesen" in der Schichtübergabe liest das Gerät eine kurze gesprochene Zusammenfassung vor (Anzahl Bewertungen, herausfordernde Fälle, Traumgäste, betroffene Tische) — praktisch, wenn Hände oder Augen gerade anderweitig gebraucht werden.',
        'Nutzt die Sprachausgabe des Geräts/Browsers in der jeweils eingestellten Sprache (DE/EN/ES). Auf manchen älteren Browsern ist der Button evtl. nicht sichtbar, wenn Sprachausgabe nicht unterstützt wird.'
      ],
      en: [
        'The "🔊 Read summary aloud" button in the shift handover has the device speak a short summary out loud (number of ratings, challenging cases, dream guests, affected tables) — handy when hands or eyes are busy elsewhere.',
        'Uses the device/browser\'s built-in speech output in the currently set language (DE/EN/ES). On some older browsers the button may not appear if speech output isn\'t supported.'
      ],
      es: [
        'El botón "🔊 Leer resumen en voz alta" en el relevo de turno hace que el dispositivo lea en voz alta un resumen breve (número de valoraciones, casos difíciles, clientes soñados, mesas afectadas) — útil cuando las manos o los ojos están ocupados.',
        'Usa la síntesis de voz del dispositivo/navegador en el idioma configurado (DE/EN/ES). En algunos navegadores antiguos el botón puede no aparecer si no se admite la síntesis de voz.'
      ]
    }
  },
  {
    id: 'bezeichnungen',
    category: 'admin-marke',
    icon: '🏷️',
    title: { de: 'Eigene Bezeichnungen (branchenneutral)', en: 'Custom wording (industry-neutral)', es: 'Terminología propia (neutral por sector)' },
    body: {
      de: [
        'Die Wörter „Tisch" und „Schicht" sind nur Standard-Voreinstellungen für ein Restaurant — unter Admin → „Bezeichnungen" lässt sich das pro Sprache umbenennen, mit Einzahl und Mehrzahl getrennt.',
        'Ein Hotel nennt es vielleicht „Zimmer"/„Zimmer", ein Beautysalon „Kabine"/„Kabinen", ein Club „Loge"/„Logen". Die Änderung wirkt sofort überall dort, wo das Wort in der Oberfläche auftaucht — Dropdown-Platzhalter, Admin-Titel, Schichtübergabe-Texte usw.',
        'Das Feature „Schichtübergabe" selbst behält seinen Namen (der Begriff „Schicht" ist über alle Hospitality-Branchen hinweg gebräuchlich), nur die konkrete Bezeichnung des Zeitfensters folgt eurer Wahl.'
      ],
      en: [
        'The words "table" and "shift" are just restaurant-flavored defaults — under Admin → "Wording" you can rename them per language, with singular and plural kept separate.',
        'A hotel might call it "room"/"rooms", a spa "cabin"/"cabins", a club "booth"/"booths". The change applies immediately everywhere that word appears in the interface — dropdown placeholders, admin titles, shift-handover texts, etc.',
        'The "shift handover" feature itself keeps its name (the word "shift" is common across hospitality anyway) — only the concrete name for the time window follows your choice.'
      ],
      es: [
        'Las palabras "mesa" y "turno" son solo valores por defecto con sabor a restaurante — en Admin → "Terminología" puedes renombrarlas por idioma, con singular y plural por separado.',
        'Un hotel podría llamarlo "habitación"/"habitaciones", un spa "cabina"/"cabinas", un club "reservado"/"reservados". El cambio se aplica de inmediato en todos los lugares de la interfaz donde aparece esa palabra — marcadores de menús desplegables, títulos de administración, textos del relevo de turno, etc.',
        'La función "relevo de turno" conserva su nombre (la palabra "turno" es común en toda la hostelería) — solo el nombre concreto de la franja horaria sigue vuestra elección.'
      ]
    }
  },
  {
    id: 'tische',
    category: 'admin-betrieb',
    icon: '🪑',
    title: { de: 'Admin: Tische & Bereiche', en: 'Admin: tables & areas', es: 'Admin: mesas y zonas' },
    body: {
      de: [
        'Optional: benannte Tische/Plätze anlegen (z. B. „Bar 4", „Zimmer 12"), mit optionalem Bereich und Sitzplatzzahl. Sobald mindestens einer existiert, wird in „Neue Bewertung" automatisch ein Dropdown daraus — vorher bleibt es ein freies Textfeld.',
        'Wie euer Team „Tisch" nennt, legt ihr an anderer Stelle fest — siehe Abschnitt „Eigene Bezeichnungen" bzw. Admin → „Bezeichnungen".',
        'Pro Tisch lässt sich ein 🔳 QR-Code erzeugen und herunterladen (z. B. zum Ausdrucken und an den Tisch kleben). Scannt ein Teammitglied ihn mit seinem (eingeloggten) Handy, öffnet sich „Neue Bewertung" direkt mit vorausgewähltem Tisch — spart das manuelle Suchen in der Liste. Ein Login ist weiterhin nötig, der QR-Code ersetzt keine Authentifizierung.'
      ],
      en: [
        'Optional: create named tables/spots (e.g. "Bar 4", "Room 12"), with an optional area and seat count. As soon as at least one exists, "New rating" automatically shows a dropdown instead of the free-text field.',
        'What your team calls a "table" is set elsewhere — see the "Custom wording" section, or Admin → "Wording".',
        'Each table can generate a downloadable 🔳 QR code (handy to print and stick on the table). When a team member scans it with their (logged-in) phone, "New rating" opens directly with that table pre-selected — no more hunting through the list. A login is still required; the QR code is not a substitute for authentication.'
      ],
      es: [
        'Opcional: crea mesas/puestos con nombre (p. ej. "Barra 4", "Habitación 12"), con zona y número de asientos opcionales. En cuanto exista al menos una, "Nueva valoración" muestra automáticamente un menú desplegable en lugar del campo de texto libre.',
        'Cómo llama tu equipo a una "mesa" se define en otro lugar — ver la sección "Terminología propia", o Admin → "Terminología".',
        'Para cada mesa se puede generar un código 🔳 QR descargable (útil para imprimir y pegar en la mesa). Si un miembro del equipo lo escanea con su teléfono (ya con sesión iniciada), se abre "Nueva valoración" con la mesa ya seleccionada — ahorra tener que buscarla en la lista. Sigue siendo necesario iniciar sesión; el código QR no sustituye la autenticación.'
      ]
    }
  },
  {
    id: 'schichten',
    category: 'admin-betrieb',
    icon: '🕐',
    title: { de: 'Admin: Schichten & Öffnungszeiten', en: 'Admin: shifts & opening hours', es: 'Admin: turnos y horarios' },
    body: {
      de: [
        'Schalter „Schichten verwenden": ganz aus, wenn euer Betrieb keine Schichten braucht — dann entfällt die Schichtabfrage bei „Neue Bewertung" komplett.',
        'Schichten mit Name + Zeitfenster anlegen (auch über Mitternacht hinweg möglich, z. B. 18:00–02:00). Die aktuell laufende Schicht wird automatisch vorausgewählt.',
        'Öffnungszeiten pro Wochentag, inkl. „geschlossen"-Schalter.',
        'Wie euer Team „Schicht" nennt, legt ihr an anderer Stelle fest — siehe Abschnitt „Eigene Bezeichnungen" bzw. Admin → „Bezeichnungen".'
      ],
      en: [
        '"Use shifts" toggle: switch off entirely if your venue doesn’t need shifts — the shift question then disappears from "New rating" completely.',
        'Create shifts with a name + time window (can span midnight, e.g. 18:00–02:00). The currently running shift is auto-selected.',
        'Opening hours per weekday, including a "closed" toggle.',
        'What your team calls a "shift" is set elsewhere — see the "Custom wording" section, or Admin → "Wording".'
      ],
      es: [
        'Interruptor "usar turnos": desactívalo por completo si tu local no necesita turnos — entonces la pregunta de turno desaparece de "Nueva valoración".',
        'Crea turnos con nombre + franja horaria (puede cruzar la medianoche, p. ej. 18:00–02:00). El turno en curso se preselecciona automáticamente.',
        'Horarios de apertura por día de la semana, incluido un interruptor de "cerrado".',
        'Cómo llama tu equipo a un "turno" se define en otro lugar — ver la sección "Terminología propia", o Admin → "Terminología".'
      ]
    }
  },
  {
    id: 'admin-gaeste',
    category: 'admin-betrieb',
    icon: '👥',
    title: { de: 'Admin: Gäste-Datenbank', en: 'Admin: guest database', es: 'Admin: base de datos de clientes' },
    body: {
      de: [
        'Über die Zeit sammeln sich Gästeprofile von Laufkundschaft und Gästen, die nie wiederkommen — diese Ansicht hilft beim Aufräumen, sortiert standardmäßig nach „lange nicht gesehen" (keine Bewertung seit 6+ Monaten zuerst).',
        '„Archivieren" blendet einen Gast aus den normalen Listen (Gästesuche, Gästeliste) aus, ohne etwas zu löschen — jederzeit per „Reaktivieren" rückgängig zu machen. Das ist die empfohlene Standardaktion.',
        '„Endgültig löschen" entfernt Name, Spitzname und Beschreibung unwiderruflich. Die zugehörigen Bewertungen bleiben erhalten, aber ohne Gastbezug (pseudonymisiert) — so bleiben Auswertungen, Bestenliste und Schichtübergabe korrekt, aber der Gast selbst ist nicht mehr auffindbar. Das lässt sich nicht rückgängig machen.',
        '🔒 Achtung: ein Freitext-Kommentar oder ein Foto in einer alten Bewertung kann trotzdem noch einen Namen oder ein Gesicht zeigen — das endgültige Löschen des Gästeprofils entfernt das nicht automatisch mit.'
      ],
      en: [
        'Over time, profiles from walk-ins and guests who never return pile up — this view helps you clean house, sorted by default by "not seen in a while" (no rating in 6+ months first).',
        '"Archive" hides a guest from the normal lists (guest search, guest list) without deleting anything — reversible any time via "Reactivate". This is the recommended default action.',
        '"Delete permanently" removes name, nickname and description irreversibly. The associated ratings are kept, but with no guest link (pseudonymized) — so analytics, the leaderboard and shift handover stay accurate, while the guest itself can no longer be found. This cannot be undone.',
        '🔒 Note: a free-text comment or photo on an old rating can still show a name or a face — permanently deleting the guest profile does not remove that automatically.'
      ],
      es: [
        'Con el tiempo se acumulan perfiles de clientes ocasionales y clientes que nunca vuelven — esta vista ayuda a poner orden, ordenada por defecto por "sin ver hace tiempo" (sin valoración en 6+ meses primero).',
        '"Archivar" oculta a un cliente de las listas normales (búsqueda de clientes, lista de clientes) sin eliminar nada — reversible en cualquier momento con "Reactivar". Esta es la acción recomendada por defecto.',
        '"Eliminar definitivamente" elimina nombre, apodo y descripción de forma irreversible. Las valoraciones asociadas se conservan, pero sin vínculo al cliente (pseudonimizadas) — así los análisis, la clasificación y el relevo de turno siguen siendo correctos, aunque el cliente ya no se pueda encontrar. Esto no se puede deshacer.',
        '🔒 Atención: un comentario de texto libre o una foto en una valoración antigua todavía puede mostrar un nombre o una cara — eliminar definitivamente el perfil del cliente no elimina eso automáticamente.'
      ]
    }
  },
  {
    id: 'sprachen',
    category: 'grundlagen',
    icon: '🌐',
    title: { de: 'Mehrsprachigkeit', en: 'Multiple languages', es: 'Varios idiomas' },
    body: {
      de: [
        'Jeder Mitarbeiter stellt seine Sprache im eigenen Profil ein (DE/EN/ES) — die komplette Oberfläche folgt automatisch. Kategorien und Tags werden in allen drei Sprachen gepflegt, damit jeder sie in seiner eigenen Sprache sieht.'
      ],
      en: [
        'Every staff member sets their own language in their profile (DE/EN/ES) — the entire interface follows automatically. Categories and tags are maintained in all three languages so everyone sees them in their own.'
      ],
      es: [
        'Cada miembro del equipo elige su idioma en su propio perfil (DE/EN/ES) — toda la interfaz lo sigue automáticamente. Las categorías y etiquetas se mantienen en los tres idiomas para que cada uno las vea en el suyo.'
      ]
    }
  }
]

function SectionAccordion({
  sections,
  lang,
  openId,
  setOpenId,
  showCategoryBadge
}: {
  sections: HelpSection[]
  lang: Lang
  openId: string | null
  setOpenId: (id: string | null) => void
  showCategoryBadge?: boolean
}) {
  return (
    <ul className="mt-3 space-y-2">
      {sections.map((section) => {
        const isOpen = openId === section.id
        const cat = CATEGORIES.find((c) => c.id === section.category)
        return (
          <li key={section.id} id={section.id} className="rounded-xl border border-diabla-outline/40">
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : section.id)}
              className="flex w-full items-center justify-between gap-2 p-3 text-left text-sm font-medium"
            >
              <span>{section.icon} {section.title[lang]}</span>
              <span className="text-diabla-muted">{isOpen ? '−' : '+'}</span>
            </button>
            {isOpen && (
              <div className="space-y-2 px-3 pb-3">
                {showCategoryBadge && cat && (
                  <span className="inline-block rounded-full border border-diabla-outline/50 px-2 py-0.5 text-[10px] text-diabla-muted">
                    {cat.icon} {cat.title[lang]}
                  </span>
                )}
                {section.body[lang].map((p, i) => (
                  <p key={i} className="text-sm text-diabla-ivory/90">{p}</p>
                ))}
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

export default function Hilfe() {
  const { profile } = useAuth()
  const lang = normalizeLang(profile?.language)
  const location = useLocation()
  const [query, setQuery] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)
  const [openCategory, setOpenCategory] = useState<CategoryId | null>(null)

  useEffect(() => {
    const hash = location.hash.replace('#', '')
    if (hash) {
      const section = SECTIONS.find((s) => s.id === hash)
      if (section) setOpenCategory(section.category)
      setOpenId(hash)
      const el = document.getElementById(hash)
      if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
    }
  }, [location.hash])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return null
    return SECTIONS.filter(
      (s) => s.title[lang].toLowerCase().includes(q) || s.body[lang].some((p) => p.toLowerCase().includes(q))
    )
  }, [query, lang])

  const searching = filtered !== null
  const currentCategory = !searching && openCategory ? CATEGORIES.find((c) => c.id === openCategory) ?? null : null
  const sectionsInCategory = currentCategory ? SECTIONS.filter((s) => s.category === currentCategory.id) : []

  return (
    <div className="mx-auto max-w-md p-5">
      <header className="flex items-center justify-between py-3">
        <h1 className="text-lg font-semibold">{t(lang, 'nav.hilfe')}</h1>
        <Link to="/verlauf" className="text-sm text-diabla-muted">{t(lang, 'common.back')}</Link>
      </header>

      <input
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setOpenId(null)
        }}
        placeholder={lang === 'en' ? 'Search manual …' : lang === 'es' ? 'Buscar en el manual …' : 'Handbuch durchsuchen …'}
        className="w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-2 text-sm"
      />

      {searching ? (
        filtered.length === 0 ? (
          <p className="mt-4 text-sm text-diabla-muted">
            {lang === 'en' ? 'No matches.' : lang === 'es' ? 'Sin resultados.' : 'Keine Treffer.'}
          </p>
        ) : (
          <SectionAccordion sections={filtered} lang={lang} openId={openId} setOpenId={setOpenId} showCategoryBadge />
        )
      ) : currentCategory ? (
        <>
          <button
            type="button"
            onClick={() => {
              setOpenCategory(null)
              setOpenId(null)
            }}
            className="mt-3 flex items-center gap-1 text-sm text-diabla-muted"
          >
            ← {lang === 'en' ? 'All categories' : lang === 'es' ? 'Todas las categorías' : 'Alle Kategorien'}
          </button>
          <h2 className="mt-2 text-sm font-semibold">{currentCategory.icon} {currentCategory.title[lang]}</h2>
          <SectionAccordion sections={sectionsInCategory} lang={lang} openId={openId} setOpenId={setOpenId} />
        </>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-3">
          {CATEGORIES.map((cat) => {
            const count = SECTIONS.filter((s) => s.category === cat.id).length
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setOpenCategory(cat.id)}
                className="flex flex-col gap-1 rounded-xl border border-diabla-outline/40 p-3 text-left hover:border-diabla-gold/60"
              >
                <span className="text-2xl">{cat.icon}</span>
                <span className="text-sm font-semibold">{cat.title[lang]}</span>
                <span className="text-xs leading-snug text-diabla-muted">{cat.desc[lang]}</span>
                <span className="mt-1 text-[10px] text-diabla-muted">
                  {count} {lang === 'en' ? 'topics' : lang === 'es' ? 'temas' : 'Themen'}
                </span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
