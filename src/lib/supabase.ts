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
  slides: Slide[]
  html: string | null
  status: string
  created_at: string
}

export type Slide = {
  index: number
  type: 'hero' | 'problem' | 'solution' | 'features' | 'details' | 'howto' | 'cta'
  tag: string
  heading: string
  body: string
  items?: string[]
  steps?: { title: string; desc: string }[]
  pills?: string[]
  quote?: string
  cta?: string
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
