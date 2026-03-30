import { NextRequest, NextResponse } from 'next/server'
import { BRAND_BRAIN } from '@/lib/brand-brain'
import type { Slide } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

const AZURE_URL =
  'https://adexra.openai.azure.com/openai/deployments/gpt-4o-mini/chat/completions?api-version=2025-01-01-preview'

// ─────────────────────────────────────────────────────────────────────────────
// VOICE
// ─────────────────────────────────────────────────────────────────────────────

const VOICE_RULES = `
WHO IS WRITING:
A founder/operator (L. Varela) who has been in the trenches building Adexra.
Not a coach. Not a consultant. Not a thought leader performing on LinkedIn.
Someone who made real expensive mistakes, had real moments of clarity, and is
sharing them because they wish someone had been honest with them earlier.
Every line has to feel earned by lived experience.

THE READER:
A founder, agency owner, or operator. They are smart. They are skeptical.
They have seen 1,000 generic carousels. They scroll past anything that feels
like it was written by an AI or a content marketer.
The ONLY thing that stops them is recognizing their own experience in yours.

VOICE — strict rules:
• First person singular throughout: "I", "me", "my", "I'm", "I was"
• Never "you should" — always "what I do now is…" or "what changed for me…"
• No rhetorical questions as hooks ("Are you struggling with X?") — that is lazy
• No listicle language ("here are 5 ways to…") — this is a story, not a blog post
• No motivational filler ("the journey is worth it", "keep pushing") — earn it
• Contractions always: "I'm" not "I am", "didn't" not "did not"
• Average sentence length under 12 words. Short = punchy. Long = diluted.
• Never open a slide with a definition ("X is defined as…")
• Never state the obvious. If a reader could have written the line themselves, cut it.
• Show the WHY behind every tactic. Not "I do X" — "I do X because Y was costing me Z"

WHAT GOOD SOUNDS LIKE:
"I had 14 apps open by 9am and felt productive. I wasn't. I was just busy.
The shift happened when I asked: which two of these actually move revenue?
The answer was uncomfortable. The other 12 were noise I'd learned to call workflow."

WHAT BAD SOUNDS LIKE:
"Many founders struggle with tool overload. Here are 4 steps to streamline your stack."
(Generic, impersonal, gives the reader no reason to trust the writer.)

NARRATIVE ARC — every carousel must follow this emotional structure:
  Slide 1 (hero)    — Open a wound. A confession, a number, a counterintuitive claim.
                      Create a gap the reader HAS to close by swiping.
  Slide 2 (problem) — Pour salt in the wound. Specific wrong beliefs. Make them feel seen.
                      Not "here's the problem" — "here's the exact stupid thing I believed."
  Slide 3 (solution)— The moment of clarity. Tell it as a scene, not a lesson.
                      One specific realization that reframed everything.
  Slide 4 (before)  — Snapshot of the old operating system. Honest. Concrete. Slightly
                      uncomfortable to read because the reader sees themselves in it.
  Slide 5 (after)   — Snapshot of the new operating system. Same domains as slide 4.
                      Transformed outcomes. This is the payoff the whole arc earns.
  Slide 6 (howto)   — The bridge. How to actually make the shift. Not vague steps —
                      real actions with real reasons. Practical enough to use today.
  Slide 7 (cta)     — An invitation, not a pitch. Feels like a founder offering a
                      conversation, not a funnel asking for a conversion.

THE BEFORE/AFTER RULE:
Slides 4 and 5 are mirror images. Every single before item has a direct after counterpart.
Same topic, same domain, transformed outcome. The reader maps them instantly.
This contrast IS the emotional payoff of the carousel. Do not break this.
`

// ─────────────────────────────────────────────────────────────────────────────
// SCHEMA
// ─────────────────────────────────────────────────────────────────────────────

