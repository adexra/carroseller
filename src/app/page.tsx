'use client'

import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import type { Slide, Carousel } from '@/lib/supabase'
import { useSlideCapture } from '@/hooks/useSlideCapture'

const CarouselPreview = dynamic(() => import('@/components/CarouselPreview'), { ssr: false })
const PublishPanel    = dynamic(() => import('@/components/PublishPanel'), { ssr: false })

const PILLARS = [
  'Revenue Systems',
  'Landing Pages That Print Money',
  'Automation That Replaces You',
  'Tools That Scale Businesses',
  'Fixing What\'s Losing You Money',
  'Life as a Digital Entrepreneur',
  'Mindset & Personal Development',
  'Lessons I Learned the Hard Way',
  'Tools & Skills I Actually Use',
  'Behind the Business',
]

type DriveMedia = { id: string; name: string; type: 'image' | 'video'; thumbnail: string | null }

export default function Home() {
  const [topic, setTopic] = useState('')
  const [pillar, setPillar] = useState('')
  const [language, setLanguage] = useState<'en' | 'pt'>('pt')
  const [loading, setLoading] = useState(false)
  const [slides, setSlides] = useState<Slide[]>([])
  const [hook, setHook] = useState('')
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  const [publishOpen,       setPublishOpen]       = useState(false)
  const [capturedImages,    setCapturedImages]    = useState<string[]>([])
  const [capturing,         setCapturing]         = useState(false)
  const [generatedCaption,  setGeneratedCaption]  = useState('')
  const [generatedHashtags, setGeneratedHashtags] = useState<string[]>([])

  const { captureSlides } = useSlideCapture()

  const [driveMedia, setDriveMedia] = useState<DriveMedia[]>([])
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null)
  const [heroBg, setHeroBg] = useState<string | null>(null)
  const [heroBgType, setHeroBgType] = useState<'image' | 'video'>('image')
  const [extraImages, setExtraImages] = useState<(string | null)[]>([])
  const [loadingImages, setLoadingImages] = useState(false)
  const [loadingBg, setLoadingBg] = useState(false)

  const [recentCarousels, setRecentCarousels] = useState<Carousel[]>([])
  const [expandedId, setExpandedId] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/carousel')
      .then(r => r.json())
      .then(data => { if (Array.isArray(data)) setRecentCarousels(data.slice(0, 5)) })
      .catch(() => {})
  }, [])

  useEffect(() => {
    setLoadingImages(true)
    fetch('/api/drive-images')
      .then(r => r.json())
      .then(async (data: DriveMedia[]) => {
        if (!Array.isArray(data) || data.length === 0) return
        setDriveMedia(data)
        const random = data[Math.floor(Math.random() * data.length)]
        setSelectedImageId(random.id)
        setLoadingBg(true)
        try {
          if (random.type === 'video') {
            setHeroBgType('video')
            setHeroBg(`/api/drive-images/proxy?id=${random.id}&mode=stream`)
          } else {
            setHeroBgType('image')
            const res = await fetch(`/api/drive-images/proxy?id=${random.id}`)
            const img = await res.json()
            if (img.base64) setHeroBg(`data:${img.contentType};base64,${img.base64}`)
          }
          // Load up to 2 extra images (excluding the selected hero) for other slides
          const others = data.filter(m => m.id !== random.id && m.type === 'image').slice(0, 2)
          const extras = await Promise.all(others.map(async m => {
            try {
              const r = await fetch(`/api/drive-images/proxy?id=${m.id}`)
              const d = await r.json()
              return d.base64 ? `data:${d.contentType};base64,${d.base64}` : null
            } catch { return null }
          }))
          setExtraImages(extras)
        } catch { /* silent */ }
        finally { setLoadingBg(false) }
      })
      .catch(() => {})
      .finally(() => setLoadingImages(false))
  }, [])

  async function selectMedia(id: string) {
    if (selectedImageId === id) {
      setSelectedImageId(null)
      setHeroBg(null)
      return
    }
    const item = driveMedia.find(m => m.id === id)
    setSelectedImageId(id)
    setLoadingBg(true)
    try {
      if (item?.type === 'video') {
        setHeroBgType('video')
        setHeroBg(`/api/drive-images/proxy?id=${id}&mode=stream`)
      } else {
        setHeroBgType('image')
        const res = await fetch(`/api/drive-images/proxy?id=${id}`)
        const data = await res.json()
        if (data.base64) setHeroBg(`data:${data.contentType};base64,${data.base64}`)
      }
      // Refresh extra images excluding new hero
      const others = driveMedia.filter(m => m.id !== id && m.type === 'image').slice(0, 2)
      const extras = await Promise.all(others.map(async m => {
        try {
          const r = await fetch(`/api/drive-images/proxy?id=${m.id}`)
          const d = await r.json()
          return d.base64 ? `data:${d.contentType};base64,${d.base64}` : null
        } catch { return null }
      }))
      setExtraImages(extras)
    } catch { setHeroBg(null) }
    finally { setLoadingBg(false) }
  }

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
        body: JSON.stringify({ topic, pillar, language }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Generation failed')
      setSlides(data.slides)
      setHook(data.hook)
      setGeneratedCaption(data.caption ?? '')
      setGeneratedHashtags(data.hashtags ?? [])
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
      body: JSON.stringify({ topic, pillar, hook, caption: generatedCaption, hashtags: generatedHashtags, slides }),
    })
    if (res.ok) setSaved(true)
  }

  return (
    <div className="page-container">
      {/* Eyebrow */}
      <div style={{ marginBottom: 20, paddingTop: 8 }}>
        <div className="page-eyebrow">
          <span className="material-icons-round">auto_awesome</span>
          <span>Carousel Generator</span>
        </div>
        <h1 className="page-title">Build once.<br />Let it run.</h1>
        <p className="page-sub">Enter a topic. AI writes all 7 slides.</p>
      </div>

      {/* Topic */}
      <p className="field-label">
        <span className="material-icons-round">edit_note</span>
        Topic
      </p>
      <div className="field-wrap">
        <textarea
          value={topic}
          onChange={e => setTopic(e.target.value)}
          placeholder="e.g. Why your business stops when you stop"
          rows={2}
        />
      </div>

      {/* Pillar */}
      <p className="field-label">
        <span className="material-icons-round">category</span>
        Content Pillar
      </p>
      <div className="field-wrap">
        <select
          value={pillar}
          onChange={e => setPillar(e.target.value)}
          style={{ color: pillar ? 'var(--app-text)' : 'rgba(255,255,255,0.22)', appearance: 'none' }}
        >
          <option value="">Select a pillar (optional)</option>
          <optgroup label="── Business">
            {PILLARS.slice(0, 5).map(p => <option key={p} value={p}>{p}</option>)}
          </optgroup>
          <optgroup label="── Personal">
            {PILLARS.slice(5).map(p => <option key={p} value={p}>{p}</option>)}
          </optgroup>
        </select>
      </div>

      {/* Hero media picker */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <p className="field-label" style={{ margin: 0 }}>
          <span className="material-icons-round">perm_media</span>
          Hero Background
        </p>
        {driveMedia.length > 0 && (
          <button
            onClick={async () => {
              const pool = driveMedia.filter(m => m.id !== selectedImageId)
              const pick = pool.length > 0 ? pool[Math.floor(Math.random() * pool.length)] : driveMedia[Math.floor(Math.random() * driveMedia.length)]
              await selectMedia(pick.id)
            }}
            disabled={loadingBg}
            style={{
              fontSize: 11, fontWeight: 700,
              color: loadingBg ? 'rgba(255,255,255,0.2)' : 'var(--app-blue-l)',
              background: 'none', border: 'none', cursor: loadingBg ? 'default' : 'pointer',
              padding: 0, fontFamily: 'var(--font-dm)',
            }}
          >
            ↺ Random
          </button>
        )}
      </div>

      <div style={{
        marginBottom: 20, padding: 10,
        background: 'var(--app-bg3)',
        border: '1px solid var(--app-border)',
        borderRadius: 14,
      }}>
        {loadingImages ? (
          <p style={{ fontSize: 11, color: 'var(--app-muted)', textAlign: 'center', padding: '10px 0' }}>Loading media...</p>
        ) : driveMedia.length === 0 ? (
          <p style={{ fontSize: 11, color: 'var(--app-muted)', textAlign: 'center', padding: '10px 0' }}>No media found in Drive folder.</p>
        ) : (
          <div className="hero-img-grid">
            {driveMedia.map(item => (
              <div
                key={item.id}
                onClick={() => selectMedia(item.id)}
                className={`hero-img-cell${selectedImageId === item.id ? ' selected' : ''}`}
              >
                {item.thumbnail
                  ? <img src={item.thumbnail} alt={item.name} />
                  : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <span className="material-icons-round" style={{ fontSize: 16, color: 'var(--app-muted)' }}>{item.type === 'video' ? 'videocam' : 'image'}</span>
                    </div>
                }
                {item.type === 'video' && (
                  <div style={{ position: 'absolute', bottom: 3, left: 3, background: 'rgba(0,0,0,0.7)', borderRadius: 3, padding: '1px 4px', display: 'flex', alignItems: 'center', gap: 2 }}>
                    <span className="material-icons-round" style={{ fontSize: 8, color: '#5dffb8' }}>play_arrow</span>
                  </div>
                )}
                {loadingBg && selectedImageId === item.id && (
                  <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 8 }}>
                    <span style={{ fontSize: 9, color: '#fff' }}>...</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
        {selectedImageId && !loadingBg && (
          <p style={{ fontSize: 10, color: 'var(--app-blue-l)', marginTop: 8, textAlign: 'center' }}>✓ {heroBgType === 'video' ? 'Video' : 'Image'} set as hero background</p>
        )}
      </div>

      {/* Language toggle */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
        {(['pt', 'en'] as const).map(lang => (
          <button
            key={lang}
            onClick={() => setLanguage(lang)}
            style={{
              flex: 1, padding: '10px 0', borderRadius: 10, fontSize: 12, fontWeight: 700,
              fontFamily: 'var(--font-dm)', cursor: 'pointer', transition: 'all 0.15s',
              border: language === lang ? '1px solid var(--app-blue)' : '1px solid var(--app-border)',
              background: language === lang ? 'rgba(79,107,255,0.15)' : 'var(--app-bg3)',
              color: language === lang ? 'var(--app-blue-l)' : 'var(--app-muted)',
            }}
          >
            {lang === 'pt' ? '🇧🇷 Português' : '🇺🇸 English'}
          </button>
        ))}
      </div>

      {/* Generate */}
      <button
        className="generate-btn"
        onClick={generate}
        disabled={loading || !topic.trim()}
      >
        <span className="material-icons-round">{loading ? 'hourglass_empty' : 'auto_awesome'}</span>
        {loading ? 'Generating...' : 'Generate Carousel'}
      </button>

      {error && (
        <p style={{ marginBottom: 16, fontSize: 12, color: '#ff6b6b', padding: '12px 14px', background: 'rgba(255,107,107,0.08)', borderRadius: 10 }}>
          {error}
        </p>
      )}

      {/* Hook */}
      {hook && (
        <div style={{ marginBottom: 20, padding: '14px 16px', borderRadius: 12, background: 'rgba(79,107,255,0.06)', border: '1px solid rgba(79,107,255,0.15)' }}>
          <p style={{ fontSize: 9, fontWeight: 700, letterSpacing: 2, color: 'var(--app-blue)', textTransform: 'uppercase', marginBottom: 6 }}>Hook</p>
          <p style={{ fontSize: 14, fontWeight: 700, color: '#fff', lineHeight: 1.4 }}>{hook}</p>
        </div>
      )}

      {/* Preview */}
      {slides.length > 0 && (
        <>
          <div className="carousel-scroll-wrap">
            <div className="carousel-scale-wrap">
              <CarouselPreview slides={slides} heroBg={heroBg} heroBgType={heroBgType} extraImages={extraImages} topic={topic} />
            </div>
          </div>

          <button
            onClick={async () => {
              setCapturing(true)
              try {
                const imgs = await captureSlides(slides.length)
                setCapturedImages(imgs)
                setPublishOpen(true)
              } catch (e) {
                console.error('Capture failed:', e)
              } finally {
                setCapturing(false)
              }
            }}
            disabled={capturing}
            className="publish-btn"
            style={{ marginBottom: 12, opacity: capturing ? 0.6 : 1 }}
          >
            <span className="material-icons-round" style={{ animation: capturing ? 'spin 1s linear infinite' : 'none' }}>
              {capturing ? 'sync' : 'send'}
            </span>
            {capturing ? 'Preparing slides…' : 'Publish to Instagram'}
          </button>

          <button
            onClick={saveCarousel}
            disabled={saved}
            style={{
              width: '100%', padding: '14px',
              background: 'transparent',
              border: `1px solid ${saved ? 'rgba(255,255,255,0.1)' : 'rgba(79,107,255,0.4)'}`,
              borderRadius: 12, color: saved ? 'var(--app-muted)' : 'var(--app-blue-l)',
              fontSize: 13, fontWeight: 600, cursor: saved ? 'default' : 'pointer',
              fontFamily: 'var(--font-dm)', marginBottom: 32, transition: 'all 0.2s',
            }}
          >
            {saved ? '✓ Saved to library' : 'Save to library'}
          </button>
        </>
      )}

      {/* Recent carousels */}
      {recentCarousels.length > 0 && (
        <div style={{ marginTop: slides.length > 0 ? 0 : 8, paddingBottom: 32 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, color: 'var(--app-muted)', textTransform: 'uppercase' }}>Recent</p>
            <Link href="/library" style={{ fontSize: 11, fontWeight: 600, color: 'var(--app-blue-l)', textDecoration: 'none' }}>See all →</Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {recentCarousels.map(c => {
              const isOpen = expandedId === c.id
              return (
                <div key={c.id} style={{
                  borderRadius: 12,
                  background: isOpen ? 'rgba(79,107,255,0.08)' : 'var(--app-bg3)',
                  border: `1px solid ${isOpen ? 'rgba(79,107,255,0.3)' : 'var(--app-border)'}`,
                  overflow: 'hidden',
                  transition: 'border-color 0.2s, background 0.2s',
                }}>
                  {/* Row — always visible */}
                  <div
                    onClick={() => setExpandedId(isOpen ? null : c.id)}
                    style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', cursor: 'pointer' }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2.5, flexShrink: 0 }}>
                      {(c.slides || []).slice(0, 5).map((_, i) => (
                        <div key={i} style={{ width: 3, height: 8, borderRadius: 2, background: isOpen ? 'var(--app-blue)' : 'rgba(79,107,255,0.5)' }} />
                      ))}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 13, fontWeight: 600, color: '#fff', lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 3 }}>{c.topic}</p>
                      <p style={{ fontSize: 11, color: 'var(--app-muted)' }}>
                        {c.slides?.length || 0} slides · {new Date(c.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </p>
                    </div>
                    {c.pillar && (
                      <span style={{
                        fontSize: 9, fontWeight: 600, letterSpacing: 0.8, textTransform: 'uppercase',
                        color: 'var(--app-blue-l)', padding: '3px 8px',
                        background: 'rgba(79,107,255,0.12)', borderRadius: 6, flexShrink: 0,
                      }}>{c.pillar.split(' ')[0]}</span>
                    )}
                    <span className="material-icons-round" style={{ fontSize: 16, color: 'var(--app-muted)', flexShrink: 0, transition: 'transform 0.2s', transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>expand_more</span>
                  </div>

                  {/* Expanded preview */}
                  {isOpen && (
                    <div style={{ borderTop: '1px solid rgba(79,107,255,0.15)', paddingBottom: 16 }}>
                      <div className="carousel-scroll-wrap" style={{ marginBottom: 0, marginTop: 16 }}>
                        <div className="carousel-scale-wrap">
                          <CarouselPreview slides={c.slides} topic={c.topic} />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
      <PublishPanel
        isOpen={publishOpen}
        onClose={() => setPublishOpen(false)}
        slides={slides}
        capturedImages={capturedImages}
        initialCaption={generatedCaption}
        initialHashtags={generatedHashtags}
        slideCount={slides.length}
        language={language}
      />
    </div>
  )
}
