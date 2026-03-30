import { NextResponse } from 'next/server'
import { google } from 'googleapis'

export const dynamic = 'force-dynamic'

function getOAuthClient() {
  const auth = new google.auth.OAuth2(
    process.env.GOOGLE_OAUTH_CLIENT_ID,
    process.env.GOOGLE_OAUTH_CLIENT_SECRET,
  )
  auth.setCredentials({ refresh_token: process.env.GOOGLE_OAUTH_REFRESH_TOKEN })
  return auth
}

export async function GET() {
  const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID
  try {
    const auth = getOAuthClient()
    const drive = google.drive({ version: 'v3', auth })

    // Check the folder info
    let folderInfo = null
    try {
      const folderRes = await drive.files.get({
        fileId: folderId!,
        fields: 'id,name,mimeType,owners,sharingUser,permissions',
        supportsAllDrives: true,
      })
      folderInfo = folderRes.data
    } catch (e: unknown) {
      folderInfo = { error: e instanceof Error ? e.message : String(e) }
    }

    // List ALL files in My Drive (first 5) to confirm token works
    const myDriveFiles = await drive.files.list({
      q: `trashed = false`,
      fields: 'files(id, name, mimeType)',
      pageSize: 5,
      includeItemsFromAllDrives: true,
      supportsAllDrives: true,
    })

    // Query folder with supportsAllDrives
    const folderContents = await drive.files.list({
      q: `'${folderId}' in parents and trashed = false`,
      fields: 'files(id, name, mimeType)',
      pageSize: 20,
      includeItemsFromAllDrives: true,
      supportsAllDrives: true,
    })

    return NextResponse.json({
      folderId,
      folderInfo,
      myDriveFiles: myDriveFiles.data.files || [],
      folderContents: folderContents.data.files || [],
    })
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 })
  }
}
