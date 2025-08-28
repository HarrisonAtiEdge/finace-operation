import type { User, UserRole } from "@/types/auth"

export const hasRole = (user: User | null, allowedRoles: UserRole[]): boolean => {
  if (!user) return false
  return allowedRoles.includes(user.role)
}

export const isAdmin = (user: User | null): boolean => {
  return user?.role === "admin"
}

export const isEmailVerified = (user: User | null): boolean => {
  if (!user) return false
  // Admin doesn't need email verification
  if (user.role === "admin") return true
  return user.emailVerified
}

export const canAccessDashboard = (user: User | null, requiredRole: UserRole): boolean => {
  if (!user) return false
  if (user.role !== requiredRole) return false
  if (user.role !== "admin" && !user.emailVerified) return false
  return true
}

export const getRoleDisplayName = (role: UserRole): string => {
  switch (role) {
    case "operation":
      return "Operation"
    case "finance":
      return "Finance"
    case "admin":
      return "Administrator"
    default:
      return "User"
  }
}

export const getRoleColor = (role: UserRole): string => {
  switch (role) {
    case "operation":
      return "blue"
    case "finance":
      return "green"
    case "admin":
      return "red"
    default:
      return "gray"
  }
}
