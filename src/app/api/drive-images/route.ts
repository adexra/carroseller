import { NextResponse } from 'next/server'
import { google } from 'googleapis'

export const dynamic = 'force-dynamic'

function getServiceAccountClient() {
  const key = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_KEY!)
  return new google.auth.GoogleAuth({
    credentials: key,
    scopes: ['https://www.googleapis.com/auth/drive.readonly'],
  })
}

export async function GET() {
  try {
    const auth = getServiceAccountClient()
    const drive = google.drive({ version: 'v3', auth })

    const res = await drive.files.list({
      q: `'${process.env.GOOGLE_DRIVE_FOLDER_ID}' in parents and (mimeType contains 'image/' or mimeType contains 'video/') and trashed = false`,
      fields: 'files(id, name, mimeType, thumbnailLink, webContentLink)',
      orderBy: 'modifiedTime desc',
      pageSize: 50,
      includeItemsFromAllDrives: true,
      supportsAllDrives: true,
    })

    const files = (res.data.files || []).map(f => ({
      id: f.id,
      name: f.name,
      mimeType: f.mimeType,
      type: f.mimeType?.startsWith('video/') ? 'video' : 'image',
      thumbnail: f.thumbnailLink?.replace('=s220', '=s400') || null,
      downloadUrl: `https://drive.google.com/uc?export=download&id=${f.id}`,
    }))

    return NextResponse.json(files)
  } catch (err: unknown) {
    console.error('Drive error:', err)
    const message = err instanceof Error ? err.message : 'Failed to list images'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
