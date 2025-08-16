import { type NextRequest, NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { verifyPassword, generateToken } from "@/lib/auth"
import type { Student, StudentLogin } from "@/lib/models/Student"

export async function POST(request: NextRequest) {
  try {
    const body: StudentLogin = await request.json()
    const { studentId, password } = body

    if (!studentId || !password) {
      return NextResponse.json({ error: "Student ID and password are required" }, { status: 400 })
    }

    const { db } = await connectToDatabase()

    // Find student by studentId
    const student = await db.collection<Student>("students").findOne({ studentId })

    if (!student) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    // Verify password
    const isValidPassword = await verifyPassword(password, student.password)

    if (!isValidPassword) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    // Generate tokens
    const accessToken = await generateToken(student, 'access')
    const refreshToken = await generateToken(student, 'refresh')

    // Store refresh token in database
    await db.collection("students").updateOne(
      { _id: student._id },
      { $set: { refreshToken } }
    )

    // Create response with tokens in cookies
    const response = NextResponse.json(
      {
        message: "Login successful",
        student: {
          id: student._id.toString(),
          name: student.name,
          email: student.email,
          studentId: student.studentId,
          course: student.course,
          year: student.year,
          semester: student.semester,
        },
      },
      { status: 200 },
    )

    // Set HTTP-only cookies
    response.cookies.set("auth-token", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 15 * 60, // 15 minutes
    })

    response.cookies.set("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60, // 7 days
    })

    return response
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
