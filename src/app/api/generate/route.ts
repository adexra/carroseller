import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { BRAND_BRAIN } from '@/lib/brand-brain'
import type { Slide } from '@/lib/supabase'

const client = new OpenAI({
  apiKey: process.env.AZURE_OPENAI_KEY!,
  baseURL: `${process.env.AZURE_OPENAI_ENDPOINT}/openai/deployments/${process.env.AZURE_OPENAI_DEPLOYMENT_MINI}`,
  defaultQuery: { 'api-version': process.env.AZURE_OPENAI_API_VERSION! },
  defaultHeaders: { 'api-key': process.env.AZURE_OPENAI_KEY! },
})

const SLIDE_SCHEMA = `
Return a JSON object with this exact shape:
{
  "hook": "string — the carousel hook (under 8 words, scroll-stopping)",
  "slides": [
    {
      "index": 0,
      "type": "hero",
      "tag": "UPPERCASE TAG (2-3 words)",
      "heading": "Bold heading (max 6 words, can use line break \\n)",
      "body": "Supporting sentence. Direct. No fluff.",
      "items": null,
      "steps": null,
      "pills": null,
      "quote": null,
      "cta": null
    },
    {
      "index": 1,
      "type": "problem",
      "tag": "THE PROBLEM",
      "heading": "Bold problem statement",
      "body": "1-2 sentences naming the pain.",
      "pills": ["manual task 1", "manual task 2", "manual task 3", "manual task 4", "bad habit 5"]
    },
    {
      "index": 2,
      "type": "solution",
      "tag": "THE FIX",
      "heading": "The solution in bold",
      "body": "1-2 sentences on what the fix is.",
      "quote": "A sharp 1-line statement that encapsulates the solution."
    },
    {
      "index": 3,
      "type": "features",
      "tag": "WHAT IT INCLUDES",
      "heading": "What they get",
      "body": null,
      "items": ["Feature 1 — short description", "Feature 2 — short description", "Feature 3 — short description", "Feature 4 — short description"]
    },
    {
      "index": 4,
      "type": "details",
      "tag": "WHAT YOU'RE DOING MANUALLY",
      "heading": "What should be automated",
      "body": null,
      "items": ["Manual task 1 — why automate it", "Manual task 2 — why automate it", "Manual task 3 — why automate it", "Manual task 4 — why automate it"]
    },
    {
      "index": 5,
      "type": "howto",
      "tag": "HOW IT WORKS",
      "heading": "Steps heading",
      "body": null,
      "steps": [
        { "title": "Step 1 title", "desc": "Short description." },
        { "title": "Step 2 title", "desc": "Short description." },
        { "title": "Step 3 title", "desc": "Short description." }
      ]
    },
    {
      "index": 6,
      "type": "cta",
      "tag": "READY TO FIX IT?",
      "heading": "CTA heading (punchy, 4-6 words)",
      "body": "DM instruction or next step.",
      "cta": "Button label text"
    }
  ]
}
`

export async function POST(req: NextRequest) {
  try {
    const { topic, pillar } = await req.json()

    if (!topic) {
      return NextResponse.json({ error: 'topic is required' }, { status: 400 })
    }

    const completion = await client.chat.completions.create({
      model: process.env.AZURE_OPENAI_DEPLOYMENT_MINI!,
      temperature: 0.7,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: `${BRAND_BRAIN}

You are a carousel copywriter for the Adexra brand. Generate 7 Instagram carousel slides on the given topic.
Follow the brand voice exactly — direct, no-fluff, slightly confrontational, system-driven.
${SLIDE_SCHEMA}

Return ONLY valid JSON. No markdown, no explanation.`,
        },
        {
          role: 'user',
          content: `Topic: ${topic}${pillar ? `\nPillar: ${pillar}` : ''}`,
        },
      ],
    })

    const raw = completion.choices[0].message.content
    if (!raw) throw new Error('Empty response from AI')

    const parsed = JSON.parse(raw)

    // Ensure slides array exists and has correct indices
    const slides: Slide[] = (parsed.slides || []).map((s: Slide, i: number) => ({
      ...s,
      index: i,
    }))

    return NextResponse.json({ hook: parsed.hook, slides })
  } catch (err: unknown) {
    console.error('Generate error:', err)
    const message = err instanceof Error ? err.message : 'Generation failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
