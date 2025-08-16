"use client"

import { useEffect, useState } from "react"
import { io } from "socket.io-client"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type Stats = {
  totalRequests: number
  totalApproved: number
  totalRejected: number
  totalPending: number
}

type PendingRequest = {
  _id: string
  studentName: string
  studentId: string
  busRoute: string
  status: "Pending" | "Approved" | "Rejected"
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [requests, setRequests] = useState<PendingRequest[]>([])

  // --- Fetch initial data once ---
  const fetchStats = async () => {
    const res = await fetch("/api/admin/stats")
    const data = await res.json()
    setStats(data)
  }

  const fetchRequests = async () => {
    const res = await fetch("/api/admin/requests")
    const data = await res.json()
    setRequests(data)
  }

  useEffect(() => {
    fetchStats()
    fetchRequests()
  }, [])

  // --- Setup Socket.IO once ---
  useEffect(() => {
    const socket = io({ path: "/api/socket" })

    socket.on("connect", () => {
      console.log("✅ Connected to socket:", socket.id)
    })

    socket.on("newRequest", (newRequest: PendingRequest) => {
      console.log("📥 New request:", newRequest)
      setRequests((prev) => [newRequest, ...prev]) // prepend new request
      setStats((prev) =>
        prev
          ? { ...prev, totalRequests: prev.totalRequests + 1, totalPending: prev.totalPending + 1 }
          : prev
      )
    })

    socket.on("requestApproved", ({ _id }: { _id: string }) => {
      console.log("✅ Request approved:", _id)
      setRequests((prev) => prev.filter((r) => r._id !== _id))
      setStats((prev) =>
        prev
          ? {
              ...prev,
              totalApproved: prev.totalApproved + 1,
              totalPending: prev.totalPending - 1,
            }
          : prev
      )
    })

    socket.on("requestRejected", ({ _id }: { _id: string }) => {
      console.log("❌ Request rejected:", _id)
      setRequests((prev) => prev.filter((r) => r._id !== _id))
      setStats((prev) =>
        prev
          ? {
              ...prev,
              totalRejected: prev.totalRejected + 1,
              totalPending: prev.totalPending - 1,
            }
          : prev
      )
    })

    socket.on("disconnect", () => {
      console.log("🔌 Disconnected from socket")
    })

    return () => {
      socket.disconnect()
    }
  }, [])

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Admin Dashboard</h1>

      {/* --- Stats Section --- */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Total Requests</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl">{stats.totalRequests}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Approved</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl text-green-600">{stats.totalApproved}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Rejected</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl text-red-600">{stats.totalRejected}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pending</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl text-yellow-600">{stats.totalPending}</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* --- Requests Table --- */}
      <Card>
        <CardHeader>
          <CardTitle>Pending Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student Name</TableHead>
                <TableHead>Student ID</TableHead>
                <TableHead>Bus Route</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.map((req) => (
                <TableRow key={req._id}>
                  <TableCell>{req.studentName}</TableCell>
                  <TableCell>{req.studentId}</TableCell>
                  <TableCell>{req.busRoute}</TableCell>
                  <TableCell>{req.status}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
