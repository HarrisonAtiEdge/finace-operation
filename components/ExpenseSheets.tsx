// "use client"

// import type React from "react"
// import { useState } from "react"
// import { Button } from "@/components/ui/button"
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
// import { Input } from "@/components/ui/input"
// import { Label } from "@/components/ui/label"
// import { Textarea } from "@/components/ui/textarea"
// import { Receipt, Calculator } from "lucide-react"
// import { db, isFirebaseConfigured } from "@/firebase/config"
// import { collection, addDoc, serverTimestamp } from "firebase/firestore"

// interface ExpenseLineItem {
//   vendor: string
//   itemDescription: string
//   qty: number
//   unitPrice: number
//   amount: number
// }

// interface ExpenseFormData {
//   clientName: string
//   project: string
//   lineItems: ExpenseLineItem[]
//   comment: string
// }

// export function ExpenseSheets() {
//   const [formData, setFormData] = useState<ExpenseFormData>({
//     clientName: "",
//     project: "",
//     lineItems: [{ vendor: "", itemDescription: "", qty: 0, unitPrice: 0, amount: 0 }],
//     comment: "",
//   })

//   const [isSubmitting, setIsSubmitting] = useState(false)

//   const handleLineItemChange = (index: number, field: keyof ExpenseLineItem, value: string | number) => {
//     const updatedLineItems = [...formData.lineItems]
//     updatedLineItems[index] = { ...updatedLineItems[index], [field]: value }

//     if (field === "qty" || field === "unitPrice") {
//       updatedLineItems[index].amount = Number(updatedLineItems[index].qty) * Number(updatedLineItems[index].unitPrice)
//     }

//     setFormData({ ...formData, lineItems: updatedLineItems })
//   }

//   const addNewLineItem = () => {
//     setFormData({
//       ...formData,
//       lineItems: [...formData.lineItems, { vendor: "", itemDescription: "", qty: 0, unitPrice: 0, amount: 0 }],
//     })
//   }

//   const removeLineItem = (index: number) => {
//     if (formData.lineItems.length > 1) {
//       const updatedLineItems = formData.lineItems.filter((_, i) => i !== index)
//       setFormData({ ...formData, lineItems: updatedLineItems })
//     }
//   }

//   const getTotalAmount = () => {
//     return formData.lineItems.reduce((total, item) => total + item.amount, 0)
//   }

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault()
//     setIsSubmitting(true)

//     try {
//       const expenseData = {
//         ...formData,
//         totalAmount: getTotalAmount(),
//         createdAt: isFirebaseConfigured ? serverTimestamp() : new Date().toISOString(),
//         status: "pending",
//       }

//       if (isFirebaseConfigured && db) {
//         console.log("[v0] Saving expense to Firestore:", expenseData)
//         const docRef = await addDoc(collection(db, "expenses"), expenseData)
//         console.log("[v0] Expense saved to Firestore with ID:", docRef.id)
//         alert("Expense sheet submitted successfully to Firebase!")
//       } else {
//         console.log("[v0] Firebase not configured, saving to localStorage:", expenseData)
//         const expenses = JSON.parse(localStorage.getItem("expenses") || "[]")
//         const newExpense = { id: Date.now().toString(), ...expenseData }
//         expenses.push(newExpense)
//         localStorage.setItem("expenses", JSON.stringify(expenses))
//         alert("Expense sheet submitted successfully (stored locally)!")
//       }

//       setFormData({
//         clientName: "",
//         project: "",
//         lineItems: [{ vendor: "", itemDescription: "", qty: 0, unitPrice: 0, amount: 0 }],
//         comment: "",
//       })
//     } catch (error) {
//       console.error("[v0] Error saving expense:", error)
//       alert("Error submitting expense sheet. Please try again.")
//     }

//     setIsSubmitting(false)
//   }

