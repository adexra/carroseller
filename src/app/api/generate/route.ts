import { NextRequest, NextResponse } from 'next/server'
import { BRAND_BRAIN } from '@/lib/brand-brain'
import type { Slide } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

const AZURE_URL =
  'https://adexra.openai.azure.com/openai/deployments/gpt-4o-mini/chat/completions?api-version=2025-01-01-preview'

// ─────────────────────────────────────────────────────────────────────────────
// SLIDE SCHEMA
// ─────────────────────────────────────────────────────────────────────────────

const SLIDE_SCHEMA = `
Return a single valid JSON object. No markdown, no explanation, no preamble.
Every REQUIRED field must have a real complete value — never null, never empty, never "...".

{
  "hook": "REQUIRED. Under 8 words. A blunt fact, confession, or counterintuitive claim from your life. Not a question. Not a listicle tease. Reads like the first sentence of a story. Example: 'I built sites for 5 years and stayed broke.' or 'The client had 16 locations. Zero conversions. One fix.'",

  "slides": [

    {
      "index": 0,
      "type": "hero",
      "tag": "REQUIRED. 2-3 words UPPERCASE. The emotional frame. Examples: THE CONFESSION / WHAT I MISSED / THE HARD TRUTH / RAW TAKE",
      "stat": "REQUIRED. The ONE big visual anchor. Single number, symbol, or short word. Renders at 80px+. Must be explained by stat_label. Examples: '7' / '5yrs' / '$0' / '16' / 'ZERO'",
      "stat_label": "REQUIRED. 4-7 words lowercase. Explains exactly what stat means. Example: 'years freelancing before it clicked' or 'locations. zero conversions. one fix.'",
      "heading": "REQUIRED. Max 7 words. First-person. The first honest sentence of a story. Use \\n to split across two lines. Example: 'I built sites that never converted.' or 'My clients got traffic.\\nI stayed broke.'",
      "body": "REQUIRED. 1-2 sentences. Deepens the hook. A layer deeper — not a restatement. Makes the reader feel seen without resolving anything yet.",
      "pills": null, "items": null, "steps": null, "quote": null, "cta": null, "before": null, "after": null
    },

    {
      "index": 1,
      "type": "problem",
      "tag": "REQUIRED. 2-3 words UPPERCASE. Names the specific trap. Examples: THE TRAP / WHAT I BELIEVED / WHERE I WAS STUCK",
      "heading": "REQUIRED. Max 8 words. The specific wrong belief from your life. Not generic pain. First person. Should sting with specificity. Example: 'I thought a beautiful site would sell.' or 'I kept learning. I never started selling.'",
      "body": "REQUIRED. 2-3 sentences. First person. Name the exact version of this pain from your actual experience. End with a line that signals the reader is not alone — as recognition, not therapy.",
      "pills": "REQUIRED. Array of 5-7 strings. Specific wrong beliefs or patterns from your real experience. Not generic. Should feel like reading your own embarrassing journal. Under 10 words each. No periods.",
      "items": null, "steps": null, "quote": null, "cta": null, "stat": null, "stat_label": null, "before": null, "after": null
    },

    {
      "index": 2,
      "type": "solution",
      "tag": "REQUIRED. 2-3 words UPPERCASE. The shift. Examples: THE SHIFT / THE REFRAME / WHAT CHANGED / THE MOMENT",
      "heading": "REQUIRED. Max 8 words. The ONE insight that reframed everything. Not a tactic — a perspective shift. Feels like a sentence said out loud in a dark moment of clarity.",
      "body": "REQUIRED. 3-5 sentences. Tell the STORY of when this hit. Use a real analogy if it fits — highway/GPS, drugstore/headache tablet, or a real client story. Include: what you were doing, what you noticed, what cracked open. Make it feel like a scene you were in.",
      "quote": "REQUIRED. Single quotable sentence. Under 15 words. Works standalone. Raw not polished. Example: 'A website gives options. A landing page gives one direction.' or 'The fix was not more pages. It was one clear action.'",
      "items": null, "steps": null, "pills": null, "cta": null, "stat": null, "stat_label": null, "before": null, "after": null
    },

    {
      "index": 3,
      "type": "before",
      "tag": "REQUIRED. 2-3 words UPPERCASE. Examples: BEFORE THE SHIFT / THE OLD WAY / HOW I OPERATED",
      "heading": "REQUIRED. Max 7 words. First person. Honest. Slightly uncomfortable because the reader recognises it. Example: 'How I was building everything wrong.'",
      "body": "REQUIRED. 1-2 sentences. Set up the before snapshot from your actual life. Connect to slide 2. Grounded, not self-pitying.",
      "before": "REQUIRED. Array of EXACTLY 4 strings. Format: 'Specific thing I did — what it cost me (concrete)'. Cost must be real: hours, money, clients, results. Not vague. Each item pairs directly with its after counterpart at the same index.",
      "items": null, "steps": null, "pills": null, "quote": null, "cta": null, "stat": null, "stat_label": null, "after": null
    },

    {
      "index": 4,
      "type": "after",
      "tag": "REQUIRED. 2-3 words UPPERCASE. Mirror of slide 3. Examples: AFTER THE SHIFT / THE NEW WAY / HOW I OPERATE NOW",
      "heading": "REQUIRED. Max 7 words. Mirrors slide 3 heading — same structure, transformed outcome. Example: 'How I build everything differently now.'",
      "body": "REQUIRED. 1-2 sentences. Mirror of slide 3 body from after perspective. Grounded and earned — not triumphant.",
      "after": "REQUIRED. Array of EXACTLY 4 strings. Each is the direct counterpart of the before item at the same index. Format: 'What I do now instead — specific observable outcome'. The reader maps them 1-to-1. Concrete results where possible.",
      "items": null, "steps": null, "pills": null, "quote": null, "cta": null, "stat": null, "stat_label": null, "before": null
    },

    {
      "index": 5,
      "type": "howto",
      "tag": "REQUIRED. 2-3 words UPPERCASE. Examples: HOW TO DO IT / THE ACTUAL STEPS / HOW I MADE THE SHIFT",
      "heading": "REQUIRED. Max 7 words. Action-oriented. Feels like the start of a real conversation not a tutorial. Example: 'Three things I changed. In order.'",
      "body": "REQUIRED. 1-2 sentences. Set up WHY these steps work by connecting back to slide 2. Justify from personal experience — not just announce.",
      "steps": "REQUIRED. Array of EXACTLY 3 objects: { title: string, desc: string }. title: action verb + noun, max 5 words, no periods. desc: 2-3 sentences including the WHY from personal experience. Not just 'do X' — 'do X because I learned the hard way that Y'. Practical enough to use today.",
      "items": null, "pills": null, "quote": null, "cta": null, "stat": null, "stat_label": null, "before": null, "after": null
    },

    {
      "index": 6,
      "type": "cta",
      "tag": "REQUIRED. 2-3 words UPPERCASE. Invitation not close. Examples: YOUR TURN / IF THIS IS YOU / ONE NEXT STEP",
      "heading": "REQUIRED. Max 6 words. Invitation — natural next sentence after slide 5, not a gear-shift into sales. Example: 'Want to map your system?' or 'If this sounds familiar.'",
      "body": "REQUIRED. 2-3 sentences. First person. What happens when they reach out. Specific about what they walk away with. Feels like a real conversation being offered, not a funnel. Reference Adexra naturally if it fits.",
      "cta": "REQUIRED. Button label. Action verb + specific outcome. Under 6 words. Examples: 'Let us look at your site →' / 'Show me your funnel →' / 'Start the conversation →'",
      "items": null, "steps": null, "pills": null, "quote": null, "stat": null, "stat_label": null, "before": null, "after": null
    }

  ]
}

HARD RULES:
- Return ONLY raw JSON. Zero markdown. Zero explanation. Zero preamble.
- Every REQUIRED field must have a real value — null is never acceptable for required fields.
- before array: EXACTLY 4 items. after array: EXACTLY 4 items. steps array: EXACTLY 3 items. pills: 5-7 items.
- All strings must be complete. No truncation. No placeholder text.
- before and after arrays must be perfect mirrors — same topic, transformed outcome, same index.
- hero.stat and hero.stat_label are a required pair — stat_label must explain exactly what stat means.
- The carousel is one continuous story. Each slide must connect to the previous one.
`

