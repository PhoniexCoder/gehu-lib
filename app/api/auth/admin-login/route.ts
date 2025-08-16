import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"
import { ADMIN_CREDENTIALS } from "@/lib/models/Admin"

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json()

    // Validate admin credentials
    if (username !== ADMIN_CREDENTIALS.username || password !== ADMIN_CREDENTIALS.password) {
      return NextResponse.json({ error: "Invalid admin credentials" }, { status: 401 })
    }

    const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

    // Create JWT token for admin
    const token = jwt.sign(
      {
        username: ADMIN_CREDENTIALS.username,
        role: ADMIN_CREDENTIALS.role,
        type: "admin",
      },
      JWT_SECRET,
      { expiresIn: "24h" },
    )

    // Set HTTP-only cookie
    const response = NextResponse.json({
      message: "Admin login successful",
      admin: {
        username: ADMIN_CREDENTIALS.username,
        role: ADMIN_CREDENTIALS.role,
      },
    })

    response.cookies.set("admin-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 86400, // 24 hours
    })

    return response
  } catch (error) {
    console.error("Admin login error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
