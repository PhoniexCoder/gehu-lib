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

    // Get all pending requests with student information
    const pendingRequests = await db
      .collection("pending_requests")
      .aggregate([
        {
          $match: { status: "pending" },
        },
        {
          $lookup: {
            from: "students",
            localField: "studentId",
            foreignField: "_id",
            as: "student",
          },
        },
        {
          $addFields: {
            student: { $arrayElemAt: ["$student", 0] }, // Get the first element of the student array
          },
        },
        {
          $sort: { requestDate: 1 },
        },
      ])
      .toArray()

    return NextResponse.json({ requests: pendingRequests })
  } catch (error) {
    console.error("Get pending requests error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
