"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useAuth } from "@/context/AuthContext"
import { sendEmailVerification } from "firebase/auth"
import { auth } from "@/firebase/config"
import { Mail, RefreshCw } from "lucide-react"

export default function VerifyEmailPage() {
  const { user, logout } = useAuth()
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")
  const router = useRouter()

  useEffect(() => {
    if (!user) {
      router.push("/")
      return
    }

    if (user.emailVerified) {
      router.push(`/dashboard/${user.role}`)
      return
    }
  }, [user, router])

  const handleResendVerification = async () => {
    if (!auth.currentUser) return

    setLoading(true)
    setMessage("")

    try {
      await sendEmailVerification(auth.currentUser)
      setMessage("Verification email sent! Please check your inbox.")
    } catch (error: any) {
      setMessage("Failed to send verification email. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await logout()
    router.push("/")
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
              <Mail className="w-8 h-8 text-blue-600" />
            </div>
            <CardTitle className="text-2xl">Verify Your Email</CardTitle>
            <CardDescription>
              We've sent a verification email to <strong>{user.email}</strong>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {message && (
              <Alert>
                <AlertDescription>{message}</AlertDescription>
              </Alert>
            )}

            <div className="text-center text-sm text-muted-foreground">
              <p>Please check your email and click the verification link to activate your account.</p>
              <p className="mt-2">After verifying, refresh this page to continue.</p>
            </div>

            <div className="space-y-2">
              <Button onClick={() => window.location.reload()} className="w-full" variant="outline">
                <RefreshCw className="w-4 h-4 mr-2" />
                I've verified my email
              </Button>

              <Button
                onClick={handleResendVerification}
                className="w-full bg-transparent"
                variant="outline"
                disabled={loading}
              >
                {loading ? "Sending..." : "Resend verification email"}
              </Button>

              <Button onClick={handleLogout} className="w-full" variant="ghost">
                Sign out
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
