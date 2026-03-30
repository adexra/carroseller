'use client'

import { useState, useRef, useEffect } from 'react'
import type { Slide } from '@/lib/supabase'

async function downloadSlidesAsPng(
  trackEl: HTMLDivElement,
  slideCount: number,
  topic: string,
) {
  // Dynamic import so it doesn't affect SSR
  const html2canvas = (await import('html2canvas')).default
  const slugged = topic.replace(/[^a-z0-9]+/gi, '-').toLowerCase().slice(0, 40)

  for (let i = 0; i < slideCount; i++) {
    const slideEl = trackEl.children[i] as HTMLElement
    if (!slideEl) continue

    const canvas = await html2canvas(slideEl, {
      useCORS: true,
      allowTaint: true,
      scale: 2.571, // 420 × 2.571 ≈ 1080px
      width: 420,
      height: 525,
      backgroundColor: null,
      logging: false,
    })

    const url = canvas.toDataURL('image/png')
    const a = document.createElement('a')
    a.href = url
    a.download = `${slugged}-slide-${i + 1}.png`
    a.click()
    // Small delay between downloads
    await new Promise(r => setTimeout(r, 200))
  }
}

// ── Fonts ─────────────────────────────────────────────────────
const FONT_UNBOUNDED = 'var(--font-unbounded), Unbounded, sans-serif'
const FONT_INSTRUMENT = 'var(--font-instrument), "Instrument Serif", serif'
const FONT_GROTESK = 'var(--font-grotesk), "Space Grotesk", sans-serif'

// ── Colors ────────────────────────────────────────────────────
const BLUE   = '#4F6BFF'
const BLUE_L = '#8B9FFF'
const GREEN  = '#5dffb8'

// ── Glass panels ──────────────────────────────────────────────
const glass = {
  background: 'rgba(255,255,255,0.065)',
  border: '1px solid rgba(255,255,255,0.13)',
  borderRadius: 14,
  backdropFilter: 'blur(14px)',
  WebkitBackdropFilter: 'blur(14px)',
} as React.CSSProperties

const glassSolution = {
  background: 'rgba(255,255,255,0.10)',
  border: '1px solid rgba(255,255,255,0.18)',
  borderRadius: 12,
  backdropFilter: 'blur(8px)',
  WebkitBackdropFilter: 'blur(8px)',
} as React.CSSProperties

// ── Backgrounds per slide type ─────────────────────────────────
const SLIDE_BG: Record<string, string> = {
  hero:     'radial-gradient(ellipse 90% 80% at 110% -10%, rgba(79,107,255,.32) 0%, transparent 60%), #030308',
  problem:  'radial-gradient(ellipse 70% 60% at 20% 15%, rgba(220,50,60,.3) 0%, transparent 65%), radial-gradient(ellipse 50% 40% at 80% 85%, rgba(180,30,40,.15) 0%, transparent 60%), #0a0305',
  solution: 'linear-gradient(155deg, #0d1640 0%, #1a2e80 45%, #2d4fc4 80%, #4f6bff 100%)',
  features: 'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(79,107,255,.18) 0%, transparent 70%), #050508',
  results:  'radial-gradient(ellipse 60% 50% at 80% 80%, rgba(0,220,120,.12) 0%, transparent 60%), radial-gradient(ellipse 50% 40% at 10% 20%, rgba(79,107,255,.1) 0%, transparent 55%), #04080a',
  howto:    'radial-gradient(ellipse 70% 50% at 30% 80%, rgba(130,80,220,.18) 0%, transparent 60%), radial-gradient(ellipse 40% 40% at 75% 10%, rgba(79,107,255,.12) 0%, transparent 50%), #06050d',
  details:  'radial-gradient(ellipse 70% 60% at 20% 15%, rgba(220,50,60,.3) 0%, transparent 65%), radial-gradient(ellipse 50% 40% at 80% 85%, rgba(180,30,40,.15) 0%, transparent 60%), #0a0305',
  before:   'radial-gradient(ellipse 70% 60% at 20% 15%, rgba(220,50,60,.28) 0%, transparent 65%), #0a0305',
  after:    'radial-gradient(ellipse 60% 50% at 80% 80%, rgba(0,200,100,.14) 0%, transparent 60%), radial-gradient(ellipse 50% 40% at 10% 20%, rgba(79,107,255,.08) 0%, transparent 55%), #04080a',
  cta:      'linear-gradient(145deg, #08063a 0%, #1a1270 35%, #2d22aa 65%, #4f3fff 100%)',
}

const LOGO_ICON = '/logo-icon.png'

interface Props {
  slides: Slide[]
  heroBg?: string | null
  onExport?: () => void
  topic?: string
}

// ── Material Icon ──────────────────────────────────────────────
function Icon({ name, size = 16, color = BLUE_L }: { name: string; size?: number; color?: string }) {
  return <span className="material-icons-round" style={{ fontSize: size, color, lineHeight: 1, display: 'inline-flex' }}>{name}</span>
}

