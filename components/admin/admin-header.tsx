"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { LogOut, Shield, Menu, X } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

export function AdminHeader() {
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [error, setError] = useState("")
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const router = useRouter()

  const handleLogout = async () => {
    setIsLoggingOut(true)
    setError("")

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include"
      })

      if (response.ok) {
        router.push("/login")
      } else {
        setError("Logout failed. Please try again.")
      }
    } catch (error) {
      setError("Network error. Please try again.")
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <header className="bg-white/90 backdrop-blur-md border-b border-red-100 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Title */}
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 rounded-lg">
              <Shield className="w-6 h-6 text-red-600" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-xl font-bold text-gray-900">Library Admin</h1>
              <p className="text-sm text-gray-600">Management Dashboard</p>
            </div>
            <div className="sm:hidden">
              <h1 className="text-lg font-bold text-gray-900">Admin</h1>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-4">
            <div className="flex items-center gap-3 px-4 py-2 bg-red-50 rounded-lg">
              <Avatar className="w-8 h-8">
                <AvatarFallback className="bg-red-200 text-red-800 text-sm font-semibold">AD</AvatarFallback>
              </Avatar>
              <div className="text-sm">
                <p className="font-semibold text-gray-900">Administrator</p>
                <p className="text-gray-600">System Admin</p>
              </div>
            </div>

            <Button
              onClick={handleLogout}
              disabled={isLoggingOut}
              variant="outline"
              className="border-red-200 text-red-700 hover:bg-red-50 bg-transparent"
            >
              {isLoggingOut ? (
                <>
                  <div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin mr-2" />
                  Signing out...
                </>
              ) : (
                <>
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </>
              )}
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-gray-600"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-red-100 py-4">
            <div className="flex items-center gap-3 px-4 py-3 bg-red-50 rounded-lg mb-4">
              <Avatar className="w-10 h-10">
                <AvatarFallback className="bg-red-200 text-red-800 font-semibold">AD</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-gray-900">Administrator</p>
                <p className="text-sm text-gray-600">System Admin</p>
              </div>
            </div>

            <Button
              onClick={handleLogout}
              disabled={isLoggingOut}
              variant="outline"
              className="w-full border-red-200 text-red-700 hover:bg-red-50 bg-transparent"
            >
              {isLoggingOut ? (
                <>
                  <div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin mr-2" />
                  Signing out...
                </>
              ) : (
                <>
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </>
              )}
            </Button>
          </div>
        )}
      </div>

      {error && (
        <div className="container mx-auto px-4 pb-4">
          <Alert className="bg-red-50 border-red-200">
            <AlertDescription className="text-red-800">{error}</AlertDescription>
          </Alert>
        </div>
      )}
    </header>
  )
}
