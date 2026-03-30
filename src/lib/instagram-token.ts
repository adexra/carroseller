export async function getValidAccessToken(): Promise<string> {
  const token  = process.env.INSTAGRAM_ACCESS_TOKEN!
  const expiry = parseInt(process.env.INSTAGRAM_TOKEN_EXPIRY ?? '0', 10)
  const now    = Math.floor(Date.now() / 1000)
  const daysLeft = Math.floor((expiry - now) / 86400)

  if (expiry > 0 && daysLeft < 10) {
    console.warn(`[instagram-token] Token expires in ${daysLeft} days — update INSTAGRAM_ACCESS_TOKEN and INSTAGRAM_TOKEN_EXPIRY in Vercel env vars.`)
  }

  if (!token) {
    throw new Error('INSTAGRAM_ACCESS_TOKEN is not configured')
  }

  return token
}
