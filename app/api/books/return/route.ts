import { type NextRequest, NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { verifyToken } from "@/lib/auth"
import { ObjectId } from "mongodb"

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
    const { issuedBookId }: { issuedBookId: string } = body

    if (!issuedBookId) {
      return NextResponse.json({ error: "Issued book ID is required" }, { status: 400 })
    }

    const { db } = await connectToDatabase()
    const studentId = new ObjectId(decoded.studentId)

    // Find the issued book
    const issuedBook = await db.collection("issued_books").findOne({
      _id: new ObjectId(issuedBookId),
      studentId,
      status: "issued",
    })

    if (!issuedBook) {
      return NextResponse.json({ error: "Issued book not found or already returned" }, { status: 404 })
    }

    // Update issued book status
    await db.collection("issued_books").updateOne(
      { _id: new ObjectId(issuedBookId) },
      {
        $set: {
          status: "returned",
          returnDate: new Date(),
          updatedAt: new Date(),
        },
      },
    )

    // Update book availability
    await db.collection("books").updateOne(
      { _id: issuedBook.bookId },
      {
        $inc: { availableCopies: 1 },
        $set: { updatedAt: new Date() },
      },
    )

    // Emit Socket.IO event for returned book
    await fetch(`${request.nextUrl.origin}/api/socket`)
    const io = (global as any).io

    if (io) {
      io.emit("bookReturned", { studentId: studentId.toHexString(), issuedBookId: issuedBookId })
    }

    return NextResponse.json({ message: "Book returned successfully" })
  } catch (error) {
    console.error("Book return error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
