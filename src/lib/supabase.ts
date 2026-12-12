import { createClient, type Session } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

if (!url || !anonKey) {
  // eslint-disable-next-line no-console
  console.warn('Supabase-Umgebungsvariablen fehlen – .env.local prüfen (siehe .env.example).')
}

export const supabase = createClient(url, anonKey)

// --- Typen, die dem Supabase-Schema (siehe README) entsprechen ---

export type Polarity = 'engel' | 'teufel'

export type StaffRole =
  | 'kellner' | 'barkeeper' | 'host' | 'spueler' | 'kuechenhilfe' | 'koch'
  | 'sous_chef' | 'kuechenchef' | 'schichtleiter' | 'manager' | 'inhaber' | 'azubi'

export interface RatingCategory {
  id: string
  venue_id: string
  key: string
  label_de: string
  label_en: string
  label_es: string
  sort_order: number
  is_active: boolean
}

export interface RatingTag {
  id: string
  venue_id: string
  key: string
  label_de: string
  label_en: string
  label_es: string
  is_active: boolean
}

export interface RatingScoreInput {
  category_id: string
  polarity: Polarity
  magnitude: 1 | 2 | 3 | 4 | 5
}

export interface NewRatingInput {
  venue_id: string
  created_by: string
  table_ref?: string
  guest_phone_hash?: string
  comment?: string
  audio_url?: string
  shift?: string
  scores: RatingScoreInput[]
  tag_ids?: string[]
}

export interface RatingListItem {
  id: string
  table_ref: string | null
  created_at: string
  top_score: { polarity: Polarity; magnitude: number } | null
}

export interface RatingDetail {
  id: string
  venue_id: string
  table_ref: string | null
  comment: string | null
  created_at: string
  created_by_name: string | null
  scores: { category_key: string; label_de: string; label_en: string; label_es: string; polarity: Polarity; magnitude: number }[]
  tags: string[]
}

export interface Profile {
  id: string
  venue_id: string
  name: string
  role: StaffRole
  language: string
  created_at: string
  is_active?: boolean
  login_email?: string | null
}

export interface Venue {
  id: string
  name: string
  venue_type: string
  location: string | null
  invite_code: string | null
}

/** Kategorien der eigenen Venue. Für die Bewertungs-Erfassung nur aktive, fürs Admin-Panel alle. */
export async function fetchCategories(venueId: string, opts: { includeInactive?: boolean } = {}): Promise<RatingCategory[]> {
  let query = supabase.from('rating_categories').select('*').eq('venue_id', venueId).order('sort_order', { ascending: true })
  if (!opts.includeInactive) query = query.eq('is_active', true)
  const { data, error } = await query
  if (error) throw error
  return data ?? []
}

export async function fetchTags(venueId: string, opts: { includeInactive?: boolean } = {}): Promise<RatingTag[]> {
  let query = supabase.from('rating_tags_catalog').select('*').eq('venue_id', venueId)
  if (!opts.includeInactive) query = query.eq('is_active', true)
  const { data, error } = await query
  if (error) throw error
  return data ?? []
}

export async function createCategory(input: { venue_id: string; key: string; label_de: string; label_en: string; label_es: string; sort_order: number }) {
  const { data, error } = await supabase.from('rating_categories').insert(input).select().single()
  if (error) throw error
  return data as RatingCategory
}

export async function updateCategory(id: string, patch: Partial<Pick<RatingCategory, 'label_de' | 'label_en' | 'label_es' | 'sort_order' | 'is_active'>>) {
  const { error } = await supabase.from('rating_categories').update(patch).eq('id', id)
  if (error) throw error
}

export async function createTag(input: { venue_id: string; key: string; label_de: string; label_en: string; label_es: string }) {
  const { data, error } = await supabase.from('rating_tags_catalog').insert(input).select().single()
  if (error) throw error
  return data as RatingTag
}

export async function updateTag(id: string, patch: Partial<Pick<RatingTag, 'label_de' | 'label_en' | 'label_es' | 'is_active'>>) {
  const { error } = await supabase.from('rating_tags_catalog').update(patch).eq('id', id)
  if (error) throw error
}

export async function createRating(input: NewRatingInput) {
  const { data: rating, error: ratingErr } = await supabase
    .from('ratings')
    .insert({
      venue_id: input.venue_id,
      created_by: input.created_by,
      table_ref: input.table_ref,
      guest_phone_hash: input.guest_phone_hash,
      comment: input.comment,
      audio_url: input.audio_url,
      shift: input.shift
    })
    .select()
    .single()
  if (ratingErr) throw ratingErr

  if (input.scores.length) {
    const { error: scoresErr } = await supabase.from('rating_scores').insert(
      input.scores.map((s) => ({
        rating_id: rating.id,
        category_id: s.category_id,
        polarity: s.polarity,
        magnitude: s.magnitude
      }))
    )
    if (scoresErr) throw scoresErr
  }

  if (input.tag_ids?.length) {
    const { error: tagsErr } = await supabase.from('rating_tag_links').insert(
      input.tag_ids.map((tag_id) => ({ rating_id: rating.id, tag_id }))
    )
    if (tagsErr) throw tagsErr
  }

  return rating
}