// ─────────────────────────────────────────────────────────────────────────────
// PROMPTS
// ─────────────────────────────────────────────────────────────────────────────

function buildSystemPrompt(): string {
  return `${BRAND_BRAIN}

${SLIDE_SCHEMA}`
}

function buildUserPrompt(topic: string, pillar?: string, language?: string): string {
  const isPortuguese = language === 'pt'
  return [
    `Topic: "${topic.trim()}"`,
    pillar ? `Content pillar: ${pillar}` : null,
    isPortuguese ? `Language: Write ALL slide content in Brazilian Portuguese (pt-BR). Hooks, headings, body, pills, steps, quotes, CTA — everything in Portuguese. Use informal Brazilian Portuguese — the same rhythm and directness you'd use talking to a friend.` : null,
    ``,
    `Write this carousel as a story from your own life and journey.`,
    ``,
    `Before writing each slide ask yourself:`,
    `- Is there a real story from my life that fits this? Use it.`,
    `- Would a stranger read this and think it could only have been written by this specific person? If not — rewrite it.`,
    `- Does the before/after feel like a real transformation or just a list? If it is just a list — find the story inside it.`,
    `- Am I teaching or am I opening up? Teaching = rewrite. Opening up = keep it.`,
    ``,
    `The whole carousel is one continuous story. Not 7 separate posts. One arc. One voice.`,
    `Slide 1 opens something honest. Slide 7 is where you invite the reader in.`,
    `Everything in between is the account of how you got from one to the other.`,
  ]
    .filter(Boolean)
    .join('\n')
}

