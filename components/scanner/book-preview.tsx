"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { BookOpen, User, Calendar, X, Clock } from "lucide-react"
import type { BookInfo } from "@/lib/utils/book-api"

interface BookPreviewProps {
  book: BookInfo
  onConfirm: () => void
  onCancel: () => void
  isLoading?: boolean
}

export function BookPreview({ book, onConfirm, onCancel, isLoading = false }: BookPreviewProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Request Book Approval</CardTitle>
            <Button variant="ghost" size="sm" onClick={onCancel}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            {/* Book Cover */}
            <div className="flex-shrink-0">
              {book.coverImage ? (
                <img
                  src={book.coverImage || "/placeholder.svg"}
                  alt={book.title}
                  className="w-20 h-28 object-cover rounded-md shadow-sm"
                />
              ) : (
                <div className="w-20 h-28 bg-gradient-to-br from-blue-100 to-blue-200 rounded-md flex items-center justify-center">
                  <BookOpen className="w-8 h-8 text-blue-600" />
                </div>
              )}
            </div>

            {/* Book Details */}
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-lg text-gray-900 mb-2">{book.title}</h3>

              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  <span>{book.author}</span>
                </div>

                {book.publisher && (
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4" />
                    <span>{book.publisher}</span>
                  </div>
                )}

                {book.publishedYear && (
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>{book.publishedYear}</span>
                  </div>
                )}

                <div className="mt-2">
                  <Badge variant="outline">ISBN: {book.isbn}</Badge>
                </div>
              </div>
            </div>
          </div>

          {book.description && (
            <div>
              <h4 className="font-medium text-gray-900 mb-1">Description</h4>
              <p className="text-sm text-gray-600 line-clamp-3">{book.description}</p>
            </div>
          )}

          <div className="bg-orange-50 p-3 rounded-lg border border-orange-200">
            <div className="flex items-center gap-2 mb-1">
              <Clock className="w-4 h-4 text-orange-600" />
              <p className="text-sm font-medium text-orange-800">Approval Required</p>
            </div>
            <p className="text-sm text-orange-700">
              Your request will be reviewed by an admin. Once approved, the book will be issued for 5 months.
            </p>
          </div>

          <div className="flex gap-2">
            <Button onClick={onConfirm} className="flex-1" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Clock className="w-4 h-4 mr-2 animate-pulse" />
                  Submitting Request...
                </>
              ) : (
                <>
                  <Clock className="w-4 h-4 mr-2" />
                  Submit Request
                </>
              )}
            </Button>
            <Button variant="outline" onClick={onCancel} disabled={isLoading}>
              Cancel
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
