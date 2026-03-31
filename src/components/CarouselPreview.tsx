'use client'

import { useState, useRef } from 'react'
import type { Slide } from '@/lib/supabase'
import {
  ArrowRight, Check, X, ChevronRight, Globe, Calendar,
  Zap, BarChart2, Layers, Code2, Target, TrendingUp,
  Settings, Cpu, Workflow, DollarSign, Clock, Users,
  AlertTriangle, Lightbulb, Repeat, Shield, Play,
  ExternalLink, Star, ArrowUpRight,
} from 'lucide-react'

// ─── Export helper ────────────────────────────────────────────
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

// ─── Fonts ─────────────────────────────────────────────────────
const F_UNBOUNDED  = 'var(--font-unbounded), Unbounded, sans-serif'
const F_INSTRUMENT = 'var(--font-instrument), "Instrument Serif", serif'
const F_DM         = 'var(--font-dm), "DM Sans", sans-serif'

// ─── Brand tokens (Adexra) ─────────────────────────────────────
const BG       = '#01020E'
const BG_MUTED = '#0D0F1E'
const ACCENT   = '#3362FF'
const ACCENT_S = 'rgba(51,98,255,0.12)'
const ACCENT_B = 'rgba(51,98,255,0.28)'
const FG       = '#F4F4F6'
const FG2      = '#6B7080'
const BORDER   = 'rgba(244,244,246,0.07)'
const BORDER_S = 'rgba(244,244,246,0.14)'
const ERR      = '#FF3B5C'
const GREEN    = '#00D68F'

// ─── Brandfetch logo resolver ──────────────────────────────────
// Returns a CDN logo URL if a known brand is detected in the text
function brandLogo(text: string): string | null {
  const t = text.toLowerCase()
  const map: Record<string, string> = {
    'claude':     'https://logo.clearbit.com/anthropic.com',
    'anthropic':  'https://logo.clearbit.com/anthropic.com',
    'openai':     'https://logo.clearbit.com/openai.com',
    'chatgpt':    'https://logo.clearbit.com/openai.com',
    'gpt':        'https://logo.clearbit.com/openai.com',
    'google':     'https://logo.clearbit.com/google.com',
    'meta':       'https://logo.clearbit.com/meta.com',
    'instagram':  'https://logo.clearbit.com/instagram.com',
    'facebook':   'https://logo.clearbit.com/facebook.com',
    'notion':     'https://logo.clearbit.com/notion.so',
    'shopify':    'https://logo.clearbit.com/shopify.com',
    'stripe':     'https://logo.clearbit.com/stripe.com',
    'zapier':     'https://logo.clearbit.com/zapier.com',
    'slack':      'https://logo.clearbit.com/slack.com',
    'hubspot':    'https://logo.clearbit.com/hubspot.com',
    'salesforce': 'https://logo.clearbit.com/salesforce.com',
    'vercel':     'https://logo.clearbit.com/vercel.com',
    'supabase':   'https://logo.clearbit.com/supabase.com',
    'figma':      'https://logo.clearbit.com/figma.com',
    'linear':     'https://logo.clearbit.com/linear.app',
    'github':     'https://logo.clearbit.com/github.com',
    'amazon':     'https://logo.clearbit.com/amazon.com',
    'aws':        'https://logo.clearbit.com/aws.amazon.com',
    'microsoft':  'https://logo.clearbit.com/microsoft.com',
    'apple':      'https://logo.clearbit.com/apple.com',
    'netflix':    'https://logo.clearbit.com/netflix.com',
    'spotify':    'https://logo.clearbit.com/spotify.com',
    'twitter':    'https://logo.clearbit.com/twitter.com',
    'x.com':      'https://logo.clearbit.com/twitter.com',
    'linkedin':   'https://logo.clearbit.com/linkedin.com',
    'youtube':    'https://logo.clearbit.com/youtube.com',
    'tiktok':     'https://logo.clearbit.com/tiktok.com',
    'whatsapp':   'https://logo.clearbit.com/whatsapp.com',
    'wordpress':  'https://logo.clearbit.com/wordpress.com',
    'webflow':    'https://logo.clearbit.com/webflow.com',
    'framer':     'https://logo.clearbit.com/framer.com',
    'make':       'https://logo.clearbit.com/make.com',
    'n8n':        'https://logo.clearbit.com/n8n.io',
    'airtable':   'https://logo.clearbit.com/airtable.com',
  }
  for (const [key, url] of Object.entries(map)) {
    if (t.includes(key)) return url
  }
  return null
}

// Detect brand logos in all pill/item/step text and return unique logos
function detectBrands(texts: string[]): string[] {
  const seen: Record<string, boolean> = {}
  const logos: string[] = []
  for (const t of texts) {
    const logo = brandLogo(t)
    if (logo && !seen[logo]) { seen[logo] = true; logos.push(logo) }
  }
  return logos.slice(0, 4)
}

