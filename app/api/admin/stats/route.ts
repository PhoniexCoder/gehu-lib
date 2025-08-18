import { type NextRequest, NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import jwt from "jsonwebtoken"

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("admin-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any
    if (!decoded || decoded.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    const { db } = await connectToDatabase()

    // Get today's date range
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    // Get statistics
    const [totalIssued, todayIssued, totalBooks, issuanceTrend, recentIssues] = await Promise.all([
      db.collection("issued_books").countDocuments(),
      db.collection("issued_books").countDocuments({
        issueDate: { $gte: today, $lt: tomorrow }
      }),
      db.collection("books").countDocuments(),
      db.collection("issued_books").aggregate([
        {
          $match: {
            issueDate: {
              $gte: new Date(new Date().setDate(new Date().getDate() - 30))
            }
          }
        },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$issueDate" } },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } },
        { 
          $project: {
            date: "$_id",
            count: 1,
            _id: 0
          }
        }
      ]).toArray(),
      db.collection("issued_books").aggregate([
        { $sort: { issueDate: -1 } },
        { $limit: 50 },
        {
          $lookup: {
            from: "students",
            localField: "studentId",
            foreignField: "_id",
            as: "student"
          }
        },
        { $unwind: "$student" },
        {
          $lookup: {
            from: "books", 
            localField: "bookId",
            foreignField: "_id",
            as: "book"
          }
        },
        { $unwind: "$book" },
        {
          $project: {
            _id: 1,
            issueDate: 1,
            "student.name": 1,
            "student.studentId": 1,
            "book.title": 1,
            "book.isbn": 1
          }
        }
      ]).toArray()
    ])

    return NextResponse.json({
      stats: {
        totalIssued,
        todayIssued,
        totalBooks,
        issuanceTrend,
        recentIssues
      }
    })
  } catch (error) {
    console.error("Get admin stats error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
