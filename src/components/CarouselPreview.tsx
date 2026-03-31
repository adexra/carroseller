'use client'

import { useState, useRef } from 'react'
import type { Slide } from '@/lib/supabase'

async function downloadSlidesAsPng(
  trackEl: HTMLDivElement,
  slideCount: number,
  topic: string,
) {
  const html2canvas = (await import('html2canvas')).default
  const slugged = topic.replace(/[^a-z0-9]+/gi, '-').toLowerCase().slice(0, 40)

  for (let i = 0; i < slideCount; i++) {
    const slideEl = trackEl.children[i] as HTMLElement
    if (!slideEl) continue

    const canvas = await html2canvas(slideEl, {
      useCORS: true,
      allowTaint: true,
      scale: 2.571,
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
    await new Promise(r => setTimeout(r, 200))
  }
}

const FONT_UNBOUNDED = 'var(--font-unbounded), Unbounded, sans-serif'
const FONT_INSTRUMENT = 'var(--font-instrument), "Instrument Serif", serif'
const FONT_GROTESK = 'var(--font-grotesk), "Space Grotesk", sans-serif'

const BLUE   = '#4F6BFF'
const BLUE_L = '#8B9FFF'
const GREEN  = '#5dffb8'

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

// ─── Shared layout constants ───────────────────────────────────
const CONTENT_PADDING = '20px 26px 58px'

// Icon badge — centered reliably without relying on font metrics
const iconBadge = (bg: string, border: string): React.CSSProperties => ({
  width: 26,
  height: 26,
  borderRadius: 7,
  background: bg,
  border,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  lineHeight: 1,
})

// Row item wrapper — flex-start so icon aligns with first line of text
const itemRow = (bg: string, border: string): React.CSSProperties => ({
  display: 'flex',
  alignItems: 'flex-start',
  gap: 10,
  background: bg,
  border,
  borderRadius: 10,
  padding: '9px 12px',
  boxSizing: 'border-box',
})

interface Props {
  slides: Slide[]
  heroBg?: string | null
  heroBgType?: 'image' | 'video'
  onExport?: () => void
  topic?: string
}

function Icon({ name, size = 16, color = BLUE_L }: { name: string; size?: number; color?: string }) {
  return (
    <span
      className="material-icons-round"
      style={{ fontSize: size, color, lineHeight: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
    >
      {name}
    </span>
  )
}

function Tag({ text, type }: { text: string; type?: string }) {
  const lineColor =
    type === 'after'  ? 'linear-gradient(to right, rgba(93,255,184,0.8), transparent)' :
    type === 'before' ? 'linear-gradient(to right, rgba(255,100,100,0.7), transparent)' :
                        `linear-gradient(to right, ${BLUE_L}, transparent)`
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 8 }}>
      <div style={{ width: 18, height: 1, background: lineColor, opacity: 0.6, flexShrink: 0 }} />
      <span style={{
        fontSize: 9, fontWeight: 700, fontFamily: FONT_GROTESK,
        letterSpacing: '2.2px', textTransform: 'uppercase',
        color: 'rgba(255,255,255,0.38)',
      }}>
        {text}
      </span>
    </div>
  )
}

function ProgressBar({ index, total }: { index: number; total: number }) {
  const pct = ((index + 1) / total) * 100
  return (
    <div style={{
      position: 'absolute', bottom: 0, left: 0, right: 0,
      padding: '10px 26px 16px', zIndex: 10,
      display: 'flex', alignItems: 'center', gap: 10,
    }}>
      <div style={{ flex: 1, height: 2, borderRadius: 2, overflow: 'hidden', background: 'rgba(255,255,255,0.08)' }}>
        <div style={{ height: '100%', width: `${pct}%`, borderRadius: 2, background: 'rgba(255,255,255,0.65)', transition: 'width 0.4s cubic-bezier(0.25,0.46,0.45,0.94)' }} />
      </div>
      <span style={{ fontSize: 10, fontFamily: FONT_GROTESK, fontWeight: 500, color: 'rgba(255,255,255,0.3)' }}>{index + 1}/{total}</span>
    </div>
  )
}

function SwipeArrow() {
  return (
    <div style={{
      position: 'absolute', right: 0, top: 0, bottom: 0, width: 44, zIndex: 9,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(to right, transparent, rgba(0,0,0,0.22))',
    }}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path d="M9 6l6 6-6 6" stroke="rgba(255,255,255,0.35)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  )
}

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

function SlideCanvas({ type, stat }: { type: string; stat?: string | null }) {
  if (type === 'hero') return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', width: 400, height: 400, borderRadius: '50%', background: 'rgba(79,107,255,0.11)', top: -120, right: -140, filter: 'blur(80px)', animation: 'breathe 10s ease-in-out infinite' }} />
      {stat && (
        <div style={{
          position: 'absolute', right: -12, bottom: 60,
          fontFamily: 'var(--font-unbounded), Unbounded, sans-serif',
          fontWeight: 900, fontSize: 260, lineHeight: 1,
          color: 'rgba(255,255,255,0.032)', letterSpacing: -16,
          userSelect: 'none', pointerEvents: 'none', zIndex: 0,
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
    </div>
  )

  if (type === 'solution') return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', width: 320, height: 320, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.08)', top: -80, right: -80 }} />
      <div style={{ position: 'absolute', width: 180, height: 180, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.05)', top: 40, right: 20 }} />
    </div>
  )

  if (type === 'features') return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', width: 200, height: 200, borderRadius: '50%', background: 'rgba(79,107,255,0.06)', top: -60, left: '50%', marginLeft: -100, filter: 'blur(40px)' }} />
    </div>
  )

  if (type === 'results') return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', width: 260, height: 260, borderRadius: '50%', background: 'rgba(0,220,120,0.08)', bottom: -60, right: -60, filter: 'blur(50px)' }} />
    </div>
  )

  if (type === 'howto') return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', width: 240, height: 240, borderRadius: '50%', background: 'rgba(130,80,220,0.12)', bottom: -40, right: -40, filter: 'blur(55px)' }} />
    </div>
  )

  if (type === 'before') return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', width: 280, height: 280, borderRadius: '50%', background: 'rgba(220,50,60,0.15)', top: -60, left: -60, filter: 'blur(60px)' }} />
    </div>
  )

  if (type === 'after') return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', width: 260, height: 260, borderRadius: '50%', background: 'rgba(0,200,100,0.1)', bottom: -40, right: -40, filter: 'blur(55px)' }} />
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
    </div>
  )

  return null
}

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

