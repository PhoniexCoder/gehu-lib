import { type NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import jwt from "jsonwebtoken";
import { Server } from "socket.io";

declare global {
  var io: Server;
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { client, db } = await connectToDatabase();
  const session = client.startSession();

  try {
    const token = request.cookies.get("admin-token")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    if (!decoded || decoded.role !== "admin") {
      return NextResponse.json(
        { error: "Admin access required" },
        { status: 403 }
      );
    }

    const { adminNotes } = await request.json();
    const requestId = new ObjectId(params.id);

    let pendingRequest;
    let book;
    let dueDate = new Date();
    dueDate.setMonth(dueDate.getMonth() + 5);

    await session.withTransaction(async () => {
      pendingRequest = await db.collection("pending_requests").findOne(
        {
          _id: requestId,
          status: "pending",
        },
        { session }
      );

      if (!pendingRequest) {
        throw new Error("Pending request not found");
      }

      const currentIssued = await db.collection("issued_books").countDocuments(
        {
          studentId: new ObjectId(pendingRequest.studentId),
          status: "issued",
        },
        { session }
      );

      if (currentIssued >= 5) {
        throw new Error("Student has reached maximum book limit");
      }

      book = await db
        .collection("books")
        .findOne({ isbn: pendingRequest.isbn }, { session });

      if (!book) {
        const newBook = {
          isbn: pendingRequest.bookInfo.isbn,
          title: pendingRequest.bookInfo.title,
          author: pendingRequest.bookInfo.author,
          publisher: pendingRequest.bookInfo.publisher || null,
          publishedYear: pendingRequest.bookInfo.publishedYear || null,
          description: pendingRequest.bookInfo.description || null,
          coverImage: pendingRequest.bookInfo.coverImage || null,
          totalCopies: 1,
          availableCopies: 0,
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        const bookResult = await db
          .collection("books")
          .insertOne(newBook, { session });
        book = { ...newBook, _id: bookResult.insertedId };
      } else {
        await db.collection("books").updateOne(
          { _id: book._id },
          { $inc: { availableCopies: -1 }, $set: { updatedAt: new Date() } },
          { session }
        );
      }

      const issueDate = new Date();

      const issuedBook = {
        studentId: new ObjectId(pendingRequest.studentId),
        bookId: book._id,
        isbn: pendingRequest.isbn,
        issueDate,
        dueDate,
        status: "issued" as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await db.collection("issued_books").insertOne(issuedBook, { session });

      await db.collection("pending_requests").updateOne(
        { _id: requestId },
        {
          $set: {
            status: "approved",
            adminNotes: adminNotes || "",
            processedBy: decoded.username,
            processedAt: new Date(),
            updatedAt: new Date(),
          },
        },
        { session }
      );
    });

    if (global.io && pendingRequest && book) {
      global.io.emit("requestApproved", {
        requestId: requestId.toHexString(),
        studentId: new ObjectId(pendingRequest.studentId).toHexString(),
        bookId: book._id.toHexString(),
      });
    }

    return NextResponse.json({
      message: "Book request approved and issued successfully",
      dueDate: dueDate.toISOString(),
    });
  } catch (error: any) {
    console.error("Approve request error:", error);
    if (error.message === "Pending request not found") {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    if (error.message === "Student has reached maximum book limit") {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  } finally {
    await session.endSession();
  }
}
