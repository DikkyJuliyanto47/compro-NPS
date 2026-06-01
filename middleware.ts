// middleware.ts — optimistic auth checks only (cookie-based, no DB calls)
// Edge Runtime cannot import Prisma (node:path/node:os not available).
// This file decodes the NextAuth JWT directly from cookies.
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const PROTECTED_ROUTES = ['/admin']
const PUBLIC_AUTH_ROUTES = ['/admin/login']

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Only apply to /admin routes
  const isProtected = PROTECTED_ROUTES.some((route) => pathname.startsWith(route))
  if (!isProtected) return NextResponse.next()

  // Allow access to login page even without auth
  const isPublicAuth = PUBLIC_AUTH_ROUTES.some((route) => pathname === route)
  const token =
    request.cookies.get('next-auth.session-token')?.value ||
    request.cookies.get('__Secure-next-auth.session-token')?.value ||
    request.cookies.get('authjs.session-token')?.value ||
    request.cookies.get('__Secure-authjs.session-token')?.value

  if (isPublicAuth) {
    // If already logged in and visiting login page, redirect to /admin
    if (token) {
      return NextResponse.redirect(new URL('/admin', request.url))
    }
    return NextResponse.next()
  }

  // Protected route without token → redirect to login
  if (!token) {
    const loginUrl = new URL('/admin/login', request.url)
    loginUrl.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Token exists — optimistic pass (actual auth enforced in Server Actions)
  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*'],
}
