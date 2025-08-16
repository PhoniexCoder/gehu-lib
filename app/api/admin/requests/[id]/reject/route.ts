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

    let result;

    await session.withTransaction(async () => {
      result = await db.collection("pending_requests").updateOne(
        { _id: requestId, status: "pending" },
        {
          $set: {
            status: "rejected",
            adminNotes: adminNotes || "",
            processedBy: decoded.username,
            processedAt: new Date(),
            updatedAt: new Date(),
          },
        },
        { session }
      );

      if (result.matchedCount === 0) {
        throw new Error("Pending request not found");
      }
    });

    if (global.io) {
      global.io.emit("requestRejected", { requestId: requestId.toHexString() });
    }

    return NextResponse.json({
      message: "Book request rejected successfully",
    });
  } catch (error: any) {
    console.error("Reject request error:", error);
    if (error.message === "Pending request not found") {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  } finally {
    await session.endSession();
  }
}
