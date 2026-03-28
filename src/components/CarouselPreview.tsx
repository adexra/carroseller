'use client'

import { useState, useRef } from 'react'
import type { Slide } from '@/lib/supabase'

const B = {
  primary: '#3362ff',
  light: '#6b8fff',
  dark: '#1a3db8',
  lightBg: '#f4f4f6',
  lightBorder: '#e2e2e6',
  darkBg: '#01020e',
}

const LOGO_ICON = '/logo-icon.png'

interface Props {
  slides: Slide[]
  onExport?: () => void
}

function ProgressBar({ index, total, isLight }: { index: number; total: number; isLight: boolean }) {
  const pct = ((index + 1) / total) * 100
  return (
    <div style={{
      position: 'absolute', bottom: 0, left: 0, right: 0,
      padding: '14px 28px 20px', zIndex: 10,
      display: 'flex', alignItems: 'center', gap: 10,
    }}>
      <div style={{
        flex: 1, height: 3, borderRadius: 2, overflow: 'hidden',
        background: isLight ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.12)',
      }}>
        <div style={{
          height: '100%', width: `${pct}%`, borderRadius: 2,
          background: isLight ? B.primary : '#fff',
          transition: 'width 0.3s',
        }} />
      </div>
      <span style={{
        fontSize: 11, fontWeight: 500,
        color: isLight ? 'rgba(0,0,0,0.3)' : 'rgba(255,255,255,0.4)',
      }}>{index + 1}/{total}</span>
    </div>
  )
}

function SwipeArrow({ isLight }: { isLight: boolean }) {
  return (
    <div style={{
      position: 'absolute', right: 0, top: 0, bottom: 0, width: 48, zIndex: 9,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: `linear-gradient(to right, transparent, ${isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.08)'})`
    }}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path d="M9 6l6 6-6 6" stroke={isLight ? 'rgba(0,0,0,0.25)' : 'rgba(255,255,255,0.35)'}
          strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  )
}

