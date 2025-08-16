"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle, XCircle, User, BookOpen, Calendar, GraduationCap, Loader2 } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

interface RequestCardProps {
  request: {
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
  onUpdate: () => void
}

export function RequestCard({ request, onUpdate }: RequestCardProps) {
  const [isProcessing, setIsProcessing] = useState(false)
  const [showNotes, setShowNotes] = useState(false)
  const [adminNotes, setAdminNotes] = useState("")
  const [error, setError] = useState("")

  const handleApprove = async () => {
    setIsProcessing(true)
    setError("")

    try {
      const response = await fetch(`/api/admin/requests/${request._id}/approve`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ adminNotes }),
      })

      const data = await response.json()

      if (response.ok) {
        onUpdate()
      } else {
        setError(data.error || "Failed to approve request")
      }
    } catch (error) {
      setError("Network error. Please try again.")
    } finally {
      setIsProcessing(false)
    }
  }

  const handleReject = async () => {
    if (!adminNotes.trim()) {
      setError("Please provide a reason for rejection")
      return
    }

    setIsProcessing(true)
    setError("")

    try {
      const response = await fetch(`/api/admin/requests/${request._id}/reject`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ adminNotes }),
      })

      const data = await response.json()

      if (response.ok) {
        onUpdate()
      } else {
        setError(data.error || "Failed to reject request")
      }
    } catch (error) {
      setError("Network error. Please try again.")
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-red-100 hover:shadow-lg transition-all duration-200">
      <CardHeader className="pb-4">
        <div className="flex flex-col lg:flex-row lg:items-start gap-4">
          {/* Book Information */}
          <div className="flex gap-4 flex-1">
            {request.bookInfo.coverImage ? (
              <img
                src={request.bookInfo.coverImage || "/placeholder.svg"}
                alt={request.bookInfo.title}
                className="w-16 h-20 object-cover rounded-lg shadow-sm"
              />
            ) : (
              <div className="w-16 h-20 bg-red-100 rounded-lg flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-red-600" />
              </div>
            )}

            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 text-lg leading-tight mb-1">{request.bookInfo.title}</h3>
              <p className="text-gray-600 mb-2">by {request.bookInfo.author}</p>
              {request.bookInfo.publisher && <p className="text-sm text-gray-500 mb-2">{request.bookInfo.publisher}</p>}
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Calendar className="w-4 h-4" />
                <span>Requested {formatDistanceToNow(new Date(request.requestDate), { addSuffix: true })}</span>
              </div>
            </div>
          </div>

          {/* Student Information */}
          <div className="lg:w-80 bg-red-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <User className="w-4 h-4 text-red-600" />
              <span className="font-semibold text-gray-900">Student Details</span>
            </div>
            <div className="space-y-2 text-sm">
              <div>
                <span className="font-medium text-gray-700">Name:</span>
                <span className="ml-2 text-gray-900">{request.student?.name || "N/A"}</span>
              </div>
              <div>
                <span className="font-medium text-gray-700">ID:</span>
                <span className="ml-2 text-gray-900">{request.student?.studentId || "N/A"}</span>
              </div>
              <div>
                <span className="font-medium text-gray-700">Course:</span>
                <span className="ml-2 text-gray-900">{request.student?.course || "N/A"}</span>
              </div>
              <div className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-red-600" />
                <span className="text-gray-900">
                  Year {request.student?.year || "N/A"}, Semester {request.student?.semester || "N/A"}
                </span>
              </div>
              <div>
                <span className="font-medium text-gray-700">Email:</span>
                <span className="ml-2 text-gray-900 break-all">{request.student?.email || "N/A"}</span>
              </div>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        {error && (
          <Alert className="mb-4 bg-red-50 border-red-200">
            <AlertDescription className="text-red-800">{error}</AlertDescription>
          </Alert>
        )}

        {/* Admin Notes Section */}
        {showNotes && (
          <div className="mb-4 p-4 bg-gray-50 rounded-lg">
            <Label htmlFor={`notes-${request._id}`} className="text-sm font-medium text-gray-700 mb-2 block">
              Admin Notes {!showNotes && <span className="text-red-500">*</span>}
            </Label>
            <Textarea
              id={`notes-${request._id}`}
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="Add notes about this request (required for rejection)..."
              className="min-h-20"
            />
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            onClick={handleApprove}
            disabled={isProcessing}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white"
          >
            {isProcessing ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <CheckCircle className="w-4 h-4 mr-2" />
            )}
            Approve & Issue Book
          </Button>

          <Button
            onClick={() => setShowNotes(!showNotes)}
            variant="outline"
            className="flex-1 border-orange-200 text-orange-700 hover:bg-orange-50"
          >
            {showNotes ? "Hide Notes" : "Add Notes & Reject"}
          </Button>

          {showNotes && (
            <Button
              onClick={handleReject}
              disabled={isProcessing || !adminNotes.trim()}
              variant="destructive"
              className="flex-1"
            >
              {isProcessing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <XCircle className="w-4 h-4 mr-2" />}
              Reject Request
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
