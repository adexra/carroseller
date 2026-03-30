import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const dynamic = 'force-dynamic'

const BUCKET = 'carousel-exports'

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

export async function POST(req: NextRequest) {
  try {
    const { images, carouselId } = await req.json()
    // images: string[] — array of base64 data URLs (data:image/png;base64,...)

    if (!Array.isArray(images) || images.length === 0) {
      return NextResponse.json({ error: 'images array is required' }, { status: 400 })
    }

    if (images.length > 10) {
      return NextResponse.json({ error: 'Max 10 images per carousel' }, { status: 400 })
    }

    const supabase = getSupabase()
    const urls: string[] = []

    for (let i = 0; i < images.length; i++) {
      const base64 = images[i].replace(/^data:image\/png;base64,/, '')
      const buffer = Buffer.from(base64, 'base64')
      const path   = `${carouselId}/slide-${i}.jpg`

      let uploadBuffer: Buffer = buffer
      let contentType  = 'image/jpeg'

      try {
        const sharp = (await import('sharp')).default
        uploadBuffer = await sharp(buffer)
          .jpeg({ quality: 92 })
          .resize(1080, 1350, { fit: 'cover' })
          .toBuffer() as Buffer
      } catch {
        // sharp not installed — upload PNG and warn
        console.warn('sharp not available — uploading PNG. Instagram may reject non-JPEG images.')
        contentType = 'image/png'
      }

      const { error } = await supabase.storage
        .from(BUCKET)
        .upload(path, uploadBuffer, {
          contentType,
          upsert: true,
        })

      if (error) throw new Error(`Upload failed for slide ${i}: ${error.message}`)

      const { data: urlData } = supabase.storage
        .from(BUCKET)
        .getPublicUrl(path)

      urls.push(urlData.publicUrl)
    }

    return NextResponse.json({ urls })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Export failed'
    console.error('[export-slides]', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
