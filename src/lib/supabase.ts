import { createClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(url, key)

export type Carousel = {
  id: string
  brand_id: string
  topic: string
  pillar: string | null
  hook: string | null
  caption: string | null
  hashtags: string[] | null
  slides: Slide[]
  html: string | null
  status: string
  created_at: string
}

export type SlideType =
  | 'hero'
  | 'problem'
  | 'solution'
  | 'before'
  | 'after'
  | 'howto'
  | 'cta'
  // legacy types (old carousels in library)
  | 'features'
  | 'details'
  | 'results'

export type Slide = {
  index:       number
  type:        SlideType
  tag:         string
  heading:     string
  body?:       string | null

  // Hero — big visual anchor
  stat?:        string | null
  stat_label?:  string | null

  // Problem
  pills?:      string[] | null

  // Backward compat for old carousels that used 'items'
  items?:      string[] | null

  // Before/after mirror slides
  before?:     string[] | null
  after?:      string[] | null

  // Solution
  quote?:      string | null

  // Howto
  steps?:      { title: string; desc: string }[] | null

  // CTA
  cta?:        string | null

  // Legacy fields (old carousels)
  flow?:       string[] | null
  intent?:     string | null
}

export type BrandProfile = {
  id: string
  name: string
  handle: string
  primary_color: string
  light_bg: string
  dark_bg: string
  primary_light: string
  primary_dark: string
  font: string
  tone: string
  logo_url: string | null
  brand_brain: string | null
}