// ─────────────────────────────────────────────────────────────────────────────
// VALIDATION
// ─────────────────────────────────────────────────────────────────────────────

interface RawCarousel {
  hook: string
  caption:  string
  hashtags: string[]
  slides: Slide[]
}

function validateCarousel(parsed: RawCarousel): string | null {
  if (!parsed.hook || parsed.hook.trim().length < 5) return 'Hook is missing or too short'

  if (!Array.isArray(parsed.slides) || parsed.slides.length !== 7) {
    return `Expected 7 slides, got ${parsed.slides?.length ?? 0}`
  }

  const expectedTypes = ['hero', 'problem', 'solution', 'before', 'after', 'howto', 'cta']

  const requiredFields: Record<string, string[]> = {
    hero:     ['tag', 'stat', 'stat_label', 'heading', 'body'],
    problem:  ['tag', 'heading', 'body', 'pills'],
    solution: ['tag', 'heading', 'body', 'quote'],
    before:   ['tag', 'heading', 'body', 'before'],
    after:    ['tag', 'heading', 'body', 'after'],
    howto:    ['tag', 'heading', 'body', 'steps'],
    cta:      ['tag', 'heading', 'body', 'cta'],
  }

  for (let i = 0; i < parsed.slides.length; i++) {
    const slide = parsed.slides[i]

    if (slide.type !== expectedTypes[i]) {
      return `Slide ${i} should be '${expectedTypes[i]}', got '${slide.type}'`
    }

    for (const field of requiredFields[slide.type] ?? []) {
      const val = (slide as Record<string, unknown>)[field]
      if (val === null || val === undefined || val === '') {
        return `Slide ${i} (${slide.type}) missing: ${field}`
      }
    }

    if (slide.type === 'problem' && (!Array.isArray(slide.pills) || slide.pills.length < 4)) {
      return 'Problem slide needs at least 4 pills'
    }
    if (slide.type === 'before' && (!Array.isArray(slide.before) || slide.before.length !== 4)) {
      return 'Before slide needs exactly 4 items'
    }
    if (slide.type === 'after' && (!Array.isArray(slide.after) || slide.after.length !== 4)) {
      return 'After slide needs exactly 4 items'
    }
    if (slide.type === 'howto') {
      if (!Array.isArray(slide.steps) || slide.steps.length !== 3) {
        return 'Howto slide needs exactly 3 steps'
      }
      for (const step of slide.steps) {
        if (!step.title || !step.desc) return 'Each step needs title and desc'
      }
    }
  }

  return null
}

// ─────────────────────────────────────────────────────────────────────────────
// AZURE CALLER
// ─────────────────────────────────────────────────────────────────────────────

async function callAzure(
  systemPrompt: string,
  userPrompt: string,
  apiKey: string,
  temperature: number
): Promise<RawCarousel> {
  const res = await fetch(AZURE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'api-key': apiKey },
    body: JSON.stringify({
      temperature,
      max_tokens: 4500,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user',   content: userPrompt   },
      ],
    }),
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Azure ${res.status}: ${err}`)
  }

  const data = await res.json()
  const raw  = data.choices?.[0]?.message?.content
  if (!raw) throw new Error('Empty response from model')

  try {
    return JSON.parse(raw) as RawCarousel
  } catch {
    throw new Error('Model returned malformed JSON')
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// ROUTE HANDLER
// ─────────────────────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const body   = await req.json()
    const topic    = (body?.topic ?? '') as string
    const pillar   = body?.pillar    as string | undefined
    const language = body?.language  as string | undefined

    if (!topic || topic.trim().length < 3) {
      return NextResponse.json(
        { error: 'topic is required (minimum 3 characters)' },
        { status: 400 }
      )
    }

    const apiKey = process.env.AZURE_OPENAI_KEY
    if (!apiKey) {
      return NextResponse.json({ error: 'API key not configured' }, { status: 500 })
    }

    const systemPrompt = buildSystemPrompt()
    const userPrompt   = buildUserPrompt(topic, pillar, language)

    // Attempt 1
    let parsed = await callAzure(systemPrompt, userPrompt, apiKey, 0.75)
    let error  = validateCarousel(parsed)

    // Attempt 2 — retry with higher temperature if validation failed
    if (error) {
      console.warn(`[generate] attempt 1 failed (${error}) — retrying`)
      parsed = await callAzure(systemPrompt, userPrompt, apiKey, 0.9)
      error  = validateCarousel(parsed)
    }

    if (error) {
      console.error(`[generate] both attempts failed: ${error}`)
      return NextResponse.json(
        { error: `Content quality check failed: ${error}. Please try again.` },
        { status: 422 }
      )
    }

    const slides: Slide[] = parsed.slides.map((s, i) => ({ ...s, index: i }))

    return NextResponse.json({
      hook:     parsed.hook,
      caption:  parsed.caption  ?? '',
      hashtags: parsed.hashtags ?? [],
      slides,
    })

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Generation failed'
    console.error('[generate] error:', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
