// "use client"

// import type React from "react"

// import { useState } from "react"
// import { Button } from "@/components/ui/button"
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
// import { Input } from "@/components/ui/input"
// import { Label } from "@/components/ui/label"
// import { Textarea } from "@/components/ui/textarea"
// import { FileText, Calculator } from "lucide-react"
// import { db, isFirebaseConfigured } from "@/firebase/config"
// import { collection, addDoc, serverTimestamp } from "firebase/firestore"

// interface LineItem {
//   vendor: string
//   itemDescription: string
//   qty: number
//   unitPrice: number
//   amount: number
// }

// interface RequestFormData {
//   clientName: string
//   project: string
//   lineItems: LineItem[]
//   comment: string
// }

// export function RequestForm() {
//   const [formData, setFormData] = useState<RequestFormData>({
//     clientName: "",
//     project: "",
//     lineItems: [{ vendor: "", itemDescription: "", qty: 0, unitPrice: 0, amount: 0 }],
//     comment: "",
//   })

//   const [isSubmitting, setIsSubmitting] = useState(false)

//   const handleInputChange = (field: keyof RequestFormData, value: string | number) => {
//     const updatedData = { ...formData, [field]: value }
//     setFormData(updatedData)
//   }

//   const handleLineItemChange = (index: number, field: keyof LineItem, value: string | number) => {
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
//       const requestData = {
//         ...formData,
//         totalAmount: getTotalAmount(),
//         createdAt: isFirebaseConfigured ? serverTimestamp() : new Date().toISOString(),
//         status: "pending",
//       }

//       if (isFirebaseConfigured && db) {
//         console.log("[v0] Saving request to Firestore:", requestData)
//         const docRef = await addDoc(collection(db, "requests"), requestData)
//         console.log("[v0] Request saved to Firestore with ID:", docRef.id)
//         alert("Request submitted successfully to Firebase!")
//       } else {
//         console.log("[v0] Firebase not configured, saving to localStorage:", requestData)
//         const requests = JSON.parse(localStorage.getItem("requests") || "[]")
//         const newRequest = { id: Date.now().toString(), ...requestData }
//         requests.push(newRequest)
//         localStorage.setItem("requests", JSON.stringify(requests))
//         alert("Request submitted successfully (stored locally)!")
//       }

//       setFormData({
//         clientName: "",
//         project: "",
//         lineItems: [{ vendor: "", itemDescription: "", qty: 0, unitPrice: 0, amount: 0 }],
//         comment: "",
//       })
//     } catch (error) {
//       console.error("[v0] Error saving request:", error)
//       alert("Error submitting request. Please try again.")
//     }

//     setIsSubmitting(false)
//   }

//   return (
//     <Card className="w-full">
//       <CardHeader>
//         <CardTitle className="flex items-center gap-2">
//           <FileText className="w-5 h-5 text-blue-600" />
//           New Request Form
//         </CardTitle>
//         <CardDescription>Submit a new operational request with item details</CardDescription>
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
//               <Label className="text-lg font-medium">Line Items</Label>
//               <Button type="button" onClick={addNewLineItem} variant="outline" size="sm">
//                 Add New
//               </Button>
//             </div>

//             {formData.lineItems.map((lineItem, index) => (
//               <div key={index} className="border rounded-lg p-4 space-y-4">
//                 <div className="flex items-center justify-between">
//                   <h4 className="font-medium">Item {index + 1}</h4>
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
//                       placeholder="Describe the item"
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
//               <div className="bg-blue-50 p-4 rounded-lg">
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

//           <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={isSubmitting}>
//             {isSubmitting ? "Submitting..." : "Submit Request"}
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
import { Alert, AlertDescription } from "@/components/ui/alert"
import { FileText, Calculator, Hash, RefreshCw } from "lucide-react"
import { db, isFirebaseConfigured } from "@/firebase/config"
import { collection, addDoc, serverTimestamp } from "firebase/firestore"
import { generateRequestId } from "@/lib/id-generator"

interface LineItem {
  vendor: string
  itemDescription: string
  qty: number
  unitPrice: number
  amount: number
}

interface RequestFormData {
  requestId: string
  clientName: string
  project: string
  lineItems: LineItem[]
  comment: string
  originalSubmissionDate?: string
}

