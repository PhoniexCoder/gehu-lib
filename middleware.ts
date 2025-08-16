import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"
import { jwtVerify } from "jose"

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Protected routes
  const protectedRoutes = ["/dashboard"]
  const adminRoutes = ["/admin"]
  const authRoutes = ["/login", "/register"]

  const token = request.cookies.get("auth-token")?.value
  const adminToken = request.cookies.get("admin-token")?.value

  const JWT_SECRET = process.env.JWT_SECRET!

  console.log("pathname:", pathname)
  console.log("token:", token)
  console.log("adminToken:", adminToken)

  // Check if user is trying to access admin routes
  if (adminRoutes.some((route) => pathname.startsWith(route))) {
    if (!adminToken) {
      const response = NextResponse.redirect(new URL("/login", request.url))
      response.cookies.set("admin-token", "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 0,
        path: "/",
      })
      return response
    }

    try {
      const secret = new TextEncoder().encode(JWT_SECRET)
      const { payload } = await jwtVerify(adminToken, secret)
      if (!payload || payload.role !== "admin") {
        return NextResponse.redirect(new URL("/login", request.url))
      }
    } catch (error) {
      return NextResponse.redirect(new URL("/login", request.url))
    }
  }

  // Check if user is trying to access protected routes
  if (protectedRoutes.some((route) => pathname.startsWith(route))) {
    const payload = await verifyToken(token || '')
    if (!payload) {
      const refreshToken = request.cookies.get('refreshToken')?.value
      if (refreshToken) {
        // Redirect to refresh token endpoint
        const response = NextResponse.redirect(new URL('/api/auth/refresh', request.url))
        response.cookies.set('originalPath', pathname, { httpOnly: true })
        return response
      }
      return NextResponse.redirect(new URL("/login", request.url))
    }
  }

  // Redirect authenticated users away from auth pages
  if (authRoutes.some((route) => pathname.startsWith(route))) {
    if (token) {
      const valid = await verifyToken(token)
      if (valid) {
        return NextResponse.redirect(new URL("/dashboard", request.url))
      }
    }
    if (adminToken) {
      try {
        const secret = new TextEncoder().encode(JWT_SECRET)
        const { payload } = await jwtVerify(adminToken, secret)
        if (payload && payload.role === "admin") {
          return NextResponse.redirect(new URL("/admin/dashboard", request.url))
        }
      } catch (error) {
        // Invalid admin token, continue to login
      }
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*", "/login", "/register"],
}
