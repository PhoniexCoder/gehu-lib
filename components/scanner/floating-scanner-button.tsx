"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { QrCode } from "lucide-react"
import { BarcodeScanner } from "./barcode-scanner"
import { BookPreview } from "./book-preview"
import { fetchBookByISBN, type BookInfo } from "@/lib/utils/book-api"
import { useToast } from "@/hooks/use-toast"

interface FloatingScannerButtonProps {
  onBookRequested?: () => void
}

export function FloatingScannerButton({ onBookRequested }: FloatingScannerButtonProps) {
  const [showScanner, setShowScanner] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [scannedBook, setScannedBook] = useState<BookInfo | null>(null)
  const [isRequesting, setIsRequesting] = useState(false)
  const { toast } = useToast()

  const handleScan = async (isbn: string) => {
    try {
      setShowScanner(false)

      // Fetch book information
      const bookInfo = await fetchBookByISBN(isbn)

      if (bookInfo) {
        setScannedBook(bookInfo)
        setShowPreview(true)
      } else {
        toast({
          title: "Book not found",
          description: "Could not find book information for this ISBN.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error fetching book:", error)
      toast({
        title: "Error",
        description: "Failed to fetch book information. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleConfirmRequest = async () => {
    if (!scannedBook) return

    setIsRequesting(true)
    try {
      const response = await fetch("/api/requests/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          isbn: scannedBook.isbn,
          bookInfo: scannedBook,
        }),
      })

      const data = await response.json()
      console.log("Response status:", response.status) // Added log
      console.log("Response data:", data) // Added log

      if (response.ok) {
        toast({
          title: "Request submitted successfully!",
          description: `Your request for "${scannedBook.title}" is pending admin approval.`,
        })
        setShowPreview(false)
        setScannedBook(null)
        onBookRequested?.()
      } else {
        toast({
          title: "Request failed",
          description: data.error ? data.error : JSON.stringify(data) || "Failed to submit book request.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error requesting book:", error)
      toast({
        title: "Error",
        description: "Failed to submit book request. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsRequesting(false)
    }
  }

  const handleCancelPreview = () => {
    setShowPreview(false)
    setScannedBook(null)
  }

  return (
    <>
      {/* Floating Action Button */}
      <Button
        onClick={() => setShowScanner(true)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full shadow-lg hover:shadow-xl transition-shadow bg-blue-600 hover:bg-blue-700 z-40"
        size="icon"
      >
        <QrCode className="w-6 h-6" />
      </Button>

      {/* Scanner Modal */}
      {showScanner && <BarcodeScanner onScan={handleScan} onClose={() => setShowScanner(false)} />} 

      {/* Book Preview Modal */}
      {showPreview && scannedBook && (
        <BookPreview
          book={scannedBook}
          onConfirm={handleConfirmRequest}
          onCancel={handleCancelPreview}
          isLoading={isRequesting}
        />
      )}
    </>
  )
}