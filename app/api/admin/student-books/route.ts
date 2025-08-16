import { type NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get("studentId");

    if (!studentId) {
      return NextResponse.json({ error: "Student ID is required" }, { status: 400 });
    }

    const { db } = await connectToDatabase();

    const student = await db.collection("students").findOne({ studentId });

    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    const issuedBooks = await db
      .collection("issued_books")
      .aggregate([
        {
          $match: {
            studentId: student._id,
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
      ])
      .toArray();

    return NextResponse.json({ issuedBooks });
  } catch (error) {
    console.error("Error fetching student books:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
