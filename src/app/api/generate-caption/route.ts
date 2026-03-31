import { NextRequest, NextResponse } from 'next/server'
import type { Slide } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

const AZURE_URL =
  'https://adexra.openai.azure.com/openai/deployments/gpt-4o-mini/chat/completions?api-version=2025-01-01-preview'

export async function POST(req: NextRequest) {
  try {
    const { slides, language }: { slides: Slide[]; language?: string } = await req.json()

    if (!Array.isArray(slides) || slides.length === 0) {
      return NextResponse.json({ error: 'slides array is required' }, { status: 400 })
    }

    const apiKey = process.env.AZURE_OPENAI_KEY
    if (!apiKey) {
      return NextResponse.json({ error: 'API key not configured' }, { status: 500 })
    }

    // Build a compact summary of the carousel for the prompt
    const summary = slides.map(s => {
      const parts = [`[${s.type.toUpperCase()}] ${s.heading}`]
      if (s.body) parts.push(s.body)
      if (s.quote) parts.push(`"${s.quote}"`)
      return parts.join(' — ')
    }).join('\n')

    const isPortuguese = language === 'pt'

    const ptLangNote = isPortuguese
      ? '\nWrite everything in Brazilian Portuguese (pt-BR). Use informal, direct language — the same tone talking to a friend. Natural contractions are welcome.\n'
      : ''
    const ptPerson    = isPortuguese ? '"eu", "me", "meu", "minha"' : '"I", "me", "my"'
    const ptContracts = isPortuguese ? 'natural pt-BR contractions (ta, tava, pra, etc.)' : '"I\'m" not "I am"'
    const ptCaptionNote = isPortuguese ? ' In Brazilian Portuguese.' : ''
    const ptHashtagNote = isPortuguese ? ' Mix Portuguese and English hashtags actually used on Instagram Brasil.' : ''

    const systemPrompt = `You are writing Instagram captions for L. Varela, founder of Adexra, an advertising and automation agency.
${ptLangNote}
Voice rules:
- First person singular throughout: ${ptPerson}
- Contractions always: ${ptContracts}
- Average sentence length under 12 words
- No motivational filler, no rhetorical questions
- Feels like a founder sharing a real experience, not a content marketer

Return a single valid JSON object with exactly two fields:
{
  "caption": "3-5 sentences. First person. Natural extension of the carousel story. Opens with the hook, expands on the shift, ends with a soft invitation. Under 200 words. No hashtags.${ptCaptionNote}",
  "hashtags": ["array of 20 to 25 strings without hash symbol, all lowercase, no spaces.${ptHashtagNote}"]
}`

    const userPrompt = `Generate a caption and hashtags for this Instagram carousel:\n\n${summary}`

    const response = await fetch(AZURE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'api-key': apiKey },
      body: JSON.stringify({
        temperature: 0.72,
        max_tokens: 800,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user',   content: userPrompt },
        ],
      }),
    })

    if (!response.ok) {
      const err = await response.text()
      throw new Error(`Azure ${response.status}: ${err}`)
    }

    const data = await response.json()
    const raw  = data.choices?.[0]?.message?.content
    if (!raw) throw new Error('Empty response from model')

    const parsed = JSON.parse(raw)

    if (!parsed.caption || !Array.isArray(parsed.hashtags)) {
      throw new Error('Invalid response structure')
    }

    return NextResponse.json({
      caption:  parsed.caption,
      hashtags: parsed.hashtags,
    })

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Generation failed'
    console.error('[generate-caption]', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
