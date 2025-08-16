import { type NextRequest, NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { verifyToken } from "@/lib/auth"
import { ObjectId } from "mongodb"
import type { BookInfo } from "@/lib/utils/book-api"
import { getIO } from "@/lib/socket"  // 👈 import helper

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("auth-token")?.value
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const decoded = await verifyToken(token)
    if (!decoded) return NextResponse.json({ error: "Invalid token" }, { status: 401 })

    const body = await request.json()
    const { isbn, bookInfo }: { isbn: string; bookInfo: BookInfo } = body

    if (!isbn || !bookInfo) {
      return NextResponse.json({ error: "ISBN and book information are required" }, { status: 400 })
    }

    const { db } = await connectToDatabase()
    const studentId = new ObjectId(decoded.studentId)

    // Check limits
    const currentIssued = await db.collection("issued_books").countDocuments({ studentId, status: "issued" })
    const pendingRequests = await db.collection("pending_requests").countDocuments({ studentId, status: "pending" })
    if (currentIssued + pendingRequests >= 5) {
      return NextResponse.json({ error: "You have reached the maximum limit of 5 books" }, { status: 400 })
    }

    // Prevent duplicates
    if (await db.collection("issued_books").findOne({ studentId, isbn, status: "issued" })) {
      return NextResponse.json({ error: "You already have this book issued" }, { status: 400 })
    }
    if (await db.collection("pending_requests").findOne({ studentId, isbn, status: "pending" })) {
      return NextResponse.json({ error: "You already have a pending request for this book" }, { status: 400 })
    }

    // Insert new pending request
    const pendingRequest = {
      studentId,
      isbn: bookInfo.isbn,
      bookInfo,
      requestDate: new Date(),
      status: "pending" as const,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    const requestResult = await db.collection("pending_requests").insertOne(pendingRequest)

    // 🔥 Emit to admins in real-time
    const io = getIO()
    if (io) {
      io.emit("newRequest", { ...pendingRequest, _id: requestResult.insertedId })
    }

    return NextResponse.json(
      { message: "Book request submitted successfully. Waiting for admin approval.", requestId: requestResult.insertedId },
      { status: 201 }
    )
  } catch (error) {
    console.error("Book request error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
