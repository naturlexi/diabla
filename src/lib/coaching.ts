import type { Lang } from './i18n'

/**
 * Coaching-Tipps für Problemfall-Flags (Prio D): statt nur "Problemfall geflaggt" anzuzeigen,
 * gibt es einen kurzen, konstruktiven Hinweis, wie die Situation künftig gut gemeistert werden kann.
 * Framing bewusst nicht anklagend ("der Gast war schwierig"), sondern handlungsorientiert fürs Team.
 * Tipps sind nach dem category-key der auslösenden Kategorie sortiert; unbekannte/custom Kategorien
 * (jede Venue kann eigene Kategorien anlegen) bekommen einen generischen, trotzdem nützlichen Tipp.
 */
const TIPS_BY_CATEGORY_KEY: Record<string, Record<Lang, string>> = {
  puenktlichkeit: {
    de: 'Tipp: Bei Verzögerungen früh und aktiv informieren, statt abzuwarten – eine kurze Erklärung plus Zeitschätzung nimmt oft schon die Spannung raus.',
    en: 'Tip: When things run late, give a heads-up early rather than waiting it out — a short explanation plus a time estimate usually defuses the tension.',
    es: 'Consejo: ante retrasos, avisa pronto y de forma proactiva en vez de esperar — una breve explicación más una estimación de tiempo suele calmar la tensión.'
  },
  freundlichkeit: {
    de: 'Tipp: Bei angespannter Stimmung bewusst langsamer sprechen und aktiv zuhören – das entschärft mehr als Rechtfertigen.',
    en: 'Tip: When the mood is tense, slow down and actively listen — that defuses more than justifying yourself.',
    es: 'Consejo: si el ambiente está tenso, habla más despacio y escucha activamente — eso calma más que justificarse.'
  },
  trinkgeld: {
    de: 'Tipp: Trinkgeld ist selten der eigentliche Punkt – meist steckt ein anderes Erlebnis-Detail dahinter. Lohnt sich, beim nächsten Kontakt kurz nachzufragen, was insgesamt gefehlt hat.',
    en: 'Tip: Tipping is rarely the real issue – there is usually another experience detail behind it. Worth a short, curious follow-up next time about what felt missing overall.',
    es: 'Consejo: la propina rara vez es el verdadero problema – suele haber otro detalle de la experiencia detrás. Vale la pena preguntar brevemente qué faltó en general.'
  },
  gruppendynamik: {
    de: 'Tipp: Bei großen oder unruhigen Gruppen hilft oft ein klarer Ansprechpartner am Tisch plus ein kurzer, freundlicher Rahmen zu Beginn ("Wer bestellt für die Runde?").',
    en: 'Tip: With large or lively groups, naming one clear point of contact at the table plus setting a friendly tone early ("who\'s ordering for the group?") often helps.',
    es: 'Consejo: con grupos grandes o animados, suele ayudar tener un interlocutor claro en la mesa y marcar un tono amable desde el inicio ("¿quién pide por el grupo?").'
  },
  sonderwunsch: {
    de: 'Tipp: Sonderwünsche früh und konkret bestätigen (am besten wiederholen, was verstanden wurde) – Missverständnisse entstehen fast immer am Anfang, nicht am Ende.',
    en: 'Tip: Confirm special requests early and concretely (best to repeat back what was understood) – misunderstandings almost always start at the beginning, not the end.',
    es: 'Consejo: confirma los pedidos especiales pronto y de forma concreta (repite lo entendido) – los malentendidos casi siempre empiezan al principio, no al final.'
  }
}

const GENERIC_TIP: Record<Lang, string> = {
  de: 'Tipp: Kurz im Team besprechen, was in dem Moment gut geholfen hätte – oft reicht schon eine kleine Anpassung beim nächsten Mal.',
  en: 'Tip: Take a moment with the team to discuss what would have helped in that moment – often a small adjustment next time is enough.',
  es: 'Consejo: comenta brevemente con el equipo qué habría ayudado en ese momento – a menudo basta un pequeño ajuste la próxima vez.'
}

/** Wählt die stärkste (höchste Magnitude) Teufel-Kategorie der Bewertung als Grundlage für den Tipp. */
export function coachingTipForScores(
  scores: { category_key: string; polarity: 'teufel' | 'engel'; magnitude: number }[],
  lang: Lang
): string {
  const teufelScores = scores.filter((s) => s.polarity === 'teufel').sort((a, b) => b.magnitude - a.magnitude)
  const top = teufelScores[0]
  const tip = top ? TIPS_BY_CATEGORY_KEY[top.category_key] : undefined
  return (tip ?? GENERIC_TIP)[lang]
}
