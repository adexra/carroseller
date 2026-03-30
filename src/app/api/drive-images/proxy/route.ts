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
  if (!fileId) return NextResponse.json({ error: 'id required' }, { status: 400 })

  try {
    const auth = getServiceAccountClient()
    const drive = google.drive({ version: 'v3', auth })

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
    const message = err instanceof Error ? err.message : 'Failed to fetch image'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
