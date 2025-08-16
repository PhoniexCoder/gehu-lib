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
    const [totalPending, totalApproved, totalRejected, totalBooks] = await Promise.all([
      db.collection("pending_requests").countDocuments({ status: "pending" }),
      db.collection("pending_requests").countDocuments({
        status: "approved",
        processedAt: { $gte: today, $lt: tomorrow },
      }),
      db.collection("pending_requests").countDocuments({
        status: "rejected",
        processedAt: { $gte: today, $lt: tomorrow },
      }),
      db.collection("books").countDocuments(),
    ])

    return NextResponse.json({
      stats: {
        totalPending,
        totalApproved,
        totalRejected,
        totalBooks,
      },
    })
  } catch (error) {
    console.error("Get admin stats error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
