import { type NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { jwtVerify } from "jose";

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("admin-token")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const secret = new TextEncoder().encode(process.env.JWT_SECRET!);
    const { payload } = await jwtVerify(token, secret);

    if (!payload || payload.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const body = await request.json();
    const { issuedBookId } = body;

    if (!issuedBookId) {
      return NextResponse.json({ error: "Issued book ID is required" }, { status: 400 });
    }

    const { db } = await connectToDatabase();

    const issuedBook = await db.collection("issued_books").findOne({
      _id: new ObjectId(issuedBookId),
      status: "issued",
    });

    if (!issuedBook) {
      return NextResponse.json({ error: "Issued book not found or already returned" }, { status: 404 });
    }

    await db.collection("issued_books").updateOne(
      { _id: new ObjectId(issuedBookId) },
      {
        $set: {
          status: "returned",
          returnDate: new Date(),
          updatedAt: new Date(),
        },
      }
    );

    await db.collection("books").updateOne(
      { _id: issuedBook.bookId },
      {
        $inc: { availableCopies: 1 },
        $set: { updatedAt: new Date() },
      }
    );

    return NextResponse.json({ message: "Book returned successfully" });
  } catch (error) {
    console.error("Admin book return error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
