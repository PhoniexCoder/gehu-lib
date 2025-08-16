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
    const studentId = new ObjectId(decoded.studentId)

    console.log("Querying pending_requests for studentId:", studentId)

    // Get student's pending requests
    const pendingRequests = await db
      .collection("pending_requests")
      .find({ studentId })
      .sort({ requestDate: -1 })
      .toArray()

    console.log("Result of pending_requests query:", pendingRequests)

    return NextResponse.json({ requests: pendingRequests })
  } catch (error) {
    console.error("Get student pending requests error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
