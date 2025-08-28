"use client"

import type React from "react"

import { useAuth } from "@/context/AuthContext"
import type { UserRole } from "@/types/auth"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

interface ProtectedRouteProps {
  children: React.ReactNode
  allowedRoles?: UserRole[]
  requireEmailVerification?: boolean
}

export function ProtectedRoute({ children, allowedRoles, requireEmailVerification = false }: ProtectedRouteProps) {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push("/")
        return
      }

      if (allowedRoles && !allowedRoles.includes(user.role)) {
        router.push("/")
        return
      }

      if (requireEmailVerification && !user.emailVerified && user.role !== "admin") {
        router.push("/verify-email")
        return
      }
    }
  }, [user, loading, allowedRoles, requireEmailVerification, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return null
  }

  if (requireEmailVerification && !user.emailVerified && user.role !== "admin") {
    return null
  }

  return <>{children}</>
}
