import { type NextRequest, NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { hashPassword } from "@/lib/auth"
import type { StudentRegistration } from "@/lib/models/Student"

export async function POST(request: NextRequest) {
  try {
    const body: StudentRegistration = await request.json()
    const { name, email, studentId, course, year, semester, password, confirmPassword } = body

    // Validation
    if (!name || !email || !studentId || !course || !year || !semester || !password) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 })
    }

    if (password !== confirmPassword) {
      return NextResponse.json({ error: "Passwords do not match" }, { status: 400 })
    }

    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 })
    }

    const { db } = await connectToDatabase()

    // Check if student already exists
    const existingStudent = await db.collection("students").findOne({
      $or: [{ email }, { studentId }],
    })

    if (existingStudent) {
      return NextResponse.json({ error: "Student with this email or student ID already exists" }, { status: 400 })
    }

    // Hash password and create student
    const hashedPassword = await hashPassword(password)
    const student = {
      name,
      email,
      studentId,
      course,
      year: Number(year),
      semester: Number(semester),
      password: hashedPassword,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await db.collection("students").insertOne(student)

    return NextResponse.json(
      { message: "Student registered successfully", studentId: result.insertedId },
      { status: 201 },
    )
  } catch (error) {
    console.error("Registration error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
