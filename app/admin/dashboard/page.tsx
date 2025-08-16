"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { AdminHeader } from "@/components/admin/admin-header"
import { RequestCard } from "@/components/admin/request-card"
import { Card, CardContent } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Clock, CheckCircle } from "lucide-react"
import AdminStats from "@/components/admin/admin-stats"
import ISBNSearch from "@/components/admin/isbn-search"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

interface PendingRequest {
  _id: string
  studentId: string
  isbn: string
  bookInfo: {
    title: string
    author: string
    publisher?: string
    coverImage?: string
    description?: string
  }
  requestDate: string
  status: string
  student: {
    name: string
    email: string
    course: string
    studentId: string
    year: number
    semester: number
  }
}

interface AdminStatsType {
  totalPending: number
  totalApproved: number
  totalRejected: number
  totalBooks: number
}

interface IssuedBook {
  _id: string;
  issueDate: string;
  dueDate: string;
  status: string;
  bookDetails: {
    title: string;
    author: string;
    isbn: string;
    coverImage?: string;
  };
}

export default function AdminDashboard() {
  const [requests, setRequests] = useState<PendingRequest[]>([])
  const [stats, setStats] = useState<AdminStatsType | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const router = useRouter()
  const [studentId, setStudentId] = useState("");
  const [issuedBooks, setIssuedBooks] = useState<IssuedBook[]>([]);
  const [searchError, setSearchError] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [isReturningBookId, setIsReturningBookId] = useState<string | null>(null);

  const fetchRequests = async () => {
    try {
      const response = await fetch("/api/admin/requests")
      if (response.status === 401 || response.status === 403) {
        router.push("/login")
        return
      }

      const data = await response.json()
      if (response.ok) {
        setRequests(data.requests)
      } else {
        setError(data.error || "Failed to fetch requests")
      }
    } catch (error) {
      setError("Network error. Please try again.")
    }
  }

  const fetchStats = async () => {
    try {
      const response = await fetch("/api/admin/stats")
      if (response.ok) {
        const data = await response.json()
        setStats(data.stats)
      }
    } catch (error) {
      console.error("Failed to fetch stats:", error)
    }
  }

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true)
      await Promise.all([fetchRequests(), fetchStats()])
      setIsLoading(false)
    }
    loadData()
  }, [])

  const handleRequestUpdate = () => {
    fetchRequests()
    fetchStats()
  }

  const handleSearchStudent = async () => {
    if (!studentId) {
      setSearchError("Please enter a student ID.");
      return;
    }
    setSearchError("");
    setIsSearching(true);
    try {
      const response = await fetch(`/api/admin/student-books?studentId=${studentId}`);
      if (response.ok) {
        const data = await response.json();
        setIssuedBooks(data.issuedBooks);
      } else {
        const data = await response.json();
        setSearchError(data.error || "Failed to fetch student's books.");
        setIssuedBooks([]);
      }
    } catch (error) {
      setSearchError("Network error. Please try again.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleReturnBook = async (issuedBookId: string) => {
    setIsReturningBookId(issuedBookId); // Set the ID of the book being returned
    try {
      const response = await fetch('/api/admin/books/return', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ issuedBookId }),
      });
      if (response.ok) {
        handleSearchStudent();
      } else {
        const data = await response.json();
        alert(data.error || "Failed to return book.");
      }
    } catch (error) {
      alert("Network error. Please try again.");
    } finally {
      setIsReturningBookId(null); // Reset the state
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50">
        <AdminHeader />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-red-600" />
            <p className="text-gray-600">Loading admin dashboard...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50">
      <AdminHeader />

      <main className="container mx-auto px-4 py-8 max-w-7xl">
        {stats && <AdminStats stats={stats} />}

        <div className="mt-8">
          <ISBNSearch />
        </div>

        <div className="mt-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Return Books</h2>
          <div className="flex gap-4 mb-4">
            <Input
              type="text"
              placeholder="Enter Student ID"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="max-w-xs"
            />
            <Button onClick={handleSearchStudent} disabled={isSearching}>
              {isSearching ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Search
            </Button>
          </div>
          {searchError && <p className="text-red-500">{searchError}</p>}
          {issuedBooks.length > 0 && (
            <div className="grid gap-6 mt-4">
              {issuedBooks.map((book) => (
                <Card key={book._id}>
                  <CardContent className="p-4 flex justify-between items-center">
                    <div>
                      <p className="font-semibold">{book.bookDetails.title}</p>
                      <p className="text-sm text-gray-600">Due: {new Date(book.dueDate).toLocaleDateString()}</p>
                    </div>
                    <Button
                      onClick={() => handleReturnBook(book._id)}
                      variant="destructive"
                      size="sm"
                      disabled={isReturningBookId === book._id}
                    >
                      {isReturningBookId === book._id ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : null}
                      Return
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div className="mt-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-red-100 rounded-lg">
              <Clock className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Pending Book Requests</h2>
              <p className="text-gray-600">Review and approve student book requests</p>
            </div>
          </div>

          {error && (
            <Alert className="mb-6 bg-red-50 border-red-200">
              <AlertDescription className="text-red-800">{error}</AlertDescription>
            </Alert>
          )}

          {requests.length === 0 ? (
            <Card className="bg-white/80 backdrop-blur-sm border-red-100">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <div className="p-4 bg-red-100 rounded-full mb-4">
                  <CheckCircle className="w-8 h-8 text-red-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">All Caught Up!</h3>
                <p className="text-gray-600 text-center">No pending book requests at the moment.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6">
              {requests.map((request) => (
                <RequestCard key={request._id} request={request} onUpdate={handleRequestUpdate} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}