const SLIDE_SCHEMA = `
Return a single valid JSON object. No markdown, no explanation, no preamble.
Follow every field instruction exactly. REQUIRED fields must never be null or empty.

{
  "hook": "REQUIRED. Under 8 words. A scroll-stopper. Creates a curiosity gap or lands a punch. No questions. No 'here are X tips'. Examples: 'I deleted 12 tools and got faster.' / '7 months of wrong. Here's what changed.'",

  "slides": [
    {
      "index": 0,
      "type": "hero",
      "tag": "REQUIRED. 2-3 words. UPPERCASE. Sets emotional frame. Examples: THE TRUTH / THE CONFESSION / WHAT I MISSED",
      "stat": "REQUIRED. ONE big visual anchor — a single number, symbol, or short word. Renders at ~96px. Examples: '7' / '3×' / '$0' / '90%' / 'ZERO'",
      "stat_label": "REQUIRED. 4-7 words explaining exactly what the stat means. Lowercase preferred. Examples: 'months I wasted on the wrong approach' / 'tools I cut in one afternoon'",
      "heading": "REQUIRED. Max 7 words. First-person confession or sharp claim. Use \\n for line break. Examples: 'I built the wrong thing for 2 years.' / 'My best system\\nwas the simplest one.'",
      "body": "REQUIRED. 1-2 sentences. Deepens the hook — not restates it. Gives just enough context to feel seen without feeling resolved.",
      "pills": null, "items": null, "steps": null, "quote": null, "cta": null, "before": null, "after": null
    },
    {
      "index": 1,
      "type": "problem",
      "tag": "REQUIRED. 2-3 words. UPPERCASE. Names the trap. Examples: THE TRAP / WHAT I BELIEVED / THE PATTERN",
      "heading": "REQUIRED. Max 8 words. Specific wrong belief — first person, should sting. Example: 'I thought more tools meant more leverage.'",
      "body": "REQUIRED. 2-3 sentences. First person. Name the specific pain. Signal the reader is not alone — not as therapy, as recognition.",
      "pills": "REQUIRED. Array of 5-7 strings. Each is a specific wrong belief or habit the writer held. Under 10 words each. First person or gerund. Examples: 'Thinking busyness meant productivity' / 'Adding tools every time something felt slow'",
      "items": null, "steps": null, "quote": null, "cta": null, "stat": null, "stat_label": null, "before": null, "after": null
    },
    {
      "index": 2,
      "type": "solution",
      "tag": "REQUIRED. 2-3 words. UPPERCASE. Frames the shift. Examples: THE SHIFT / THE REFRAME / WHAT CHANGED / THE MOMENT",
      "heading": "REQUIRED. Max 8 words. The ONE insight that reframed everything — a perspective shift, not a tactic. Example: 'Strategy without execution is just expensive daydreaming.'",
      "body": "REQUIRED. 3-5 sentences. Tell the STORY of when/how this realization hit. Include: what you were doing, what you noticed, what cracked open. Make it feel like a scene.",
      "quote": "REQUIRED. A single quotable sentence. Under 15 words. Raw, not polished. Should feel like something the founder actually said to themselves. Example: 'The system was never the problem. I was avoiding the decision.'",
      "items": null, "steps": null, "pills": null, "cta": null, "stat": null, "stat_label": null, "before": null, "after": null
    },
    {
      "index": 3,
      "type": "before",
      "tag": "REQUIRED. 2-3 words. UPPERCASE. Examples: BEFORE THE SHIFT / THE OLD SYSTEM / THE BEFORE",
      "heading": "REQUIRED. Max 7 words. First person. Honest. Reader recognizes this mode. Example: 'How I was running everything wrong.'",
      "body": "REQUIRED. 1-2 sentences. Connect to slide 3 — what life looked like before. Honest and grounded, not self-pitying.",
      "before": "REQUIRED. Array of EXACTLY 4 strings. Format: 'Specific behavior — what it was costing me (concrete)'. Cost must be real: time, money, clients, energy. NOT vague. CONCRETE ('3 hours a day on reports nobody read'). Each item must pair directly with its counterpart in the after slide.",
      "items": null, "steps": null, "pills": null, "quote": null, "cta": null, "stat": null, "stat_label": null, "after": null
    },
    {
      "index": 4,
      "type": "after",
      "tag": "REQUIRED. 2-3 words. UPPERCASE. Mirrors slide 3 tag but transformed. Examples: AFTER THE SHIFT / THE NEW SYSTEM / THE AFTER",
      "heading": "REQUIRED. Max 7 words. Mirrors slide 3 heading — same structure, transformed outcome. Example: 'How I run everything differently now.'",
      "body": "REQUIRED. 1-2 sentences. Mirrors slide 3 body from the after perspective. Grounded and earned — not triumphant, not braggy.",
      "after": "REQUIRED. Array of EXACTLY 4 strings. Each is the direct counterpart of the before item at the same index. Format: 'What I do now instead — specific measurable outcome'. Outcome must be concrete — not 'I feel better' but 'saved 90 min/day'.",
      "items": null, "steps": null, "pills": null, "quote": null, "cta": null, "stat": null, "stat_label": null, "before": null
    },
    {
      "index": 5,
      "type": "howto",
      "tag": "REQUIRED. 2-3 words. UPPERCASE. Examples: HOW TO DO IT / THE ACTUAL STEPS / START HERE",
      "heading": "REQUIRED. Max 7 words. Action-oriented. Feels like opening a practical conversation. Example: 'Three moves that made the shift real.'",
      "body": "REQUIRED. 1-2 sentences. Connect back to the shift in slide 3. Justify WHY these steps work — don't just announce them.",
      "steps": "REQUIRED. Array of EXACTLY 3 objects: { title: string, desc: string }. title: Action verb + noun, max 5 words, no periods. desc: 2-3 sentences. Must include the WHY, not just the WHAT. Practical enough to act on today.",
      "items": null, "pills": null, "quote": null, "cta": null, "stat": null, "stat_label": null, "before": null, "after": null
    },
    {
      "index": 6,
      "type": "cta",
      "tag": "REQUIRED. 2-3 words. UPPERCASE. Invitation not a close. Examples: YOUR TURN / IF THIS IS YOU / LET'S TALK",
      "heading": "REQUIRED. Max 6 words. An invitation — natural next sentence after slide 6, not a sales gear-shift. Example: 'Want to map your shift?'",
      "body": "REQUIRED. 2-3 sentences. First person. What happens when they reach out. Specific about what they walk away with. Feels like a founder offering a real conversation.",
      "cta": "REQUIRED. Button label. Action verb + specific outcome. Under 6 words. Examples: 'Start the shift →' / 'Let's map it out →'",
      "items": null, "steps": null, "pills": null, "quote": null, "stat": null, "stat_label": null, "before": null, "after": null
    }
  ],

  "caption": "REQUIRED. The Instagram post caption. 3-5 sentences. First person. Written as L. Varela. Should feel like a natural extension of the carousel story — not a summary, not a pitch. Opens with the hook, expands slightly on the shift, ends with a soft invitation. Under 200 words. No hashtags in this field.",

  "hashtags": "REQUIRED. Array of 20-25 strings. Each is a hashtag WITHOUT the # symbol. Mix of: 3-4 broad reach tags (e.g. 'entrepreneurship', 'marketing'), 8-10 mid-tier niche tags (e.g. 'agencyowner', 'contentmarketing'), 8-10 specific tight tags (e.g. 'carouselmarketing', 'instagramstrategy'). All lowercase. No spaces. No punctuation. Relevant to the topic."
}
`