// ─── Shared heading sizes ──────────────────────────────────────
const H_XL = { fontSize: 28, lineHeight: 1.08, letterSpacing: '-0.5px', marginBottom: 10 } as React.CSSProperties
const H_LG = { fontSize: 24, lineHeight: 1.1,  letterSpacing: '-0.4px', marginBottom: 8  } as React.CSSProperties
const H_MD = { fontSize: 22, lineHeight: 1.12, letterSpacing: '-0.3px', marginBottom: 8  } as React.CSSProperties

function SlideContent({
  slide, total, heroBg, heroBgType = 'image', animKey,
}: {
  slide: Slide; total: number; heroBg?: string | null
  heroBgType?: 'image' | 'video'; animKey: number
}) {
  const isLast    = slide.type === 'cta'
  const hasHeroBg = slide.type === 'hero' && !!heroBg
  const isHeroVideo = hasHeroBg && heroBgType === 'video'
  const bg        = SLIDE_BG[slide.type] || SLIDE_BG.features
  const heroStat  = slide.stat ?? null

  const contentBase: React.CSSProperties = {
    position: 'relative',
    zIndex: 2,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-end',
    height: '100%',
    padding: CONTENT_PADDING,
    boxSizing: 'border-box',
    overflow: 'hidden',
  }

  return (
    <div
      id={`slide-${slide.index}`}
      style={{
        width: 420, height: '100%', flexShrink: 0,
        position: 'relative', overflow: 'hidden',
        display: 'flex', flexDirection: 'column',
        background: (hasHeroBg && !isHeroVideo) ? undefined : bg,
        ...((hasHeroBg && !isHeroVideo) ? {
          backgroundImage: `url(${heroBg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        } : {}),
      }}
    >
      {/* Hero video */}
      {isHeroVideo && (
        <video
          key={heroBg} src={heroBg!} autoPlay loop muted playsInline
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 0 }}
        />
      )}

      {/* Hero overlay */}
      {hasHeroBg && (
        <>
          <div style={{
            position: 'absolute', inset: 0, zIndex: 1,
            background: [
              'linear-gradient(180deg, rgba(3,3,8,0.55) 0%, rgba(3,3,8,0.0) 38%, rgba(3,3,8,0.55) 62%, rgba(3,3,8,0.97) 100%)',
              'linear-gradient(135deg, rgba(79,107,255,0.18) 0%, transparent 50%)',
            ].join(', '),
          }} />
          <div style={{
            position: 'absolute', left: 0, right: 0, bottom: 0, height: '60%', zIndex: 2,
            backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)',
            maskImage: 'linear-gradient(to bottom, transparent 0%, black 40%)',
            WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 40%)',
            background: 'linear-gradient(to bottom, transparent 0%, rgba(3,3,8,0.45) 100%)',
            pointerEvents: 'none',
          }} />
        </>
      )}

      <SlideCanvas type={slide.type} stat={heroStat} />

      {/* ══ HERO ══ */}
      {slide.type === 'hero' && (
        <div key={animKey} className="slide-animate" style={{ ...contentBase, zIndex: 3 }}>
          {/* Tag pill */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 7,
            background: 'rgba(79,107,255,0.22)', border: '1px solid rgba(79,107,255,0.45)',
            borderRadius: 20, padding: '5px 12px', alignSelf: 'flex-start', marginBottom: 12,
            backdropFilter: 'blur(10px)',
          }}>
            <div style={{ width: 5, height: 5, borderRadius: '50%', background: BLUE_L, boxShadow: `0 0 5px ${BLUE_L}`, flexShrink: 0 }} />
            <span style={{ fontSize: 9, fontFamily: FONT_GROTESK, fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: BLUE_L }}>
              {slide.tag}
            </span>
          </div>

          {/* Headline */}
          <h2 style={{
            fontSize: 'clamp(1.45rem, 6vw, 1.8rem)',
            fontFamily: FONT_UNBOUNDED, fontWeight: 800,
            color: '#fff', lineHeight: 1.08, letterSpacing: '-0.03em',
            marginBottom: '0.6rem',
            textShadow: '0 2px 24px rgba(0,0,0,0.7)',
          }}>
            {slide.heading}
          </h2>

          {slide.body && (
            <p style={{
              fontSize: 12, fontFamily: FONT_GROTESK, fontWeight: 300,
              color: 'rgba(255,255,255,0.62)', lineHeight: 1.55,
              marginBottom: '1rem',
              textShadow: '0 1px 12px rgba(0,0,0,0.8)',
            }}>
              {slide.body}
            </p>
          )}

          {/* Logo + link lockup */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                background: 'rgba(255,255,255,0.10)',
                backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.18)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0,
              }}>
                <img src={LOGO_ICON} alt="" style={{ width: 20, height: 20, objectFit: 'contain' }} />
              </div>
              <div>
                <span style={{ display: 'block', fontSize: 11, fontFamily: FONT_GROTESK, fontWeight: 600, color: 'rgba(255,255,255,0.85)' }}>Luan Varela</span>
                <span style={{ display: 'block', fontSize: 9, fontFamily: FONT_GROTESK, fontWeight: 400, color: 'rgba(255,255,255,0.36)' }}>L. Varela | Adexra</span>
              </div>
            </div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, ...glass, padding: '5px 10px', borderRadius: 16 }}>
              <div style={{ width: 5, height: 5, borderRadius: '50%', background: GREEN, boxShadow: `0 0 5px ${GREEN}`, flexShrink: 0 }} />
              <span style={{ fontSize: 10, fontFamily: FONT_GROTESK, fontWeight: 600, color: 'rgba(255,255,255,0.6)' }}>adexra.com</span>
            </div>
          </div>
        </div>
      )}

      {/* ══ PROBLEM / DETAILS ══ */}
      {(slide.type === 'problem' || slide.type === 'details') && (
        <div key={animKey} className="slide-animate" style={contentBase}>
          <Tag text={slide.tag} type={slide.type} />
          <h2 style={{ ...H_XL, fontFamily: FONT_UNBOUNDED, fontWeight: 700, color: '#fff', whiteSpace: 'pre-line' }}>
            {slide.heading}
          </h2>
          {slide.body && (
            <p style={{ fontSize: 12, fontFamily: FONT_GROTESK, fontWeight: 300, color: 'rgba(255,255,255,0.42)', lineHeight: 1.6, marginBottom: 14 }}>
              {slide.body}
            </p>
          )}
          {slide.pills && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {slide.pills.map((p, i) => (
                <span key={i} style={{
                  fontSize: 11, fontFamily: FONT_GROTESK, padding: '5px 11px',
                  border: '1px solid rgba(255,80,80,0.25)', borderRadius: 20,
                  color: 'rgba(255,160,160,0.65)', textDecoration: 'line-through',
                }}>
                  {p}
                </span>
              ))}
            </div>
          )}
          {slide.items && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {slide.items.map((item, i) => {
                const [label, desc] = item.split(' — ')
                return (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'flex-start', gap: 10, padding: '8px 0',
                    borderBottom: i < slide.items!.length - 1 ? '1px solid rgba(255,255,255,0.07)' : 'none',
                  }}>
                    <span style={{ color: 'rgba(255,100,100,0.7)', fontSize: 13, lineHeight: 1.4, flexShrink: 0 }}>→</span>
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

      {/* ══ SOLUTION ══ */}
      {slide.type === 'solution' && (
        <div key={animKey} className="slide-animate" style={contentBase}>
          <Tag text={slide.tag} type={slide.type} />
          <h2 style={{ ...H_XL, fontFamily: FONT_UNBOUNDED, fontWeight: 700, color: '#fff', whiteSpace: 'pre-line' }}>
            {slide.heading}
          </h2>
          {slide.body && (
            <p style={{ fontSize: 13, fontFamily: FONT_GROTESK, fontWeight: 300, color: 'rgba(255,255,255,0.55)', lineHeight: 1.65, marginBottom: 14 }}>
              {slide.body}
            </p>
          )}
          {slide.quote && (
            <div style={{ ...glassSolution, padding: '14px 16px', borderLeft: `2px solid ${BLUE_L}` }}>
              <p style={{ fontSize: 13, fontFamily: FONT_INSTRUMENT, fontStyle: 'italic', color: 'rgba(255,255,255,0.88)', lineHeight: 1.5 }}>
                &ldquo;{slide.quote}&rdquo;
              </p>
            </div>
          )}
        </div>
      )}

      {/* ══ FEATURES ══ */}
      {slide.type === 'features' && (
        <div key={animKey} className="slide-animate" style={contentBase}>
          <Tag text={slide.tag} type={slide.type} />
          <h2 style={{ ...H_LG, fontFamily: FONT_UNBOUNDED, fontWeight: 700, color: '#fff', whiteSpace: 'pre-line' }}>
            {slide.heading}
          </h2>
          {slide.items && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {slide.items.map((item, i) => {
                const [label, desc] = item.split(' — ')
                return (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, ...glass, padding: '10px 12px' }}>
                    <div style={{ ...iconBadge('rgba(79,107,255,0.2)', '1px solid rgba(79,107,255,0.25)') }}>
                      <Icon name={iconForItem(label)} size={14} color={BLUE_L} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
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

      {/* ══ RESULTS ══ */}
      {slide.type === 'results' && (
        <div key={animKey} className="slide-animate" style={contentBase}>
          <Tag text={slide.tag} type={slide.type} />
          <h2 style={{ ...H_LG, fontFamily: FONT_UNBOUNDED, fontWeight: 700, color: '#fff' }}>
            {slide.heading}
          </h2>
          {slide.items && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {slide.items.slice(0, 4).map((item, i) => {
                const [label, desc] = item.split(' — ')
                const accents = [
                  'linear-gradient(to right, #4F6BFF, #8B9FFF)',
                  'linear-gradient(to right, #ff6060, #ff9090)',
                  'linear-gradient(to right, #5dffb8, #00dc78)',
                  'linear-gradient(to right, #c4b5fd, #8b9fff)',
                ]
                return (
                  <div key={i} style={{ ...glass, padding: '11px 12px', overflow: 'hidden', position: 'relative' }}>
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: accents[i % 4] }} />
                    <div style={{ fontSize: 10, fontFamily: FONT_GROTESK, fontWeight: 300, color: 'rgba(255,255,255,0.4)', marginBottom: 3 }}>{label}</div>
                    <div style={{ fontSize: 19, fontFamily: FONT_UNBOUNDED, fontWeight: 700, color: '#fff', letterSpacing: '-0.5px' }}>{desc || '—'}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 2, marginTop: 3 }}>
                      <Icon name="arrow_upward" size={10} color={GREEN} />
                      <span style={{ fontSize: 10, fontFamily: FONT_GROTESK, color: GREEN }}>improved</span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
          {slide.body && (
            <p style={{ fontSize: 11, fontFamily: FONT_GROTESK, fontWeight: 300, color: 'rgba(255,255,255,0.38)', lineHeight: 1.6, marginTop: 10 }}>
              {slide.body}
            </p>
          )}
        </div>
      )}

      {/* ══ BEFORE ══ */}
      {slide.type === 'before' && (
        <div key={animKey} className="slide-animate" style={contentBase}>
          <Tag text={slide.tag} type={slide.type} />
          <h2 style={{ ...H_LG, fontFamily: FONT_UNBOUNDED, fontWeight: 700, color: '#fff', whiteSpace: 'pre-line' }}>
            {slide.heading}
          </h2>
          {slide.body && (
            <p style={{ fontSize: 11, fontFamily: FONT_GROTESK, fontWeight: 300, color: 'rgba(255,180,180,0.55)', lineHeight: 1.5, marginBottom: 12 }}>
              {slide.body}
            </p>
          )}
          {slide.before && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              {slide.before.map((item, i) => {
                const [label, consequence] = item.split(' — ')
                return (
                  <div key={i} style={itemRow('rgba(220,50,50,0.07)', '1px solid rgba(220,50,50,0.16)')}>
                    <div style={iconBadge('rgba(220,50,50,0.18)', '1px solid rgba(220,50,50,0.25)')}>
                      <Icon name="close" size={13} color="rgba(255,120,120,0.9)" />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <span style={{ fontSize: 12, fontFamily: FONT_GROTESK, fontWeight: 600, color: 'rgba(255,255,255,0.88)', display: 'block', lineHeight: 1.35 }}>{label}</span>
                      {consequence && (
                        <span style={{ fontSize: 11, fontFamily: FONT_GROTESK, fontWeight: 300, color: 'rgba(255,120,120,0.55)', display: 'block', marginTop: 2, lineHeight: 1.35 }}>{consequence}</span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* ══ AFTER ══ */}
      {slide.type === 'after' && (
        <div key={animKey} className="slide-animate" style={contentBase}>
          <Tag text={slide.tag} type={slide.type} />
          <h2 style={{ ...H_LG, fontFamily: FONT_UNBOUNDED, fontWeight: 700, color: '#fff', whiteSpace: 'pre-line' }}>
            {slide.heading}
          </h2>
          {slide.body && (
            <p style={{ fontSize: 11, fontFamily: FONT_GROTESK, fontWeight: 300, color: 'rgba(93,255,184,0.55)', lineHeight: 1.5, marginBottom: 12 }}>
              {slide.body}
            </p>
          )}
          {slide.after && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              {slide.after.map((item, i) => {
                const [label, outcome] = item.split(' — ')
                return (
                  <div key={i} style={itemRow('rgba(0,200,100,0.07)', '1px solid rgba(0,200,100,0.16)')}>
                    <div style={iconBadge('rgba(93,255,184,0.14)', '1px solid rgba(93,255,184,0.25)')}>
                      <Icon name="check" size={13} color="#5dffb8" />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <span style={{ fontSize: 12, fontFamily: FONT_GROTESK, fontWeight: 600, color: '#fff', display: 'block', lineHeight: 1.35 }}>{label}</span>
                      {outcome && (
                        <span style={{ fontSize: 11, fontFamily: FONT_GROTESK, fontWeight: 300, color: 'rgba(93,255,184,0.65)', display: 'block', marginTop: 2, lineHeight: 1.35 }}>{outcome}</span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* ══ HOWTO ══ */}
      {slide.type === 'howto' && (
        <div key={animKey} className="slide-animate" style={contentBase}>
          <Tag text={slide.tag} type={slide.type} />
          <h2 style={{ ...H_LG, fontFamily: FONT_UNBOUNDED, fontWeight: 700, color: '#fff', whiteSpace: 'pre-line' }}>
            {slide.heading}
          </h2>
          {slide.body && (
            <p style={{ fontSize: 11, fontFamily: FONT_GROTESK, fontWeight: 300, color: 'rgba(255,255,255,0.4)', lineHeight: 1.55, marginBottom: 12 }}>
              {slide.body}
            </p>
          )}
          {slide.steps && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {slide.steps.map((step, i) => {
                const stepIcons = ['phone_in_talk', 'build_circle', 'rocket_launch']
                return (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, ...glass, padding: '10px 12px' }}>
                    <span style={{
                      fontSize: 16, fontFamily: FONT_UNBOUNDED, fontWeight: 700,
                      color: BLUE_L, minWidth: 24, lineHeight: 1.4, letterSpacing: '-0.5px', flexShrink: 0,
                    }}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <span style={{ fontSize: 12, fontFamily: FONT_GROTESK, fontWeight: 600, color: '#fff', display: 'block' }}>{step.title}</span>
                      <span style={{ fontSize: 11, fontFamily: FONT_GROTESK, fontWeight: 300, color: 'rgba(255,255,255,0.4)', display: 'block', marginTop: 2, lineHeight: 1.45 }}>{step.desc}</span>
                    </div>
                    <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', paddingTop: 2 }}>
                      <Icon name={stepIcons[i] || 'check_circle'} size={15} color="rgba(255,255,255,0.2)" />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* ══ CTA ══ */}
      {slide.type === 'cta' && (
        <>
          {/* Logo — absolute top-left */}
          <div style={{ position: 'absolute', top: 28, left: 26, zIndex: 3, display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              width: 26, height: 26, borderRadius: '50%',
              background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255,255,255,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0,
            }}>
              <img src={LOGO_ICON} alt="" style={{ width: 18, height: 18, objectFit: 'contain' }} />
            </div>
            <span style={{ fontSize: 10, fontFamily: FONT_GROTESK, fontWeight: 400, color: 'rgba(255,255,255,0.38)' }}>
              L. Varela | Adexra
            </span>
          </div>

          <div key={animKey} className="slide-animate" style={contentBase}>
            <Tag text={slide.tag} type={slide.type} />
            <h2 style={{ ...H_XL, fontFamily: FONT_UNBOUNDED, fontWeight: 700, color: '#fff', whiteSpace: 'pre-line' }}>
              {slide.heading}
            </h2>
            {slide.body && (
              <p style={{ fontSize: 12, fontFamily: FONT_GROTESK, fontWeight: 300, color: 'rgba(255,255,255,0.45)', lineHeight: 1.65, marginBottom: 14 }}>
                {slide.body}
              </p>
            )}

            {/* Checklist card */}
            <div style={{ ...glass, padding: '12px 14px', marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <Icon name="calendar_today" size={13} color={BLUE_L} />
                <span style={{ fontSize: 12, fontFamily: FONT_GROTESK, fontWeight: 500, color: '#fff' }}>Free 30-min strategy call</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Icon name="check_circle" size={13} color={GREEN} />
                <span style={{ fontSize: 11, fontFamily: FONT_GROTESK, fontWeight: 300, color: 'rgba(255,255,255,0.45)' }}>No commitment required</span>
              </div>
            </div>

            {/* Buttons — flex-wrap so they never overflow */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <div style={{
                flex: '1 1 160px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                gap: 6, padding: '11px 16px', background: '#fff', borderRadius: 22, cursor: 'pointer',
                minWidth: 0,
              }}>
                <span style={{ fontSize: 12, fontFamily: FONT_GROTESK, fontWeight: 600, color: '#0B0B0F', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {slide.cta || 'Book a call'}
                </span>
                <Icon name="arrow_forward" size={13} color="#0B0B0F" />
              </div>
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                gap: 6, padding: '11px 14px',
                border: '1px solid rgba(255,255,255,0.15)', borderRadius: 22, cursor: 'pointer',
                flexShrink: 0,
              }}>
                <Icon name="language" size={13} color="rgba(255,255,255,0.5)" />
                <span style={{ fontSize: 11, fontFamily: FONT_GROTESK, fontWeight: 400, color: 'rgba(255,255,255,0.5)', whiteSpace: 'nowrap' }}>adexra.com</span>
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

export default function CarouselPreview({ slides, heroBg, heroBgType = 'image', onExport, topic }: Props) {
  const [current, setCurrent] = useState(0)
  const [animKey, setAnimKey] = useState(0)
  const [downloading, setDownloading] = useState(false)
  const startX = useRef(0)
  const dragging = useRef(false)
  const offsetRef = useRef(0)
  const trackRef = useRef<HTMLDivElement>(null)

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
      <div style={{
        width: 420, background: '#111116', borderRadius: 16,
        overflow: 'hidden', boxShadow: '0 24px 80px rgba(0,0,0,0.75)',
        fontFamily: FONT_GROTESK,
      }}>
        {/* IG Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: '#0d0d12', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#F7F8FA', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
            <img src={LOGO_ICON} alt="A" style={{ width: 22, height: 22, objectFit: 'contain' }} />
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#fff' }}>adexra.advertising</div>
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)' }}>L. Varela | Adexra</div>
          </div>
          <div style={{ marginLeft: 'auto', color: 'rgba(255,255,255,0.35)', fontSize: 18, letterSpacing: 1 }}>···</div>
        </div>

        {/* Viewport */}
        <div
          style={{ width: 420, aspectRatio: '4/5', overflow: 'hidden', position: 'relative', cursor: 'grab' }}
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
              <SlideContent
                key={i}
                slide={slide}
                total={slides.length}
                heroBg={i === 0 ? heroBg : null}
                heroBgType={heroBgType}
                animKey={i === current ? animKey : 0}
              />
            ))}
          </div>
        </div>

        {/* Dots + nav */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 14px 5px', background: '#0d0d12' }}>
          <button
            onClick={() => goTo(current - 1)} disabled={current === 0}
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
            onClick={() => goTo(current + 1)} disabled={current === slides.length - 1}
            style={{ width: 28, height: 28, borderRadius: 8, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', cursor: current === slides.length - 1 ? 'default' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: current === slides.length - 1 ? 0.25 : 1, transition: 'opacity 0.2s', flexShrink: 0 }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M9 18l6-6-6-6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
        </div>

        {/* IG Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '9px 14px 4px', background: '#0d0d12' }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ opacity: 0.5 }}><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ opacity: 0.5 }}><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ opacity: 0.5 }}><path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <svg style={{ marginLeft: 'auto', opacity: 0.5 }} width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>

        {/* Caption */}
        <div style={{ padding: '7px 14px 14px', background: '#0d0d12' }}>
          <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.55)', lineHeight: 1.5 }}>
            <strong style={{ color: '#fff' }}>adexra.advertising</strong>{' '}
            {slides[0]?.body || 'Swipe through the carousel.'}
          </p>
          <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)', marginTop: 5 }}>2 HOURS AGO</p>
        </div>
      </div>

      <button
        onClick={handleDownload}
        disabled={downloading}
        style={{
          marginTop: 18, display: 'flex', alignItems: 'center', gap: 8,
          padding: '13px 28px', background: downloading ? 'rgba(79,107,255,0.4)' : BLUE,
          color: '#fff', border: 'none', borderRadius: 28,
          cursor: downloading ? 'wait' : 'pointer',
          fontSize: 13, fontFamily: FONT_GROTESK, fontWeight: 600,
          boxShadow: downloading ? 'none' : `0 8px 28px ${BLUE}44`,
          transition: 'all 0.15s',
        }}
        onMouseEnter={e => { if (!downloading) (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)' }}
        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(0)' }}
      >
        {downloading ? 'Exporting…' : `↓ Download ${slides.length} slides`}
      </button>
    </div>
  )
}
