"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  HistoryIcon,
  FileText,
  Receipt,
  Eye,
  Hash,
  Calendar,
  User,
  DollarSign,
  MessageSquare,
  Paperclip,
} from "lucide-react"
import { db, isFirebaseConfigured } from "@/firebase/config"
import { collection, getDocs, orderBy, query } from "firebase/firestore"

interface HistoryItem {
  id: string
  requestId?: string
  expenseId?: string
  clientName: string
  project: string
  totalAmount: number
  status: string
  createdAt: any
  lineItems?: any[]
  comment?: string
  submittedBy?: string
  approvedBy?: string
  rejectedBy?: string
  financiallyApproved?: boolean
  financialApprovedBy?: string
  rejectionReason?: string
  financialRejectionReason?: string
  attachments?: any[]
  isResubmission?: boolean
}

export function History() {
  const [activeTab, setActiveTab] = useState<"requests" | "expenses">("requests")
  const [requests, setRequests] = useState<HistoryItem[]>([])
  const [expenses, setExpenses] = useState<HistoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedItem, setSelectedItem] = useState<HistoryItem | null>(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      if (isFirebaseConfigured && db) {
        const requestsQuery = query(
          collection(db, "finance-operation/TDRz6mJQkQammnydLXey/requests"),
          orderBy("createdAt", "desc"),
        )
        const expensesQuery = query(
          collection(db, "finance-operation/TDRz6mJQkQammnydLXey/expenses"),
          orderBy("createdAt", "desc"),
        )

        const [requestsSnapshot, expensesSnapshot] = await Promise.all([getDocs(requestsQuery), getDocs(expensesQuery)])

        const requestsData = requestsSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as HistoryItem[]

        const expensesData = expensesSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as HistoryItem[]

        setRequests(requestsData)
        setExpenses(expensesData)
      } else {
        // Load from localStorage
        const localRequests = JSON.parse(localStorage.getItem("requests") || "[]")
        const localExpenses = JSON.parse(localStorage.getItem("expenses") || "[]")

        setRequests(localRequests.reverse())
        setExpenses(localExpenses.reverse())
      }
    } catch (error) {
      console.error("[v0] Error loading history data:", error)
    }
    setLoading(false)
  }

  const formatDate = (date: any) => {
    if (!date) return "N/A"

    if (typeof date === "string") {
      return new Date(date).toLocaleDateString()
    }

    if (date.toDate) {
      return date.toDate().toLocaleDateString()
    }

    return "N/A"
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "approved":
        return "bg-green-100 text-green-800 border-green-200"
      case "rejected":
      case "financially-rejected":
        return "bg-red-100 text-red-800 border-red-200"
      case "financially-approved":
        return "bg-blue-100 text-blue-800 border-blue-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getStatusDescription = (item: HistoryItem) => {
    if (item.status === "approved" && item.financiallyApproved) {
      return "Fully Approved (Operational + Financial)"
    } else if (item.status === "approved" && !item.financiallyApproved) {
      return "Operationally Approved (Pending Financial)"
    } else if (item.status === "financially-rejected") {
      return "Financially Rejected"
    } else if (item.status === "rejected") {
      return "Operationally Rejected"
    } else if (item.status === "pending") {
      return "Pending Review"
    }
    return item.status
  }

  const currentData = activeTab === "requests" ? requests : expenses

  const DetailDialog = ({ item }: { item: HistoryItem }) => (
    <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          {activeTab === "requests" ? <FileText className="w-5 h-5" /> : <Receipt className="w-5 h-5" />}
          {activeTab === "requests" ? "Request Form Details" : "Expense Sheet Details"}
        </DialogTitle>
        <DialogDescription>Complete details for {item.requestId || item.expenseId}</DialogDescription>
      </DialogHeader>

      <div className="space-y-6">
        {/* Header Information */}
        <div className="grid md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Hash className="w-4 h-4 text-gray-600" />
              <span className="font-medium">ID:</span>
              <Badge variant="outline" className="font-mono">
                {item.requestId || item.expenseId}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gray-600" />
              <span className="font-medium">Date:</span>
              <span>{formatDate(item.createdAt)}</span>
            </div>
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-gray-600" />
              <span className="font-medium">Submitted by:</span>
              <span>{item.submittedBy || "N/A"}</span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="font-medium">Status:</span>
              <Badge className={getStatusColor(item.status)}>{getStatusDescription(item)}</Badge>
            </div>
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-gray-600" />
              <span className="font-medium">Total Amount:</span>
              <span className="text-lg font-bold text-green-600">${item.totalAmount?.toFixed(2) || "0.00"}</span>
            </div>
            {item.isResubmission && (
              <Badge variant="outline" className="text-blue-600 border-blue-600">
                Resubmission
              </Badge>
            )}
          </div>
        </div>

        {/* Project Information */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Project Information</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-600">Client Name</label>
              <p className="text-lg">{item.clientName}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600">Project</label>
              <p className="text-lg">{item.project}</p>
            </div>
          </div>
        </div>

        {/* Line Items */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">
            {activeTab === "requests" ? "Request Items" : "Expense Items"} ({item.lineItems?.length || 0})
          </h3>
          <div className="space-y-3">
            {item.lineItems?.map((lineItem, index) => (
              <div key={index} className="border rounded-lg p-4 bg-white">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-medium">Item {index + 1}</h4>
                  <span className="text-lg font-bold text-blue-600">${lineItem.amount?.toFixed(2) || "0.00"}</span>
                </div>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-gray-600">Vendor:</span>
                    <p>{lineItem.vendor}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-600">Description:</span>
                    <p>{lineItem.itemDescription}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-600">Quantity:</span>
                    <p>{lineItem.qty}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-600">Unit Price:</span>
                    <p>${lineItem.unitPrice?.toFixed(2) || "0.00"}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Attachments (for expenses) */}
        {activeTab === "expenses" && item.attachments && item.attachments.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Paperclip className="w-5 h-5" />
              Attachments ({item.attachments.length})
            </h3>
            <div className="grid md:grid-cols-2 gap-3">
              {item.attachments.map((attachment, index) => (
                <div key={index} className="flex items-center gap-3 p-3 border rounded-lg">
                  <FileText className="w-5 h-5 text-blue-500" />
                  <div className="flex-1">
                    <p className="font-medium text-sm">{attachment.name}</p>
                    <p className="text-xs text-gray-500">{(attachment.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                  <Button size="sm" variant="outline" asChild>
                    <a href={attachment.url} target="_blank" rel="noopener noreferrer">
                      View
                    </a>
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Comments */}
        {item.comment && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              Comments
            </h3>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p>{item.comment}</p>
            </div>
          </div>
        )}

        {/* Approval/Rejection Information */}
        {(item.approvedBy || item.rejectedBy || item.financialApprovedBy) && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Approval History</h3>
            <div className="space-y-3">
              {item.approvedBy && (
                <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg">
                  <Badge className="bg-green-100 text-green-800">Approved</Badge>
                  <span>by {item.approvedBy}</span>
                </div>
              )}
              {item.financialApprovedBy && (
                <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg">
                  <Badge className="bg-blue-100 text-blue-800">Financially Approved</Badge>
                  <span>by {item.financialApprovedBy}</span>
                </div>
              )}
              {item.rejectedBy && (
                <div className="space-y-2 p-3 bg-red-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Badge className="bg-red-100 text-red-800">Rejected</Badge>
                    <span>by {item.rejectedBy}</span>
                  </div>
                  {item.rejectionReason && (
                    <p className="text-sm text-red-700">
                      <strong>Reason:</strong> {item.rejectionReason}
                    </p>
                  )}
                </div>
              )}
              {item.financialRejectionReason && (
                <div className="space-y-2 p-3 bg-red-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Badge className="bg-red-100 text-red-800">Financially Rejected</Badge>
                  </div>
                  <p className="text-sm text-red-700">
                    <strong>Reason:</strong> {item.financialRejectionReason}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </DialogContent>
  )

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HistoryIcon className="w-5 h-5 text-purple-600" />
            History
          </CardTitle>
          <CardDescription>View your submitted requests and expense sheets with detailed information</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex space-x-2 mb-6">
            <Button
              variant={activeTab === "requests" ? "default" : "outline"}
              onClick={() => setActiveTab("requests")}
              className="flex items-center gap-2"
            >
              <FileText className="w-4 h-4" />
              Request Forms ({requests.length})
            </Button>
            <Button
              variant={activeTab === "expenses" ? "default" : "outline"}
              onClick={() => setActiveTab("expenses")}
              className="flex items-center gap-2"
            >
              <Receipt className="w-4 h-4" />
              Expense Sheets ({expenses.length})
            </Button>
          </div>

          {loading ? (
            <div className="text-center py-8">Loading...</div>
          ) : currentData.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No {activeTab === "requests" ? "requests" : "expense sheets"} found
            </div>
          ) : (
            <div className="space-y-4">
              {currentData.map((item) => (
                <div key={item.id} className="border rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-lg">{item.clientName}</h3>
                        {item.requestId || item.expenseId ? (
                          <Badge variant="outline" className="font-mono text-xs">
                            {item.requestId || item.expenseId}
                          </Badge>
                        ) : null}
                        {item.isResubmission && (
                          <Badge variant="outline" className="text-blue-600 border-blue-600 text-xs">
                            Resubmission
                          </Badge>
                        )}
                      </div>
                      <p className="text-gray-600">{item.project}</p>
                    </div>
                    <div className="text-right">
                      <Badge className={getStatusColor(item.status)}>{getStatusDescription(item)}</Badge>
                      <p className="text-sm text-gray-500 mt-1">{formatDate(item.createdAt)}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span>{item.lineItems?.length || 0} items</span>
                      {activeTab === "expenses" && item.attachments && (
                        <span className="flex items-center gap-1">
                          <Paperclip className="w-3 h-3" />
                          {item.attachments.length} files
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-lg font-semibold text-blue-600">
                        ${item.totalAmount?.toFixed(2) || "0.00"}
                      </div>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button size="sm" variant="outline" className="flex items-center gap-1 bg-transparent">
                            <Eye className="w-4 h-4" />
                            View Details
                          </Button>
                        </DialogTrigger>
                        <DetailDialog item={item} />
                      </Dialog>
                    </div>
                  </div>

                  {item.comment && (
                    <div className="mt-3 p-3 bg-gray-50 rounded text-sm">
                      <strong>Comment:</strong> {item.comment}
                    </div>
                  )}

                  {(item.rejectionReason || item.financialRejectionReason) && (
                    <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded text-sm">
                      <strong className="text-red-800">Rejection Reason:</strong>
                      <p className="text-red-700 mt-1">{item.rejectionReason || item.financialRejectionReason}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
