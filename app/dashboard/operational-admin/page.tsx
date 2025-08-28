"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/context/AuthContext"
import { UserCheck, FileText, CheckCircle, XCircle, Clock, Users } from "lucide-react"
import { useState, useEffect } from "react"

interface PendingRequest {
  id: string
  requestId: string
  clientName: string
  project: string
  totalAmount: number
  status: string
  createdAt: string
  submittedBy: string
}

export default function OperationalAdminDashboard() {
  const { user, logout } = useAuth()
  const [pendingRequests, setPendingRequests] = useState<PendingRequest[]>([])
  const [stats, setStats] = useState({
    pending: 0,
    approved: 0,
    rejected: 0,
    total: 0,
  })

  useEffect(() => {
    loadPendingRequests()
  }, [])

  const loadPendingRequests = () => {
    try {
      const requests = JSON.parse(localStorage.getItem("requests") || "[]")
      const operationRequests = requests.filter((req: any) => req.submittedBy === "operation")

      setPendingRequests(operationRequests)

      const pending = operationRequests.filter((req: any) => req.status === "pending").length
      const approved = operationRequests.filter((req: any) => req.status === "approved").length
      const rejected = operationRequests.filter((req: any) => req.status === "rejected").length

      setStats({
        pending,
        approved,
        rejected,
        total: operationRequests.length,
      })
    } catch (error) {
      console.error("[v0] Error loading requests:", error)
    }
  }

  const handleApprove = (requestId: string) => {
    try {
      const requests = JSON.parse(localStorage.getItem("requests") || "[]")
      const updatedRequests = requests.map((req: any) =>
        req.requestId === requestId
          ? { ...req, status: "approved", approvedBy: "operational-admin", approvedAt: new Date().toISOString() }
          : req,
      )
      localStorage.setItem("requests", JSON.stringify(updatedRequests))
      loadPendingRequests()
      alert(`Request ${requestId} approved successfully!`)
    } catch (error) {
      console.error("[v0] Error approving request:", error)
    }
  }

  const handleReject = (requestId: string) => {
    const reason = prompt("Please provide a reason for rejection:")
    if (!reason) return

    try {
      const requests = JSON.parse(localStorage.getItem("requests") || "[]")
      const updatedRequests = requests.map((req: any) =>
        req.requestId === requestId
          ? {
              ...req,
              status: "rejected",
              rejectedBy: "operational-admin",
              rejectedAt: new Date().toISOString(),
              rejectionReason: reason,
            }
          : req,
      )
      localStorage.setItem("requests", JSON.stringify(updatedRequests))
      loadPendingRequests()
      alert(`Request ${requestId} rejected.`)
    } catch (error) {
      console.error("[v0] Error rejecting request:", error)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center gap-3">
              <UserCheck className="w-8 h-8 text-purple-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Operational Admin Dashboard</h1>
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
                  <p className="text-sm font-medium text-gray-600">Pending Requests</p>
                  <p className="text-3xl font-bold text-orange-600">{stats.pending}</p>
                </div>
                <Clock className="w-8 h-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Approved</p>
                  <p className="text-3xl font-bold text-green-600">{stats.approved}</p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Rejected</p>
                  <p className="text-3xl font-bold text-red-600">{stats.rejected}</p>
                </div>
                <XCircle className="w-8 h-8 text-red-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Requests</p>
                  <p className="text-3xl font-bold text-blue-600">{stats.total}</p>
                </div>
                <Users className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Pending Operation Requests
            </CardTitle>
            <CardDescription>Review and approve/reject operation requests</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {pendingRequests
                .filter((req) => req.status === "pending")
                .map((request) => (
                  <div key={request.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <Badge variant="outline" className="font-mono">
                          {request.requestId}
                        </Badge>
                        <Badge variant="secondary">{request.status}</Badge>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-green-600 border-green-600 hover:bg-green-50 bg-transparent"
                          onClick={() => handleApprove(request.requestId)}
                        >
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-600 border-red-600 hover:bg-red-50 bg-transparent"
                          onClick={() => handleReject(request.requestId)}
                        >
                          <XCircle className="w-4 h-4 mr-1" />
                          Reject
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

              {pendingRequests.filter((req) => req.status === "pending").length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>No pending requests to review</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
