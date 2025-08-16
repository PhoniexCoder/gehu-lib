import { NextResponse } from "next/server"

export async function POST() {
  const response = NextResponse.json(
    { message: "Logged out successfully" },
    { status: 200 }
  )

  // Clear all authentication tokens system-wide with proper attributes
  // Clear all authentication tokens
  const cookiesToClear = ['auth-token', 'admin-token', 'refreshToken'] as const
  cookiesToClear.forEach((cookieName) => {
    response.cookies.delete(cookieName)
    response.cookies.set(cookieName, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 0,
      path: "/",
      domain: process.env.NODE_ENV === "production" ? ".yourdomain.com" : undefined
    })
  })

  return response
}
