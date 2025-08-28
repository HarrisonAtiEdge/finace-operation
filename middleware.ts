import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Protected dashboard routes
  const dashboardRoutes = ["/dashboard/operation", "/dashboard/finance", "/dashboard/admin"]
  const authRoutes = ["/login", "/register", "/verify-email"]

  // Allow public routes
  if (pathname === "/" || authRoutes.some((route) => pathname.startsWith(route))) {
    return NextResponse.next()
  }

  // Check if accessing protected dashboard routes
  if (dashboardRoutes.some((route) => pathname.startsWith(route))) {
    // Let the ProtectedRoute component handle authentication
    // This middleware just ensures the routes exist
    return NextResponse.next()
  }

  // Redirect unknown routes to home
  if (!pathname.startsWith("/_next") && !pathname.startsWith("/api")) {
    return NextResponse.redirect(new URL("/", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
}
