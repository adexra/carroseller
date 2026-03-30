'use client'
import { useCallback } from 'react'
import html2canvas from 'html2canvas'

export function useSlideCapture() {
  const captureSlides = useCallback(async (
    slideCount: number
  ): Promise<string[]> => {
    const images: string[] = []

    for (let i = 0; i < slideCount; i++) {
      // Each slide DOM element must have id="slide-{i}"
      const el = document.getElementById(`slide-${i}`)
      if (!el) throw new Error(`Slide element #slide-${i} not found`)

      const canvas = await html2canvas(el, {
        width:       1080,
        height:      1350,
        scale:       1,
        useCORS:     true,
        logging:     false,
        backgroundColor: null,
      })

      images.push(canvas.toDataURL('image/png'))
    }

    return images
  }, [])

  return { captureSlides }
}
