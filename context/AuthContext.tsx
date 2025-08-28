"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  signInWithPopup,
  sendEmailVerification,
  updatePassword as firebaseUpdatePassword,
  updateProfile,
} from "firebase/auth"
import type { User, UserRole, AuthContextType } from "@/types/auth"

import { auth, googleProvider, isFirebaseConfigured } from "@/firebase/config"

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Admin credentials
const ADMIN_EMAIL = "admin@yourapp.com"
const ADMIN_PASSWORD = "Admin@123"

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      console.log("[v0] Firebase not configured. Using mock authentication for demo.")
      const mockUser = localStorage.getItem("mock_user")
      if (mockUser) {
        setUser(JSON.parse(mockUser))
      }
      setLoading(false)
      return
    }

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        // Get user role from localStorage or determine based on email
        const storedRole = localStorage.getItem(`user_role_${firebaseUser.uid}`) as UserRole
        const role = firebaseUser.email === ADMIN_EMAIL ? "admin" : storedRole || "operation"

        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email!,
          displayName: firebaseUser.displayName || undefined,
          phoneNumber: firebaseUser.phoneNumber || undefined,
          role,
          emailVerified: firebaseUser.emailVerified,
        })
      } else {
        setUser(null)
      }
      setLoading(false)
    })

    return unsubscribe
  }, [])

  const login = async (email: string, password: string, role?: UserRole) => {
    if (!isFirebaseConfigured || !auth) {
      console.log("[v0] Mock login for:", email, "with role:", role)

      // Simple validation for demo
      if (!email || !password) {
        throw new Error("Email and password are required")
      }

      // Special handling for admin
      if (email === ADMIN_EMAIL && password !== ADMIN_PASSWORD) {
        throw new Error("Invalid admin credentials")
      }

      // Get stored role or determine role
      const storedRole = localStorage.getItem(`mock_user_role_${email}`) as UserRole
      const userRole = email === ADMIN_EMAIL ? "admin" : storedRole || role || "operation"

      // Create mock user
      const mockUser: User = {
        uid: `mock_${email}`,
        email,
        displayName: email.split("@")[0],
        role: userRole,
        emailVerified: true,
      }

      // Store mock user and role
      localStorage.setItem("mock_user", JSON.stringify(mockUser))
      localStorage.setItem(`mock_user_role_${email}`, userRole)

      setUser(mockUser)

      // Redirect to appropriate dashboard
      console.log("[v0] Redirecting to dashboard:", userRole)
      window.location.href = `/dashboard/${userRole}`
      return
    }

    const result = await signInWithEmailAndPassword(auth, email, password)

    // Get stored role or use provided role
    const storedRole = localStorage.getItem(`user_role_${result.user.uid}`) as UserRole
    const userRole = email === ADMIN_EMAIL ? "admin" : storedRole || role || "operation"

    // Store role in localStorage if not already stored
    if (!storedRole && role) {
      localStorage.setItem(`user_role_${result.user.uid}`, role)
    }

    // Redirect to appropriate dashboard
    window.location.href = `/dashboard/${userRole}`
  }

  const loginWithGoogle = async (role?: UserRole) => {
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      console.log("[v0] Mock Google login with role:", role)

      const userRole = role || "operation"
      const mockEmail = "user@gmail.com"

      // Create mock user
      const mockUser: User = {
        uid: `mock_google_${mockEmail}`,
        email: mockEmail,
        displayName: "Google User",
        role: userRole,
        emailVerified: true,
      }

      // Store mock user and role
      localStorage.setItem("mock_user", JSON.stringify(mockUser))
      localStorage.setItem(`mock_user_role_${mockEmail}`, userRole)

      setUser(mockUser)

      // Redirect to appropriate dashboard
      console.log("[v0] Redirecting to dashboard:", userRole)
      window.location.href = `/dashboard/${userRole}`
      return
    }

    const result = await signInWithPopup(auth, googleProvider)

    // Get stored role or use provided role, default to operation
    const storedRole = localStorage.getItem(`user_role_${result.user.uid}`) as UserRole
    const userRole = storedRole || role || "operation"

    // Store role in localStorage if not already stored
    if (!storedRole) {
      localStorage.setItem(`user_role_${result.user.uid}`, userRole)
    }

    // Redirect to appropriate dashboard
    window.location.href = `/dashboard/${userRole}`
  }

  const register = async (email: string, password: string, name: string, phone: string, role: UserRole) => {
    if (!isFirebaseConfigured || !auth) {
      console.log("[v0] Mock registration for:", email, "with role:", role)

      // Disable registration for admin
      if (role === "admin") {
        throw new Error("Registration not allowed for admin")
      }

      // Simple validation for demo
      if (!email || !password || !name) {
        throw new Error("Email, password, and name are required")
      }

      // Store user role for future logins
      localStorage.setItem(`mock_user_role_${email}`, role)

      // Don't auto-login after registration, just store the role
      console.log("[v0] Registration successful. Please login.")
      return
    }

    const result = await createUserWithEmailAndPassword(auth, email, password)

    // Update profile with name
    await updateProfile(result.user, {
      displayName: name,
    })

    // Send email verification
    await sendEmailVerification(result.user)

    // Store role in localStorage
    localStorage.setItem(`user_role_${result.user.uid}`, role)
  }

  const logout = async () => {
    if (!isFirebaseConfigured || !auth) {
      console.log("[v0] Mock logout")
      localStorage.removeItem("mock_user")
      if (user) {
        localStorage.removeItem(`mock_user_role_${user.email}`)
      }
      setUser(null)
      window.location.href = "/"
      return
    }

    await signOut(auth)
    // Clear role from localStorage
    if (user) {
      localStorage.removeItem(`user_role_${user.uid}`)
    }
  }

  const updatePassword = async (newPassword: string) => {
    if (!isFirebaseConfigured || !auth?.currentUser) {
      throw new Error("Firebase is not configured or no user logged in")
    }
    await firebaseUpdatePassword(auth.currentUser, newPassword)
  }

  const value: AuthContextType = {
    user,
    loading,
    login,
    loginWithGoogle,
    register,
    logout,
    updatePassword,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
