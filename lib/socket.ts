// lib/socket.ts
import type { Server } from "socket.io"

export function getIO(): Server | null {
  return (global as any).io || null
}
