import bcrypt from "bcryptjs"
import { SignJWT, jwtVerify } from "jose"
import type { Student } from "./models/Student"

if (!process.env.JWT_SECRET || !process.env.JWT_REFRESH_SECRET) {
  throw new Error('JWT secrets not configured')
}
const JWT_SECRET = process.env.JWT_SECRET
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET

export async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, 12)
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return await bcrypt.compare(password, hashedPassword)
}

export async function generateToken(student: Student, tokenType: 'access' | 'refresh'): Promise<string> {
  const secret = new TextEncoder().encode(tokenType === 'access' ? JWT_SECRET : process.env.JWT_REFRESH_SECRET!)
  const payload = {
    studentId: student._id,
    email: student.email,
    studentNumber: student.studentId,
    tokenType
  }
  
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(tokenType === 'access' ? '15m' : '7d')
    .sign(secret)
}

export async function verifyToken(token: string): Promise<{ 
  studentId: string;
  email: string;
  studentNumber: string;
} | null> {
  try {
    const secret = new TextEncoder().encode(JWT_SECRET)
    const { payload } = await jwtVerify(token, secret)
    
    // Validate payload structure
    if (typeof payload !== 'object' || 
        !payload.studentId ||
        !payload.email ||
        !payload.studentNumber) {
      throw new Error('Invalid token payload')
    }

    return {
      studentId: payload.studentId.toString(),
      email: payload.email.toString(),
      studentNumber: payload.studentNumber.toString()
    }
  } catch (error) {
    console.log("Token verification failed:", error)
    return null
  }
}
