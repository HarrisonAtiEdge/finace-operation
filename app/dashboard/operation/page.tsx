// "use client"

// import { Button } from "@/components/ui/button"
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
// import { ProtectedRoute } from "@/components/ProtectedRoute"
// import { RequestForm } from "@/components/RequestForm"
// import { useAuth } from "@/context/AuthContext"
// import { useRouter } from "next/navigation"
// import { Shield, LogOut, User } from "lucide-react"

// export default function OperationDashboard() {
//   const { user, logout } = useAuth()
//   const router = useRouter()

//   const handleLogout = async () => {
//     await logout()
//     router.push("/")
//   }

//   return (
//     <ProtectedRoute allowedRoles={["operation"]} requireEmailVerification={true}>
//       <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
//         {/* Header */}
//         <header className="bg-white shadow-sm border-b">
//           <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//             <div className="flex justify-between items-center h-16">
//               <div className="flex items-center">
//                 <Shield className="w-8 h-8 text-blue-600 mr-3" />
//                 <h1 className="text-xl font-semibold text-gray-900">Operation Dashboard</h1>
//               </div>
//               <div className="flex items-center space-x-4">
//                 <div className="flex items-center text-sm text-gray-600">
//                   <User className="w-4 h-4 mr-2" />
//                   {user?.displayName || user?.email}
//                 </div>
//                 <Button onClick={handleLogout} variant="outline" size="sm">
//                   <LogOut className="w-4 h-4 mr-2" />
//                   Sign Out
//                 </Button>
//               </div>
//             </div>
//           </div>
//         </header>

//         {/* Main Content */}
//         <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//           <div className="mb-8">
//             <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome Operation User</h2>
//             <p className="text-gray-600">Access your operational tools and workflows from this dashboard.</p>
//           </div>

//           <div className="mb-8">
//             <RequestForm />
//           </div>

//           <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
//             <Card>
//               <CardHeader>
//                 <CardTitle className="text-lg">Workflow Management</CardTitle>
//                 <CardDescription>Manage and monitor operational workflows</CardDescription>
//               </CardHeader>
//               <CardContent>
//                 <Button className="w-full bg-blue-600 hover:bg-blue-700">Access Workflows</Button>
//               </CardContent>
//             </Card>

//             <Card>
//               <CardHeader>
//                 <CardTitle className="text-lg">Task Assignments</CardTitle>
//                 <CardDescription>View and manage task assignments</CardDescription>
//               </CardHeader>
//               <CardContent>
//                 <Button className="w-full bg-blue-600 hover:bg-blue-700">View Tasks</Button>
//               </CardContent>
//             </Card>

//             <Card>
//               <CardHeader>
//                 <CardTitle className="text-lg">Reports</CardTitle>
//                 <CardDescription>Generate operational reports</CardDescription>
//               </CardHeader>
//               <CardContent>
//                 <Button className="w-full bg-blue-600 hover:bg-blue-700">View Reports</Button>
//               </CardContent>
//             </Card>
//           </div>

//           <div className="mt-8">
//             <Card>
//               <CardHeader>
//                 <CardTitle>Recent Activity</CardTitle>
//                 <CardDescription>Your recent operational activities</CardDescription>
//               </CardHeader>
//               <CardContent>
//                 <div className="space-y-4">
//                   <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
//                     <div>
//                       <p className="font-medium">Workflow #1234 completed</p>
//                       <p className="text-sm text-gray-600">2 hours ago</p>
//                     </div>
//                     <div className="text-green-600 font-medium">Completed</div>
//                   </div>
//                   <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
//                     <div>
//                       <p className="font-medium">New task assigned</p>
//                       <p className="text-sm text-gray-600">4 hours ago</p>
//                     </div>
//                     <div className="text-blue-600 font-medium">Pending</div>
//                   </div>
//                 </div>
//               </CardContent>
//             </Card>
//           </div>
//         </main>
//       </div>
//     </ProtectedRoute>
//   )
// }
"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ProtectedRoute } from "@/components/ProtectedRoute"
import { Sidebar } from "@/components/Sidebar"
import { RequestForm } from "@/components/RequestForm"
import { ExpenseSheets } from "@/components/ExpenseSheets"
import { History } from "@/components/History"
import { Status } from "@/components/Status"
import { useAuth } from "@/context/AuthContext"
import { useRouter } from "next/navigation"
import { Shield, LogOut, User } from "lucide-react"

export default function OperationDashboard() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState("status")

  const handleLogout = async () => {
    await logout()
    router.push("/")
  }

  const renderContent = () => {
    switch (activeTab) {
      case "status":
        return <Status />
      case "request-forms":
        return <RequestForm />
      case "expense-sheets":
        return <ExpenseSheets />
      case "history":
        return <History />
      default:
        return <Status />
    }
  }

  return (
    <ProtectedRoute allowedRoles={["operation"]} requireEmailVerification={true}>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex">
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <header className="bg-white shadow-sm border-b">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center h-16">
                <div className="flex items-center">
                  <Shield className="w-8 h-8 text-blue-600 mr-3" />
                  <h1 className="text-xl font-semibold text-gray-900">Operation Dashboard</h1>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <User className="w-4 h-4 mr-2" />
                    {user?.displayName || user?.email}
                  </div>
                  <Button onClick={handleLogout} variant="outline" size="sm">
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                  </Button>
                </div>
              </div>
            </div>
          </header>

          <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">{renderContent()}</main>
        </div>
      </div>
    </ProtectedRoute>
  )
}
