"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Search, BookOpen, RotateCcw, Calendar, Clock, User } from "lucide-react"
import { formatDate, calculateDaysLeft } from "@/lib/utils/date"

interface IssuedBookResult {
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
  student: {
    name: string
    email: string
    studentId: string
    course: string
  }
}

export default function ISBNSearch() {
  const [isbn, setIsbn] = useState("")
  const [searchResult, setSearchResult] = useState<IssuedBookResult | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const [isReturning, setIsReturning] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const handleSearch = async () => {
    if (!isbn.trim()) return

    setIsSearching(true)
    setError("")
    setSuccess("")
    setSearchResult(null)

    try {
      const response = await fetch(`/api/admin/search-isbn?isbn=${encodeURIComponent(isbn.trim())}`)
      const data = await response.json()

      if (response.ok) {
        if (data.issuedBook) {
          setSearchResult(data.issuedBook)
        } else {
          setError("No issued book found with this ISBN")
        }
      } else {
        setError(data.error || "Search failed")
      }
    } catch (error) {
      setError("Network error. Please try again.")
    } finally {
      setIsSearching(false)
    }
  }

  const handleReturn = async () => {
    if (!searchResult) return

    setIsReturning(true)
    setError("")

    try {
      const response = await fetch("/api/books/return", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ issuedBookId: searchResult._id }),
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess(`Book "${searchResult.bookDetails.title}" has been successfully returned.`)
        setSearchResult(null)
        setIsbn("")
      } else {
        setError(data.error || "Return failed")
      }
    } catch (error) {
      setError("Network error. Please try again.")
    } finally {
      setIsReturning(false)
    }
  }

  const daysLeft = searchResult ? calculateDaysLeft(searchResult.dueDate) : 0

  const getStatusColor = () => {
    if (daysLeft < 0) return "bg-red-500"
    if (daysLeft <= 7) return "bg-amber-500"
    return "bg-emerald-500"
  }

  const getStatusText = () => {
    if (daysLeft < 0) return `${Math.abs(daysLeft)} days overdue`
    if (daysLeft === 0) return "Due today"
    return `${daysLeft} days left`
  }

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-red-100">
      <CardHeader>
        <CardTitle className="text-xl font-bold text-gray-900 flex items-center gap-3">
          <div className="p-2 bg-red-100 rounded-lg">
            <Search className="w-5 h-5 text-red-600" />
          </div>
          ISBN Search & Return
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex gap-3">
          <Input
            placeholder="Enter ISBN to search for issued books..."
            value={isbn}
            onChange={(e) => setIsbn(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSearch()}
            className="flex-1"
          />
          <Button
            onClick={handleSearch}
            disabled={isSearching || !isbn.trim()}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            <Search className="w-4 h-4 mr-2" />
            {isSearching ? "Searching..." : "Search"}
          </Button>
        </div>

        {error && (
          <Alert className="bg-red-50 border-red-200">
            <AlertDescription className="text-red-800">{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="bg-green-50 border-green-200">
            <AlertDescription className="text-green-800">{success}</AlertDescription>
          </Alert>
        )}

        {searchResult && (
          <Card className="border-gray-200">
            <CardContent className="p-0">
              <div className="flex flex-col sm:flex-row">
                <div className="w-full h-32 sm:w-24 sm:h-32 bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center relative overflow-hidden">
                  {searchResult.bookDetails.coverImage ? (
                    <img
                      src={searchResult.bookDetails.coverImage || "/placeholder.svg"}
                      alt={searchResult.bookDetails.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <BookOpen className="w-8 h-8 text-white/80" />
                  )}
                  <div className={`absolute top-2 right-2 w-3 h-3 rounded-full ${getStatusColor()}`}></div>
                </div>

                <div className="flex-1 p-6">
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-4 gap-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-lg text-gray-900 mb-1">{searchResult.bookDetails.title}</h3>
                      <p className="text-gray-600 text-sm mb-2">by {searchResult.bookDetails.author}</p>
                      <p className="text-xs text-gray-500 font-mono mb-3">ISBN: {searchResult.bookDetails.isbn}</p>
                    </div>

                    <Badge variant="secondary" className={`${getStatusColor()} text-white border-0 font-medium`}>
                      {getStatusText()}
                    </Badge>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4 mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <User className="w-4 h-4 text-gray-600" />
                      <span className="font-semibold text-gray-900">Student Information</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-gray-600">
                      <div>Name: {searchResult.student.name}</div>
                      <div>Student ID: {searchResult.student.studentId}</div>
                      <div>Email: {searchResult.student.email}</div>
                      <div>Course: {searchResult.student.course}</div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4 text-sm text-gray-500 space-y-1 sm:space-y-0">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>Issued: {formatDate(searchResult.issueDate)}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>Due: {formatDate(searchResult.dueDate)}</span>
                      </div>
                    </div>

                    <Button
                      onClick={handleReturn}
                      disabled={isReturning}
                      className="bg-red-600 hover:bg-red-700 text-white"
                    >
                      <RotateCcw className="w-4 h-4 mr-2" />
                      {isReturning ? "Processing Return..." : "Return Book"}
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </CardContent>
    </Card>
  )
}
