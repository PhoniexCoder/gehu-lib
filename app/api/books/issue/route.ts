import { type NextRequest, NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { verifyToken } from "@/lib/auth"
import { ObjectId } from "mongodb"
import type { BookInfo } from "@/lib/utils/book-api"

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = await verifyToken(token)
    if (!decoded) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const body = await request.json()
    const { isbn, bookInfo }: { isbn: string; bookInfo: BookInfo } = body

    if (!isbn || !bookInfo) {
      return NextResponse.json({ error: "ISBN and book information are required" }, { status: 400 })
    }

    const { db } = await connectToDatabase()
    const studentId = new ObjectId(decoded.studentId)

    // Check if student has reached the 5-book limit
    const currentIssued = await db.collection("issued_books").countDocuments({
      studentId,
      status: "issued",
    })

    if (currentIssued >= 5) {
      return NextResponse.json({ error: "You have reached the maximum limit of 5 issued books" }, { status: 400 })
    }

    // Check if student already has this book issued
    const existingIssue = await db.collection("issued_books").findOne({
      studentId,
      isbn,
      status: "issued",
    })

    if (existingIssue) {
      return NextResponse.json({ error: "You already have this book issued" }, { status: 400 })
    }

    // Find or create the book in the database
    let book = await db.collection("books").findOne({ isbn })

    if (!book) {
      // Create new book entry
      const newBook = {
        isbn: bookInfo.isbn,
        title: bookInfo.title,
        author: bookInfo.author,
        publisher: bookInfo.publisher || null,
        publishedYear: bookInfo.publishedYear || null,
        description: bookInfo.description || null,
        coverImage: bookInfo.coverImage || null,
        totalCopies: 1,
        availableCopies: 0, // Will be 0 since we're issuing it
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      const bookResult = await db.collection("books").insertOne(newBook)
      book = { ...newBook, _id: bookResult.insertedId }
    } else {
      // Check if book is available
      if (book.availableCopies <= 0) {
        return NextResponse.json({ error: "This book is currently not available" }, { status: 400 })
      }

      // Update available copies
      await db
        .collection("books")
        .updateOne({ _id: book._id }, { $inc: { availableCopies: -1 }, $set: { updatedAt: new Date() } })
    }

    // Calculate due date (5 months from now)
    const issueDate = new Date()
    const dueDate = new Date()
    dueDate.setMonth(dueDate.getMonth() + 5)

    // Create issued book record
    const issuedBook = {
      studentId,
      bookId: book._id,
      isbn: bookInfo.isbn,
      issueDate,
      dueDate,
      status: "issued" as const,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const issueResult = await db.collection("issued_books").insertOne(issuedBook)

    // Emit Socket.IO event for issued book
    await fetch(`${request.nextUrl.origin}/api/socket`)
    const io = (global as any).io

    if (io) {
      io.emit("bookIssued", { studentId: issuedBook.studentId.toHexString(), issuedBookId: issueResult.insertedId.toHexString() })
    }

    return NextResponse.json(
      {
        message: "Book issued successfully",
        issuedBookId: issueResult.insertedId,
        dueDate: dueDate.toISOString(),
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Book issue error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
