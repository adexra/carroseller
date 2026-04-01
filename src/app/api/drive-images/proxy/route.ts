import { NextRequest, NextResponse } from 'next/server'
import { google } from 'googleapis'

export const dynamic = 'force-dynamic'

function getServiceAccountClient() {
  const key = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_KEY!)
  return new google.auth.GoogleAuth({
    credentials: key,
    scopes: ['https://www.googleapis.com/auth/drive.readonly'],
  })
}

export async function GET(req: NextRequest) {
  const fileId = req.nextUrl.searchParams.get('id')
  const mode   = req.nextUrl.searchParams.get('mode') // 'url' = return signed URL, default = base64
  if (!fileId) return NextResponse.json({ error: 'id required' }, { status: 400 })

  try {
    const auth = getServiceAccountClient()
    const drive = google.drive({ version: 'v3', auth })

    // For videos, return a proxied stream rather than base64 (too large)
    if (mode === 'stream') {
      const meta = await drive.files.get({ fileId, fields: 'mimeType', supportsAllDrives: true })
      const contentType = meta.data.mimeType || 'video/mp4'

      const token = await (auth as import('google-auth-library').GoogleAuth).getAccessToken()
      const driveStreamUrl = `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media&supportsAllDrives=true`

      const upstream = await fetch(driveStreamUrl, {
        headers: { Authorization: `Bearer ${token}` },
      })

      return new NextResponse(upstream.body, {
        status: 200,
        headers: {
          'Content-Type': contentType,
          'Cache-Control': 'public, max-age=3600',
        },
      })
    }

    const res = await drive.files.get(
      { fileId, alt: 'media', supportsAllDrives: true },
      { responseType: 'arraybuffer' }
    )

    const buffer = Buffer.from(res.data as ArrayBuffer)
    const contentType = (res.headers as Record<string, string>)['content-type'] || 'image/jpeg'
    const base64 = buffer.toString('base64')

    return NextResponse.json({ base64, contentType })
  } catch (err: unknown) {
    console.error('Proxy error:', err)
    const message = err instanceof Error ? err.message : 'Failed to fetch file'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
