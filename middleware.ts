import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export default auth((req) => {
  const isLoggedIn = !!req.auth
  const pathname = req.nextUrl.pathname

  // Public routes that don't require authentication
  const publicRoutes = ['/login', '/signup', '/forgot-password', '/api/auth']
  const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route))
  
  // If not logged in and trying to access protected route
  if (!isLoggedIn && !isPublicRoute && pathname !== '/') {
    const newUrl = new URL("/login", req.nextUrl.origin)
    newUrl.searchParams.set("callbackUrl", pathname)
    return NextResponse.redirect(newUrl)
  }

  // If logged in and trying to access auth pages, redirect to dashboard
  if (isLoggedIn && (pathname === '/login' || pathname === '/signup')) {
    return NextResponse.redirect(new URL("/dashboard", req.nextUrl.origin))
  }

  // Redirect root to dashboard if logged in, otherwise to login
  if (pathname === '/') {
    if (isLoggedIn) {
      return NextResponse.redirect(new URL("/dashboard", req.nextUrl.origin))
    } else {
      return NextResponse.redirect(new URL("/login", req.nextUrl.origin))
    }
  }

  return NextResponse.next()
})

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|public).*)'],
}