// ─────────────────────────────────────────────────────────────────────────────
// PROMPT BUILDERS
// ─────────────────────────────────────────────────────────────────────────────

function buildSystemPrompt(): string {
  return `${BRAND_BRAIN}\n\n${VOICE_RULES}\n\n${SLIDE_SCHEMA}`
}

function buildUserPrompt(topic: string, pillar?: string): string {
  return [
    `Topic: ${topic.trim()}`,
    pillar ? `Content pillar: ${pillar}` : null,
    ``,
    `Write this carousel as L. Varela — a founder building Adexra, an advertising and`,
    `automation agency. You are sharing a real experience from your own journey.`,
    ``,
    `The reader is a founder or operator who is smart, skeptical, and has seen`,
    `too many generic carousels. They will stop scrolling ONLY if they recognize`,
    `their own exact experience in yours.`,
    ``,
    `Before you write each slide, ask yourself:`,
    `- Could this line have been written by anyone? If yes, rewrite it.`,
    `- Does this slide connect emotionally to the one before it? If not, bridge it.`,
    `- Is the before/after contrast sharp enough to feel like a real transformation?`,
    `- Does the howto section include the WHY behind each step?`,
    `- Does the CTA feel like help being offered, not a product being sold?`,
    ``,
    `The whole carousel is one story. Not 7 separate posts. One arc.`,
  ]
    .filter((line) => line !== null)
    .join('\n')
}