// ── Tag ────────────────────────────────────────────────────────
function Tag({ text, type }: { text: string; type?: string }) {
  const lineColor = type === 'after'
    ? 'linear-gradient(to right, rgba(93,255,184,0.8), transparent)'
    : type === 'before'
    ? 'linear-gradient(to right, rgba(255,100,100,0.7), transparent)'
    : `linear-gradient(to right, ${BLUE_L}, transparent)`
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 8 }}>
      <div style={{ width: 18, height: 1, background: lineColor, opacity: 0.6 }} />
      <span style={{ fontSize: 9, fontWeight: 700, fontFamily: FONT_GROTESK, letterSpacing: '2.2px', textTransform: 'uppercase', color: 'rgba(255,255,255,0.38)' }}>
        {text}
      </span>
    </div>
  )
}

// ── Progress Bar ───────────────────────────────────────────────
function ProgressBar({ index, total }: { index: number; total: number }) {
  const pct = ((index + 1) / total) * 100
  return (
    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '12px 28px 18px', zIndex: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
      <div style={{ flex: 1, height: 2, borderRadius: 2, overflow: 'hidden', background: 'rgba(255,255,255,0.08)' }}>
        <div style={{ height: '100%', width: `${pct}%`, borderRadius: 2, background: 'rgba(255,255,255,0.65)', transition: 'width 0.4s cubic-bezier(0.25,0.46,0.45,0.94)' }} />
      </div>
      <span style={{ fontSize: 10, fontFamily: FONT_GROTESK, fontWeight: 500, color: 'rgba(255,255,255,0.3)' }}>{index + 1}/{total}</span>
    </div>
  )
}

// ── Swipe Arrow ────────────────────────────────────────────────
function SwipeArrow() {
  return (
    <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 44, zIndex: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(to right, transparent, rgba(0,0,0,0.22))' }}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path d="M9 6l6 6-6 6" stroke="rgba(255,255,255,0.35)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  )
}

// ── Grid SVG texture ───────────────────────────────────────────
function GridTexture() {
  return (
    <svg width="420" height="525" style={{ position: 'absolute', inset: 0, opacity: 0.028, pointerEvents: 'none' }}>
      <defs>
        <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M 32 0 L 0 0 0 32" fill="none" stroke="white" strokeWidth="0.5" />
        </pattern>
      </defs>
      <rect width="420" height="525" fill="url(#grid)" />
    </svg>
  )
}

// ── Canvas decorations per slide type ─────────────────────────
function SlideCanvas({ type, stat }: { type: string; stat?: string | null }) {
  if (type === 'hero') return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', width: 400, height: 400, borderRadius: '50%', background: 'rgba(79,107,255,0.11)', top: -120, right: -140, filter: 'blur(80px)', animation: 'breathe 10s ease-in-out infinite' }} />
      {stat && (
        <div style={{
          position: 'absolute',
          right: -12,
          bottom: 60,
          fontFamily: 'var(--font-unbounded), Unbounded, sans-serif',
          fontWeight: 900,
          fontSize: 260,
          lineHeight: 1,
          color: 'rgba(255,255,255,0.032)',
          letterSpacing: -16,
          userSelect: 'none',
          pointerEvents: 'none',
          zIndex: 0,
        }}>
          {stat}
        </div>
      )}
      <GridTexture />
    </div>
  )

  if (type === 'problem' || type === 'details') return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', width: 280, height: 280, borderRadius: '50%', background: 'rgba(220,50,60,0.18)', top: -60, left: -80, filter: 'blur(60px)' }} />
      <svg width="420" height="525" style={{ position: 'absolute', inset: 0, opacity: 0.08 }}>
        {Array.from({ length: 12 }).map((_, i) => (
          <line key={i} x1={-100 + i * 50} y1="0" x2={300 + i * 50} y2="525" stroke="#ff4040" strokeWidth="1" />
        ))}
      </svg>
      <svg width="120" height="80" style={{ position: 'absolute', bottom: 60, right: 24, opacity: 0.1 }}>
        <polyline points="0,60 20,30 40,45 60,15 80,35 100,5 120,20" fill="none" stroke="#ff4040" strokeWidth="2" strokeLinecap="round" />
        <line x1="0" y1="70" x2="120" y2="70" stroke="#ff4040" strokeWidth="1" />
      </svg>
    </div>
  )

  if (type === 'solution') return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', width: 320, height: 320, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.08)', top: -80, right: -80, animation: 'fl1 8s ease-in-out infinite' }} />
      <div style={{ position: 'absolute', width: 180, height: 180, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.05)', top: 40, right: 20, animation: 'fl2 10s ease-in-out infinite' }} />
      <svg width="60" height="80" style={{ position: 'absolute', top: '40%', left: 24, opacity: 0.12 }} viewBox="0 0 60 80">
        <polygon points="30,0 60,20 50,60 10,60 0,20" fill="none" stroke="white" strokeWidth="1.5" />
        <line x1="30" y1="0" x2="30" y2="80" stroke="white" strokeWidth="0.8" strokeDasharray="4 4" />
      </svg>
      <svg width="80" height="50" style={{ position: 'absolute', bottom: 80, left: 24, opacity: 0.06 }} viewBox="0 0 80 50">
        {[0,1,2,3].map(i => <circle key={i} cx={i*24+4} cy="25" r="6" fill="none" stroke="white" strokeWidth="1" />)}
        {[0,1,2].map(i => <line key={i} x1={i*24+10} y1="25" x2={i*24+28} y2="25" stroke="white" strokeWidth="0.8" />)}
      </svg>
    </div>
  )

  if (type === 'features') return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', width: 300, height: 300, borderRadius: '50%', border: '1px solid rgba(79,107,255,0.12)', top: -100, left: '50%', marginLeft: -150, animation: 'rotateSlow 30s linear infinite', transformOrigin: 'center' }} />
      <div style={{ position: 'absolute', width: 200, height: 200, borderRadius: '50%', background: 'rgba(79,107,255,0.06)', top: -60, left: '50%', marginLeft: -100, filter: 'blur(40px)' }} />
    </div>
  )

  if (type === 'results') return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', width: 260, height: 260, borderRadius: '50%', background: 'rgba(0,220,120,0.08)', bottom: -60, right: -60, filter: 'blur(50px)' }} />
      <svg width="80" height="80" style={{ position: 'absolute', bottom: 70, left: 24, opacity: 0.07 }} viewBox="0 0 80 80">
        <polyline points="0,70 20,50 40,30 60,10 80,5" fill="none" stroke="#00dc78" strokeWidth="2" strokeLinecap="round" />
        <polyline points="70,5 80,5 80,15" fill="none" stroke="#00dc78" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
  )

  if (type === 'howto') return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', width: 240, height: 240, borderRadius: '50%', background: 'rgba(130,80,220,0.12)', bottom: -40, right: -40, filter: 'blur(55px)' }} />
      <svg width="20" height="300" style={{ position: 'absolute', right: 50, top: 80, opacity: 0.08 }} viewBox="0 0 20 300">
        <line x1="10" y1="0" x2="10" y2="300" stroke="white" strokeWidth="1" strokeDasharray="6 8" />
        {[0,1,2].map(i => <circle key={i} cx="10" cy={50 + i * 90} r="5" fill="none" stroke="white" strokeWidth="1" />)}
      </svg>
    </div>
  )

  if (type === 'cta') return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', width: 280, height: 280, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.07)', bottom: -80, right: -80 }} />
      <div style={{ position: 'absolute', width: 180, height: 180, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.05)', bottom: -20, right: -20 }} />
      <svg width="60" height="60" style={{ position: 'absolute', top: 30, right: 30, opacity: 0.18 }} viewBox="0 0 60 60">
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i * Math.PI * 2) / 8
          return <line key={i} x1="30" y1="30" x2={30 + 24 * Math.cos(a)} y2={30 + 24 * Math.sin(a)} stroke="white" strokeWidth="1.5" strokeLinecap="round" />
        })}
        <circle cx="30" cy="30" r="4" fill="white" />
      </svg>
      <svg width="16" height="16" style={{ position: 'absolute', top: 80, left: 36, opacity: 0.08 }} viewBox="0 0 16 16">
        {Array.from({ length: 4 }).map((_, i) => {
          const a = (i * Math.PI * 2) / 4
          return <line key={i} x1="8" y1="8" x2={8 + 6 * Math.cos(a)} y2={8 + 6 * Math.sin(a)} stroke="white" strokeWidth="1.2" strokeLinecap="round" />
        })}
      </svg>
    </div>
  )

  return null
}