//   return (
//     <Card className="w-full">
//       <CardHeader>
//         <CardTitle className="flex items-center gap-2">
//           <Receipt className="w-5 h-5 text-green-600" />
//           New Expense Sheet
//         </CardTitle>
//         <CardDescription>Submit a new expense sheet with item details</CardDescription>
//       </CardHeader>
//       <CardContent>
//         <form onSubmit={handleSubmit} className="space-y-6">
//           <div className="grid md:grid-cols-2 gap-4">
//             <div className="space-y-2">
//               <Label htmlFor="clientName">Client Name *</Label>
//               <Input
//                 id="clientName"
//                 value={formData.clientName}
//                 onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
//                 placeholder="Enter client name"
//                 required
//               />
//             </div>
//             <div className="space-y-2">
//               <Label htmlFor="project">Project *</Label>
//               <Input
//                 id="project"
//                 value={formData.project}
//                 onChange={(e) => setFormData({ ...formData, project: e.target.value })}
//                 placeholder="Enter project name"
//                 required
//               />
//             </div>
//           </div>

//           <div className="space-y-4">
//             <div className="flex items-center justify-between">
//               <Label className="text-lg font-medium">Expense Items</Label>
//               <Button type="button" onClick={addNewLineItem} variant="outline" size="sm">
//                 Add New
//               </Button>
//             </div>

//             {formData.lineItems.map((lineItem, index) => (
//               <div key={index} className="border rounded-lg p-4 space-y-4">
//                 <div className="flex items-center justify-between">
//                   <h4 className="font-medium">Expense {index + 1}</h4>
//                   {formData.lineItems.length > 1 && (
//                     <Button type="button" onClick={() => removeLineItem(index)} variant="destructive" size="sm">
//                       Remove
//                     </Button>
//                   )}
//                 </div>

//                 <div className="grid md:grid-cols-2 gap-4">
//                   <div className="space-y-2">
//                     <Label>Vendor *</Label>
//                     <Input
//                       value={lineItem.vendor}
//                       onChange={(e) => handleLineItemChange(index, "vendor", e.target.value)}
//                       placeholder="Enter vendor name"
//                       required
//                     />
//                   </div>
//                   <div className="space-y-2">
//                     <Label>Item Description *</Label>
//                     <Input
//                       value={lineItem.itemDescription}
//                       onChange={(e) => handleLineItemChange(index, "itemDescription", e.target.value)}
//                       placeholder="Describe the expense item"
//                       required
//                     />
//                   </div>
//                 </div>

//                 <div className="grid md:grid-cols-3 gap-4">
//                   <div className="space-y-2">
//                     <Label>Quantity *</Label>
//                     <Input
//                       type="number"
//                       min="0"
//                       step="1"
//                       value={lineItem.qty || ""}
//                       onChange={(e) => handleLineItemChange(index, "qty", Number(e.target.value))}
//                       placeholder="0"
//                       required
//                     />
//                   </div>
//                   <div className="space-y-2">
//                     <Label>Unit Price *</Label>
//                     <Input
//                       type="number"
//                       min="0"
//                       step="0.01"
//                       value={lineItem.unitPrice || ""}
//                       onChange={(e) => handleLineItemChange(index, "unitPrice", Number(e.target.value))}
//                       placeholder="0.00"
//                       required
//                     />
//                   </div>
//                   <div className="space-y-2">
//                     <Label>Amount</Label>
//                     <div className="relative">
//                       <Input type="number" value={lineItem.amount.toFixed(2)} readOnly className="bg-gray-50" />
//                       <Calculator className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             ))}

//             <div className="flex justify-end">
//               <div className="bg-green-50 p-4 rounded-lg">
//                 <div className="text-lg font-semibold">Total Amount: Rs {getTotalAmount().toFixed(2)}</div>
//               </div>
//             </div>
//           </div>
          

//           <div className="space-y-2">
//             <Label htmlFor="comment">Comment (Optional)</Label>
//             <Textarea
//               id="comment"
//               value={formData.comment}
//               onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
//               placeholder="Add any additional comments or notes..."
//               rows={3}
//             />
//           </div>