/** Verlauf-Liste: neueste Bewertungen der eigenen Venue, mit dem stärksten Score als Badge. */
export async function fetchRatings(venueId: string, limit = 50): Promise<RatingListItem[]> {
  const { data, error } = await supabase
    .from('ratings')
    .select('id, table_ref, created_at, rating_scores(polarity, magnitude)')
    .eq('venue_id', venueId)
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error

  return (data ?? []).map((r) => {
    const scores = (r.rating_scores ?? []) as { polarity: Polarity; magnitude: number }[]
    const top = scores.reduce<{ polarity: Polarity; magnitude: number } | null>((best, s) => {
      if (!best || s.magnitude > best.magnitude) return s
      return best
    }, null)
    return { id: r.id, table_ref: r.table_ref, created_at: r.created_at, top_score: top }
  })
}

/** Eine einzelne Bewertung mit allen Kategorie-Scores, Tags und dem Namen des Erfassers. */
export async function fetchRatingDetail(ratingId: string): Promise<RatingDetail | null> {
  const { data: rating, error: ratingErr } = await supabase
    .from('ratings')
    .select('id, venue_id, table_ref, comment, created_at, created_by')
    .eq('id', ratingId)
    .maybeSingle()
  if (ratingErr) throw ratingErr
  if (!rating) return null

  const [{ data: scores, error: scoresErr }, { data: tagLinks, error: tagsErr }, categories] = await Promise.all([
    supabase.from('rating_scores').select('category_id, polarity, magnitude').eq('rating_id', ratingId),
    supabase.from('rating_tag_links').select('tag_id').eq('rating_id', ratingId),
    fetchCategories(rating.venue_id, { includeInactive: true })
  ])
  if (scoresErr) throw scoresErr
  if (tagsErr) throw tagsErr

  let createdByName: string | null = null
  if (rating.created_by) {
    const { data: creator } = await supabase.from('profiles').select('name').eq('id', rating.created_by).maybeSingle()
    createdByName = creator?.name ?? null
  }

  const categoryById = new Map(categories.map((c) => [c.id, c]))

  return {
    id: rating.id,
    venue_id: rating.venue_id,
    table_ref: rating.table_ref,
    comment: rating.comment,
    created_at: rating.created_at,
    created_by_name: createdByName,
    scores: (scores ?? []).map((s) => {
      const cat = categoryById.get(s.category_id)
      return {
        category_key: cat?.key ?? s.category_id,
        label_de: cat?.label_de ?? '?',
        label_en: cat?.label_en ?? '?',
        label_es: cat?.label_es ?? '?',
        polarity: s.polarity as Polarity,
        magnitude: s.magnitude
      }
    }),
    tags: (tagLinks ?? []).map((t) => t.tag_id)
  }
}

// --- Auth & Onboarding ---

export async function getSession(): Promise<Session | null> {
  const { data } = await supabase.auth.getSession()
  return data.session
}

export async function signUpWithPassword(email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({ email, password })
  if (error) throw error
  return data
}

export async function signInWithPassword(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export async function fetchOwnProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle()
  if (error) throw error
  return data
}

export async function fetchVenueByInviteCode(code: string): Promise<Venue | null> {
  const { data, error } = await supabase
    .from('venues')
    .select('*')
    .eq('invite_code', code.trim().toUpperCase())
    .maybeSingle()
  if (error) throw error
  return data
}

export async function createOwnProfile(input: { id: string; venue_id: string; name: string; role: StaffRole; language: string }) {
  const { data, error } = await supabase.from('profiles').insert(input).select().single()
  if (error) throw error
  return data as Profile
}

export async function updateOwnLanguage(userId: string, language: string) {
  const { data, error } = await supabase.from('profiles').update({ language }).eq('id', userId).select().single()
  if (error) throw error
  return data as Profile
}

// --- Admin: Mitarbeiterverwaltung ---

export async function fetchStaff(venueId: string): Promise<Profile[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('venue_id', venueId)
    .order('name', { ascending: true })
  if (error) throw error
  return data ?? []
}

export async function setStaffActive(profileId: string, isActive: boolean): Promise<void> {
  const { error } = await supabase.from('profiles').update({ is_active: isActive }).eq('id', profileId)
  if (error) throw error
}

export async function setStaffRole(profileId: string, role: StaffRole): Promise<void> {
  const { error } = await supabase.from('profiles').update({ role }).eq('id', profileId)
  if (error) throw error
}

export interface CreateStaffResult {
  profile_id: string
  name: string
  role: StaffRole
  pin: string
}

export async function createStaffWithPin(input: { name: string; role: StaffRole; language: string }): Promise<CreateStaffResult> {
  const { data, error } = await supabase.functions.invoke('admin-create-staff', {
    body: { action: 'create', ...input }
  })
  if (error) throw error
  if (data?.error) throw new Error(data.error)
  return data as CreateStaffResult
}

export async function resetStaffPin(profileId: string): Promise<{ pin: string }> {
  const { data, error } = await supabase.functions.invoke('admin-create-staff', {
    body: { action: 'reset_pin', profile_id: profileId }
  })
  if (error) throw error
  if (data?.error) throw new Error(data.error)
  return data as { pin: string }
}

// --- PIN-Login (vor dem Einloggen, daher ohne auth.uid()) ---

export interface StaffDirectoryEntry {
  id: string
  name: string
  role: StaffRole
  login_email: string
}

export async function fetchStaffDirectory(venueId: string): Promise<StaffDirectoryEntry[]> {
  const { data, error } = await supabase.rpc('staff_directory', { p_venue_id: venueId })
  if (error) throw error
  return (data ?? []) as StaffDirectoryEntry[]
}
