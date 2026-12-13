import { headers } from 'next/headers'

/** This site's address as guests' phones see it, e.g. https://owambe-polls.vercel.app */
export async function siteOrigin() {
  const h = await headers()
  // Behind Vercel's proxy, x-forwarded-host holds the address the visitor used.
  const host = h.get('x-forwarded-host') ?? h.get('host') ?? 'localhost:3000'
  const protocol = h.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https')
  return `${protocol}://${host}`
}
