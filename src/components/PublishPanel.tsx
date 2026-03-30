'use client'

import { useState, useCallback } from 'react'
import { useSlideCapture } from '@/hooks/useSlideCapture'
import type { Slide } from '@/lib/supabase'

interface PublishPanelProps {
  isOpen:          boolean
  onClose:         () => void
  slides:          Slide[]
  initialCaption:  string
  initialHashtags: string[]
  slideCount:      number
}

type PublishStatus = 'idle' | 'capturing' | 'uploading' | 'publishing' | 'done' | 'error'

export default function PublishPanel({
  isOpen,
  onClose,
  slides,
  initialCaption,
  initialHashtags,
  slideCount,
}: PublishPanelProps) {
  const [caption,       setCaption]       = useState(initialCaption)
  const [hashtags,      setHashtags]      = useState(initialHashtags.map(h => `#${h}`).join(' '))
  const [status,        setStatus]        = useState<PublishStatus>('idle')
  const [error,         setError]         = useState<string | null>(null)
  const [postUrl,       setPostUrl]       = useState<string | null>(null)
  const [generating,    setGenerating]    = useState(false)
  const [generateError, setGenerateError] = useState<string | null>(null)

  const { captureSlides } = useSlideCapture()

  const handleGenerate = useCallback(async () => {
    setGenerating(true)
    setGenerateError(null)
    try {
      const res = await fetch('/api/generate-caption', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ slides }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Generation failed')
      setCaption(data.caption)
      setHashtags((data.hashtags as string[]).map((h: string) => `#${h}`).join(' '))
    } catch (err: unknown) {
      setGenerateError(err instanceof Error ? err.message : 'Generation failed')
    } finally {
      setGenerating(false)
    }
  }, [slides])

  const fullCaption = `${caption}\n\n${hashtags}`
  const charCount   = fullCaption.length

  const handlePublish = useCallback(async () => {
    try {
      setError(null)
      setStatus('capturing')

      // 1. Capture slides as base64 PNGs
      const images = await captureSlides(slideCount)

      setStatus('uploading')

      // 2. Upload to Supabase Storage, get public URLs
      const carouselId = `carousel-${Date.now()}`
      const exportRes  = await fetch('/api/export-slides', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ images, carouselId }),
      })

      if (!exportRes.ok) {
        const err = await exportRes.json()
        throw new Error(err.error ?? 'Upload failed')
      }

      const { urls } = await exportRes.json()

      setStatus('publishing')

      // 3. Publish to Instagram
      const publishRes = await fetch('/api/instagram/publish', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          imageUrls: urls,
          caption:   fullCaption,
        }),
      })

      if (!publishRes.ok) {
        const err = await publishRes.json()
        throw new Error(err.error ?? 'Publish failed')
      }

      const { postUrl: url } = await publishRes.json()
      setPostUrl(url)
      setStatus('done')

    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setStatus('error')
    }
  }, [captureSlides, slideCount, fullCaption])

  const statusLabel: Record<PublishStatus, string> = {
    idle:       'Publish to Instagram',
    capturing:  'Capturing slides…',
    uploading:  'Uploading images…',
    publishing: 'Publishing to Instagram…',
    done:       'Published ✓',
    error:      'Try again',
  }

  const isLoading = ['capturing', 'uploading', 'publishing'].includes(status)

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,0.5)',
          backdropFilter: 'blur(4px)',
          zIndex: 200,
        }}
      />

      {/* Panel */}
      <div style={{
        position: 'fixed',
        top: 0, right: 0, bottom: 0,
        width: 'min(480px, 100vw)',
        background: '#111118',
        borderLeft: '1px solid rgba(255,255,255,0.07)',
        zIndex: 201,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}>

        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '18px 20px',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
          flexShrink: 0,
        }}>
          <div>
            <p style={{ fontFamily: 'var(--font-unbounded)', fontSize: 14, fontWeight: 700, color: '#fff' }}>
              Publish to Instagram
            </p>
            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', marginTop: 3 }}>
              Review your caption and hashtags before publishing
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              width: 32, height: 32, borderRadius: 8, border: 'none',
              background: 'rgba(255,255,255,0.06)', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <span className="material-icons-round" style={{ fontSize: 18, color: 'rgba(255,255,255,0.5)' }}>
              close
            </span>
          </button>
        </div>

        {/* Scrollable content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>

          {/* Slide count info */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '10px 14px',
            background: 'rgba(79,107,255,0.1)',
            border: '1px solid rgba(79,107,255,0.2)',
            borderRadius: 12, marginBottom: 20,
          }}>
            <span className="material-icons-round" style={{ fontSize: 16, color: '#8B9FFF' }}>
              collections
            </span>
            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', fontWeight: 500 }}>
              {slideCount} slides ready to publish
            </span>
          </div>

          {/* Auto-generate button */}
          <button
            onClick={handleGenerate}
            disabled={generating || isLoading}
            style={{
              width: '100%', marginBottom: 16,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              padding: '11px 16px',
              background: generating ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 12, cursor: generating ? 'wait' : 'pointer',
              fontFamily: 'var(--font-unbounded)', fontSize: 11, fontWeight: 700,
              color: generating ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.7)',
              letterSpacing: '-0.1px', transition: 'all 0.15s',
            }}
          >
            <span
              className="material-icons-round"
              style={{ fontSize: 15, animation: generating ? 'spin 1s linear infinite' : 'none' }}
            >
              {generating ? 'sync' : 'auto_awesome'}
            </span>
            {generating ? 'Generating…' : 'Auto-generate caption & hashtags'}
          </button>

          {generateError && (
            <p style={{ fontSize: 11, color: '#ff8080', marginBottom: 12, marginTop: -8 }}>{generateError}</p>
          )}

          {/* Caption editor */}
          <div style={{ marginBottom: 16 }}>
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              marginBottom: 8,
            }}>
              <label style={{
                fontSize: 10, fontWeight: 600, letterSpacing: '2px',
                textTransform: 'uppercase', color: 'rgba(255,255,255,0.38)',
              }}>
                Caption
              </label>
              <span style={{ fontSize: 10, color: charCount > 2200 ? '#ff6060' : 'rgba(255,255,255,0.25)' }}>
                {charCount} / 2200
              </span>
            </div>
            <textarea
              value={caption}
              onChange={e => setCaption(e.target.value)}
              rows={6}
              style={{
                width: '100%', background: '#18181f',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 12, padding: '12px 14px',
                fontFamily: 'var(--font-dm)', fontSize: 13,
                color: 'rgba(255,255,255,0.85)', resize: 'vertical',
                outline: 'none', lineHeight: 1.6, boxSizing: 'border-box',
              }}
            />
          </div>

          {/* Hashtag editor */}
          <div style={{ marginBottom: 24 }}>
            <label style={{
              display: 'block', fontSize: 10, fontWeight: 600,
              letterSpacing: '2px', textTransform: 'uppercase',
              color: 'rgba(255,255,255,0.38)', marginBottom: 8,
            }}>
              Hashtags
            </label>
            <textarea
              value={hashtags}
              onChange={e => setHashtags(e.target.value)}
              rows={4}
              style={{
                width: '100%', background: '#18181f',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 12, padding: '12px 14px',
                fontFamily: 'var(--font-dm)', fontSize: 12,
                color: 'rgba(79,107,255,0.9)', resize: 'vertical',
                outline: 'none', lineHeight: 1.8, boxSizing: 'border-box',
              }}
            />
            <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)', marginTop: 6 }}>
              Edit freely — hashtags are appended after the caption when published
            </p>
          </div>

          {/* Error */}
          {error && (
            <div style={{
              padding: '12px 14px',
              background: 'rgba(220,50,50,0.1)',
              border: '1px solid rgba(220,50,50,0.2)',
              borderRadius: 12, marginBottom: 16,
            }}>
              <p style={{ fontSize: 12, color: '#ff8080', lineHeight: 1.5 }}>{error}</p>
            </div>
          )}

          {/* Success */}
          {status === 'done' && postUrl && (
            <div style={{
              padding: '14px 16px',
              background: 'rgba(0,200,100,0.08)',
              border: '1px solid rgba(0,200,100,0.2)',
              borderRadius: 12, marginBottom: 16,
              display: 'flex', alignItems: 'center', gap: 10,
            }}>
              <span className="material-icons-round" style={{ fontSize: 20, color: '#5dffb8' }}>
                check_circle
              </span>
              <div>
                <p style={{ fontSize: 13, fontWeight: 600, color: '#5dffb8' }}>Published successfully</p>
                <a
                  href={postUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', textDecoration: 'underline' }}
                >
                  View on Instagram →
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Sticky footer — publish button */}
        <div style={{
          padding: '16px 20px',
          borderTop: '1px solid rgba(255,255,255,0.07)',
          background: '#111118',
          flexShrink: 0,
        }}>
          <button
            onClick={handlePublish}
            disabled={isLoading || status === 'done' || charCount > 2200}
            style={{
              width: '100%', padding: '16px',
              background: isLoading || status === 'done'
                ? 'rgba(79,107,255,0.3)'
                : 'linear-gradient(135deg, #1a2360, #4F6BFF)',
              border: 'none', borderRadius: 14, cursor: isLoading ? 'wait' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              fontFamily: 'var(--font-unbounded)', fontSize: 13, fontWeight: 700,
              color: '#fff', letterSpacing: '-0.2px',
              transition: 'opacity 0.2s',
              opacity: charCount > 2200 ? 0.5 : 1,
            }}
          >
            {isLoading && (
              <span className="material-icons-round" style={{ fontSize: 18, animation: 'spin 1s linear infinite' }}>
                sync
              </span>
            )}
            {status === 'done' && (
              <span className="material-icons-round" style={{ fontSize: 18 }}>check</span>
            )}
            {!isLoading && status !== 'done' && (
              <span className="material-icons-round" style={{ fontSize: 18 }}>send</span>
            )}
            {statusLabel[status]}
          </button>

          {charCount > 2200 && (
            <p style={{ textAlign: 'center', fontSize: 11, color: '#ff6060', marginTop: 8 }}>
              Caption exceeds Instagram&apos;s 2,200 character limit
            </p>
          )}
        </div>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </>
  )
}
