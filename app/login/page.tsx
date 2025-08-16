"use client"

import { useState } from "react"
import { LoginForm } from "@/components/auth/login-form"
import { RegisterForm } from "@/components/auth/register-form"
import { AdminLoginForm } from "@/components/auth/admin-login-form"
import { Button } from "@/components/ui/button"

export default function LoginPage() {
  const [currentForm, setCurrentForm] = useState<"login" | "register" | "admin">("login")

  const renderForm = () => {
    switch (currentForm) {
      case "login":
        return <LoginForm />
      case "register":
        return <RegisterForm />
      case "admin":
        return <AdminLoginForm />
      default:
        return <LoginForm />
    }
  }

  const renderSwitchButtons = () => {
    if (currentForm === "admin") {
      return (
        <div className="mt-6 text-center">
          <p className="text-white/80">Back to student portal?</p>
          <Button
            variant="link"
            onClick={() => setCurrentForm("login")}
            className="text-white hover:text-white/80 p-0 h-auto font-normal"
          >
            Student Login
          </Button>
        </div>
      )
    }

    return (
      <div className="mt-6 space-y-4">
        <div className="text-center">
          <p className="text-white/80">
            {currentForm === "login" ? "Don't have an account?" : "Already have an account?"}
          </p>
          <Button
            variant="link"
            onClick={() => setCurrentForm(currentForm === "login" ? "register" : "login")}
            className="text-white hover:text-white/80 p-0 h-auto font-normal"
          >
            {currentForm === "login" ? "Create one here" : "Sign in here"}
          </Button>
        </div>

        <div className="text-center border-t border-white/20 pt-4">
          <p className="text-white/60 text-sm mb-2">Administrative Access</p>
          <Button
            variant="outline"
            onClick={() => setCurrentForm("admin")}
            className="bg-white/10 border-white/20 text-white hover:bg-white/20 hover:text-white"
          >
            Admin Login
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4">
      {/* Video Background */}
      <video autoPlay muted loop className="absolute inset-0 w-full h-full object-cover z-0">
        <source
          src="/bg.mp4?height=1080&width=1920&query=library books floating in space with soft lighting"
          type="video/mp4"
        />
        {/* Fallback background */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900" />
      </video>

      {/* Overlay */}
      <div className="absolute inset-0 bg-black/40 z-10" />

      {/* Content */}
      <div className="relative z-20 w-full max-w-md">
        {renderForm()}
        {renderSwitchButtons()}
      </div>
    </div>
  )
}
