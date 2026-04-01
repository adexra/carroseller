import { NextRequest, NextResponse } from 'next/server'
import { getValidAccessToken } from '@/lib/instagram-token'

export const dynamic = 'force-dynamic'

const IG_API = 'https://graph.facebook.com/v21.0'

interface PublishRequest {
  imageUrls: string[]   // public JPEG URLs, 2-10 images
  caption:   string     // full caption with hashtags appended
}

// Step 1: Create a single image media container
async function createImageContainer(
  imageUrl: string,
  accountId: string,
  token: string,
  isCarouselItem: boolean
): Promise<string> {
  const params = new URLSearchParams({
    image_url:    imageUrl,
    access_token: token,
    ...(isCarouselItem ? { is_carousel_item: 'true' } : {}),
  })

  const res  = await fetch(`${IG_API}/${accountId}/media`, {
    method: 'POST',
    body:   params,
  })
  const data = await res.json()

  if (data.error) {
    throw new Error(`Image container error: ${data.error.message} (code ${data.error.code})`)
  }
  if (!data.id) {
    throw new Error(`No container ID returned for ${imageUrl}`)
  }

  return data.id
}

// Step 2: Create the carousel container
async function createCarouselContainer(
  childIds: string[],
  caption: string,
  accountId: string,
  token: string
): Promise<string> {
  const params = new URLSearchParams({
    media_type:   'CAROUSEL',
    caption:      caption,
    children:     childIds.join(','),
    access_token: token,
  })

  const res  = await fetch(`${IG_API}/${accountId}/media`, {
    method: 'POST',
    body:   params,
  })
  const data = await res.json()

  if (data.error) {
    throw new Error(`Carousel container error: ${data.error.message} (code ${data.error.code})`)
  }
  if (!data.id) {
    throw new Error('No carousel container ID returned')
  }

  return data.id
}

// Step 3: Poll until container status is FINISHED (image processing)
async function waitForContainer(
  containerId: string,
  token: string,
  maxWaitMs = 30000
): Promise<void> {
  const start = Date.now()

  while (Date.now() - start < maxWaitMs) {
    const res  = await fetch(
      `${IG_API}/${containerId}?fields=status_code&access_token=${token}`
    )
    const data = await res.json()

    if (data.status_code === 'FINISHED') return
    if (data.status_code === 'ERROR') {
      throw new Error(`Container ${containerId} processing failed`)
    }

    // Wait 2s between polls
    await new Promise(r => setTimeout(r, 2000))
  }

  throw new Error('Container processing timed out after 30s')
}

// Step 4: Publish the carousel container
async function publishContainer(
  containerId: string,
  accountId: string,
  token: string
): Promise<string> {
  const params = new URLSearchParams({
    creation_id:  containerId,
    access_token: token,
  })

  const res  = await fetch(`${IG_API}/${accountId}/media_publish`, {
    method: 'POST',
    body:   params,
  })
  const data = await res.json()

  if (data.error) {
    throw new Error(`Publish error: ${data.error.message} (code ${data.error.code})`)
  }
  if (!data.id) {
    throw new Error('No media ID returned after publish')
  }

  return data.id // the live Instagram post ID
}

export async function POST(req: NextRequest) {
  try {
    const body: PublishRequest = await req.json()
    const { imageUrls, caption } = body

    if (!Array.isArray(imageUrls) || imageUrls.length < 2) {
      return NextResponse.json(
        { error: 'At least 2 image URLs required for a carousel' },
        { status: 400 }
      )
    }
    if (imageUrls.length > 10) {
      return NextResponse.json(
        { error: 'Maximum 10 images per carousel' },
        { status: 400 }
      )
    }
    if (!caption || caption.trim().length === 0) {
      return NextResponse.json({ error: 'caption is required' }, { status: 400 })
    }

    const accountId = process.env.INSTAGRAM_ACCOUNT_ID
    if (!accountId) {
      return NextResponse.json(
        { error: 'INSTAGRAM_ACCOUNT_ID is not set. Add it in Vercel environment variables.' },
        { status: 500 }
      )
    }
    const token = await getValidAccessToken()

    // Verify all image URLs are reachable before handing to Instagram
    console.log(`[instagram] verifying ${imageUrls.length} image URLs…`)
    console.log('[instagram] URLs:', imageUrls)
    await Promise.all(imageUrls.map(async (url, i) => {
      const r = await fetch(url, { method: 'HEAD' })
      if (!r.ok) throw new Error(`Image ${i} URL not accessible (${r.status}): ${url}`)
    }))

    // Small delay to ensure Supabase CDN has propagated the uploads
    await new Promise(r => setTimeout(r, 2000))

    // 1. Create individual image containers (sequentially to avoid rate limits)
    console.log(`[instagram] creating ${imageUrls.length} image containers…`)
    const childIds: string[] = []
    for (const url of imageUrls) {
      const id = await createImageContainer(url, accountId, token, true)
      childIds.push(id)
    }

    // 2. Wait for all image containers to finish processing
    console.log('[instagram] waiting for image containers to process…')
    await Promise.all(childIds.map(id => waitForContainer(id, token)))

    // 3. Create carousel container
    console.log('[instagram] creating carousel container…')
    const carouselId = await createCarouselContainer(childIds, caption, accountId, token)

    // 4. Wait for carousel container
    await waitForContainer(carouselId, token)

    // 5. Publish
    console.log('[instagram] publishing carousel…')
    const postId = await publishContainer(carouselId, accountId, token)

    console.log(`[instagram] published successfully: ${postId}`)

    return NextResponse.json({
      success: true,
      postId,
      postUrl: `https://www.instagram.com/p/${postId}/`,
    })

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Publish failed'
    console.error('[instagram/publish]', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
