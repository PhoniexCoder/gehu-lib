import type { ObjectId } from "mongodb"

export interface Student {
  _id?: ObjectId
  name: string
  email: string
  studentId: string
  course: string
  year: number
  semester: number
  password: string
  createdAt: Date
  updatedAt: Date
  refreshToken?: string
}

export interface StudentRegistration {
  name: string
  email: string
  studentId: string
  course: string
  year: number
  semester: number
  password: string
  confirmPassword: string
}

export interface StudentLogin {
  email: string
  password: string
}
