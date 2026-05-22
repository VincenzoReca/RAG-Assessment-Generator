import { NextResponse } from 'next/server'

export function proxy(request) {
  const token = request.cookies.get('auth_token')?.value

  if (!token && request.nextUrl.pathname.startsWith('/chat')) {
    return NextResponse.redirect(new URL('/', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/chat/:path*']
}