function SlideContent({ slide, total }: { slide: Slide; total: number }) {
  const isLight = slide.type === 'hero' || slide.type === 'features' || slide.type === 'howto'
  const isGrad = slide.type === 'solution' || slide.type === 'cta'
  const isLast = slide.type === 'cta'

  const bg = isGrad
    ? `linear-gradient(165deg, ${B.dark} 0%, ${B.primary} 55%, ${B.light} 100%)`
    : isLight ? B.lightBg : B.darkBg

  const tagColor = isGrad ? 'rgba(255,255,255,0.55)' : isLight ? B.primary : B.light
  const headingColor = isGrad || !isLight ? '#fff' : B.darkBg

  const justify = slide.type === 'hero' || slide.type === 'cta' ? 'center' : 'flex-end'

  return (
    <div style={{
      width: 420, height: '100%', flexShrink: 0, position: 'relative',
      overflow: 'hidden', display: 'flex', flexDirection: 'column',
      background: bg,
    }}>
      {/* Watermark on gradient/hero slides */}
      {(isGrad || slide.type === 'hero') && (
        <div style={{
          position: 'absolute', right: -30, bottom: -20,
          width: 220, height: 220, opacity: 0.05, zIndex: 1, pointerEvents: 'none',
        }}>
          <img src={LOGO_ICON} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
        </div>
      )}

      {/* Content */}
      <div style={{
        position: 'relative', zIndex: 2,
        display: 'flex', flexDirection: 'column', height: '100%',
        padding: '36px 36px 60px',
        justifyContent: justify,
        alignItems: slide.type === 'cta' ? 'flex-start' : undefined,
      }}>
        {/* Logo lockup on hero and CTA */}
        {(slide.type === 'hero' || slide.type === 'cta') && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 28,
            ...(slide.type === 'hero' ? { position: 'absolute', top: 36, left: 36 } : {}) }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%', background: B.primary,
              display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
            }}>
              <img src={LOGO_ICON} alt="A" style={{ width: 26, height: 26, objectFit: 'contain' }} />
            </div>
            <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: 0.4,
              color: slide.type === 'hero' ? B.darkBg : '#fff' }}>L. Varela | Adexra</span>
          </div>
        )}

        {/* Tag */}
        <span style={{
          display: 'inline-block', fontSize: 10, fontWeight: 700,
          letterSpacing: 2, textTransform: 'uppercase', marginBottom: 14,
          color: tagColor,
        }}>{slide.tag}</span>

        {/* Heading */}
        <h2 style={{
          fontSize: slide.type === 'hero' ? 34 : 30,
          fontWeight: 800, color: headingColor,
          lineHeight: 1.08, letterSpacing: -0.5, marginBottom: 16,
          whiteSpace: 'pre-line',
        }}>{slide.heading}</h2>

        {/* Body */}
        {slide.body && (
          <p style={{
            fontSize: 14, color: isLight ? '#5a5a7a' : 'rgba(255,255,255,0.65)',
            lineHeight: 1.55, marginBottom: 18, maxWidth: 300,
          }}>{slide.body}</p>
        )}

        {/* Problem pills */}
        {slide.pills && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
            {slide.pills.map((p, i) => (
              <span key={i} style={{
                fontSize: 11, padding: '5px 12px',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 20, color: '#5a5a7a', textDecoration: 'line-through',
              }}>{p}</span>
            ))}
          </div>
        )}

        {/* Quote box */}
        {slide.quote && (
          <div style={{
            padding: 16, background: 'rgba(0,0,0,0.18)',
            borderRadius: 12, border: '1px solid rgba(255,255,255,0.08)',
          }}>
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.5,
              color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', marginBottom: 6 }}>The standard</p>
            <p style={{ fontSize: 14, color: '#fff', fontWeight: 600, lineHeight: 1.45 }}>
              &ldquo;{slide.quote}&rdquo;
            </p>
          </div>
        )}

        {/* Feature items (light) */}
        {slide.items && isLight && (
          <div>
            {slide.items.map((item, i) => {
              const [label, desc] = item.split(' — ')
              return (
                <div key={i} style={{
                  display: 'flex', alignItems: 'flex-start', gap: 14,
                  padding: '10px 0',
                  borderBottom: i < slide.items!.length - 1 ? `1px solid ${B.lightBorder}` : 'none',
                }}>
                  <span style={{ fontSize: 15, width: 20, color: B.primary, marginTop: 1 }}>▶</span>
                  <div>
                    <span style={{ fontSize: 13, fontWeight: 700, color: B.darkBg, display: 'block' }}>{label}</span>
                    {desc && <span style={{ fontSize: 11, color: '#8a8a9a', display: 'block', marginTop: 1 }}>{desc}</span>}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Feature items (dark) */}
        {slide.items && !isLight && !isGrad && (
          <div>
            {slide.items.map((item, i) => {
              const [label, desc] = item.split(' — ')
              return (
                <div key={i} style={{
                  display: 'flex', alignItems: 'flex-start', gap: 14,
                  padding: '10px 0',
                  borderBottom: i < slide.items!.length - 1 ? '1px solid rgba(255,255,255,0.07)' : 'none',
                }}>
                  <span style={{ fontSize: 15, width: 20, color: B.light, marginTop: 1 }}>→</span>
                  <div>
                    <span style={{ fontSize: 13, fontWeight: 700, color: '#fff', display: 'block' }}>{label}</span>
                    {desc && <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.38)', display: 'block', marginTop: 1 }}>{desc}</span>}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Steps */}
        {slide.steps && (
          <div>
            {slide.steps.map((step, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'flex-start', gap: 16,
                padding: '12px 0',
                borderBottom: i < slide.steps!.length - 1 ? `1px solid ${B.lightBorder}` : 'none',
              }}>
                <span style={{ fontSize: 24, fontWeight: 300, color: B.primary, minWidth: 32, lineHeight: 1.1 }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: B.darkBg, display: 'block' }}>{step.title}</span>
                  <span style={{ fontSize: 11, color: '#8a8a9a', display: 'block', marginTop: 2 }}>{step.desc}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* CTA button */}
        {slide.cta && (
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '13px 30px', background: B.lightBg, color: B.dark,
            fontWeight: 700, fontSize: 14, borderRadius: 28, marginTop: 8,
          }}>
            {slide.cta} →
          </div>
        )}
      </div>

      <ProgressBar index={slide.index} total={total} isLight={isLight} />
      {!isLast && <SwipeArrow isLight={isLight} />}
    </div>
  )
}

export default function CarouselPreview({ slides, onExport }: Props) {
  const [current, setCurrent] = useState(0)
  const startX = useRef(0)
  const dragging = useRef(false)
  const offsetRef = useRef(0)
  const trackRef = useRef<HTMLDivElement>(null)

  function goTo(idx: number) {
    const next = Math.max(0, Math.min(slides.length - 1, idx))
    setCurrent(next)
    if (trackRef.current) {
      trackRef.current.style.transition = 'transform 0.35s cubic-bezier(0.25,0.46,0.45,0.94)'
      trackRef.current.style.transform = `translateX(${-next * 420}px)`
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0 }}>
      {/* IG Frame */}
      <div style={{
        width: 420, background: '#1a1a2e', borderRadius: 18,
        overflow: 'hidden', boxShadow: '0 32px 80px rgba(0,0,0,0.7)',
        fontFamily: 'Manrope, sans-serif',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '12px 16px', background: '#0d0d1a',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}>
          <div style={{
            width: 36, height: 36, borderRadius: '50%',
            background: `linear-gradient(135deg, ${B.dark}, ${B.primary})`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
          }}>
            <img src={LOGO_ICON} alt="A" style={{ width: 26, height: 26, objectFit: 'contain' }} />
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>adexra.advertising</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>L. Varela | Adexra</div>
          </div>
          <div style={{ marginLeft: 'auto', color: 'rgba(255,255,255,0.4)', fontSize: 20 }}>···</div>
        </div>

        {/* Viewport */}
        <div style={{ width: 420, aspectRatio: '4/5', overflow: 'hidden', position: 'relative', cursor: 'grab' }}
          onMouseDown={e => { dragging.current = true; startX.current = e.clientX; if (trackRef.current) trackRef.current.style.transition = 'none' }}
          onMouseMove={e => {
            if (!dragging.current || !trackRef.current) return
            offsetRef.current = e.clientX - startX.current
            trackRef.current.style.transform = `translateX(${-current * 420 + offsetRef.current}px)`
          }}
          onMouseUp={() => {
            if (!dragging.current) return
            dragging.current = false
            if (offsetRef.current < -60) goTo(current + 1)
            else if (offsetRef.current > 60) goTo(current - 1)
            else goTo(current)
            offsetRef.current = 0
          }}
          onMouseLeave={() => { if (dragging.current) { dragging.current = false; goTo(current); offsetRef.current = 0 } }}
        >
          <div ref={trackRef} style={{ display: 'flex', height: '100%', transform: 'translateX(0)', willChange: 'transform' }}>
            {slides.map((slide, i) => (
              <SlideContent key={i} slide={slide} total={slides.length} />
            ))}
          </div>
        </div>

        {/* Dots */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '10px 0 6px', background: '#0d0d1a' }}>
          {slides.map((_, i) => (
            <div key={i} onClick={() => goTo(i)} style={{
              width: 6, height: 6, borderRadius: '50%', cursor: 'pointer',
              background: i === current ? B.primary : 'rgba(255,255,255,0.2)',
              transform: i === current ? 'scale(1.15)' : 'scale(1)',
              transition: 'all 0.3s',
            }} />
          ))}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '10px 16px 4px', background: '#0d0d1a' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" style={{ opacity: 0.7 }}>
            <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" style={{ opacity: 0.7 }}>
            <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" style={{ opacity: 0.7 }}>
            <path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <svg style={{ marginLeft: 'auto', opacity: 0.7 }} width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        {/* Caption */}
        <div style={{ padding: '8px 16px 16px', background: '#0d0d1a' }}>
          <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.65)', lineHeight: 1.5 }}>
            <strong style={{ color: '#fff' }}>adexra.advertising</strong> {slides[0]?.body || 'Swipe through the carousel.'}
          </p>
          <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', marginTop: 6 }}>2 HOURS AGO</p>
        </div>
      </div>

      {/* Export button */}
      {onExport && (
        <button onClick={onExport} style={{
          marginTop: 20,
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '14px 32px',
          background: B.primary, color: '#fff',
          border: 'none', borderRadius: 30, cursor: 'pointer',
          fontSize: 14, fontWeight: 700, letterSpacing: 0.3,
          boxShadow: `0 8px 30px ${B.primary}55`,
          transition: 'transform 0.15s, box-shadow 0.15s',
        }}
          onMouseEnter={e => { (e.target as HTMLElement).style.transform = 'translateY(-2px)' }}
          onMouseLeave={e => { (e.target as HTMLElement).style.transform = 'translateY(0)' }}
        >
          ↓ Export slides as PNG
        </button>
      )}
    </div>
  )
}