export function RequestForm() {
  const [formData, setFormData] = useState<RequestFormData>({
    requestId: "",
    clientName: "",
    project: "",
    lineItems: [{ vendor: "", itemDescription: "", qty: 0, unitPrice: 0, amount: 0 }],
    comment: "",
    originalSubmissionDate: "",
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isEditing, setIsEditing] = useState(false)

  useEffect(() => {
    const initializeForm = async () => {
      const editingRequest = localStorage.getItem("editingRequest")

      if (editingRequest) {
        try {
          const requestData = JSON.parse(editingRequest)
          setFormData({
            requestId: requestData.requestId,
            clientName: requestData.clientName,
            project: requestData.project,
            lineItems: requestData.lineItems || [{ vendor: "", itemDescription: "", qty: 0, unitPrice: 0, amount: 0 }],
            comment: requestData.comment || "",
            originalSubmissionDate: requestData.createdAt || requestData.originalSubmissionDate,
          })
          setIsEditing(true)
          localStorage.removeItem("editingRequest")
        } catch (error) {
          console.error("[v0] Error loading editing request:", error)
          const newRequestId = await generateRequestId()
          setFormData((prev) => ({ ...prev, requestId: newRequestId }))
        }
      } else {
        const newRequestId = await generateRequestId()
        setFormData((prev) => ({ ...prev, requestId: newRequestId }))
      }
    }

    initializeForm()
  }, [])

  const handleInputChange = (field: keyof RequestFormData, value: string | number) => {
    const updatedData = { ...formData, [field]: value }
    setFormData(updatedData)
  }

  const handleLineItemChange = (index: number, field: keyof LineItem, value: string | number) => {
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
      const requestData = {
        ...formData,
        totalAmount: getTotalAmount(),
        createdAt: isFirebaseConfigured ? serverTimestamp() : new Date().toISOString(),
        status: "pending",
        submittedBy: "operation",
        isResubmission: isEditing,
        ...(isEditing &&
          formData.originalSubmissionDate && {
            originalSubmissionDate: formData.originalSubmissionDate,
          }),
      }

      if (isFirebaseConfigured && db) {
        console.log("[v0] Saving request to Firestore:", requestData)
       const docRef = await addDoc(
  collection(db, "finance-operation", "TDRz6mJQkQammnydLXey", "requests"),
  requestData
)
        console.log("[v0] Request saved to Firestore with ID:", docRef.id)
        alert(`Request ${formData.requestId} ${isEditing ? "resubmitted" : "submitted"} successfully to Firebase!`)
      } else {
        console.log("[v0] Firebase not configured, saving to localStorage:", requestData)
        const requests = JSON.parse(localStorage.getItem("requests") || "[]")
        const newRequest = { id: Date.now().toString(), ...requestData }
        requests.push(newRequest)
        localStorage.setItem("requests", JSON.stringify(requests))
        alert(`Request ${formData.requestId} ${isEditing ? "resubmitted" : "submitted"} successfully (stored locally)!`)
      }

      const newRequestId = await generateRequestId()
      setFormData({
        requestId: newRequestId,
        clientName: "",
        project: "",
        lineItems: [{ vendor: "", itemDescription: "", qty: 0, unitPrice: 0, amount: 0 }],
        comment: "",
        originalSubmissionDate: undefined,
      })
      setIsEditing(false)
    } catch (error) {
      console.error("[v0] Error saving request:", error)
      alert("Error submitting request. Please try again.")
    }

    setIsSubmitting(false)
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-blue-600" />
          {isEditing ? "Edit & Resubmit Request Form" : "New Request Form"}
        </CardTitle>
        <CardDescription>
          {isEditing
            ? "Revise and resubmit your rejected request"
            : "Submit a new operational request with item details"}
        </CardDescription>
        {isEditing && (
          <Alert>
            <RefreshCw className="h-4 w-4" />
            <AlertDescription>
              You are editing a previously rejected request. Make the necessary changes and resubmit.
            </AlertDescription>
          </Alert>
        )}
        <div className="flex items-center gap-2 mt-2 p-2 bg-blue-50 rounded-lg">
          <Hash className="w-4 h-4 text-blue-600" />
          <span className="text-sm font-medium text-blue-800">Request ID: {formData.requestId}</span>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="clientName">Client Name *</Label>
              <Input
                id="clientName"
                value={formData.clientName}
                onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                placeholder="Enter client name"
                required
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
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-lg font-medium">Line Items</Label>
              <Button type="button" onClick={addNewLineItem} variant="outline" size="sm">
                Add New
              </Button>
            </div>

            {formData.lineItems.map((lineItem, index) => (
              <div key={index} className="border rounded-lg p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">Item {index + 1}</h4>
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
                      placeholder="Describe the item"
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

            <div className="flex justify-end">
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="text-lg font-semibold">Total Amount: ${getTotalAmount().toFixed(2)}</div>
              </div>
            </div>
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

          <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={isSubmitting}>
            {isSubmitting
              ? isEditing
                ? "Resubmitting..."
                : "Submitting..."
              : isEditing
                ? `Resubmit Request ${formData.requestId}`
                : `Submit Request ${formData.requestId}`}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
