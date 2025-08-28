"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart3, FileText, Receipt, TrendingUp, Clock } from "lucide-react"
import { db, isFirebaseConfigured } from "@/firebase/config"
import { collection, getDocs } from "firebase/firestore"

interface StatusData {
  totalRequests: number
  totalExpenses: number
  pendingRequests: number
  pendingExpenses: number
  totalRequestAmount: number
  totalExpenseAmount: number
}

export function Status() {
  const [statusData, setStatusData] = useState<StatusData>({
    totalRequests: 0,
    totalExpenses: 0,
    pendingRequests: 0,
    pendingExpenses: 0,
    totalRequestAmount: 0,
    totalExpenseAmount: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStatusData()
  }, [])

  const loadStatusData = async () => {
    setLoading(true)
    try {
      if (isFirebaseConfigured && db) {
        // Load from Firestore
        const [requestsSnapshot, expensesSnapshot] = await Promise.all([
          getDocs(collection(db, "requests")),
          getDocs(collection(db, "expenses")),
        ])

        const requests = requestsSnapshot.docs.map((doc) => doc.data())
        const expenses = expensesSnapshot.docs.map((doc) => doc.data())

        setStatusData({
          totalRequests: requests.length,
          totalExpenses: expenses.length,
          pendingRequests: requests.filter((r) => r.status === "pending").length,
          pendingExpenses: expenses.filter((e) => e.status === "pending").length,
          totalRequestAmount: requests.reduce((sum, r) => sum + (r.totalAmount || 0), 0),
          totalExpenseAmount: expenses.reduce((sum, e) => sum + (e.totalAmount || 0), 0),
        })
      } else {
        // Load from localStorage
        const localRequests = JSON.parse(localStorage.getItem("requests") || "[]")
        const localExpenses = JSON.parse(localStorage.getItem("expenses") || "[]")

        setStatusData({
          totalRequests: localRequests.length,
          totalExpenses: localExpenses.length,
          pendingRequests: localRequests.filter((r: any) => r.status === "pending").length,
          pendingExpenses: localExpenses.filter((e: any) => e.status === "pending").length,
          totalRequestAmount: localRequests.reduce((sum: number, r: any) => sum + (r.totalAmount || 0), 0),
          totalExpenseAmount: localExpenses.reduce((sum: number, e: any) => sum + (e.totalAmount || 0), 0),
        })
      }
    } catch (error) {
      console.error("[v0] Error loading status data:", error)
    }
    setLoading(false)
  }

  if (loading) {
    return <div className="text-center py-8">Loading status...</div>
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            Dashboard Status
          </CardTitle>
          <CardDescription>Overview of your requests and expenses</CardDescription>
        </CardHeader>
      </Card>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" />
              Total Requests
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statusData.totalRequests}</div>
            <p className="text-xs text-gray-600 mt-1">${statusData.totalRequestAmount.toFixed(2)} total value</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Receipt className="w-4 h-4 text-green-600" />
              Total Expenses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statusData.totalExpenses}</div>
            <p className="text-xs text-gray-600 mt-1">${statusData.totalExpenseAmount.toFixed(2)} total value</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Clock className="w-4 h-4 text-yellow-600" />
              Pending Items
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statusData.pendingRequests + statusData.pendingExpenses}</div>
            <p className="text-xs text-gray-600 mt-1">
              {statusData.pendingRequests} requests, {statusData.pendingExpenses} expenses
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-purple-600" />
              Total Value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${(statusData.totalRequestAmount + statusData.totalExpenseAmount).toFixed(2)}
            </div>
            <p className="text-xs text-gray-600 mt-1">Combined requests and expenses</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