//           <Button type="submit" className="w-full bg-green-600 hover:bg-green-700" disabled={isSubmitting}>
//             {isSubmitting ? "Submitting..." : "Submit Expense Sheet"}
//           </Button>
//         </form>
//       </CardContent>
//     </Card>
//   )
// }
"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Receipt, Calculator, Upload, X, FileText, ImageIcon, Hash } from "lucide-react"
import { db, isFirebaseConfigured } from "@/firebase/config"
import { collection, addDoc, serverTimestamp } from "firebase/firestore"
import { generateExpenseId } from "@/lib/id-generator"

interface ExpenseLineItem {
  vendor: string
  itemDescription: string
  qty: number
  unitPrice: number
  amount: number
}

interface UploadedFile {
  id: string
  name: string
  url: string
  type: string
  size: number
}

interface ExpenseFormData {
  expenseId: string
  requestId: string
  clientName: string
  project: string
  lineItems: ExpenseLineItem[]
  comment: string
  attachments: UploadedFile[]
}

export function ExpenseSheets() {
  const [formData, setFormData] = useState<ExpenseFormData>({
    expenseId: "",
    requestId: "",
    clientName: "",
    project: "",
    lineItems: [{ vendor: "", itemDescription: "", qty: 0, unitPrice: 0, amount: 0 }],
    comment: "",
    attachments: [],
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [availableRequests, setAvailableRequests] = useState<
    Array<{ id: string; clientName: string; project: string }>
  >([])

  useEffect(() => {
    const loadAvailableRequests = () => {
      try {
        const requests = JSON.parse(localStorage.getItem("requests") || "[]")
        const requestOptions = requests.map((req: any) => ({
          id: req.requestId || req.id,
          clientName: req.clientName,
          project: req.project,
        }))
        setAvailableRequests(requestOptions)
      } catch (error) {
        console.error("[v0] Error loading requests:", error)
      }
    }

    loadAvailableRequests()
  }, [])

  const handleRequestIdChange = async (requestId: string) => {
    const expenseId = await generateExpenseId(requestId)

    const selectedRequest = availableRequests.find((req) => req.id === requestId)

    setFormData((prev) => ({
      ...prev,
      requestId,
      expenseId,
      clientName: selectedRequest?.clientName || "",
      project: selectedRequest?.project || "",
    }))
  }

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (!files || files.length === 0) return

    setIsUploading(true)

    try {
      const uploadedFiles: UploadedFile[] = []

      for (const file of Array.from(files)) {
        const allowedTypes = ["image/jpeg", "image/png", "image/gif", "application/pdf"]
        if (!allowedTypes.includes(file.type)) {
          alert(`File type ${file.type} is not supported. Please upload images or PDF files.`)
          continue
        }

        if (file.size > 10 * 1024 * 1024) {
          alert(`File ${file.name} is too large. Maximum size is 10MB.`)
          continue
        }

        const formData = new FormData()
        formData.append("file", file)
        formData.append("upload_preset", "expense_uploads")
        formData.append("cloud_name", "your_cloud_name")

        try {
          const response = await fetch("https://api.cloudinary.com/v1_1/your_cloud_name/auto/upload", {
            method: "POST",
            body: formData,
          })

          if (!response.ok) {
            throw new Error("Upload failed")
          }

          const result = await response.json()

          uploadedFiles.push({
            id: result.public_id,
            name: file.name,
            url: result.secure_url,
            type: file.type,
            size: file.size,
          })
        } catch (error) {
          console.error(`[v0] Error uploading ${file.name}:`, error)
          const mockUrl = URL.createObjectURL(file)
          uploadedFiles.push({
            id: `mock_${Date.now()}_${Math.random()}`,
            name: file.name,
            url: mockUrl,
            type: file.type,
            size: file.size,
          })
        }
      }

      setFormData((prev) => ({
        ...prev,
        attachments: [...prev.attachments, ...uploadedFiles],
      }))
    } catch (error) {
      console.error("[v0] Error in file upload:", error)
      alert("Error uploading files. Please try again.")
    }

    setIsUploading(false)
    event.target.value = ""
  }

  const removeAttachment = (fileId: string) => {
    setFormData((prev) => ({
      ...prev,
      attachments: prev.attachments.filter((file) => file.id !== fileId),
    }))
  }

  const handleLineItemChange = (index: number, field: keyof ExpenseLineItem, value: string | number) => {
    const updatedLineItems = [...formData.lineItems]
    updatedLineItems[index] = { ...updatedLineItems[index], [field]: value }

    if (field === "qty" || field === "unitPrice") {
      updatedLineItems[index].amount = Number(updatedLineItems[index].qty) * Number(updatedLineItems[index].unitPrice)
    }

    setFormData({ ...formData, lineItems: updatedLineItems })
  }

  const addNewLineItem = () => {
    setFormData({
      ...formData,
      lineItems: [...formData.lineItems, { vendor: "", itemDescription: "", qty: 0, unitPrice: 0, amount: 0 }],
    })
  }

  const removeLineItem = (index: number) => {
    if (formData.lineItems.length > 1) {
      const updatedLineItems = formData.lineItems.filter((_, i) => i !== index)
      setFormData({ ...formData, lineItems: updatedLineItems })
    }
  }

  const getTotalAmount = () => {
    return formData.lineItems.reduce((total, item) => total + item.amount, 0)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const expenseData = {
        ...formData,
        totalAmount: getTotalAmount(),
        createdAt: isFirebaseConfigured ? serverTimestamp() : new Date().toISOString(),
        status: "pending",
      }

      if (isFirebaseConfigured && db) {
        console.log("[v0] Saving expense to Firestore:", expenseData)
        const docRef = await addDoc(
          collection(db, "finance-operation", "TDRz6mJQkQammnydLXey", "expenses"),
          expenseData,
        )
        console.log("[v0] Expense saved to Firestore with ID:", docRef.id)
        alert("Expense sheet submitted successfully to Firebase!")
      } else {
        console.log("[v0] Firebase not configured, saving to localStorage:", expenseData)
        const expenses = JSON.parse(localStorage.getItem("expenses") || "[]")
        const newExpense = { id: Date.now().toString(), ...expenseData }
        expenses.push(newExpense)
        localStorage.setItem("expenses", JSON.stringify(expenses))
        alert("Expense sheet submitted successfully (stored locally)!")
      }

      setFormData({
        expenseId: "",
        requestId: "",
        clientName: "",
        project: "",
        lineItems: [{ vendor: "", itemDescription: "", qty: 0, unitPrice: 0, amount: 0 }],
        comment: "",
        attachments: [],
      })
    } catch (error) {
      console.error("[v0] Error saving expense:", error)
      alert("Error submitting expense sheet. Please try again.")
    }

    setIsSubmitting(false)
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Receipt className="w-5 h-5 text-green-600" />
          New Expense Sheet
        </CardTitle>
        <CardDescription>Submit a new expense sheet with item details and attachments</CardDescription>
        {formData.expenseId && (
          <div className="flex items-center gap-2 mt-2 p-2 bg-green-50 rounded-lg">
            <Hash className="w-4 h-4 text-green-600" />
            <span className="text-sm font-medium text-green-800">Expense ID: {formData.expenseId}</span>
          </div>
        )}
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="requestId">Link to Request Form *</Label>
            <select
              id="requestId"
              value={formData.requestId}
              onChange={(e) => handleRequestIdChange(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md"
              required
            >
              <option value="">Select a Request Form</option>
              {availableRequests.map((request) => (
                <option key={request.id} value={request.id}>
                  {request.id} - {request.clientName} ({request.project})
                </option>
              ))}
            </select>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="clientName">Client Name *</Label>
              <Input
                id="clientName"
                value={formData.clientName}
                onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                placeholder="Enter client name"
                required
                readOnly={!!formData.requestId}
                className={formData.requestId ? "bg-gray-50" : ""}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="project">Project *</Label>
              <Input
                id="project"
                value={formData.project}
                onChange={(e) => setFormData({ ...formData, project: e.target.value })}
                placeholder="Enter project name"
                required
                readOnly={!!formData.requestId}
                className={formData.requestId ? "bg-gray-50" : ""}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-lg font-medium">Expense Items</Label>
              <Button type="button" onClick={addNewLineItem} variant="outline" size="sm">
                Add New
              </Button>
            </div>

            {formData.lineItems.map((lineItem, index) => (
              <div key={index} className="border rounded-lg p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">Expense {index + 1}</h4>
                  {formData.lineItems.length > 1 && (
                    <Button type="button" onClick={() => removeLineItem(index)} variant="destructive" size="sm">
                      Remove
                    </Button>
                  )}
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Vendor *</Label>
                    <Input
                      value={lineItem.vendor}
                      onChange={(e) => handleLineItemChange(index, "vendor", e.target.value)}
                      placeholder="Enter vendor name"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Item Description *</Label>
                    <Input
                      value={lineItem.itemDescription}
                      onChange={(e) => handleLineItemChange(index, "itemDescription", e.target.value)}
                      placeholder="Describe the expense item"
                      required
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Quantity *</Label>
                    <Input
                      type="number"
                      min="0"
                      step="1"
                      value={lineItem.qty || ""}
                      onChange={(e) => handleLineItemChange(index, "qty", Number(e.target.value))}
                      placeholder="0"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Unit Price *</Label>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={lineItem.unitPrice || ""}
                      onChange={(e) => handleLineItemChange(index, "unitPrice", Number(e.target.value))}
                      placeholder="0.00"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Amount</Label>
                    <div className="relative">
                      <Input type="number" value={lineItem.amount.toFixed(2)} readOnly className="bg-gray-50" />
                      <Calculator className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-4">
            <Label className="text-lg font-medium">Attachments</Label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
              <div className="text-center">
                <Upload className="mx-auto h-12 w-12 text-gray-400" />
                <div className="mt-4">
                  <Label htmlFor="file-upload" className="cursor-pointer">
                    <span className="mt-2 block text-sm font-medium text-gray-900">Add Screenshots or PDFs</span>
                    <span className="mt-1 block text-sm text-gray-500">PNG, JPG, GIF, PDF up to 10MB</span>
                  </Label>
                  <Input
                    id="file-upload"
                    type="file"
                    multiple
                    accept="image/*,.pdf"
                    onChange={handleFileUpload}
                    className="sr-only"
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="mt-4 bg-transparent"
                  disabled={isUploading}
                  onClick={() => document.getElementById("file-upload")?.click()}
                >
                  {isUploading ? "Uploading..." : "Choose Files"}
                </Button>
              </div>
            </div>

            {formData.attachments.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm font-medium">Uploaded Files:</Label>
                <div className="space-y-2">
                  {formData.attachments.map((file) => (
                    <div key={file.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        {file.type.startsWith("image/") ? (
                          <ImageIcon className="w-5 h-5 text-blue-500" />
                        ) : (
                          <FileText className="w-5 h-5 text-red-500" />
                        )}
                        <div>
                          <p className="text-sm font-medium">{file.name}</p>
                          <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                        </div>
                      </div>
                      <Button type="button" variant="ghost" size="sm" onClick={() => removeAttachment(file.id)}>
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="comment">Comment (Optional)</Label>
            <Textarea
              id="comment"
              value={formData.comment}
              onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
              placeholder="Add any additional comments or notes..."
              rows={3}
            />
          </div>

          <Button
            type="submit"
            className="w-full bg-green-600 hover:bg-green-700"
            disabled={isSubmitting || !formData.requestId}
          >
            {isSubmitting ? "Submitting..." : `Submit Expense Sheet ${formData.expenseId}`}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