// ─── Icon resolver (Lucide) ────────────────────────────────────
function iconForItem(label: string) {
  const l = label.toLowerCase()
  if (l.includes('meta') || l.includes('ads') || l.includes('campaign'))       return Target
  if (l.includes('creat') || l.includes('video') || l.includes('content'))     return Play
  if (l.includes('report') || l.includes('analyt') || l.includes('data'))      return BarChart2
  if (l.includes('land') || l.includes('web') || l.includes('site'))           return Globe
  if (l.includes('strat') || l.includes('funnel') || l.includes('system'))     return Workflow
  if (l.includes('auto') || l.includes('workflow'))                             return Repeat
  if (l.includes('revenu') || l.includes('money') || l.includes('sales'))      return DollarSign
  if (l.includes('time') || l.includes('hour') || l.includes('fast'))          return Clock
  if (l.includes('client') || l.includes('user') || l.includes('customer'))    return Users
  if (l.includes('code') || l.includes('dev') || l.includes('tech'))           return Code2
  if (l.includes('scale') || l.includes('grow'))                               return TrendingUp
  if (l.includes('secur') || l.includes('trust'))                               return Shield
  if (l.includes('ai') || l.includes('model') || l.includes('gpt'))            return Cpu
  if (l.includes('settl') || l.includes('config') || l.includes('set'))        return Settings
  if (l.includes('layer') || l.includes('stack') || l.includes('integr'))      return Layers
  if (l.includes('idea') || l.includes('insight') || l.includes('learn'))      return Lightbulb
  if (l.includes('warn') || l.includes('risk') || l.includes('problem'))       return AlertTriangle
  if (l.includes('power') || l.includes('zap'))                                return Zap
  return ArrowRight
}

// ─── Glassmorphism ─────────────────────────────────────────────
const glass: React.CSSProperties = {
  background: 'rgba(244,244,246,0.04)',
  border: `1px solid ${BORDER}`,
  borderRadius: 12,
  backdropFilter: 'blur(12px)',
  WebkitBackdropFilter: 'blur(12px)',
}

const glassBright: React.CSSProperties = {
  background: 'rgba(244,244,246,0.07)',
  border: `1px solid ${BORDER_S}`,
  borderRadius: 12,
  backdropFilter: 'blur(16px)',
  WebkitBackdropFilter: 'blur(16px)',
}

// ─── Slide backgrounds per type ────────────────────────────────
const SLIDE_BG: Record<string, string> = {
  hero:     BG,
  problem:  '#07000A',
  solution: `linear-gradient(160deg, #050C2E 0%, #0A1550 40%, #122090 70%, ${ACCENT} 100%)`,
  before:   '#0A0205',
  after:    '#00060E',
  howto:    BG_MUTED,
  cta:      `linear-gradient(155deg, #030820 0%, #061240 40%, #0A1E80 70%, ${ACCENT} 100%)`,
}

// ─── Shared sub-components ─────────────────────────────────────
function Tag({ text, accent }: { text: string; accent?: string }) {
  const color = accent ?? 'rgba(244,244,246,0.28)'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 9 }}>
      <div style={{ width: 16, height: 1.5, background: `linear-gradient(to right, ${color}, transparent)`, flexShrink: 0 }} />
      <span style={{
        fontFamily: F_DM, fontSize: 8.5, fontWeight: 700,
        letterSpacing: '2.8px', textTransform: 'uppercase', color,
      }}>
        {text}
      </span>
    </div>
  )
}

function MonoLabel({ children, color = FG2 }: { children: React.ReactNode; color?: string }) {
  return (
    <span style={{
      fontFamily: 'ui-monospace, "Cascadia Code", Menlo, monospace',
      fontSize: 9, fontWeight: 500, letterSpacing: '0.5px', color,
    }}>
      {children}
    </span>
  )
}

function ProgressBar({ index, total }: { index: number; total: number }) {
  const pct = ((index + 1) / total) * 100
  return (
    <div style={{
      position: 'absolute', bottom: 0, left: 0, right: 0,
      padding: '0 24px 14px', zIndex: 10,
      display: 'flex', alignItems: 'center', gap: 10,
    }}>
      <div style={{ flex: 1, height: 1.5, borderRadius: 2, overflow: 'hidden', background: 'rgba(244,244,246,0.06)' }}>
        <div style={{
          height: '100%', width: `${pct}%`, borderRadius: 2,
          background: `linear-gradient(to right, ${ACCENT}, rgba(139,159,255,0.9))`,
        }} />
      </div>
      <MonoLabel color="rgba(244,244,246,0.18)">{index + 1}/{total}</MonoLabel>
    </div>
  )
}

function SwipeArrow() {
  return (
    <div style={{
      position: 'absolute', right: 0, top: 0, bottom: 0, width: 40, zIndex: 9,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(to right, transparent, rgba(1,2,14,0.25))',
    }}>
      <ChevronRight size={14} color="rgba(244,244,246,0.22)" strokeWidth={2} />
    </div>
  )
}

