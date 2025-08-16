import type { ObjectId } from "mongodb"

export interface Book {
  _id?: ObjectId
  isbn: string
  title: string
  author: string
  publisher?: string
  publishedYear?: number
  genre?: string
  description?: string
  coverImage?: string
  totalCopies: number
  availableCopies: number
  createdAt: Date
  updatedAt: Date
}

export interface IssuedBook {
  _id?: ObjectId
  studentId: ObjectId
  bookId: ObjectId
  isbn: string
  issueDate: Date
  dueDate: Date
  returnDate?: Date
  status: "issued" | "returned" | "overdue"
  createdAt: Date
  updatedAt: Date
}
