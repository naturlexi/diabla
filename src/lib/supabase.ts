import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

if (!url || !anonKey) {
  // eslint-disable-next-line no-console
  console.warn('Supabase-Umgebungsvariablen fehlen – .env.local prüfen (siehe .env.example).')
}

export const supabase = createClient(url, anonKey)

// --- Typen, die dem Supabase-Schema (siehe README) entsprechen ---

export type Polarity = 'engel' | 'teufel'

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