// Adexra logo lockup
function AdexraLockup({ mini = false }: { mini?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: mini ? 7 : 9 }}>
      <div style={{
        width: mini ? 24 : 28, height: mini ? 24 : 28,
        borderRadius: mini ? 7 : 8,
        background: `linear-gradient(135deg, ${ACCENT}, #8B9FFF)`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0, overflow: 'hidden',
        boxShadow: `0 0 14px rgba(51,98,255,0.35)`,
      }}>
        <img src="/logo-icon.png" alt="Adexra" style={{ width: mini ? 16 : 20, height: mini ? 16 : 20, objectFit: 'contain' }} />
      </div>
      <div>
        <span style={{ display: 'block', fontFamily: F_DM, fontSize: mini ? 10 : 11, fontWeight: 600, color: 'rgba(244,244,246,0.88)', lineHeight: 1.2 }}>Luan Varela</span>
        <MonoLabel color="rgba(244,244,246,0.32)">varela.adexra</MonoLabel>
      </div>
    </div>
  )
}

// Noise texture overlay SVG
function NoiseOverlay() {
  return (
    <div style={{
      position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none',
      opacity: 0.025,
      backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E")`,
      backgroundSize: '128px 128px',
    }} />
  )
}

// Minimal grid overlay
function GridOverlay() {
  return (
    <div style={{
      position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none',
      opacity: 0.03,
      backgroundImage: `linear-gradient(rgba(244,244,246,1) 1px, transparent 1px), linear-gradient(90deg, rgba(244,244,246,1) 1px, transparent 1px)`,
      backgroundSize: '60px 60px',
    }} />
  )
}

// ─── Decorative canvas per slide type ─────────────────────────
function SlideCanvas({ type, stat }: { type: string; stat?: string | null }) {
  if (type === 'hero') return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      <GridOverlay />
      <NoiseOverlay />
      {/* Accent glow — top right */}
      <div style={{ position: 'absolute', width: 380, height: 380, borderRadius: '50%', background: `radial-gradient(circle, rgba(51,98,255,0.22) 0%, transparent 70%)`, top: -160, right: -140 }} />
      {/* Ghost stat watermark */}
      {stat && (
        <div style={{
          position: 'absolute', right: -8, bottom: 52,
          fontFamily: F_UNBOUNDED, fontWeight: 900, fontSize: 220, lineHeight: 1,
          color: 'rgba(51,98,255,0.04)', letterSpacing: -14,
          userSelect: 'none', pointerEvents: 'none',
        }}>
          {stat}
        </div>
      )}
      {/* Corner accent dot */}
      <div style={{ position: 'absolute', top: 20, right: 24, width: 6, height: 6, borderRadius: '50%', background: ACCENT, boxShadow: `0 0 12px ${ACCENT}` }} />
    </div>
  )

  if (type === 'problem') return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      <NoiseOverlay />
      <div style={{ position: 'absolute', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,59,92,0.18) 0%, transparent 70%)', top: -80, left: -80 }} />
      {/* Diagonal tension lines */}
      <svg width="420" height="525" style={{ position: 'absolute', inset: 0, opacity: 0.05 }}>
        <line x1="-60" y1="0" x2="260" y2="525" stroke={ERR} strokeWidth="1"/>
        <line x1="0"   y1="0" x2="320" y2="525" stroke={ERR} strokeWidth="0.6"/>
        <line x1="60"  y1="0" x2="380" y2="525" stroke={ERR} strokeWidth="0.4"/>
      </svg>
      <div style={{ position: 'absolute', bottom: -8, right: -8, fontFamily: F_UNBOUNDED, fontSize: 100, fontWeight: 900, color: 'rgba(255,59,92,0.035)', lineHeight: 1, userSelect: 'none', letterSpacing: -4 }}>TRAP</div>
    </div>
  )

  if (type === 'solution') return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      <NoiseOverlay />
      {/* Concentric rings */}
      <div style={{ position: 'absolute', width: 360, height: 360, borderRadius: '50%', border: '1px solid rgba(244,244,246,0.06)', top: -100, right: -100 }} />
      <div style={{ position: 'absolute', width: 220, height: 220, borderRadius: '50%', border: '1px solid rgba(244,244,246,0.04)', top: 20, right: 20 }} />
    </div>
  )

  if (type === 'before') return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      <NoiseOverlay />
      <div style={{ position: 'absolute', width: 260, height: 260, background: 'radial-gradient(circle, rgba(255,59,92,0.14) 0%, transparent 70%)', top: -60, left: -50 }} />
      <div style={{ position: 'absolute', bottom: -10, right: -10, fontFamily: F_UNBOUNDED, fontSize: 96, fontWeight: 900, color: 'rgba(255,59,92,0.03)', lineHeight: 1, userSelect: 'none', letterSpacing: -4 }}>OLD</div>
    </div>
  )

  if (type === 'after') return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      <NoiseOverlay />
      <div style={{ position: 'absolute', width: 260, height: 260, background: 'radial-gradient(circle, rgba(0,214,143,0.11) 0%, transparent 70%)', bottom: -60, right: -60 }} />
      <div style={{ position: 'absolute', bottom: -10, right: -10, fontFamily: F_UNBOUNDED, fontSize: 96, fontWeight: 900, color: 'rgba(0,214,143,0.035)', lineHeight: 1, userSelect: 'none', letterSpacing: -4 }}>NOW</div>
    </div>
  )

  if (type === 'howto') return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      <GridOverlay />
      <NoiseOverlay />
      <div style={{ position: 'absolute', width: 240, height: 240, background: `radial-gradient(circle, rgba(51,98,255,0.12) 0%, transparent 70%)`, bottom: -40, right: -40 }} />
    </div>
  )

  if (type === 'cta') return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      <NoiseOverlay />
      {/* Large accent glow */}
      <div style={{ position: 'absolute', width: 320, height: 320, background: `radial-gradient(circle, rgba(51,98,255,0.3) 0%, transparent 70%)`, top: -80, left: -60 }} />
      {/* Grid lines */}
      <GridOverlay />
      {/* Corner cross */}
      <svg style={{ position: 'absolute', top: 20, right: 20, opacity: 0.16 }} width="44" height="44" viewBox="0 0 44 44">
        <line x1="22" y1="2"  x2="22" y2="42" stroke="white" strokeWidth="0.8"/>
        <line x1="2"  y1="22" x2="42" y2="22" stroke="white" strokeWidth="0.8"/>
        <circle cx="22" cy="22" r="3" fill="white"/>
      </svg>
      <div style={{ position: 'absolute', bottom: -80, right: -70, width: 280, height: 280, borderRadius: '50%', border: '1px solid rgba(244,244,246,0.06)' }} />
    </div>
  )

  return null
}

