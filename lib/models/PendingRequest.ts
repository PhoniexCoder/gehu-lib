import type { ObjectId } from "mongodb"
import type { BookInfo } from "@/lib/utils/book-api"

export interface PendingRequest {
  _id?: ObjectId
  studentId: ObjectId
  isbn: string
  bookInfo: BookInfo
  requestDate: Date
  status: "pending" | "approved" | "rejected"
  adminNotes?: string
  processedBy?: string
  processedAt?: Date
  createdAt: Date
  updatedAt: Date
}

export type PendingRequestStatus = "pending" | "approved" | "rejected"
