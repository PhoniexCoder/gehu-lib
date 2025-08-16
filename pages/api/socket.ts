// pages/api/socket.ts
import { Server } from "socket.io"
import type { NextApiRequest, NextApiResponse } from "next"

type NextApiResponseWithSocket = NextApiResponse & {
  socket: {
    server: {
      io?: Server
    }
  }
}

export default function handler(req: NextApiRequest, res: NextApiResponseWithSocket) {
  if (res.socket.server.io) {
    console.log("✅ Socket.IO already running")
    res.end()
    return
  }

  console.log("🚀 Starting Socket.IO server...")
  const io = new Server(res.socket.server as any, {
    path: "/api/socket",
    addTrailingSlash: false,
    cors: {
      origin: "*", // adjust if needed
    },
  })

  res.socket.server.io = io
  ;(global as any).io = io // expose globally

  io.on("connection", (socket) => {
    console.log("🔌 A user connected:", socket.id)

    socket.on("disconnect", () => {
      console.log("❌ User disconnected:", socket.id)
    })
  })

  res.end()
}
