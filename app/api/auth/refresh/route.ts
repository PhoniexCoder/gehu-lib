import { NextRequest, NextResponse } from "next/server"
import { verifyToken, generateToken } from "@/lib/auth"
import type { Student } from "@/lib/models/Student"
import { connectToDatabase } from "@/lib/mongodb"

export async function GET(request: NextRequest) {
  return handleRefresh(request);
}

export async function POST(request: NextRequest) {
  return handleRefresh(request);
}

async function handleRefresh(request: NextRequest) {
  const refreshToken = request.cookies.get('refreshToken')?.value
  const originalPath = request.cookies.get('originalPath')?.value || '/dashboard'

  if (!refreshToken) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  try {
    const { db } = await connectToDatabase()
    const student = await db.collection('students').findOne({
      refreshToken
    }) as Student | null

    if (!student) {
      return NextResponse.redirect(new URL('/login', request.url))
    }

    // Generate new tokens
    const newAccessToken = await generateToken(student, 'access')
    const newRefreshToken = await generateToken(student, 'refresh')

    // Update refresh token in DB
    await db.collection('students').updateOne(
      { _id: student._id },
      { $set: { refreshToken: newRefreshToken } }
    )

    const response = NextResponse.redirect(new URL(originalPath, request.url))

    // Set new tokens as HTTP-only cookies
    response.cookies.set('auth-token', newAccessToken, {
      httpOnly: true,
      maxAge: 15 * 60, // 15 minutes
      sameSite: 'strict'
    })

    response.cookies.set('refreshToken', newRefreshToken, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60, // 7 days
      sameSite: 'strict'
    })

    return response

  } catch (error) {
    console.error('Token refresh failed:', error)
    return NextResponse.redirect(new URL('/login', request.url))
  }
}