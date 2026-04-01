'use client'

import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import type { Carousel } from '@/lib/supabase'
import { useSlideCapture } from '@/hooks/useSlideCapture'

const CarouselPreview = dynamic(() => import('@/components/CarouselPreview'), { ssr: false })
const PublishPanel    = dynamic(() => import('@/components/PublishPanel'), { ssr: false })

export default function LibraryPage() {
  const [carousels, setCarousels] = useState<Carousel[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Carousel | null>(null)
  const [publishOpen, setPublishOpen] = useState(false)
  const [capturedImages, setCapturedImages] = useState<string[]>([])
  const [capturing, setCapturing] = useState(false)
  const { captureSlides } = useSlideCapture()

  useEffect(() => {
    fetch('/api/carousel')
      .then(r => r.json())
      .then(data => { if (Array.isArray(data)) setCarousels(data) })
      .finally(() => setLoading(false))
  }, [])

  async function deleteCarousel(id: string) {
    await fetch(`/api/carousel?id=${id}`, { method: 'DELETE' })
    setCarousels(c => c.filter(x => x.id !== id))
    if (selected?.id === id) setSelected(null)
  }

  return (
    <div className="page-container">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0 20px' }}>
        <div>
          <p style={{ fontSize: 9, fontWeight: 700, letterSpacing: 2, color: 'var(--app-blue)', textTransform: 'uppercase', marginBottom: 4 }}>Library</p>
          <h1 className="page-title" style={{ marginBottom: 0, fontSize: 24 }}>Your carousels</h1>
        </div>
        <span style={{ fontSize: 12, color: 'var(--app-muted)' }}>{carousels.length} saved</span>
      </div>

      {loading ? (
        <p style={{ fontSize: 13, color: 'var(--app-muted)', textAlign: 'center', padding: '48px 0' }}>Loading...</p>
      ) : carousels.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <span className="material-icons-round" style={{ fontSize: 48, color: 'rgba(255,255,255,0.08)', display: 'block', marginBottom: 16 }}>auto_stories</span>
          <p style={{ fontSize: 13, color: 'var(--app-muted)', lineHeight: 1.6 }}>No carousels saved yet.<br />Generate one to get started.</p>
        </div>
      ) : (
        <>
          <div className="lib-list">
            {carousels.map(c => (
              <div
                key={c.id}
                className="lib-card"
                onClick={() => setSelected(selected?.id === c.id ? null : c)}
                style={{
                  background: selected?.id === c.id ? 'rgba(79,107,255,0.1)' : undefined,
                  borderColor: selected?.id === c.id ? 'rgba(79,107,255,0.35)' : undefined,
                  flexDirection: 'column', alignItems: 'stretch', padding: '14px 16px',
                }}
              >
                {/* Slide strip */}
                <div style={{ display: 'flex', gap: 3, marginBottom: 10 }}>
                  {(c.slides || []).slice(0, 7).map((_, i) => (
                    <div key={i} style={{
                      height: 3, flex: 1, borderRadius: 2,
                      background: selected?.id === c.id ? 'var(--app-blue)' : 'rgba(255,255,255,0.15)',
                    }} />
                  ))}
                </div>
                <p style={{ fontSize: 14, fontWeight: 600, color: '#fff', lineHeight: 1.3, marginBottom: 4 }}>{c.topic}</p>
                {c.hook && (
                  <p style={{ fontSize: 12, color: 'var(--app-muted)', lineHeight: 1.4, marginBottom: 10, fontStyle: 'italic' }}>
                    &ldquo;{c.hook}&rdquo;
                  </p>
                )}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    {c.pillar && (
                      <span style={{
                        fontSize: 9, fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase',
                        color: 'var(--app-blue)', padding: '3px 7px',
                        background: 'rgba(79,107,255,0.1)', borderRadius: 4,
                      }}>{c.pillar.split(' ').slice(0, 2).join(' ')}</span>
                    )}
                    <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.2)' }}>
                      {new Date(c.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                  <button
                    onClick={e => { e.stopPropagation(); deleteCarousel(c.id) }}
                    style={{
                      fontSize: 10, color: 'rgba(255,100,100,0.4)', background: 'none',
                      border: 'none', cursor: 'pointer', padding: '2px 4px',
                    }}
                  >✕</button>
                </div>
              </div>
            ))}
          </div>

          {/* Inline preview + publish when selected */}
          {selected && (
            <>
              <div className="carousel-scroll-wrap" style={{ marginBottom: 16 }}>
                <div className="carousel-scale-wrap">
                  <CarouselPreview slides={selected.slides} topic={selected.topic} />
                </div>
              </div>
              <button
                onClick={async () => {
                  if (!selected) return
                  setCapturing(true)
                  try {
                    const imgs = await captureSlides(selected.slides.length)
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
                style={{ marginBottom: 32, opacity: capturing ? 0.6 : 1 }}
              >
                <span className="material-icons-round" style={{ animation: capturing ? 'spin 1s linear infinite' : 'none' }}>
                  {capturing ? 'sync' : 'send'}
                </span>
                {capturing ? 'Preparing slides…' : 'Publish to Instagram'}
              </button>
            </>
          )}

          <PublishPanel
            isOpen={publishOpen}
            onClose={() => setPublishOpen(false)}
            slides={selected?.slides ?? []}
            capturedImages={capturedImages}
            initialCaption={selected?.caption ?? ''}
            initialHashtags={selected?.hashtags ?? []}
            slideCount={selected?.slides?.length ?? 0}
          />
        </>
      )}
    </div>
  )
}
