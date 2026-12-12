import type { Lang } from '../lib/i18n'

const LABEL_BY_LANG: Record<Lang, string> = { de: 'Deutsch', en: 'English', es: 'Español' }

export default function TermEditorRow({ lang, singular, plural, onChange }: {
  lang: Lang
  singular: string
  plural: string
  onChange: (patch: { singular?: string; plural?: string }) => void
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-16 shrink-0 text-xs text-diabla-muted">{LABEL_BY_LANG[lang]}</span>
      <input value={singular} onChange={(e) => onChange({ singular: e.target.value })} className="w-1/2 rounded-lg border border-diabla-outline bg-transparent px-2 py-1 text-sm" />
      <input value={plural} onChange={(e) => onChange({ plural: e.target.value })} className="w-1/2 rounded-lg border border-diabla-outline bg-transparent px-2 py-1 text-sm" />
    </div>
  )
}
