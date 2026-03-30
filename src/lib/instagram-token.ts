export async function getValidAccessToken(): Promise<string> {
  const token  = process.env.INSTAGRAM_ACCESS_TOKEN!
  const expiry = parseInt(process.env.INSTAGRAM_TOKEN_EXPIRY ?? '0', 10)
  const now    = Math.floor(Date.now() / 1000)

  // Refresh if within 10 days of expiry
  const TEN_DAYS = 10 * 24 * 60 * 60
  if (expiry - now > TEN_DAYS) {
    return token
  }

  // Refresh the token
  const url = new URL('https://graph.instagram.com/refresh_access_token')
  url.searchParams.set('grant_type', 'ig_refresh_token')
  url.searchParams.set('access_token', token)

  const res  = await fetch(url.toString())
  const data = await res.json()

  if (!data.access_token) {
    throw new Error(`Token refresh failed: ${JSON.stringify(data)}`)
  }

  // Log the new token and expiry — operator must update .env.local manually
  // In production, store these in Supabase or a secrets manager instead
  console.warn('=== INSTAGRAM TOKEN REFRESHED ===')
  console.warn('New token:', data.access_token)
  console.warn('New expiry (unix):', Math.floor(Date.now() / 1000) + data.expires_in)
  console.warn('Update INSTAGRAM_ACCESS_TOKEN and INSTAGRAM_TOKEN_EXPIRY in .env.local')

  return data.access_token
}