// ── Icon badge for feature items ───────────────────────────────
function iconForItem(label: string): string {
  const l = label.toLowerCase()
  if (l.includes('meta') || l.includes('google') || l.includes('ads') || l.includes('campaign')) return 'campaign'
  if (l.includes('creat') || l.includes('video') || l.includes('content')) return 'movie_creation'
  if (l.includes('report') || l.includes('analyt') || l.includes('data') || l.includes('track')) return 'bar_chart'
  if (l.includes('land') || l.includes('web') || l.includes('site') || l.includes('page')) return 'web'
  if (l.includes('strat') || l.includes('funnel') || l.includes('system')) return 'account_tree'
  if (l.includes('test') || l.includes('scien') || l.includes('optim')) return 'science'
  if (l.includes('speed') || l.includes('real') || l.includes('fast') || l.includes('auto')) return 'speed'
  return 'arrow_forward'
}

// ── Slide Content ──────────────────────────────────────────────
function SlideContent({ slide, total, heroBg, animKey, heroBgLuminosity = 0.3 }: { slide: Slide; total: number; heroBg?: string | null; animKey: number; heroBgLuminosity?: number }) {
  const isLast = slide.type === 'cta'
  const hasHeroBg = slide.type === 'hero' && !!heroBg
  const bg = SLIDE_BG[slide.type] || SLIDE_BG.features

  const heroStat = slide.stat ?? null
  const heroStatLabel = slide.stat_label ?? null
  const heroRest = slide.heading

  return (
    <div id={`slide-${slide.index}`} style={{
      width: 420, height: '100%', flexShrink: 0, position: 'relative',
      overflow: 'hidden', display: 'flex', flexDirection: 'column',
      background: hasHeroBg ? undefined : bg,
      ...(hasHeroBg ? { backgroundImage: `url(${heroBg})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}),
    }}>
      {/* Hero image overlay — adaptive to image luminosity */}
      {hasHeroBg && (() => {
        // lum 0=black, 1=white
        // Dark image (lum<0.35): light overlay — just enough for text
        // Light image (lum>0.65): heavy dark overlay to ensure readability
        const lum = heroBgLuminosity
        const topO    = 0.45 + lum * 0.45   // 0.45–0.90
        const midO    = 0.05 + lum * 0.25   // 0.05–0.30
        const mid2O   = 0.20 + lum * 0.40   // 0.20–0.60
        const bottomO = 0.80 + lum * 0.18   // 0.80–0.98
        return (
          <div style={{
            position: 'absolute', inset: 0, zIndex: 1,
            background: [
              `linear-gradient(180deg, rgba(3,3,8,${topO.toFixed(2)}) 0%, rgba(3,3,8,${midO.toFixed(2)}) 35%, rgba(3,3,8,${mid2O.toFixed(2)}) 65%, rgba(3,3,8,${bottomO.toFixed(2)}) 100%)`,
              `linear-gradient(135deg, rgba(79,107,255,${(0.12 + lum * 0.1).toFixed(2)}) 0%, transparent 55%)`,
            ].join(', '),
          }} />
        )
      })()}

      {/* Decorative canvas */}
      <SlideCanvas type={slide.type} stat={heroStat} />

      {/* ── HERO ─────────────────────────────────────────────── */}
      {slide.type === 'hero' && (
        <>
          {/* Logo lockup — top-left */}
          <div style={{ position: 'absolute', top: 32, left: 32, zIndex: 3, display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              width: 26, height: 26, borderRadius: '50%',
              background: hasHeroBg ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.1)',
              backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
            }}>
              <img src={LOGO_ICON} alt="" style={{ width: 18, height: 18, objectFit: 'contain' }} />
            </div>
            <span style={{ fontSize: 11, fontFamily: FONT_GROTESK, fontWeight: 400, color: 'rgba(255,255,255,0.38)', letterSpacing: 0.2 }}>L. Varela | Adexra</span>
          </div>

          {/* Content — bottom anchored, clean 4-level hierarchy */}
          <div key={animKey} className="slide-animate" style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: '100%', padding: '32px 32px 60px' }}>
            {/* Level 1 — micro tag */}
            <Tag text={slide.tag} type={slide.type} />

            {/* Level 2 — stat label (tiny, contextual, explains the bg number) */}
            {heroStat && heroStatLabel && (
              <div style={{
                fontSize: 10,
                fontFamily: FONT_GROTESK,
                fontWeight: 400,
                color: 'rgba(255,255,255,0.28)',
                letterSpacing: '2px',
                textTransform: 'uppercase',
                marginBottom: 6,
              }}>
                {heroStatLabel}
              </div>
            )}

            {/* Level 3 — headline (dominant) */}
            <h2 style={{ fontSize: 28, fontFamily: FONT_UNBOUNDED, fontWeight: 700, color: '#fff', lineHeight: 1.1, letterSpacing: '-0.5px', marginBottom: 10, whiteSpace: 'pre-line' }}>
              {slide.heading}
            </h2>

            {/* Level 4 — body */}
            {slide.body && (
              <p style={{ fontSize: 13, fontFamily: FONT_GROTESK, fontWeight: 300, color: 'rgba(255,255,255,0.42)', lineHeight: 1.65, marginBottom: 20, maxWidth: 300 }}>
                {slide.body}
              </p>
            )}

            {/* Signal pill */}
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, ...glass, padding: '8px 14px', borderRadius: 20, alignSelf: 'flex-start' }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: GREEN, boxShadow: `0 0 6px ${GREEN}` }} />
              <span style={{ fontSize: 11, fontFamily: FONT_GROTESK, color: 'rgba(255,255,255,0.65)' }}>
                {slide.pills?.[0] || 'adexra.com'}
              </span>
            </div>
          </div>
        </>
      )}

      {/* ── PROBLEM / DETAILS ────────────────────────────────── */}
      {(slide.type === 'problem' || slide.type === 'details') && (
        <div key={animKey} className="slide-animate" style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: '100%', padding: '36px 32px 60px' }}>
          <Tag text={slide.tag} type={slide.type} />
          <h2 style={{ fontSize: 30, fontFamily: FONT_UNBOUNDED, fontWeight: 700, color: '#fff', lineHeight: 1.1, letterSpacing: '-0.5px', marginBottom: 14, whiteSpace: 'pre-line' }}>{slide.heading}</h2>
          {slide.body && (
            <p style={{ fontSize: 13, fontFamily: FONT_GROTESK, fontWeight: 300, color: 'rgba(255,255,255,0.42)', lineHeight: 1.65, marginBottom: 16, maxWidth: 320 }}>{slide.body}</p>
          )}
          {slide.pills && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
              {slide.pills.map((p, i) => (
                <span key={i} style={{ fontSize: 11, fontFamily: FONT_GROTESK, padding: '5px 11px', border: '1px solid rgba(255,80,80,0.25)', borderRadius: 20, color: 'rgba(255,160,160,0.55)', textDecoration: 'line-through' }}>{p}</span>
              ))}
            </div>
          )}
          {slide.items && (
            <div>
              {slide.items.map((item, i) => {
                const [label, desc] = item.split(' — ')
                return (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '8px 0', borderBottom: i < slide.items!.length - 1 ? '1px solid rgba(255,255,255,0.07)' : 'none' }}>
                    <span style={{ color: 'rgba(255,100,100,0.6)', fontSize: 13, marginTop: 1 }}>→</span>
                    <div>
                      <span style={{ fontSize: 12, fontFamily: FONT_GROTESK, fontWeight: 600, color: '#fff', display: 'block' }}>{label}</span>
                      {desc && <span style={{ fontSize: 11, fontFamily: FONT_GROTESK, color: 'rgba(255,255,255,0.35)', display: 'block', marginTop: 1 }}>{desc}</span>}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* ── SOLUTION ─────────────────────────────────────────── */}
      {slide.type === 'solution' && (
        <div key={animKey} className="slide-animate" style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: '100%', padding: '36px 32px 60px' }}>
          <Tag text={slide.tag} type={slide.type} />
          <h2 style={{ fontSize: 32, fontFamily: FONT_UNBOUNDED, fontWeight: 700, color: '#fff', lineHeight: 1.08, letterSpacing: '-0.5px', marginBottom: 14, whiteSpace: 'pre-line' }}>{slide.heading}</h2>
          {slide.body && (
            <p style={{ fontSize: 13, fontFamily: FONT_GROTESK, fontWeight: 300, color: 'rgba(255,255,255,0.55)', lineHeight: 1.65, marginBottom: 16, maxWidth: 320 }}>{slide.body}</p>
          )}
          {slide.quote && (
            <div style={{ ...glassSolution, padding: '14px 16px', borderLeft: `2px solid ${BLUE_L}` }}>
              <p style={{ fontSize: 13, fontFamily: FONT_INSTRUMENT, fontStyle: 'italic', color: 'rgba(255,255,255,0.88)', lineHeight: 1.5 }}>
                &ldquo;{slide.quote}&rdquo;
              </p>
            </div>
          )}
          {slide.flow && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 0, flexWrap: 'wrap', marginTop: 12 }}>
              {slide.flow.map((s, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
                  <div style={{ ...glassSolution, padding: '6px 12px', borderRadius: 8, fontSize: 11, fontFamily: FONT_GROTESK, fontWeight: 500, color: 'rgba(255,255,255,0.8)', whiteSpace: 'nowrap' }}>{s}</div>
                  {i < slide.flow!.length - 1 && <div style={{ padding: '0 5px', color: 'rgba(255,255,255,0.3)', fontSize: 11 }}>→</div>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── FEATURES ─────────────────────────────────────────── */}
      {slide.type === 'features' && (
        <div key={animKey} className="slide-animate" style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: '100%', padding: '36px 32px 60px' }}>
          <Tag text={slide.tag} type={slide.type} />
          <h2 style={{ fontSize: 28, fontFamily: FONT_UNBOUNDED, fontWeight: 700, color: '#fff', lineHeight: 1.1, letterSpacing: '-0.5px', marginBottom: 18, whiteSpace: 'pre-line' }}>{slide.heading}</h2>
          {slide.items && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {slide.items.map((item, i) => {
                const [label, desc] = item.split(' — ')
                return (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, ...glass, padding: '10px 14px' }}>
                    <div style={{ width: 32, height: 32, borderRadius: 9, background: 'rgba(79,107,255,0.2)', border: '1px solid rgba(79,107,255,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Icon name={iconForItem(label)} size={15} color={BLUE_L} />
                    </div>
                    <div>
                      <span style={{ fontSize: 12, fontFamily: FONT_GROTESK, fontWeight: 600, color: '#fff', display: 'block' }}>{label}</span>
                      {desc && <span style={{ fontSize: 11, fontFamily: FONT_GROTESK, fontWeight: 300, color: 'rgba(255,255,255,0.38)', display: 'block', marginTop: 1 }}>{desc}</span>}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* ── RESULTS ──────────────────────────────────────────── */}
      {slide.type === 'results' && (
        <div key={animKey} className="slide-animate" style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: '100%', padding: '36px 32px 60px' }}>
          <Tag text={slide.tag} type={slide.type} />
          <h2 style={{ fontSize: 28, fontFamily: FONT_UNBOUNDED, fontWeight: 700, color: '#fff', lineHeight: 1.1, letterSpacing: '-0.5px', marginBottom: 14 }}>{slide.heading}</h2>
          {slide.items && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {slide.items.slice(0, 4).map((item, i) => {
                const [label, desc] = item.split(' — ')
                const accents = [
                  'linear-gradient(to right, #4F6BFF, #8B9FFF)',
                  'linear-gradient(to right, #ff6060, #ff9090)',
                  'linear-gradient(to right, #5dffb8, #00dc78)',
                  'linear-gradient(to right, #c4b5fd, #8b9fff)',
                ]
                return (
                  <div key={i} style={{ ...glass, padding: '12px', overflow: 'hidden', position: 'relative' }}>
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: accents[i % 4] }} />
                    <div style={{ fontSize: 11, fontFamily: FONT_GROTESK, fontWeight: 300, color: 'rgba(255,255,255,0.4)', marginBottom: 4 }}>{label}</div>
                    <div style={{ fontSize: 20, fontFamily: FONT_UNBOUNDED, fontWeight: 700, color: '#fff', letterSpacing: '-0.5px' }}>{desc || '—'}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 2, marginTop: 4 }}>
                      <Icon name="arrow_upward" size={11} color={GREEN} />
                      <span style={{ fontSize: 10, fontFamily: FONT_GROTESK, color: GREEN }}>improved</span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
          {slide.body && (
            <p style={{ fontSize: 12, fontFamily: FONT_GROTESK, fontWeight: 300, color: 'rgba(255,255,255,0.38)', lineHeight: 1.6, marginTop: 12 }}>{slide.body}</p>
          )}
        </div>
      )}

      {/* ── BEFORE ───────────────────────────────────────────── */}
      {slide.type === 'before' && (
        <div key={animKey} className="slide-animate" style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: '100%', padding: '36px 32px 60px' }}>
          <Tag text={slide.tag} type={slide.type} />
          <h2 style={{ fontSize: 26, fontFamily: FONT_UNBOUNDED, fontWeight: 700, color: '#fff', lineHeight: 1.1, letterSpacing: '-0.5px', marginBottom: 6, whiteSpace: 'pre-line' }}>{slide.heading}</h2>
          {slide.body && (
            <p style={{ fontSize: 12, fontFamily: FONT_GROTESK, fontWeight: 300, color: 'rgba(255,180,180,0.5)', lineHeight: 1.5, marginBottom: 14 }}>{slide.body}</p>
          )}
          {slide.before && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {slide.before.map((item, i) => {
                const [label, consequence] = item.split(' — ')
                return (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, background: 'rgba(220,50,50,0.07)', border: '1px solid rgba(220,50,50,0.14)', borderRadius: 10, padding: '10px 12px' }}>
                    <div style={{ width: 24, height: 24, borderRadius: 7, background: 'rgba(220,50,50,0.15)', border: '1px solid rgba(220,50,50,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Icon name="close" size={13} color="rgba(255,120,120,0.8)" />
                    </div>
                    <div>
                      <span style={{ fontSize: 12, fontFamily: FONT_GROTESK, fontWeight: 600, color: 'rgba(255,255,255,0.85)', display: 'block', lineHeight: 1.3 }}>{label}</span>
                      {consequence && <span style={{ fontSize: 11, fontFamily: FONT_GROTESK, fontWeight: 300, color: 'rgba(255,120,120,0.5)', display: 'block', marginTop: 2 }}>{consequence}</span>}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* ── AFTER ────────────────────────────────────────────── */}
      {slide.type === 'after' && (
        <div key={animKey} className="slide-animate" style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: '100%', padding: '36px 32px 60px' }}>
          <Tag text={slide.tag} type={slide.type} />
          <h2 style={{ fontSize: 26, fontFamily: FONT_UNBOUNDED, fontWeight: 700, color: '#fff', lineHeight: 1.1, letterSpacing: '-0.5px', marginBottom: 6, whiteSpace: 'pre-line' }}>{slide.heading}</h2>
          {slide.body && (
            <p style={{ fontSize: 12, fontFamily: FONT_GROTESK, fontWeight: 300, color: 'rgba(93,255,184,0.5)', lineHeight: 1.5, marginBottom: 14 }}>{slide.body}</p>
          )}
          {slide.after && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {slide.after.map((item, i) => {
                const [label, outcome] = item.split(' — ')
                return (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, background: 'rgba(0,200,100,0.06)', border: '1px solid rgba(0,200,100,0.14)', borderRadius: 10, padding: '10px 12px' }}>
                    <div style={{ width: 24, height: 24, borderRadius: 7, background: 'rgba(93,255,184,0.12)', border: '1px solid rgba(93,255,184,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Icon name="check" size={13} color="#5dffb8" />
                    </div>
                    <div>
                      <span style={{ fontSize: 12, fontFamily: FONT_GROTESK, fontWeight: 600, color: '#fff', display: 'block', lineHeight: 1.3 }}>{label}</span>
                      {outcome && <span style={{ fontSize: 11, fontFamily: FONT_GROTESK, fontWeight: 300, color: 'rgba(93,255,184,0.6)', display: 'block', marginTop: 2 }}>{outcome}</span>}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* ── HOWTO ────────────────────────────────────────────── */}
      {slide.type === 'howto' && (
        <div key={animKey} className="slide-animate" style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: '100%', padding: '36px 32px 60px' }}>
          <Tag text={slide.tag} type={slide.type} />
          <h2 style={{ fontSize: 28, fontFamily: FONT_UNBOUNDED, fontWeight: 700, color: '#fff', lineHeight: 1.1, letterSpacing: '-0.5px', marginBottom: 18, whiteSpace: 'pre-line' }}>{slide.heading}</h2>
          {slide.steps && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {slide.steps.map((step, i) => {
                const stepIcons = ['phone_in_talk', 'build_circle', 'rocket_launch']
                return (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, ...glass, padding: '12px 14px' }}>
                    <span style={{ fontSize: 18, fontFamily: FONT_UNBOUNDED, fontWeight: 700, color: BLUE_L, minWidth: 26, letterSpacing: '-0.5px' }}>{String(i + 1).padStart(2, '0')}</span>
                    <div style={{ flex: 1 }}>
                      <span style={{ fontSize: 12, fontFamily: FONT_GROTESK, fontWeight: 600, color: '#fff', display: 'block' }}>{step.title}</span>
                      <span style={{ fontSize: 11, fontFamily: FONT_GROTESK, fontWeight: 300, color: 'rgba(255,255,255,0.38)', display: 'block', marginTop: 1 }}>{step.desc}</span>
                    </div>
                    <Icon name={stepIcons[i] || 'check_circle'} size={16} color="rgba(255,255,255,0.2)" />
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* ── CTA ──────────────────────────────────────────────── */}
      {slide.type === 'cta' && (
        <>
          {/* Logo top-left */}
          <div style={{ position: 'absolute', top: 32, left: 32, zIndex: 3, display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
              <img src={LOGO_ICON} alt="" style={{ width: 18, height: 18, objectFit: 'contain' }} />
            </div>
            <span style={{ fontSize: 11, fontFamily: FONT_GROTESK, fontWeight: 400, color: 'rgba(255,255,255,0.38)' }}>L. Varela | Adexra</span>
          </div>

          <div key={animKey} className="slide-animate" style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: '100%', padding: '36px 32px 60px' }}>
            <Tag text={slide.tag} type={slide.type} />
            <h2 style={{ fontSize: 30, fontFamily: FONT_UNBOUNDED, fontWeight: 700, color: '#fff', lineHeight: 1.1, letterSpacing: '-0.5px', marginBottom: 10, whiteSpace: 'pre-line' }}>{slide.heading}</h2>
            {slide.body && (
              <p style={{ fontSize: 13, fontFamily: FONT_GROTESK, fontWeight: 300, color: 'rgba(255,255,255,0.45)', lineHeight: 1.65, marginBottom: 18 }}>{slide.body}</p>
            )}

            {/* Booking card */}
            <div style={{ ...glass, padding: '14px 16px', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <Icon name="calendar_today" size={14} color={BLUE_L} />
                <span style={{ fontSize: 12, fontFamily: FONT_GROTESK, fontWeight: 500, color: '#fff' }}>Free 30-min strategy call</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Icon name="check_circle" size={14} color={GREEN} />
                <span style={{ fontSize: 11, fontFamily: FONT_GROTESK, fontWeight: 300, color: 'rgba(255,255,255,0.45)' }}>No commitment required</span>
              </div>
            </div>

            {/* Buttons */}
            <div style={{ display: 'flex', gap: 10 }}>
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '12px 20px', background: '#fff', borderRadius: 24, cursor: 'pointer' }}>
                <span style={{ fontSize: 13, fontFamily: FONT_GROTESK, fontWeight: 600, color: '#0B0B0F' }}>{slide.cta || 'Book a call'}</span>
                <Icon name="arrow_forward" size={14} color="#0B0B0F" />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, padding: '12px 18px', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 24, cursor: 'pointer' }}>
                <Icon name="language" size={14} color="rgba(255,255,255,0.5)" />
                <span style={{ fontSize: 12, fontFamily: FONT_GROTESK, fontWeight: 400, color: 'rgba(255,255,255,0.5)' }}>adexra.com</span>
              </div>
            </div>
          </div>
        </>
      )}

      <ProgressBar index={slide.index} total={total} />
      {!isLast && <SwipeArrow />}
    </div>
  )
}

// ── Measure image luminosity via canvas ────────────────────────
async function measureLuminosity(dataUrl: string): Promise<number> {
  return new Promise(resolve => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        // Sample at 32×40 — enough precision, tiny cost
        canvas.width = 32
        canvas.height = 40
        const ctx = canvas.getContext('2d')!
        ctx.drawImage(img, 0, 0, 32, 40)
        const { data } = ctx.getImageData(0, 0, 32, 40)
        let total = 0
        for (let i = 0; i < data.length; i += 4) {
          // Perceived luminance (ITU-R BT.709)
          total += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]
        }
        resolve(total / (data.length / 4) / 255) // 0–1
      } catch {
        resolve(0.4) // fallback: treat as mid-tone
      }
    }
    img.onerror = () => resolve(0.4)
    img.src = dataUrl
  })
}

// ── Carousel Preview ───────────────────────────────────────────
export default function CarouselPreview({ slides, heroBg, onExport, topic }: Props) {
  const [current, setCurrent] = useState(0)
  const [animKey, setAnimKey] = useState(0)
  const [downloading, setDownloading] = useState(false)
  const [heroBgLuminosity, setHeroBgLuminosity] = useState(0.3) // default: dark
  const startX = useRef(0)
  const dragging = useRef(false)
  const offsetRef = useRef(0)
  const trackRef = useRef<HTMLDivElement>(null)

  // Recompute whenever the hero image changes
  useEffect(() => {
    if (!heroBg) { setHeroBgLuminosity(0.3); return }
    measureLuminosity(heroBg).then(setHeroBgLuminosity)
  }, [heroBg])

  async function handleDownload() {
    if (!trackRef.current || downloading) return
    setDownloading(true)
    try {
      await downloadSlidesAsPng(trackRef.current, slides.length, topic || 'carousel')
    } finally {
      setDownloading(false)
    }
  }

  function goTo(idx: number) {
    const next = Math.max(0, Math.min(slides.length - 1, idx))
    if (next === current) return
    setCurrent(next)
    setAnimKey(k => k + 1)
    if (trackRef.current) {
      trackRef.current.style.transition = 'transform 0.38s cubic-bezier(0.25,0.46,0.45,0.94)'
      trackRef.current.style.transform = `translateX(${-next * 420}px)`
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ width: 420, background: '#111116', borderRadius: 16, overflow: 'hidden', boxShadow: '0 24px 80px rgba(0,0,0,0.75)', fontFamily: FONT_GROTESK }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: '#0d0d12', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#F7F8FA', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            <img src={LOGO_ICON} alt="A" style={{ width: 22, height: 22, objectFit: 'contain' }} />
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#fff' }}>adexra.advertising</div>
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)' }}>L. Varela | Adexra</div>
          </div>
          <div style={{ marginLeft: 'auto', color: 'rgba(255,255,255,0.35)', fontSize: 18, letterSpacing: 1 }}>···</div>
        </div>

        {/* Viewport */}
        <div style={{ width: 420, aspectRatio: '4/5', overflow: 'hidden', position: 'relative', cursor: 'grab' }}
          onMouseDown={e => { dragging.current = true; startX.current = e.clientX; if (trackRef.current) trackRef.current.style.transition = 'none' }}
          onMouseMove={e => { if (!dragging.current || !trackRef.current) return; offsetRef.current = e.clientX - startX.current; trackRef.current.style.transform = `translateX(${-current * 420 + offsetRef.current}px)` }}
          onMouseUp={() => { if (!dragging.current) return; dragging.current = false; if (offsetRef.current < -60) goTo(current + 1); else if (offsetRef.current > 60) goTo(current - 1); else goTo(current); offsetRef.current = 0 }}
          onMouseLeave={() => { if (dragging.current) { dragging.current = false; goTo(current); offsetRef.current = 0 } }}
          onTouchStart={e => { startX.current = e.touches[0].clientX; if (trackRef.current) trackRef.current.style.transition = 'none' }}
          onTouchMove={e => { if (!trackRef.current) return; offsetRef.current = e.touches[0].clientX - startX.current; trackRef.current.style.transform = `translateX(${-current * 420 + offsetRef.current}px)` }}
          onTouchEnd={() => { if (offsetRef.current < -60) goTo(current + 1); else if (offsetRef.current > 60) goTo(current - 1); else goTo(current); offsetRef.current = 0 }}
        >
          <div ref={trackRef} style={{ display: 'flex', height: '100%', transform: 'translateX(0)', willChange: 'transform' }}>
            {slides.map((slide, i) => (
              <SlideContent key={i} slide={slide} total={slides.length} heroBg={i === 0 ? heroBg : null} animKey={i === current ? animKey : 0} heroBgLuminosity={heroBgLuminosity} />
            ))}
          </div>
        </div>

        {/* Dots + nav arrows */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 14px 5px', background: '#0d0d12' }}>
          <button
            onClick={() => goTo(current - 1)}
            disabled={current === 0}
            style={{ width: 28, height: 28, borderRadius: 8, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', cursor: current === 0 ? 'default' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: current === 0 ? 0.25 : 1, transition: 'opacity 0.2s', flexShrink: 0 }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M15 18l-6-6 6-6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            {slides.map((_, i) => (
              <div key={i} onClick={() => goTo(i)} style={{ width: i === current ? 16 : 5, height: 5, borderRadius: 3, cursor: 'pointer', background: i === current ? BLUE : 'rgba(255,255,255,0.18)', transition: 'all 0.3s cubic-bezier(0.25,0.46,0.45,0.94)' }} />
            ))}
          </div>
          <button
            onClick={() => goTo(current + 1)}
            disabled={current === slides.length - 1}
            style={{ width: 28, height: 28, borderRadius: 8, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', cursor: current === slides.length - 1 ? 'default' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: current === slides.length - 1 ? 0.25 : 1, transition: 'opacity 0.2s', flexShrink: 0 }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M9 18l6-6-6-6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '9px 14px 4px', background: '#0d0d12' }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ opacity: 0.5 }}><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ opacity: 0.5 }}><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ opacity: 0.5 }}><path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <svg style={{ marginLeft: 'auto', opacity: 0.5 }} width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>

        {/* Caption */}
        <div style={{ padding: '7px 14px 14px', background: '#0d0d12' }}>
          <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.55)', lineHeight: 1.5 }}>
            <strong style={{ color: '#fff' }}>adexra.advertising</strong>{' '}{slides[0]?.body || 'Swipe through the carousel.'}
          </p>
          <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)', marginTop: 5 }}>2 HOURS AGO</p>
        </div>
      </div>

      <button
        onClick={handleDownload}
        disabled={downloading}
        style={{
          marginTop: 18,
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '13px 28px',
          background: downloading ? 'rgba(79,107,255,0.4)' : BLUE,
          color: '#fff', border: 'none', borderRadius: 28, cursor: downloading ? 'wait' : 'pointer',
          fontSize: 13, fontFamily: FONT_GROTESK, fontWeight: 600,
          boxShadow: downloading ? 'none' : `0 8px 28px ${BLUE}44`,
          transition: 'all 0.15s',
        }}
        onMouseEnter={e => { if (!downloading) (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)' }}
        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(0)' }}
      >
        {downloading ? `Exporting…` : `↓ Download ${slides.length} slides`}
      </button>
    </div>
  )
}
