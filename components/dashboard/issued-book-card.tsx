import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ReturnBookButton } from "./return-book-button"
import { Calendar, Clock, User, BookOpen } from "lucide-react"
import { calculateDaysLeft, formatDate, getDaysLeftStatus } from "@/lib/utils/date"

interface IssuedBookCardProps {
  book: {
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
  onReturn?: () => void
}

export function IssuedBookCard({ book, onReturn }: IssuedBookCardProps) {
  const daysLeft = calculateDaysLeft(new Date(book.dueDate))
  const status = getDaysLeftStatus(daysLeft)

  const statusColors = {
    success: "bg-green-100 text-green-800 border-green-200",
    warning: "bg-yellow-100 text-yellow-800 border-yellow-200",
    danger: "bg-red-100 text-red-800 border-red-200",
  }

  const statusText = {
    success: `${daysLeft} days left`,
    warning: `${daysLeft} days left`,
    danger: daysLeft < 0 ? `${Math.abs(daysLeft)} days overdue` : `Due today`,
  }

  return (
    <Card className="hover:shadow-lg transition-shadow duration-200">
      <CardContent className="p-6">
        <div className="flex gap-4">
          {/* Book Cover */}
          <div className="flex-shrink-0">
            {book.bookDetails.coverImage ? (
              <img
                src={book.bookDetails.coverImage || "/placeholder.svg"}
                alt={book.bookDetails.title}
                className="w-16 h-20 object-cover rounded-md shadow-sm"
              />
            ) : (
              <div className="w-16 h-20 bg-gradient-to-br from-blue-100 to-blue-200 rounded-md flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-blue-600" />
              </div>
            )}
          </div>

          {/* Book Details */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between mb-2">
              <h3 className="font-semibold text-lg text-gray-900 truncate">{book.bookDetails.title}</h3>
              <Badge className={`ml-2 ${statusColors[status]}`}>{statusText[status]}</Badge>
            </div>

            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4" />
                <span>{book.bookDetails.author}</span>
              </div>

              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                <span>ISBN: {book.bookDetails.isbn}</span>
              </div>

              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span>Issued: {formatDate(new Date(book.issueDate))}</span>
              </div>

              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>Due: {formatDate(new Date(book.dueDate))}</span>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <ReturnBookButton
                issuedBookId={book._id}
                bookTitle={book.bookDetails.title}
                onReturn={() => onReturn?.()}
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
