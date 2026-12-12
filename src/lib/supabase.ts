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
  key: string
  label_de: string
  label_en: string
  label_es: string
  sort_order: number
}

export interface RatingTag {
  key: string
  label_de: string
  label_en: string
  label_es: string
}

export interface RatingScoreInput {
  category_key: string
  polarity: Polarity
  magnitude: 1 | 2 | 3 | 4 | 5
}

export interface NewRatingInput {
  venue_id: string
  table_ref?: string
  guest_phone_hash?: string
  comment?: string
  audio_url?: string
  shift?: string
  scores: RatingScoreInput[]
  tag_keys?: string[]
}

export interface Profile {
  id: string
  venue_id: string
  name: string
  role: StaffRole
  language: string
  created_at: string
}

export interface Venue {
  id: string
  name: string
  venue_type: string
  location: string | null
  invite_code: string | null
}

export async function fetchCategories(): Promise<RatingCategory[]> {
  const { data, error } = await supabase
    .from('rating_categories')
    .select('*')
    .order('sort_order', { ascending: true })
  if (error) throw error
  return data ?? []
}

export async function fetchTags(): Promise<RatingTag[]> {
  const { data, error } = await supabase.from('rating_tags_catalog').select('*')
  if (error) throw error
  return data ?? []
}

export async function createRating(input: NewRatingInput) {
  const { data: rating, error: ratingErr } = await supabase
    .from('ratings')
    .insert({
      venue_id: input.venue_id,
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
        category_key: s.category_key,
        polarity: s.polarity,
        magnitude: s.magnitude
      }))
    )
    if (scoresErr) throw scoresErr
  }

  if (input.tag_keys?.length) {
    const { error: tagsErr } = await supabase.from('rating_tag_links').insert(
      input.tag_keys.map((tag_key) => ({ rating_id: rating.id, tag_key }))
    )
    if (tagsErr) throw tagsErr
  }

  return rating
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
