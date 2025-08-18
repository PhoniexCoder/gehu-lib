"use client"

import { useEffect, useState } from "react"
import { AdminHeader } from "@/components/admin/admin-header"
import { Card, CardContent } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2 } from "lucide-react"
import AdminStats from "@/components/admin/admin-stats"
import ISBNSearch from "@/components/admin/isbn-search"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

interface AdminStatsType {
  totalIssued: number
  totalBooks: number
  todayIssued: number
  issuanceTrend: Array<{ date: string; count: number }>
  recentIssues: Array<{
    _id: string
    issueDate: string
    student: { name: string; studentId: string }
    book: { title: string; isbn: string }
  }>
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

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStatsType | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  
  // State for the restored student search functionality
  const [studentId, setStudentId] = useState("")
  const [issuedBooks, setIssuedBooks] = useState<IssuedBook[]>([])
  const [searchError, setSearchError] = useState("")
  const [isSearching, setIsSearching] = useState(false)
  const [isReturningBookId, setIsReturningBookId] = useState<string | null>(null)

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
      await fetchStats() // Only fetches stats on initial load
      setIsLoading(false)
    }
    loadData()
  }, [])

  // Restored function to search for a student's books
  const handleSearchStudent = async () => {
    if (!studentId) {
      setSearchError("Please enter a student ID.")
      return
    }
    setSearchError("")
    setIsSearching(true)
    setIssuedBooks([]) // Clear previous results
    try {
      const response = await fetch(`/api/admin/student-books?studentId=${studentId}`)
      if (response.ok) {
        const data = await response.json()
        setIssuedBooks(data.issuedBooks)
      } else {
        const data = await response.json()
        setSearchError(data.error || "Failed to fetch student's books.")
      }
    } catch (error) {
      setSearchError("Network error. Please try again.")
    } finally {
      setIsSearching(false)
    }
  }

  const handleReturnBook = async (issuedBookId: string) => {
    setIsReturningBookId(issuedBookId)
    try {
      const response = await fetch("/api/admin/books/return", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ issuedBookId }),
      })
      if (response.ok) {
        // Refreshes the current student's book list and stats after a return
        handleSearchStudent()
        fetchStats()
      } else {
        const data = await response.json()
        alert(data.error || "Failed to return book.")
      }
    } catch (error) {
      alert("Network error. Please try again.")
    } finally {
      setIsReturningBookId(null)
    }
  }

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

        {/* Return Books Section */}
        <div className="mt-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Return Books</h2>
          <div className="flex gap-4 mb-4 items-start">
            <Input
              type="text"
              placeholder="Enter Student ID to find books"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="max-w-xs bg-white"
            />
            <Button onClick={handleSearchStudent} disabled={isSearching}>
              {isSearching ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Search
            </Button>
          </div>
          {searchError && <p className="text-red-500 mt-2">{searchError}</p>}
          
          {/* Display search results */}
          <div className="grid gap-4 mt-4">
            {issuedBooks.map((book) => (
              <Card key={book._id} className="bg-white/80">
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
                    {isReturningBookId === book._id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Return
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Recent Issued Books Section */}
        {stats && (
          <div className="mt-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Recent Issued Books (Last 50)</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 max-h-[600px] overflow-y-auto">
              {stats.recentIssues.map((issue) => (
                <div 
                  key={issue._id} 
                  className="flex justify-between items-center p-3 bg-white/90 hover:bg-white transition-colors rounded-lg border border-gray-100 shadow-sm"
                >
                  <div>
                    <p className="font-medium">{issue.book.title}</p>
                    <p className="text-gray-500">{issue.student.name} ({issue.student.studentId})</p>
                  </div>
                  <time className="text-gray-500 text-xs">
                    {new Date(issue.issueDate).toLocaleDateString()}
                  </time>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