// ─────────────────────────────────────────────────────────────────────────────
// VALIDATION
// ─────────────────────────────────────────────────────────────────────────────

interface RawCarousel {
  hook:      string
  caption:   string
  hashtags:  string[]
  slides:    Slide[]
}

function validateCarousel(parsed: RawCarousel): string | null {
  if (!parsed.hook || parsed.hook.trim().length < 5) {
    return 'Hook is missing or too short'
  }
  if (!parsed.caption || parsed.caption.trim().length === 0) {
    return 'Caption is missing'
  }
  if (!Array.isArray(parsed.hashtags) || parsed.hashtags.length < 15) {
    return `Expected at least 15 hashtags, got ${parsed.hashtags?.length ?? 0}`
  }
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
    const expectedType = expectedTypes[i]

    if (slide.type !== expectedType) {
      return `Slide ${i} should be type '${expectedType}', got '${slide.type}'`
    }

    for (const field of requiredFields[slide.type]) {
      const val = (slide as Record<string, unknown>)[field]
      if (val === null || val === undefined || val === '') {
        return `Slide ${i} (${slide.type}) missing required field: ${field}`
      }
    }

    if (slide.type === 'problem' && (!Array.isArray(slide.pills) || slide.pills.length < 4)) {
      return 'Problem slide must have at least 4 pills'
    }
    if (slide.type === 'before' && (!Array.isArray(slide.before) || slide.before.length < 3)) {
      return 'Before slide must have at least 3 items'
    }
    if (slide.type === 'after' && (!Array.isArray(slide.after) || slide.after.length < 3)) {
      return 'After slide must have at least 3 items'
    }
    if (slide.type === 'howto') {
      if (!Array.isArray(slide.steps) || slide.steps.length !== 3) {
        return 'Howto slide must have exactly 3 steps'
      }
      for (const step of slide.steps) {
        if (!step.title || !step.desc) return 'Each howto step must have title and desc'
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
  temperature: number,
): Promise<RawCarousel> {
  const response = await fetch(AZURE_URL, {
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

  if (!response.ok) {
    const err = await response.text()
    throw new Error(`Azure ${response.status}: ${err}`)
  }

  const data = await response.json()
  const raw = data.choices?.[0]?.message?.content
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
    const body  = await req.json()
    const topic: string          = body?.topic ?? ''
    const pillar: string | undefined = body?.pillar

    if (!topic || topic.trim().length < 3) {
      return NextResponse.json(
        { error: 'topic is required (minimum 3 characters)' },
        { status: 400 },
      )
    }

    const apiKey = process.env.AZURE_OPENAI_KEY
    if (!apiKey) {
      return NextResponse.json({ error: 'API key not configured' }, { status: 500 })
    }

    const systemPrompt = buildSystemPrompt()
    const userPrompt   = buildUserPrompt(topic, pillar)

    // Attempt 1
    let parsed = await callAzure(systemPrompt, userPrompt, apiKey, 0.72)
    let validationError = validateCarousel(parsed)

    // Attempt 2 — retry with higher temperature if first failed validation
    if (validationError) {
      console.warn(`[generate] attempt 1 failed: ${validationError} — retrying`)
      parsed = await callAzure(systemPrompt, userPrompt, apiKey, 0.88)
      validationError = validateCarousel(parsed)
    }

    if (validationError) {
      console.error(`[generate] both attempts failed: ${validationError}`)
      return NextResponse.json(
        { error: `Content quality check failed: ${validationError}. Please try again.` },
        { status: 422 },
      )
    }

    const slides: Slide[] = parsed.slides.map((s, i) => ({ ...s, index: i }))
    return NextResponse.json({
      hook:     parsed.hook,
      caption:  parsed.caption,
      hashtags: parsed.hashtags,
      slides,
    })

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Generation failed'
    console.error('[generate] unhandled error:', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
