"use client"

import type React from "react"

import { useAuth } from "@/context/AuthContext"
import type { UserRole } from "@/types/auth"
import { hasRole, isEmailVerified } from "@/lib/auth-utils"

interface RoleGuardProps {
  children: React.ReactNode
  allowedRoles: UserRole[]
  fallback?: React.ReactNode
  requireEmailVerification?: boolean
}

export function RoleGuard({
  children,
  allowedRoles,
  fallback = null,
  requireEmailVerification = false,
}: RoleGuardProps) {
  const { user } = useAuth()

  if (!user) {
    return <>{fallback}</>
  }

  if (!hasRole(user, allowedRoles)) {
    return <>{fallback}</>
  }

  if (requireEmailVerification && !isEmailVerified(user)) {
    return <>{fallback}</>
  }

  return <>{children}</>
}
