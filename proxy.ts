import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

// Only /dashboard (and pages under it) needs a login.
// Every other page (/, /p/..., /api/...) is public: the matcher below
// keeps this proxy from running there at all, so they can never redirect.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookies) {
          cookies.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookies.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const path = request.nextUrl.pathname
  const isDashboard = path === '/dashboard' || path.startsWith('/dashboard/')

  // Logged out on the dashboard -> login page.
  if (!user && isDashboard) {
    return redirectKeepingCookies('/login', request, response)
  }

  // Logged-in host on the login page -> dashboard.
  if (user && path === '/login') {
    return redirectKeepingCookies('/dashboard', request, response)
  }

  response.headers.set('Cache-Control', 'private, no-store')
  return response
}

// Carry over any refreshed Supabase session cookies onto the redirect.
function redirectKeepingCookies(to: string, request: NextRequest, response: NextResponse) {
  const redirect = NextResponse.redirect(new URL(to, request.url))
  response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie))
  return redirect
}

export const config = {
  matcher: ['/dashboard/:path*', '/login'],
}
