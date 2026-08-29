import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// ========================================================================================
// Middleware — Route Protection for NutraWell
// ========================================================================================
// Protects admin routes by checking for the auth-token cookie.
// The actual role validation is handled by the Server Components and Server Actions
// reading the HTTP-Only `nutrawell-session` cookie.
// ========================================================================================

const protectedRoutes = [
  '/dashboard',
  '/product-management',
  '/order-management',
  '/inventory',
  '/marketing',
  '/analytics',
  '/customers',
  '/settings',
  '/admin',
  '/health-profile',
  '/orders',
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check if the route requires authentication
  const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route));

  if (isProtectedRoute && !pathname.startsWith('/admin/login')) {
    // Check for auth token (non-httpOnly cookie set alongside the session)
    const authToken = request.cookies.get('auth-token')?.value;

    if (!authToken) {
      // Redirect to appropriate login page with return URL
      const loginPath = pathname.startsWith('/admin') ? '/admin/login' : '/auth/login';
      const loginUrl = new URL(loginPath, request.url);
      loginUrl.searchParams.set('returnUrl', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/product-management/:path*',
    '/order-management/:path*',
    '/inventory/:path*',
    '/marketing/:path*',
    '/analytics/:path*',
    '/customers/:path*',
    '/settings/:path*',
    '/admin/:path*',
    '/health-profile/:path*',
    '/orders/:path*',
  ],
};
