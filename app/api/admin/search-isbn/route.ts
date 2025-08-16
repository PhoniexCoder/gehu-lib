import { type NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import jwt from "jsonwebtoken";
import { ObjectId } from "mongodb";

export async function GET(request: NextRequest) {
  try {
    // Verify admin authentication
    const adminToken = request.cookies.get("admin-token")?.value;
    if (!adminToken) {
      return NextResponse.json(
        { error: "Admin authentication required" },
        { status: 401 }
      );
    }

    try {
      jwt.verify(adminToken, process.env.JWT_SECRET!);
    } catch (error) {
      return NextResponse.json({ error: "Invalid admin token" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const isbn = searchParams.get("isbn");

    if (!isbn) {
      return NextResponse.json({ error: "ISBN is required" }, { status: 400 });
    }

    const { db } = await connectToDatabase();

    // Search for issued book with this ISBN
    const issuedBook = await db
      .collection("issued_books")
      .aggregate([
        {
          $match: {
            isbn: isbn,
            status: "issued",
          },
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
          $unwind: "$student",
        },
        {
          $project: {
            _id: 1,
            issueDate: 1,
            dueDate: 1,
            status: 1,
            "student.name": 1,
            "student.email": 1,
            "student.studentId": 1,
            "student.course": 1,
          },
        },
      ])
      .toArray();

    if (issuedBook.length === 0) {
      return NextResponse.json({ issuedBook: null }, { status: 200 });
    }

    return NextResponse.json({ issuedBook: issuedBook[0] }, { status: 200 });
  } catch (error) {
    console.error("ISBN search error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
