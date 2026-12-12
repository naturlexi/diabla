import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  createCategory,
  createTag,
  fetchCategories,
  fetchTags,
  updateCategory,
  updateTag,
  type Department,
  type RatingCategory,
  type RatingTag
} from '../lib/supabase'
import { ALL_DEPARTMENTS, departmentLabel, normalizeLang, t } from '../lib/i18n'

const NO_DEPARTMENT = '__none__'

function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
}

export default function AdminKategorien() {
  const { profile } = useAuth()
  const lang = normalizeLang(profile?.language)
  const isAdmin = profile?.role === 'manager' || profile?.role === 'inhaber'

  const [categories, setCategories] = useState<RatingCategory[]>([])
  const [tags, setTags] = useState<RatingTag[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const [showAddCategory, setShowAddCategory] = useState(false)
  const [newCatDe, setNewCatDe] = useState('')
  const [newCatEn, setNewCatEn] = useState('')
  const [newCatEs, setNewCatEs] = useState('')
  const [newCatDepartment, setNewCatDepartment] = useState<string>(NO_DEPARTMENT)
  const [creatingCat, setCreatingCat] = useState(false)

  const [showAddTag, setShowAddTag] = useState(false)
  const [newTagDe, setNewTagDe] = useState('')
  const [newTagEn, setNewTagEn] = useState('')
  const [newTagEs, setNewTagEs] = useState('')
  const [creatingTag, setCreatingTag] = useState(false)

  const load = () => {
    if (!profile) return
    setLoading(true)
    Promise.all([
      fetchCategories(profile.venue_id, { includeInactive: true }),
      fetchTags(profile.venue_id, { includeInactive: true })
    ])
      .then(([cats, tgs]) => {
        setCategories(cats)
        setTags(tgs)
      })
      .catch((err) => setError(err instanceof Error ? err.message : t(lang, 'categories.loadError')))
      .finally(() => setLoading(false))
  }

  useEffect(load, [profile?.venue_id])

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md p-5">
        <header className="flex items-center justify-between py-3">
          <h1 className="text-lg font-semibold">{t(lang, 'categories.title')}</h1>
          <Link to="/admin" className="text-sm text-diabla-muted">{t(lang, 'common.back')}</Link>
        </header>
        <p className="mt-4 text-sm text-diabla-muted">{t(lang, 'categories.noAccess')}</p>
      </div>
    )
  }

  const handleCreateCategory = async () => {
    if (!profile || !newCatDe.trim()) return
    setCreatingCat(true)
    setError(null)
    try {
      const maxSort = categories.reduce((m, c) => Math.max(m, c.sort_order), 0)
      await createCategory({
        venue_id: profile.venue_id,
        key: slugify(newCatDe) || `kategorie_${Date.now()}`,
        label_de: newCatDe.trim(),
        label_en: newCatEn.trim() || newCatDe.trim(),
        label_es: newCatEs.trim() || newCatDe.trim(),
        sort_order: maxSort + 1,
        department: newCatDepartment === NO_DEPARTMENT ? null : (newCatDepartment as Department)
      })
      setNewCatDe(''); setNewCatEn(''); setNewCatEs(''); setNewCatDepartment(NO_DEPARTMENT)
      setShowAddCategory(false)
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'categories.actionError'))
    } finally {
      setCreatingCat(false)
    }
  }

  const handleCreateTag = async () => {
    if (!profile || !newTagDe.trim()) return
    setCreatingTag(true)
    setError(null)
    try {
      await createTag({
        venue_id: profile.venue_id,
        key: slugify(newTagDe) || `tag_${Date.now()}`,
        label_de: newTagDe.trim(),
        label_en: newTagEn.trim() || newTagDe.trim(),
        label_es: newTagEs.trim() || newTagDe.trim()
      })
      setNewTagDe(''); setNewTagEn(''); setNewTagEs('')
      setShowAddTag(false)
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'categories.actionError'))
    } finally {
      setCreatingTag(false)
    }
  }

  const changeCategoryDepartment = async (c: RatingCategory, value: string) => {
    setBusyId(c.id)
    setError(null)
    try {
      await updateCategory(c.id, { department: value === NO_DEPARTMENT ? null : (value as Department) })
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'categories.actionError'))
    } finally {
      setBusyId(null)
    }
  }

  const toggleCategoryActive = async (c: RatingCategory) => {
    setBusyId(c.id)
    setError(null)
    try {
      await updateCategory(c.id, { is_active: !c.is_active })
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'categories.actionError'))
    } finally {
      setBusyId(null)
    }
  }

  const toggleTagActive = async (tag: RatingTag) => {
    setBusyId(tag.id)
    setError(null)
    try {
      await updateTag(tag.id, { is_active: !tag.is_active })
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'categories.actionError'))
    } finally {
      setBusyId(null)
    }
  }

  const moveCategory = async (c: RatingCategory, direction: -1 | 1) => {
    const sorted = [...categories].sort((a, b) => a.sort_order - b.sort_order)
    const idx = sorted.findIndex((x) => x.id === c.id)
    const swapWith = sorted[idx + direction]
    if (!swapWith) return
    setBusyId(c.id)
    setError(null)
    try {
      await Promise.all([
        updateCategory(c.id, { sort_order: swapWith.sort_order }),
        updateCategory(swapWith.id, { sort_order: c.sort_order })
      ])
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'categories.actionError'))
    } finally {
      setBusyId(null)
    }
  }

  const sortedCategories = [...categories].sort((a, b) => a.sort_order - b.sort_order)

  return (
    <div className="mx-auto max-w-md p-5">
      <header className="py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold">{t(lang, 'categories.title')}</h1>
          <Link to="/admin" className="text-sm text-diabla-muted">{t(lang, 'common.back')}</Link>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <Link to="/hilfe#kategorien" aria-label={t(lang, 'nav.hilfe')} title={t(lang, 'nav.hilfe')} className="rounded-full border border-diabla-outline px-2 py-0.5 text-sm">❔</Link>
        </div>
      </header>

      {error && <p className="mt-2 text-sm text-diabla-red">{error}</p>}
      {loading && <p className="mt-4 text-sm text-diabla-muted">{t(lang, 'common.loading')}</p>}

      <h2 className="mt-4 text-sm font-semibold text-diabla-muted">{t(lang, 'categories.categoriesHeading')}</h2>

      <button
        type="button"
        onClick={() => setShowAddCategory((v) => !v)}
        className="mt-2 w-full rounded-lg border border-diabla-gold/50 py-2 text-sm font-semibold text-diabla-gold"
      >
        {t(lang, 'categories.add')}
      </button>

      {showAddCategory && (
        <div className="mt-3 space-y-2 rounded-xl border border-diabla-outline/40 p-4">
          <input value={newCatDe} onChange={(e) => setNewCatDe(e.target.value)} placeholder={t(lang, 'categories.labelDe')} className="w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-2 text-sm" />
          <input value={newCatEn} onChange={(e) => setNewCatEn(e.target.value)} placeholder={t(lang, 'categories.labelEn')} className="w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-2 text-sm" />
          <input value={newCatEs} onChange={(e) => setNewCatEs(e.target.value)} placeholder={t(lang, 'categories.labelEs')} className="w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-2 text-sm" />
          <label className="block text-xs text-diabla-muted">
            {t(lang, 'admin.departmentLabel')}
            <select
              value={newCatDepartment}
              onChange={(e) => setNewCatDepartment(e.target.value)}
              className="mt-1 w-full rounded-lg border border-diabla-outline bg-diabla-bg px-3 py-2 text-sm text-diabla-ivory"
            >
              <option value={NO_DEPARTMENT}>{t(lang, 'department.none')}</option>
              {ALL_DEPARTMENTS.map((d) => (
                <option key={d} value={d}>{departmentLabel(d, lang)}</option>
              ))}
            </select>
          </label>
          <div className="flex gap-2">
            <button type="button" onClick={() => setShowAddCategory(false)} className="flex-1 rounded-lg border border-diabla-outline py-2 text-sm text-diabla-muted">
              {t(lang, 'categories.cancel')}
            </button>
            <button
              type="button"
              onClick={handleCreateCategory}
              disabled={creatingCat || !newCatDe.trim()}
              className="flex-1 rounded-lg bg-diabla-gold py-2 text-sm font-semibold text-diabla-bg disabled:opacity-50"
            >
              {creatingCat ? t(lang, 'categories.creating') : t(lang, 'categories.create')}
            </button>
          </div>
        </div>
      )}

      <ul className="mt-3 space-y-2">
        {sortedCategories.map((c, i) => (
          <li key={c.id} className={`flex items-center justify-between rounded-xl border border-diabla-outline/40 p-3 ${!c.is_active ? 'opacity-50' : ''}`}>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium">{c.label_de}</div>
              <div className="text-xs text-diabla-muted">
                {c.label_en} · {c.label_es}
                {!c.is_active && <> · {t(lang, 'categories.inactiveBadge')}</>}
              </div>
              <select
                value={c.department ?? NO_DEPARTMENT}
                disabled={busyId === c.id}
                onChange={(e) => changeCategoryDepartment(c, e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-diabla-outline bg-diabla-bg px-2 py-1 text-xs text-diabla-ivory disabled:opacity-50"
              >
                <option value={NO_DEPARTMENT}>{t(lang, 'department.none')}</option>
                {ALL_DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>{departmentLabel(d, lang)}</option>
                ))}
              </select>
            </div>
            <div className="ml-2 flex shrink-0 items-center gap-1">
              <button type="button" disabled={busyId === c.id || i === 0} onClick={() => moveCategory(c, -1)} className="h-7 w-7 rounded-full border border-diabla-outline text-xs disabled:opacity-30">
                {t(lang, 'categories.moveUp')}
              </button>
              <button type="button" disabled={busyId === c.id || i === sortedCategories.length - 1} onClick={() => moveCategory(c, 1)} className="h-7 w-7 rounded-full border border-diabla-outline text-xs disabled:opacity-30">
                {t(lang, 'categories.moveDown')}
              </button>
              <button
                type="button"
                disabled={busyId === c.id}
                onClick={() => toggleCategoryActive(c)}
                className="ml-1 rounded-lg border border-diabla-outline px-2 py-1 text-xs text-diabla-muted disabled:opacity-50"
              >
                {c.is_active ? t(lang, 'categories.deactivate') : t(lang, 'categories.reactivate')}
              </button>
            </div>
          </li>
        ))}
      </ul>

      <h2 className="mt-6 text-sm font-semibold text-diabla-muted">{t(lang, 'categories.tagsHeading')}</h2>

      <button
        type="button"
        onClick={() => setShowAddTag((v) => !v)}
        className="mt-2 w-full rounded-lg border border-diabla-gold/50 py-2 text-sm font-semibold text-diabla-gold"
      >
        {t(lang, 'categories.addTag')}
      </button>

      {showAddTag && (
        <div className="mt-3 space-y-2 rounded-xl border border-diabla-outline/40 p-4">
          <input value={newTagDe} onChange={(e) => setNewTagDe(e.target.value)} placeholder={t(lang, 'categories.labelDe')} className="w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-2 text-sm" />
          <input value={newTagEn} onChange={(e) => setNewTagEn(e.target.value)} placeholder={t(lang, 'categories.labelEn')} className="w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-2 text-sm" />
          <input value={newTagEs} onChange={(e) => setNewTagEs(e.target.value)} placeholder={t(lang, 'categories.labelEs')} className="w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-2 text-sm" />
          <div className="flex gap-2">
            <button type="button" onClick={() => setShowAddTag(false)} className="flex-1 rounded-lg border border-diabla-outline py-2 text-sm text-diabla-muted">
              {t(lang, 'categories.cancel')}
            </button>
            <button
              type="button"
              onClick={handleCreateTag}
              disabled={creatingTag || !newTagDe.trim()}
              className="flex-1 rounded-lg bg-diabla-gold py-2 text-sm font-semibold text-diabla-bg disabled:opacity-50"
            >
              {creatingTag ? t(lang, 'categories.creating') : t(lang, 'categories.create')}
            </button>
          </div>
        </div>
      )}

      <ul className="mt-3 space-y-2">
        {tags.map((tag) => (
          <li key={tag.id} className={`flex items-center justify-between rounded-xl border border-diabla-outline/40 p-3 ${!tag.is_active ? 'opacity-50' : ''}`}>
            <div>
              <div className="text-sm font-medium">{tag.label_de}</div>
              <div className="text-xs text-diabla-muted">
                {tag.label_en} · {tag.label_es}
                {!tag.is_active && <> · {t(lang, 'categories.inactiveBadge')}</>}
              </div>
            </div>
            <button
              type="button"
              disabled={busyId === tag.id}
              onClick={() => toggleTagActive(tag)}
              className="rounded-lg border border-diabla-outline px-2 py-1 text-xs text-diabla-muted disabled:opacity-50"
            >
              {tag.is_active ? t(lang, 'categories.deactivate') : t(lang, 'categories.reactivate')}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
