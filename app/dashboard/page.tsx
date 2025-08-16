"use client"

import { useEffect, useState } from "react"
import { io } from "socket.io-client" // NEW IMPORT
import { ModernDashboardHeader } from "@/components/dashboard/modern-dashboard-header"
import { ModernBookCard } from "@/components/dashboard/modern-book-card"
import { FloatingScannerButton } from "@/components/scanner/floating-scanner-button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, BookOpen, Plus, TrendingUp, Clock, CheckCircle, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

interface Student {
  name: string
  email: string
  studentId: string
  course: string
  year: number
  semester: number
}

interface IssuedBook {
  _id: string
  issueDate: string
  dueDate: string
  status: string
  bookDetails: {
    title: string
    author: string
    isbn: string
    coverImage?: string
  }
}

interface PendingRequest {
  _id: string
  isbn: string
  requestDate: string
  status: string
  bookInfo: {
    title: string
    author: string
    coverImage?: string
  }
}

export default function DashboardPage() {
  const [student, setStudent] = useState<Student | null>(null)
  const [issuedBooks, setIssuedBooks] = useState<IssuedBook[]>([])
  const [pendingRequests, setPendingRequests] = useState<PendingRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const fetchData = async () => {
    try {
      const [profileResponse, booksResponse, requestsResponse] = await Promise.all([
        fetch("/api/student/profile"),
        fetch("/api/student/issued-books"),
        fetch("/api/student/pending-requests"),
      ])

      if (!profileResponse.ok) throw new Error("Failed to fetch profile")
      if (!booksResponse.ok) throw new Error("Failed to fetch books")
      if (!requestsResponse.ok) throw new Error("Failed to fetch requests")

      const [profileData, booksData, requestsData] = await Promise.all([
        profileResponse.json(),
        booksResponse.json(),
        requestsResponse.json(),
      ])

      setStudent(profileData.student)
      setIssuedBooks(booksData.issuedBooks)

      console.log("Raw requests data:", requestsData.requests)
      const pendingOnly = requestsData.requests.filter((req: PendingRequest) => {
        console.log("Request status:", req.status, "Type:", typeof req.status)
        return req.status === "pending"
      })
      console.log("Filtered pending requests:", pendingOnly)
      setPendingRequests(pendingOnly)
    } catch (error) {
      setError("Failed to load dashboard data")
      console.error("Dashboard error:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()

    // Socket.IO client setup
    const socket = io({
      path: "/api/socket", // Custom path for Socket.IO
    })

    socket.on("connect", () => {
      console.log("Connected to Socket.IO server from student dashboard:", socket.id)
    })

    socket.on("newRequest", (newRequest) => {
      console.log("New request received via Socket.IO on student dashboard:", newRequest)
      fetchData() // Re-fetch all data
    })

    socket.on("requestApproved", (data) => {
      console.log("Request approved via Socket.IO on student dashboard:", data)
      // Check if the approved request belongs to this student
      if (student && data.studentId === student.studentId) {
        fetchData() // Re-fetch all data
      }
    })

    socket.on("requestRejected", (data) => {
      console.log("Request rejected via Socket.IO on student dashboard:", data)
      // Check if the rejected request belongs to this student
      if (student && data.studentId === student.studentId) {
        fetchData() // Re-fetch all data
      }
    })

    socket.on("disconnect", () => {
      console.log("Disconnected from Socket.IO server from student dashboard")
    })

    return () => {
      socket.disconnect() // Clean up on unmount
    }
  }, [student]) // Re-run effect if student changes (though it shouldn't after initial load)

  const handleBookRequested = () => {
    fetchData()
  }

  const handleBookReturned = () => {
    fetchData()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center glass-card p-8 rounded-2xl">
          <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-emerald-600" />
          <p className="text-slate-600 font-medium">Loading your academic dashboard...</p>
        </div>
      </div>
    )
  }

  if (error || !student) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <Alert className="max-w-md glass-card border-red-200">
          <AlertDescription className="text-slate-700">{error || "Failed to load dashboard"}</AlertDescription>
        </Alert>
      </div>
    )
  }

  const totalActiveBooks = issuedBooks.length + pendingRequests.length
  const canRequestMore = totalActiveBooks < 5
  const overdueBooks = issuedBooks.filter((book) => new Date(book.dueDate) < new Date()).length
  const dueSoonBooks = issuedBooks.filter((book) => {
    const daysLeft = Math.ceil((new Date(book.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
    return daysLeft <= 7 && daysLeft >= 0
  }).length

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        <ModernDashboardHeader student={student} />

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 lg:gap-8">
          {/* Main Content */}
          <div className="xl:col-span-3 space-y-6 lg:space-y-8">
            {/* Quick Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              <Card className="glass-card border-slate-200/60">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-600">Books Issued</p>
                      <p className="text-2xl sm:text-3xl font-serif font-bold text-slate-800">{issuedBooks.length}</p>
                      <p className="text-xs text-slate-500">active books</p>
                    </div>
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                      <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card border-slate-200/60">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-600">Pending Requests</p>
                      <p className="text-2xl sm:text-3xl font-serif font-bold text-orange-600">
                        {pendingRequests.length}
                      </p>
                      <p className="text-xs text-slate-500">awaiting approval</p>
                    </div>
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                      <Clock className="w-5 h-5 sm:w-6 sm:h-6 text-orange-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card border-slate-200/60">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-600">Due Soon</p>
                      <p className="text-2xl sm:text-3xl font-serif font-bold text-amber-600">{dueSoonBooks}</p>
                      <p className="text-xs text-slate-500">within 7 days</p>
                    </div>
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                      <AlertCircle className="w-5 h-5 sm:w-6 sm:h-6 text-amber-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card border-slate-200/60">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-600">Available Slots</p>
                      <p className="text-2xl sm:text-3xl font-serif font-bold text-emerald-600">
                        {5 - totalActiveBooks}
                      </p>
                      <p className="text-xs text-slate-500">ready to use</p>
                    </div>
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {pendingRequests.length > 0 ? (
              <Card className="glass-card border-orange-200/60">
                <CardHeader className="p-4 sm:p-6 pb-4">
                  <CardTitle className="text-xl sm:text-2xl font-serif font-bold text-slate-800 flex items-center gap-3">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 bg-orange-600 rounded-lg flex items-center justify-center">
                      <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                    </div>
                    Pending Requests ({pendingRequests.length})
                  </CardTitle>
                  <CardDescription className="text-slate-600 mt-2">Books awaiting admin approval</CardDescription>
                </CardHeader>
                <CardContent className="p-4 sm:p-6 pt-0">
                  <div className="space-y-3">
                    {pendingRequests.map((request) => (
                      <div
                        key={request._id}
                        className="flex items-center gap-4 p-4 bg-orange-50 rounded-lg border border-orange-200"
                      >
                        {request.bookInfo.coverImage ? (
                          <img
                            src={request.bookInfo.coverImage || "/placeholder.svg"}
                            alt={request.bookInfo.title}
                            className="w-12 h-16 object-cover rounded"
                          />
                        ) : (
                          <div className="w-12 h-16 bg-orange-100 rounded flex items-center justify-center">
                            <BookOpen className="w-6 h-6 text-orange-600" />
                          </div>
                        )}
                        <div className="flex-1">
                          <h4 className="font-semibold text-slate-900">{request.bookInfo.title}</h4>
                          <p className="text-sm text-slate-600">by {request.bookInfo.author}</p>
                          <p className="text-xs text-slate-500 mt-1">
                            Requested {new Date(request.requestDate).toLocaleDateString()}
                          </p>
                          <p className="text-xs text-orange-600 font-medium">ISBN: {request.isbn}</p>
                        </div>
                        <Badge variant="outline" className="border-orange-300 text-orange-700">
                          {request.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="glass-card border-slate-200/60">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-8 h-8 text-slate-400" />
                  </div>
                  <h3 className="text-lg font-serif font-bold text-slate-800 mb-2">All Caught Up!</h3>
                  <p className="text-slate-600 text-sm">No pending book requests at the moment.</p>
                </CardContent>
              </Card>
            )}

            {/* Issued Books Section */}
            <Card className="glass-card border-slate-200/60">
              <CardHeader className="p-4 sm:p-6 pb-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <CardTitle className="text-xl sm:text-2xl font-serif font-bold text-slate-800 flex items-center gap-3">
                      <div className="w-7 h-7 sm:w-8 sm:h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
                        <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                      </div>
                      My Library Collection
                    </CardTitle>
                    <CardDescription className="text-slate-600 mt-2">
                      Manage your issued books and track return dates
                    </CardDescription>
                  </div>
                  {canRequestMore && (
                    <Button className="emerald-gradient text-white border-0 hover:opacity-90 transition-opacity w-full sm:w-auto">
                      <Plus className="w-4 h-4 mr-2" />
                      Request New Book
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 pt-0">
                {issuedBooks.length === 0 ? (
                  <div className="text-center py-12 sm:py-16">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4 sm:mb-6">
                      <BookOpen className="w-8 h-8 sm:w-10 sm:h-10 text-slate-400" />
                    </div>
                    <h3 className="text-lg sm:text-xl font-serif font-bold text-slate-800 mb-2 sm:mb-3">
                      Your library awaits
                    </h3>
                    <p className="text-slate-600 mb-4 sm:mb-6 max-w-md mx-auto text-sm sm:text-base px-4">
                      Start building your knowledge collection by scanning your first book with the scanner below.
                    </p>
                    <div className="inline-flex items-center space-x-2 text-xs sm:text-sm text-emerald-600 bg-emerald-50 px-3 sm:px-4 py-2 rounded-full">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full scanner-pulse"></div>
                      <span>Scanner ready in bottom right corner</span>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {issuedBooks.map((book) => (
                      <ModernBookCard key={book._id} book={book} />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-4 sm:space-y-6 xl:sticky xl:top-6 xl:self-start">
            {/* Progress Card */}
            <Card className="glass-card border-slate-200/60">
              <CardHeader className="p-4 sm:p-6 pb-4">
                <CardTitle className="text-base sm:text-lg font-serif font-bold text-slate-800">
                  Reading Progress
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 pt-0 space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Total Books</span>
                    <span className="font-semibold text-slate-800">{totalActiveBooks}/5</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2 sm:h-3">
                    <div
                      className="emerald-gradient h-2 sm:h-3 rounded-full transition-all duration-500 ease-out"
                      style={{ width: `${(totalActiveBooks / 5) * 100}%` }}
                    />
                  </div>
                </div>

                {overdueBooks > 0 && (
                  <Alert className="border-red-200 bg-red-50">
                    <AlertDescription className="text-red-700 text-xs sm:text-sm">
                      You have {overdueBooks} overdue book{overdueBooks > 1 ? "s" : ""}. Please return them soon.
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>

            {/* Limit Alert */}
            {!canRequestMore && (
              <Alert className="glass-card border-amber-200 bg-amber-50">
                <TrendingUp className="w-4 h-4 text-amber-600" />
                <AlertDescription className="text-amber-700 text-xs sm:text-sm">
                  You've reached your 5-book limit. Return a book to request a new one.
                </AlertDescription>
              </Alert>
            )}

            {/* Quick Actions */}
            <Card className="glass-card border-slate-200/60">
              <CardHeader className="p-4 sm:p-6 pb-4">
                <CardTitle className="text-base sm:text-lg font-serif font-bold text-slate-800">
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 pt-0 space-y-2 sm:space-y-3">
                <Button
                  variant="outline"
                  className="w-full justify-start border-slate-300 hover:bg-slate-50 bg-transparent text-sm"
                >
                  <BookOpen className="w-4 h-4 mr-2" />
                  Browse Catalog
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start border-slate-300 hover:bg-slate-50 bg-transparent text-sm"
                >
                  <Clock className="w-4 h-4 mr-2" />
                  Renewal History
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start border-slate-300 hover:bg-slate-50 bg-transparent text-sm"
                >
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Reading Stats
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {canRequestMore && <FloatingScannerButton onBookRequested={handleBookRequested} />}
    </div>
  )
}
