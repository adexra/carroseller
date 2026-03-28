'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import type { Slide } from '@/lib/supabase'

const CarouselPreview = dynamic(() => import('@/components/CarouselPreview'), { ssr: false })

const PILLARS = [
  'Revenue Systems',
  'Landing Pages That Print Money',
  'Automation That Replaces You',
  'Tools That Scale Businesses',
  'Fixing What\'s Losing You Money',
]

export default function Home() {
  const [topic, setTopic] = useState('')
  const [pillar, setPillar] = useState('')
  const [loading, setLoading] = useState(false)
  const [slides, setSlides] = useState<Slide[]>([])
  const [hook, setHook] = useState('')
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  async function generate() {
    if (!topic.trim()) return
    setLoading(true)
    setError('')
    setSaved(false)
    setSlides([])

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, pillar }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Generation failed')
      setSlides(data.slides)
      setHook(data.hook)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  async function saveCarousel() {
    const res = await fetch('/api/carousel', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic, pillar, hook, slides }),
    })
    if (res.ok) setSaved(true)
  }

  function handleExport() {
    alert('Export coming soon — Playwright export will be wired up next.')
  }

  return (
    <main style={{ minHeight: '100vh', background: '#01020e', fontFamily: 'Manrope, sans-serif' }}>
      {/* Nav */}
      <nav style={{
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        padding: '18px 40px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            background: 'linear-gradient(135deg, #1a3db8, #3362ff)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <img src="/logo-icon.png" alt="A" style={{ width: 22, height: 22, objectFit: 'contain' }} />
          </div>
          <span style={{ fontSize: 14, fontWeight: 700, color: '#fff', letterSpacing: 0.3 }}>Carroseller</span>
          <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)', marginLeft: 4 }}>by Adexra</span>
        </div>
        <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)', letterSpacing: 1, textTransform: 'uppercase' }}>
          L. Varela
        </span>
      </nav>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '60px 40px', display: 'flex', gap: 60, alignItems: 'flex-start' }}>

        {/* Left: form */}
        <div style={{ flex: '0 0 380px' }}>
          <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: 2, color: '#3362ff', textTransform: 'uppercase', marginBottom: 14 }}>
            Carousel Generator
          </p>
          <h1 style={{ fontSize: 36, fontWeight: 800, color: '#fff', lineHeight: 1.1, letterSpacing: -0.5, marginBottom: 12 }}>
            Build once.<br />Let it run.
          </h1>
          <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.45)', lineHeight: 1.6, marginBottom: 40 }}>
            Enter a topic. AI writes all 7 slides using your brand voice and system.
          </p>

          {/* Topic input */}
          <label style={{ display: 'block', fontSize: 11, fontWeight: 700, letterSpacing: 1.5, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', marginBottom: 8 }}>
            Topic
          </label>
          <textarea
            value={topic}
            onChange={e => setTopic(e.target.value)}
            placeholder="e.g. Why your business stops when you stop"
            rows={3}
            style={{
              width: '100%', padding: '14px 16px',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 12, color: '#fff', fontSize: 14,
              fontFamily: 'Manrope, sans-serif', resize: 'vertical',
              outline: 'none', marginBottom: 20,
              lineHeight: 1.5,
            }}
            onFocus={e => { e.target.style.borderColor = '#3362ff66' }}
            onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.08)' }}
          />

          {/* Pillar select */}
          <label style={{ display: 'block', fontSize: 11, fontWeight: 700, letterSpacing: 1.5, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', marginBottom: 8 }}>
            Content Pillar
          </label>
          <select
            value={pillar}
            onChange={e => setPillar(e.target.value)}
            style={{
              width: '100%', padding: '14px 16px',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 12, color: pillar ? '#fff' : 'rgba(255,255,255,0.3)',
              fontSize: 14, fontFamily: 'Manrope, sans-serif',
              outline: 'none', marginBottom: 28, cursor: 'pointer',
              appearance: 'none',
            }}
          >
            <option value="" style={{ background: '#0d0d1a' }}>Select a pillar (optional)</option>
            {PILLARS.map(p => (
              <option key={p} value={p} style={{ background: '#0d0d1a' }}>{p}</option>
            ))}
          </select>

          {/* Generate button */}
          <button
            onClick={generate}
            disabled={loading || !topic.trim()}
            style={{
              width: '100%', padding: '16px',
              background: loading || !topic.trim() ? 'rgba(51,98,255,0.3)' : '#3362ff',
              border: 'none', borderRadius: 12, color: '#fff',
              fontSize: 15, fontWeight: 700, cursor: loading || !topic.trim() ? 'not-allowed' : 'pointer',
              fontFamily: 'Manrope, sans-serif',
              boxShadow: loading || !topic.trim() ? 'none' : '0 8px 30px rgba(51,98,255,0.4)',
              transition: 'all 0.2s',
            }}
          >
            {loading ? 'Generating...' : 'Generate Carousel →'}
          </button>

          {error && (
            <p style={{ marginTop: 16, fontSize: 13, color: '#ff6b6b', padding: '12px 16px', background: 'rgba(255,107,107,0.08)', borderRadius: 8 }}>
              {error}
            </p>
          )}

          {/* Save button */}
          {slides.length > 0 && (
            <button
              onClick={saveCarousel}
              disabled={saved}
              style={{
                width: '100%', padding: '14px',
                background: 'transparent',
                border: `1px solid ${saved ? 'rgba(255,255,255,0.1)' : 'rgba(51,98,255,0.4)'}`,
                borderRadius: 12, color: saved ? 'rgba(255,255,255,0.3)' : '#6b8fff',
                fontSize: 14, fontWeight: 600, cursor: saved ? 'default' : 'pointer',
                fontFamily: 'Manrope, sans-serif', marginTop: 12,
                transition: 'all 0.2s',
              }}
            >
              {saved ? '✓ Saved to library' : 'Save to library'}
            </button>
          )}

          {/* Hook display */}
          {hook && (
            <div style={{
              marginTop: 24, padding: '16px', borderRadius: 12,
              background: 'rgba(51,98,255,0.06)',
              border: '1px solid rgba(51,98,255,0.15)',
            }}>
              <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, color: '#3362ff', textTransform: 'uppercase', marginBottom: 8 }}>Hook</p>
              <p style={{ fontSize: 15, fontWeight: 700, color: '#fff', lineHeight: 1.4 }}>{hook}</p>
            </div>
          )}
        </div>

        {/* Right: preview */}
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
          {slides.length > 0 ? (
            <CarouselPreview slides={slides} onExport={handleExport} />
          ) : (
            <div style={{
              width: 420, aspectRatio: '4/5',
              background: 'rgba(255,255,255,0.02)',
              border: '1px dashed rgba(255,255,255,0.08)',
              borderRadius: 18,
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              gap: 16,
            }}>
              <div style={{
                width: 64, height: 64, borderRadius: '50%',
                background: 'rgba(51,98,255,0.08)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                  <rect x="3" y="3" width="18" height="18" rx="3" stroke="#3362ff" strokeWidth="1.5" strokeOpacity="0.5" />
                  <path d="M8 12h8M12 8v8" stroke="#3362ff" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.5" />
                </svg>
              </div>
              <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.2)', textAlign: 'center', lineHeight: 1.5 }}>
                Your carousel preview<br />will appear here
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
