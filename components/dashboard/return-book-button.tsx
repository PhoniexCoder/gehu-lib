"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { RotateCcw, Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface ReturnBookButtonProps {
  issuedBookId: string
  bookTitle: string
  onReturn: () => void
}

export function ReturnBookButton({ issuedBookId, bookTitle, onReturn }: ReturnBookButtonProps) {
  const [isReturning, setIsReturning] = useState(false)
  const { toast } = useToast()

  const handleReturn = async () => {
    if (!confirm(`Are you sure you want to return "${bookTitle}"?`)) {
      return
    }

    setIsReturning(true)
    try {
      const response = await fetch("/api/books/return", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ issuedBookId }),
      })

      const data = await response.json()

      if (response.ok) {
        toast({
          title: "Book returned successfully!",
          description: `"${bookTitle}" has been returned.`,
        })
        onReturn()
      } else {
        toast({
          title: "Return failed",
          description: data.error || "Failed to return book.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error returning book:", error)
      toast({
        title: "Error",
        description: "Failed to return book. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsReturning(false)
    }
  }

  return (
    <Button variant="outline" size="sm" onClick={handleReturn} disabled={isReturning} className="bg-transparent">
      {isReturning ? (
        <>
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          Returning...
        </>
      ) : (
        <>
          <RotateCcw className="w-4 h-4 mr-2" />
          Return
        </>
      )}
    </Button>
  )
}
