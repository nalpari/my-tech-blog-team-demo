import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const protectedPaths = ["/write", "/dashboard"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtected = protectedPaths.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  );

  if (!isProtected) {
    return NextResponse.next();
  }

  // Check for auth token in cookies or rely on client-side redirect
  // Since we use localStorage (Zustand persist), we can't check server-side
  // The client-side auth store will redirect if not authenticated
  return NextResponse.next();
}

export const config = {
  matcher: ["/write/:path*", "/dashboard/:path*"],
};
