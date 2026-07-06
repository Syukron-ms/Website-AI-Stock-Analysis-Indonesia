import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Public routes that don't need authentication
  const isPublicRoute = pathname === '/' || 
                        pathname.startsWith('/login') || 
                        pathname.startsWith('/register') ||
                        pathname.startsWith('/forgot-password') ||
                        pathname.startsWith('/reset-password');
                        
  const token = request.cookies.get('access_token')?.value;

  if (!token) {
    if (!isPublicRoute) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    return NextResponse.next();
  }

  try {
    // Basic decode of JWT payload (we do not verify signature here, that's backend's job)
    // token format might be "Bearer eyJhbG..."
    const actualToken = token.startsWith('Bearer ') ? token.split(' ')[1] : token;
    const payloadBase64 = actualToken.split('.')[1];
    
    // Fallback if token is malformed
    if (!payloadBase64) {
      if (!isPublicRoute) return NextResponse.redirect(new URL('/login', request.url));
      return NextResponse.next();
    }
    
    const payloadStr = atob(payloadBase64.replace(/-/g, '+').replace(/_/g, '/'));
    const payload = JSON.parse(payloadStr);
    
    // Check expiration
    const isExpired = payload.exp * 1000 < Date.now();
    if (isExpired) {
       // Let Axios interceptor handle refresh logic, or redirect to login
       if (!isPublicRoute) return NextResponse.redirect(new URL('/login', request.url));
    }
    
    // We cannot securely check roles and status in middleware without hitting the DB.
    // However, we can check basic paths and if it's a public path, redirect to dashboard.
    // If they hit /admin, and their token sub indicates something, wait, role isn't in standard payload.
    // Let's add role to the token payload on the backend so middleware can read it.
    
    const role = payload.role; // Needs backend update to include role
    
    if (isPublicRoute) {
      if (role === 'admin') {
        return NextResponse.redirect(new URL('/admin/dashboard', request.url));
      }
      return NextResponse.redirect(new URL('/member/dashboard', request.url));
    }

    if (pathname.startsWith('/admin') && role !== 'admin') {
      // 403 Forbidden
      return new NextResponse("403 Forbidden: Anda bukan admin.", { status: 403 });
    }

    return NextResponse.next();
  } catch (error) {
    if (!isPublicRoute) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    return NextResponse.next();
  }
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
