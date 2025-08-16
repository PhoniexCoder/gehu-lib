import { type NextRequest, NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get("q")
    const limit = Number.parseInt(searchParams.get("limit") || "10")

    if (!query) {
      return NextResponse.json({ error: "Search query is required" }, { status: 400 })
    }

    const { db } = await connectToDatabase()

    // Search books by title, author, or ISBN
    const books = await db
      .collection("books")
      .find({
        $or: [
          { title: { $regex: query, $options: "i" } },
          { author: { $regex: query, $options: "i" } },
          { isbn: { $regex: query, $options: "i" } },
        ],
        availableCopies: { $gt: 0 }, // Only show available books
      })
      .limit(limit)
      .toArray()

    return NextResponse.json({ books })
  } catch (error) {
    console.error("Book search error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
