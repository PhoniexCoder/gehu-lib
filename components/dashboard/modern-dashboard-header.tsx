"use client"

import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { LogOut, User, GraduationCap, Calendar } from "lucide-react"
import { useRouter } from "next/navigation"

interface Student {
  name: string
  email: string
  studentId: string
  course: string
  year: number
  semester: number
}

interface ModernDashboardHeaderProps {
  student: Student
}

export function ModernDashboardHeader({ student }: ModernDashboardHeaderProps) {
  const router = useRouter()

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" })
      router.push("/login")
    } catch (error) {
      console.error("Logout error:", error)
    }
  }

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return "Good Morning"
    if (hour < 17) return "Good Afternoon"
    return "Good Evening"
  }

  return (
    <div className="glass-card rounded-2xl p-4 sm:p-6 lg:p-8 mb-6 lg:mb-8 border border-slate-200/50">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-6">
        <div className="flex items-center space-x-4 sm:space-x-6">
          <div className="relative flex-shrink-0">
            <Avatar className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 ring-4 ring-emerald-100">
              <AvatarFallback className="bg-emerald-600 text-white text-lg sm:text-xl font-serif font-bold">
                {student.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)}
              </AvatarFallback>
            </Avatar>
            <div className="absolute -bottom-1 -right-1 w-5 h-5 sm:w-6 sm:h-6 bg-emerald-500 rounded-full flex items-center justify-center">
              <div className="w-2 h-2 sm:w-3 sm:h-3 bg-white rounded-full"></div>
            </div>
          </div>

          <div className="space-y-1 min-w-0 flex-1">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-serif font-bold text-slate-800 tracking-tight truncate">
              {getGreeting()}, {student.name.split(" ")[0]}
            </h1>
            <p className="text-slate-600 font-medium text-sm sm:text-base">Ready to explore knowledge today?</p>

            <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-6 mt-2 sm:mt-3 space-y-1 sm:space-y-0">
              <div className="flex items-center space-x-2 text-xs sm:text-sm text-slate-500">
                <User className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                <span className="truncate">{student.studentId}</span>
              </div>
              <div className="flex items-center space-x-2 text-xs sm:text-sm text-slate-500">
                <GraduationCap className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                <span className="truncate">{student.course}</span>
              </div>
              <div className="flex items-center space-x-2 text-xs sm:text-sm text-slate-500">
                <Calendar className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                <span className="whitespace-nowrap">
                  Year {student.year}, Sem {student.semester}
                </span>
              </div>
            </div>
          </div>
        </div>

        <Button
          onClick={handleLogout}
          variant="outline"
          className="flex items-center justify-center space-x-2 border-slate-300 hover:bg-slate-50 transition-colors bg-transparent w-full sm:w-auto flex-shrink-0"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </Button>
      </div>
    </div>
  )
}
