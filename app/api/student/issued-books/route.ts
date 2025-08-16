import { type NextRequest, NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { verifyToken } from "@/lib/auth"
import { ObjectId } from "mongodb"

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = await verifyToken(token) // Added await
    if (!decoded) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const { db } = await connectToDatabase()

    console.log("Querying issued_books for studentId from decoded token:", decoded.studentId)

    // Get issued books for the student with book details
    const issuedBooks = await db
      .collection("issued_books")
      .aggregate([
        {
          $match: {
            studentId: new ObjectId(decoded.studentId),
            status: "issued",
          },
        },
        {
          $lookup: {
            from: "books",
            localField: "bookId",
            foreignField: "_id",
            as: "bookDetails",
          },
        },
        {
          $unwind: "$bookDetails",
        },
        {
          $project: {
            _id: 1,
            issueDate: 1,
            dueDate: 1,
            status: 1,
            "bookDetails.title": 1,
            "bookDetails.author": 1,
            "bookDetails.isbn": 1,
            "bookDetails.coverImage": 1,
          },
        },
        {
          $sort: { issueDate: -1 },
        },
      ])
      .toArray()

    return NextResponse.json({ issuedBooks })
  } catch (error) {
    console.error("Issued books fetch error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
