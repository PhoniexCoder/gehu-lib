"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, Clock, BookOpen, RotateCcw } from "lucide-react"
import { calculateDaysLeft, formatDate } from "@/lib/utils/date"
import { useState } from "react"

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

interface ModernBookCardProps {
  book: IssuedBook
  onReturn?: () => void
}

export function ModernBookCard({ book, onReturn }: ModernBookCardProps) {
  const [isReturning, setIsReturning] = useState(false)
  const daysLeft = calculateDaysLeft(book.dueDate)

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

  const handleReturn = async () => {
    setIsReturning(true)
    try {
      const response = await fetch("/api/books/return", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ issuedBookId: book._id }),
      })

      if (response.ok) {
        onReturn?.()
      }
    } catch (error) {
      console.error("Return error:", error)
    } finally {
      setIsReturning(false)
    }
  }

  return (
    <Card className="book-card-hover border-slate-200/60 overflow-hidden">
      <CardContent className="p-0">
        <div className="flex flex-col sm:flex-row">
          <div className="w-full h-32 sm:w-24 sm:h-32 bg-gradient-to-br from-emerald-600 to-emerald-700 flex items-center justify-center relative overflow-hidden">
            {book.bookDetails.coverImage ? (
              <img
                src={book.bookDetails.coverImage || "/placeholder.svg"}
                alt={book.bookDetails.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <BookOpen className="w-8 h-8 text-white/80" />
            )}
            <div className={`absolute top-2 right-2 w-3 h-3 rounded-full ${getStatusColor()}`}></div>
          </div>

          <div className="flex-1 p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-3 gap-2 sm:gap-0">
              <div className="flex-1 min-w-0">
                <h3 className="font-serif font-bold text-base sm:text-lg text-slate-800 line-clamp-2 sm:truncate mb-1">
                  {book.bookDetails.title}
                </h3>
                <p className="text-slate-600 text-sm mb-2">by {book.bookDetails.author}</p>
                <p className="text-xs text-slate-500 font-mono">ISBN: {book.bookDetails.isbn}</p>
              </div>

              <Badge
                variant="secondary"
                className={`${getStatusColor()} text-white border-0 font-medium text-xs sm:text-sm self-start sm:self-auto`}
              >
                {getStatusText()}
              </Badge>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0">
              <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4 text-xs sm:text-sm text-slate-500 space-y-1 sm:space-y-0">
                <div className="flex items-center space-x-1">
                  <Calendar className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span>Issued: {formatDate(book.issueDate)}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Clock className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span>Due: {formatDate(book.dueDate)}</span>
                </div>
              </div>

              {onReturn && (
                <Button
                  onClick={handleReturn}
                  disabled={isReturning}
                  size="sm"
                  variant="outline"
                  className="border-emerald-300 text-emerald-700 hover:bg-emerald-50 transition-colors bg-transparent w-full sm:w-auto"
                >
                  <RotateCcw className="w-4 h-4 mr-1" />
                  {isReturning ? "Returning..." : "Return"}
                </Button>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