// ─── Content wrapper ──────────────────────────────────────────
const contentEnd: React.CSSProperties = {
  position: 'relative', zIndex: 2,
  display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
  height: '100%', padding: '22px 24px 56px',
  boxSizing: 'border-box', overflow: 'hidden',
}
const contentCenter: React.CSSProperties = {
  ...contentEnd, justifyContent: 'center',
}

// ─── Props ─────────────────────────────────────────────────────
interface Props {
  slides: Slide[]
  heroBg?: string | null
  heroBgType?: 'image' | 'video'
  extraImages?: (string | null)[]  // drive images for other slides
  onExport?: () => void
  topic?: string
}

// ─── Individual slide ──────────────────────────────────────────
function SlideContent({
  slide, total, heroBg, heroBgType = 'image', extraImages = [], animKey,
}: {
  slide: Slide; total: number; heroBg?: string | null
  heroBgType?: 'image' | 'video'; extraImages?: (string | null)[]; animKey: number
}) {
  const isLast    = slide.type === 'cta'
  const hasHeroBg = slide.type === 'hero' && !!heroBg
  const isVideo   = hasHeroBg && heroBgType === 'video'
  const bg        = SLIDE_BG[slide.type] ?? BG

  // Solution slide gets a subtle portrait if available
  const solutionImg = slide.type === 'solution' && extraImages[0] ? extraImages[0] : null

  return (
    <div
      id={`slide-${slide.index}`}
      style={{
        width: 420, height: 525, flexShrink: 0,
        position: 'relative', overflow: 'hidden',
        display: 'flex', flexDirection: 'column',
        background: (hasHeroBg && !isVideo) ? 'transparent' : bg,
        ...((hasHeroBg && !isVideo) ? {
          backgroundImage: `url(${heroBg})`,
          backgroundSize: 'cover', backgroundPosition: 'center',
        } : {}),
      }}
    >
      {/* Video hero background */}
      {isVideo && (
        <video key={heroBg} src={heroBg!} autoPlay loop muted playsInline
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 0 }}
        />
      )}

      {/* Hero bg overlays */}
      {hasHeroBg && (
        <>
          <div style={{
            position: 'absolute', inset: 0, zIndex: 1,
            background: [
              `linear-gradient(180deg, rgba(1,2,14,0.55) 0%, rgba(1,2,14,0) 35%, rgba(1,2,14,0.55) 60%, rgba(1,2,14,0.97) 100%)`,
              `linear-gradient(135deg, rgba(51,98,255,0.16) 0%, transparent 50%)`,
            ].join(', '),
          }} />
          {/* Bottom blur zone */}
          <div style={{
            position: 'absolute', left: 0, right: 0, bottom: 0, height: '55%', zIndex: 2,
            backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
            maskImage: 'linear-gradient(to bottom, transparent 0%, black 45%)',
            WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 45%)',
            background: `linear-gradient(to bottom, transparent 0%, rgba(1,2,14,0.5) 100%)`,
            pointerEvents: 'none',
          }} />
        </>
      )}

      <SlideCanvas type={slide.type} stat={slide.stat ?? null} />

      {/* ══════════════ HERO ══════════════ */}
      {slide.type === 'hero' && (
        <div key={animKey} className="slide-animate" style={{ ...contentEnd, zIndex: 3 }}>
          {slide.stat && (
            <div style={{ marginBottom: 18 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 4 }}>
                <span style={{
                  fontFamily: F_UNBOUNDED, fontWeight: 900, fontSize: 76,
                  lineHeight: 1, color: FG, letterSpacing: -4,
                }}>
                  {slide.stat}
                </span>
              </div>
              <MonoLabel color="rgba(244,244,246,0.38)">{slide.stat_label}</MonoLabel>
              <div style={{ width: 28, height: 1.5, background: `linear-gradient(to right, ${ACCENT}, transparent)`, marginTop: 8 }} />
            </div>
          )}

          {!slide.stat && (
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 7,
              background: ACCENT_S, border: `1px solid ${ACCENT_B}`,
              borderRadius: 20, padding: '5px 11px', alignSelf: 'flex-start', marginBottom: 12,
            }}>
              <div style={{ width: 5, height: 5, borderRadius: '50%', background: ACCENT, boxShadow: `0 0 6px ${ACCENT}`, flexShrink: 0 }} />
              <MonoLabel color={`rgba(139,159,255,0.9)`}>{slide.tag}</MonoLabel>
            </div>
          )}

          {slide.stat && <Tag text={slide.tag} accent={`rgba(51,98,255,0.7)`} />}

          <h2 style={{
            fontFamily: F_UNBOUNDED, fontWeight: 700, fontSize: 25,
            color: FG, lineHeight: 1.1, letterSpacing: '-0.6px',
            marginBottom: 9, whiteSpace: 'pre-line',
            textShadow: '0 2px 28px rgba(1,2,14,0.8)',
          }}>
            {slide.heading}
          </h2>

          {slide.body && (
            <p style={{
              fontFamily: F_DM, fontSize: 12, fontWeight: 300,
              color: 'rgba(244,244,246,0.45)', lineHeight: 1.7, marginBottom: 18,
            }}>
              {slide.body}
            </p>
          )}

          {/* Bottom lockup: author + website tag */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <AdexraLockup />
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              ...glass, padding: '5px 10px', borderRadius: 14,
            }}>
              <div style={{ width: 5, height: 5, borderRadius: '50%', background: GREEN, boxShadow: `0 0 6px ${GREEN}`, flexShrink: 0 }} />
              <MonoLabel color="rgba(244,244,246,0.55)">adexra.com</MonoLabel>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════ PROBLEM ══════════════ */}
      {slide.type === 'problem' && (
        <div key={animKey} className="slide-animate" style={contentEnd}>
          <Tag text={slide.tag} accent={`rgba(255,59,92,0.65)`} />
          <h2 style={{
            fontFamily: F_UNBOUNDED, fontWeight: 700, fontSize: 26,
            color: FG, lineHeight: 1.1, letterSpacing: '-0.5px',
            marginBottom: 10, whiteSpace: 'pre-line',
          }}>
            {slide.heading}
          </h2>
          {slide.body && (
            <p style={{
              fontFamily: F_DM, fontSize: 12, fontWeight: 300,
              color: 'rgba(244,244,246,0.42)', lineHeight: 1.65, marginBottom: 14,
            }}>
              {slide.body}
            </p>
          )}

          {/* Brand logos if any detected */}
          {(() => {
            const allText = [...(slide.pills ?? []), slide.body ?? '', slide.heading ?? '']
            const logos = detectBrands(allText)
            if (logos.length === 0) return null
            return (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <MonoLabel color="rgba(244,244,246,0.2)">mentioned:</MonoLabel>
                {logos.map((url, i) => (
                  <div key={i} style={{
                    width: 20, height: 20, borderRadius: 6,
                    background: 'rgba(244,244,246,0.07)',
                    border: `1px solid ${BORDER}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    overflow: 'hidden', flexShrink: 0,
                  }}>
                    <img src={url} alt="" style={{ width: 14, height: 14, objectFit: 'contain' }}
                      onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />
                  </div>
                ))}
              </div>
            )
          })()}

          {/* Strikethrough pills */}
          {slide.pills && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 6px' }}>
              {slide.pills.map((p, i) => (
                <span key={i} style={{
                  display: 'inline-flex', alignItems: 'center', gap: 5,
                  padding: '5px 11px',
                  background: 'rgba(255,59,92,0.06)',
                  border: '1px solid rgba(255,59,92,0.16)',
                  borderRadius: 20,
                  fontFamily: F_DM, fontSize: 10.5, fontWeight: 500,
                  color: 'rgba(255,130,130,0.65)',
                  textDecoration: 'line-through',
                  textDecorationColor: 'rgba(255,59,92,0.35)',
                }}>
                  {p}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ══════════════ SOLUTION ══════════════ */}
      {slide.type === 'solution' && (
        <div key={animKey} className="slide-animate" style={contentCenter}>
          {/* Optional portrait photo — top right bleed */}
          {solutionImg && (
            <div style={{
              position: 'absolute', top: 0, right: 0,
              width: 180, height: 240,
              maskImage: 'linear-gradient(to bottom, transparent 0%, black 20%, black 60%, transparent 100%), linear-gradient(to left, black 50%, transparent 100%)',
              WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 20%, black 60%, transparent 100%), linear-gradient(to left, black 50%, transparent 100%)',
              maskComposite: 'intersect',
              WebkitMaskComposite: 'destination-in',
              zIndex: 0, pointerEvents: 'none',
            }}>
              <img src={solutionImg} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top', opacity: 0.28 }} />
            </div>
          )}

          <Tag text={slide.tag} accent={`rgba(139,159,255,0.65)`} />
          <h2 style={{
            fontFamily: F_UNBOUNDED, fontWeight: 700, fontSize: 27,
            color: FG, lineHeight: 1.1, letterSpacing: '-0.5px',
            marginBottom: 10, whiteSpace: 'pre-line', position: 'relative', zIndex: 2,
          }}>
            {slide.heading}
          </h2>
          {slide.body && (
            <p style={{
              fontFamily: F_DM, fontSize: 12, fontWeight: 300,
              color: 'rgba(244,244,246,0.48)', lineHeight: 1.68, marginBottom: 18,
              position: 'relative', zIndex: 2,
            }}>
              {slide.body}
            </p>
          )}
          <div style={{ width: '100%', height: 1, background: 'linear-gradient(to right, transparent, rgba(244,244,246,0.1), transparent)', marginBottom: 16 }} />
          {slide.quote && (
            <div style={{
              ...glassBright,
              padding: '14px 16px',
              borderLeft: `2px solid rgba(139,159,255,0.5)`,
              borderRadius: '0 12px 12px 0',
              position: 'relative', zIndex: 2,
            }}>
              <div style={{
                position: 'absolute', top: -4, left: 12,
                fontFamily: F_INSTRUMENT, fontStyle: 'italic',
                fontSize: 34, color: 'rgba(139,159,255,0.18)', lineHeight: 1,
              }}>&ldquo;</div>
              <p style={{
                fontFamily: F_INSTRUMENT, fontStyle: 'italic',
                fontSize: 13.5, color: 'rgba(244,244,246,0.88)',
                lineHeight: 1.55, fontWeight: 400,
              }}>
                {slide.quote}
              </p>
            </div>
          )}
        </div>
      )}

      {/* ══════════════ BEFORE ══════════════ */}
      {slide.type === 'before' && (
        <div key={animKey} className="slide-animate" style={contentEnd}>
          <Tag text={slide.tag} accent={`rgba(255,59,92,0.6)`} />
          <h2 style={{
            fontFamily: F_UNBOUNDED, fontWeight: 700, fontSize: 24,
            color: FG, lineHeight: 1.1, letterSpacing: '-0.4px',
            marginBottom: 8, whiteSpace: 'pre-line',
          }}>
            {slide.heading}
          </h2>
          {slide.body && (
            <p style={{
              fontFamily: F_DM, fontSize: 11, fontWeight: 300,
              color: 'rgba(255,180,180,0.5)', lineHeight: 1.55, marginBottom: 12,
            }}>
              {slide.body}
            </p>
          )}
          {slide.before?.map((item, i) => {
            const [label, consequence] = item.split(' — ')
            const logo = brandLogo(item)
            return (
              <div key={i} style={{
                display: 'flex', alignItems: 'flex-start', gap: 10,
                background: 'rgba(255,59,92,0.05)',
                border: '1px solid rgba(255,59,92,0.14)',
                borderRadius: 10, padding: '9px 12px', marginBottom: 7,
                boxSizing: 'border-box',
              }}>
                <div style={{
                  width: 24, height: 24, borderRadius: 7,
                  background: 'rgba(255,59,92,0.15)',
                  border: '1px solid rgba(255,59,92,0.25)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  {logo
                    ? <img src={logo} alt="" style={{ width: 14, height: 14, objectFit: 'contain' }} onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />
                    : <X size={12} color="rgba(255,120,120,0.9)" strokeWidth={2.5} />
                  }
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ fontFamily: F_DM, fontSize: 12, fontWeight: 600, color: 'rgba(244,244,246,0.88)', display: 'block', lineHeight: 1.35 }}>{label}</span>
                  {consequence && <span style={{ fontFamily: F_DM, fontSize: 10.5, fontWeight: 300, color: 'rgba(255,120,120,0.5)', display: 'block', marginTop: 2, lineHeight: 1.35 }}>{consequence}</span>}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* ══════════════ AFTER ══════════════ */}
      {slide.type === 'after' && (
        <div key={animKey} className="slide-animate" style={contentEnd}>
          <Tag text={slide.tag} accent={`rgba(0,214,143,0.6)`} />
          <h2 style={{
            fontFamily: F_UNBOUNDED, fontWeight: 700, fontSize: 24,
            color: FG, lineHeight: 1.1, letterSpacing: '-0.4px',
            marginBottom: 8, whiteSpace: 'pre-line',
          }}>
            {slide.heading}
          </h2>
          {slide.body && (
            <p style={{
              fontFamily: F_DM, fontSize: 11, fontWeight: 300,
              color: 'rgba(0,214,143,0.5)', lineHeight: 1.55, marginBottom: 12,
            }}>
              {slide.body}
            </p>
          )}
          {slide.after?.map((item, i) => {
            const [label, outcome] = item.split(' — ')
            const logo = brandLogo(item)
            return (
              <div key={i} style={{
                display: 'flex', alignItems: 'flex-start', gap: 10,
                background: 'rgba(0,214,143,0.05)',
                border: '1px solid rgba(0,214,143,0.14)',
                borderRadius: 10, padding: '9px 12px', marginBottom: 7,
                boxSizing: 'border-box',
              }}>
                <div style={{
                  width: 24, height: 24, borderRadius: 7,
                  background: 'rgba(0,214,143,0.12)',
                  border: '1px solid rgba(0,214,143,0.22)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  {logo
                    ? <img src={logo} alt="" style={{ width: 14, height: 14, objectFit: 'contain' }} onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />
                    : <Check size={12} color={GREEN} strokeWidth={2.5} />
                  }
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ fontFamily: F_DM, fontSize: 12, fontWeight: 600, color: 'rgba(244,244,246,0.88)', display: 'block', lineHeight: 1.35 }}>{label}</span>
                  {outcome && <span style={{ fontFamily: F_DM, fontSize: 10.5, fontWeight: 300, color: 'rgba(0,214,143,0.55)', display: 'block', marginTop: 2, lineHeight: 1.35 }}>{outcome}</span>}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* ══════════════ HOWTO ══════════════ */}
      {slide.type === 'howto' && (
        <div key={animKey} className="slide-animate" style={contentEnd}>
          <Tag text={slide.tag} accent={`rgba(51,98,255,0.65)`} />
          <h2 style={{
            fontFamily: F_UNBOUNDED, fontWeight: 700, fontSize: 24,
            color: FG, lineHeight: 1.1, letterSpacing: '-0.4px',
            marginBottom: 8, whiteSpace: 'pre-line',
          }}>
            {slide.heading}
          </h2>
          {slide.body && (
            <p style={{
              fontFamily: F_DM, fontSize: 11, fontWeight: 300,
              color: 'rgba(244,244,246,0.38)', lineHeight: 1.55, marginBottom: 14,
            }}>
              {slide.body}
            </p>
          )}
          {slide.steps?.map((step, i) => {
            const ItemIcon = [Zap, Settings, ArrowUpRight][i] ?? ArrowRight
            const stepBrands = detectBrands([step.title, step.desc])
            return (
              <div key={i} style={{
                display: 'flex', alignItems: 'flex-start', gap: 12,
                marginBottom: 8, padding: '10px 12px',
                borderRadius: 12, ...glass,
              }}>
                {/* Step number */}
                <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                  <span style={{
                    fontFamily: 'ui-monospace, Menlo, monospace',
                    fontSize: 15, fontWeight: 700, lineHeight: 1.3,
                    color: ACCENT, letterSpacing: '-1px',
                  }}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                    <span style={{ fontFamily: F_DM, fontSize: 12, fontWeight: 600, color: FG }}>{step.title}</span>
                    {stepBrands[0] && (
                      <img src={stepBrands[0]} alt="" style={{ width: 14, height: 14, objectFit: 'contain', borderRadius: 3, flexShrink: 0 }}
                        onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />
                    )}
                  </div>
                  <span style={{ fontFamily: F_DM, fontSize: 10.5, fontWeight: 300, color: 'rgba(244,244,246,0.38)', display: 'block', lineHeight: 1.5 }}>{step.desc}</span>
                </div>
                <ItemIcon size={14} color="rgba(244,244,246,0.18)" strokeWidth={1.5} />
              </div>
            )
          })}
        </div>
      )}

      {/* ══════════════ CTA ══════════════ */}
      {slide.type === 'cta' && (
        <div key={animKey} className="slide-animate" style={contentCenter}>
          {/* Author row */}
          <div style={{ marginBottom: 26 }}>
            <AdexraLockup />
          </div>

          <Tag text={slide.tag} accent={`rgba(139,159,255,0.65)`} />
          <h2 style={{
            fontFamily: F_UNBOUNDED, fontWeight: 700, fontSize: 28,
            color: FG, lineHeight: 1.08, letterSpacing: '-0.6px',
            marginBottom: 12, whiteSpace: 'pre-line',
          }}>
            {slide.heading}
          </h2>
          {slide.body && (
            <p style={{
              fontFamily: F_DM, fontSize: 12, fontWeight: 300,
              color: 'rgba(244,244,246,0.5)', lineHeight: 1.68, marginBottom: 18,
            }}>
              {slide.body}
            </p>
          )}

          <div style={{ width: '100%', height: 1, background: 'linear-gradient(to right, transparent, rgba(244,244,246,0.08), transparent)', marginBottom: 16 }} />

          {/* Social proof card */}
          <div style={{ ...glassBright, padding: '12px 14px', marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <div style={{
                width: 22, height: 22, borderRadius: 6,
                background: ACCENT_S, border: `1px solid ${ACCENT_B}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}>
                <Calendar size={11} color={`rgba(139,159,255,0.9)`} strokeWidth={2} />
              </div>
              <span style={{ fontFamily: F_DM, fontSize: 11.5, color: 'rgba(244,244,246,0.62)' }}>Free 30-min strategy call</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 22, height: 22, borderRadius: 6,
                background: 'rgba(0,214,143,0.1)', border: '1px solid rgba(0,214,143,0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}>
                <Check size={11} color={GREEN} strokeWidth={2.5} />
              </div>
              <span style={{ fontFamily: F_DM, fontSize: 11.5, color: 'rgba(244,244,246,0.62)' }}>No commitment required</span>
            </div>
          </div>

          {/* CTA buttons */}
          <div style={{ display: 'flex', gap: 8 }}>
            <div style={{
              flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
              gap: 6, padding: '12px 16px',
              background: FG, borderRadius: 22, cursor: 'pointer',
              overflow: 'hidden',
            }}>
              <span style={{
                fontFamily: F_DM, fontSize: 12, fontWeight: 700,
                color: BG, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
              }}>
                {slide.cta || 'Start the conversation →'}
              </span>
              <ArrowRight size={13} color={BG} strokeWidth={2.5} />
            </div>
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              gap: 5, padding: '12px 13px',
              border: `1px solid ${BORDER_S}`, borderRadius: 22, cursor: 'pointer', flexShrink: 0,
            }}>
              <Globe size={12} color="rgba(244,244,246,0.45)" strokeWidth={1.5} />
              <MonoLabel color="rgba(244,244,246,0.45)">adexra.com</MonoLabel>
            </div>
          </div>
        </div>
      )}

      <ProgressBar index={slide.index} total={total} />
      {!isLast && <SwipeArrow />}
    </div>
  )
}

// ─── Main component ────────────────────────────────────────────
export default function CarouselPreview({ slides, heroBg, heroBgType = 'image', extraImages = [], onExport, topic }: Props) {
  const [current, setCurrent]   = useState(0)
  const [animKey, setAnimKey]   = useState(0)
  const [downloading, setDownloading] = useState(false)
  const startX    = useRef(0)
  const dragging  = useRef(false)
  const trackRef  = useRef<HTMLDivElement>(null)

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
      trackRef.current.style.transition = 'none'
      trackRef.current.style.transform  = `translateX(${-next * 420}px)`
    }
  }

  function onPointerDown(e: React.PointerEvent) {
    startX.current = e.clientX
    dragging.current = true
  }

  function onPointerUp(e: React.PointerEvent) {
    if (!dragging.current) return
    dragging.current = false
    const dx = e.clientX - startX.current
    if (Math.abs(dx) > 48) goTo(current + (dx < 0 ? 1 : -1))
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      {/* Carousel frame */}
      <div
        style={{
          width: 420, borderRadius: 20, overflow: 'hidden',
          background: BG, userSelect: 'none',
          boxShadow: `0 32px 80px rgba(1,2,14,0.7), 0 0 0 1px ${BORDER}`,
          cursor: 'grab',
        }}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
      >
        <div
          ref={trackRef}
          style={{ display: 'flex', width: `${slides.length * 420}px`, willChange: 'transform' }}
        >
          {slides.map((slide, i) => (
            <SlideContent
              key={slide.index}
              slide={slide}
              total={slides.length}
              heroBg={heroBg}
              heroBgType={heroBgType}
              extraImages={extraImages}
              animKey={animKey}
            />
          ))}
        </div>
      </div>

      {/* Dot indicators */}
      <div style={{ display: 'flex', gap: 5, marginTop: 14, marginBottom: 12 }}>
        {slides.map((_, i) => (
          <div
            key={i}
            onClick={() => goTo(i)}
            style={{
              width: i === current ? 18 : 5, height: 5, borderRadius: 3,
              background: i === current ? ACCENT : 'rgba(244,244,246,0.15)',
              cursor: 'pointer', transition: 'all 0.3s ease',
              boxShadow: i === current ? `0 0 8px ${ACCENT}55` : 'none',
            }}
          />
        ))}
      </div>

      {/* Nav controls */}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <button
          onClick={() => goTo(current - 1)}
          disabled={current === 0}
          style={{
            width: 36, height: 36, borderRadius: 10,
            background: current === 0 ? 'rgba(244,244,246,0.04)' : 'rgba(244,244,246,0.08)',
            border: `1px solid ${BORDER}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: current === 0 ? 'default' : 'pointer', transition: 'all 0.15s',
          }}
        >
          <ChevronRight size={16} color={current === 0 ? 'rgba(244,244,246,0.2)' : 'rgba(244,244,246,0.6)'} style={{ transform: 'rotate(180deg)' }} />
        </button>

        <span style={{ fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 10, color: FG2, letterSpacing: '1px' }}>
          {String(current + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
        </span>

        <button
          onClick={() => goTo(current + 1)}
          disabled={current === slides.length - 1}
          style={{
            width: 36, height: 36, borderRadius: 10,
            background: current === slides.length - 1 ? 'rgba(244,244,246,0.04)' : 'rgba(244,244,246,0.08)',
            border: `1px solid ${BORDER}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: current === slides.length - 1 ? 'default' : 'pointer', transition: 'all 0.15s',
          }}
        >
          <ChevronRight size={16} color={current === slides.length - 1 ? 'rgba(244,244,246,0.2)' : 'rgba(244,244,246,0.6)'} />
        </button>

        <div style={{ width: 1, height: 20, background: BORDER, margin: '0 4px' }} />

        <button
          onClick={handleDownload}
          disabled={downloading}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '8px 14px', borderRadius: 10,
            background: downloading ? 'rgba(244,244,246,0.04)' : ACCENT_S,
            border: `1px solid ${downloading ? BORDER : ACCENT_B}`,
            cursor: downloading ? 'default' : 'pointer', transition: 'all 0.15s',
          }}
        >
          <ExternalLink size={13} color={downloading ? FG2 : `rgba(139,159,255,0.9)`} strokeWidth={2} />
          <MonoLabel color={downloading ? FG2 : `rgba(139,159,255,0.9)`}>
            {downloading ? 'saving…' : 'export png'}
          </MonoLabel>
        </button>
      </div>
    </div>
  )
}
