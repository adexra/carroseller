'use client'
import { useCallback } from 'react'

export function useSlideCapture() {
  const captureSlides = useCallback(async (
    slideCount: number
  ): Promise<string[]> => {
    // dom-to-image-more uses SVG foreignObject — the browser's own engine renders it,
    // so CSS variables, gradients, custom fonts, and complex layouts all match the preview exactly.
    const domtoimage = (await import('dom-to-image-more')).default

    const images: string[] = []

    for (let i = 0; i < slideCount; i++) {
      const el = document.getElementById(`slide-${i}`)
      if (!el) throw new Error(`Slide element #slide-${i} not found`)

      const dataUrl = await domtoimage.toJpeg(el, {
        quality: 0.92,
        width:   420,
        height:  525,
        style: {
          // Ensure no transform artifacts from the preview scale wrapper
          transform:       'none',
          transformOrigin: 'top left',
        },
        // Scale up to 1080×1350 (Instagram resolution)
        scale: 1080 / 420,
      })

      images.push(dataUrl)
    }

    return images
  }, [])

  return { captureSlides }
}
