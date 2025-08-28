"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/context/AuthContext"
import { DollarSign, FileText, CheckCircle, XCircle, Clock, TrendingUp } from "lucide-react"
import { useState, useEffect } from "react"

interface FinancialRequest {
  id: string
  requestId: string
  clientName: string
  project: string
  totalAmount: number
  status: string
  createdAt: string
  submittedBy: string
  approvedBy?: string
  financiallyApproved?: boolean
  financialApprovedBy?: string
  financialApprovedAt?: string
  financialRejectedBy?: string
  financialRejectedAt?: string
  financialRejectionReason?: string
}

export default function FinancialAdminDashboard() {
  const { user, logout } = useAuth()
  const [approvedRequests, setApprovedRequests] = useState<FinancialRequest[]>([])
  const [expenses, setExpenses] = useState<any[]>([])
  const [stats, setStats] = useState({
    pendingFinancial: 0,
    approvedFinancial: 0,
    totalValue: 0,
    expenseCount: 0,
  })

  useEffect(() => {
    loadFinancialData()
  }, [])

  const loadFinancialData = () => {
    try {
      const requests = JSON.parse(localStorage.getItem("requests") || "[]")
      const expenses = JSON.parse(localStorage.getItem("expenses") || "[]")

      // Get requests approved by operational admin
      const approvedByOpAdmin = requests.filter(
        (req: any) => req.status === "approved" && req.approvedBy === "operational-admin",
      )

      setApprovedRequests(approvedByOpAdmin)
      setExpenses(expenses)

      const pendingFinancial = approvedByOpAdmin.filter((req: any) => !req.financiallyApproved).length
      const approvedFinancial = approvedByOpAdmin.filter((req: any) => req.financiallyApproved).length
      const totalValue = approvedByOpAdmin.reduce((sum: number, req: any) => sum + (req.totalAmount || 0), 0)

      setStats({
        pendingFinancial,
        approvedFinancial,
        totalValue,
        expenseCount: expenses.length,
      })
    } catch (error) {
      console.error("[v0] Error loading financial data:", error)
    }
  }

  const handleFinancialApproval = (requestId: string) => {
    try {
      const requests = JSON.parse(localStorage.getItem("requests") || "[]")
      const updatedRequests = requests.map((req: any) =>
        req.requestId === requestId
          ? {
              ...req,
              financiallyApproved: true,
              financialApprovedBy: "financial-admin",
              financialApprovedAt: new Date().toISOString(),
            }
          : req,
      )
      localStorage.setItem("requests", JSON.stringify(updatedRequests))
      loadFinancialData()
      alert(`Request ${requestId} financially approved!`)
    } catch (error) {
      console.error("[v0] Error approving request financially:", error)
    }
  }

  const handleFinancialReject = (requestId: string) => {
    const reason = prompt("Please provide a reason for financial rejection:")
    if (!reason) return

    try {
      const requests = JSON.parse(localStorage.getItem("requests") || "[]")
      const updatedRequests = requests.map((req: any) =>
        req.requestId === requestId
          ? {
              ...req,
              status: "financially-rejected",
              financialRejectedBy: "financial-admin",
              financialRejectedAt: new Date().toISOString(),
              financialRejectionReason: reason,
            }
          : req,
      )
      localStorage.setItem("requests", JSON.stringify(updatedRequests))
      loadFinancialData()
      alert(`Request ${requestId} financially rejected.`)
    } catch (error) {
      console.error("[v0] Error rejecting request financially:", error)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center gap-3">
              <DollarSign className="w-8 h-8 text-green-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Financial Admin Dashboard</h1>
                <p className="text-gray-600">Welcome back, {user?.displayName || user?.email}</p>
              </div>
            </div>
            <Button onClick={logout} variant="outline">
              Logout
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pending Financial Review</p>
                  <p className="text-3xl font-bold text-orange-600">{stats.pendingFinancial}</p>
                </div>
                <Clock className="w-8 h-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Financially Approved</p>
                  <p className="text-3xl font-bold text-green-600">{stats.approvedFinancial}</p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Value</p>
                  <p className="text-3xl font-bold text-blue-600">${stats.totalValue.toFixed(0)}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Expense Sheets</p>
                  <p className="text-3xl font-bold text-purple-600">{stats.expenseCount}</p>
                </div>
                <FileText className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="w-5 h-5" />
              Requests Pending Financial Approval
            </CardTitle>
            <CardDescription>Review operationally approved requests for financial approval</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {approvedRequests
                .filter((req) => !req.financiallyApproved && req.status !== "financially-rejected")
                .map((request) => (
                  <div key={request.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <Badge variant="outline" className="font-mono">
                          {request.requestId}
                        </Badge>
                        <Badge variant="secondary" className="bg-green-100 text-green-800">
                          Operationally Approved
                        </Badge>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-green-600 border-green-600 hover:bg-green-50 bg-transparent"
                          onClick={() => handleFinancialApproval(request.requestId)}
                        >
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Financial Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-600 border-red-600 hover:bg-red-50 bg-transparent"
                          onClick={() => handleFinancialReject(request.requestId)}
                        >
                          <XCircle className="w-4 h-4 mr-1" />
                          Financial Reject
                        </Button>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="font-medium text-gray-900">{request.clientName}</p>
                        <p className="text-gray-600">{request.project}</p>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">${request.totalAmount?.toFixed(2) || "0.00"}</p>
                        <p className="text-gray-600">Total Amount</p>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{new Date(request.createdAt).toLocaleDateString()}</p>
                        <p className="text-gray-600">Submitted</p>
                      </div>
                    </div>
                  </div>
                ))}

              {approvedRequests.filter((req) => !req.financiallyApproved && req.status !== "financially-rejected")
                .length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <DollarSign className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>No requests pending financial approval</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
