"use client"

import { useAuth } from "@/context/AuthContext"
import type { UserRole } from "@/types/auth"
import { hasRole, isEmailVerified, canAccessDashboard } from "@/lib/auth-utils"

export function useRoleAccess() {
  const { user } = useAuth()

  const checkRole = (allowedRoles: UserRole[]) => {
    return hasRole(user, allowedRoles)
  }

  const checkDashboardAccess = (requiredRole: UserRole) => {
    return canAccessDashboard(user, requiredRole)
  }

  const checkEmailVerification = () => {
    return isEmailVerified(user)
  }

  return {
    user,
    checkRole,
    checkDashboardAccess,
    checkEmailVerification,
    isAdmin: user?.role === "admin",
    isOperation: user?.role === "operation",
    isFinance: user?.role === "finance",
  }
}
