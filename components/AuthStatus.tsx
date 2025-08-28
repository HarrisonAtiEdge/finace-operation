"use client"

import { useAuth } from "@/context/AuthContext"
import { Badge } from "@/components/ui/badge"
import { getRoleDisplayName, getRoleColor } from "@/lib/auth-utils"
import { Shield, CheckCircle, AlertCircle } from "lucide-react"

export function AuthStatus() {
  const { user } = useAuth()

  if (!user) return null

  const roleColor = getRoleColor(user.role)

  return (
    <div className="flex items-center space-x-2">
      <Badge variant="outline" className={`bg-${roleColor}-50 text-${roleColor}-700 border-${roleColor}-200`}>
        <Shield className="w-3 h-3 mr-1" />
        {getRoleDisplayName(user.role)}
      </Badge>

      {user.role !== "admin" && (
        <Badge variant={user.emailVerified ? "default" : "destructive"}>
          {user.emailVerified ? (
            <>
              <CheckCircle className="w-3 h-3 mr-1" />
              Verified
            </>
          ) : (
            <>
              <AlertCircle className="w-3 h-3 mr-1" />
              Unverified
            </>
          )}
        </Badge>
      )}
    </div>
  )
}
