"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { BarChart3, FileText, Receipt, History, ChevronLeft, ChevronRight } from "lucide-react"

interface SidebarProps {
  activeTab: string
  onTabChange: (tab: string) => void
}

export function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false)

  const menuItems = [
    { id: "status", label: "Status", icon: BarChart3 },
    { id: "request-forms", label: "Request Forms", icon: FileText },
    { id: "expense-sheets", label: "Expense Sheets", icon: Receipt },
    { id: "history", label: "History", icon: History },
  ]

  return (
    <div className={cn("bg-white shadow-lg border-r transition-all duration-300", isCollapsed ? "w-16" : "w-64")}>
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          {!isCollapsed && <h2 className="text-lg font-semibold text-gray-900">Navigation</h2>}
          <Button variant="ghost" size="sm" onClick={() => setIsCollapsed(!isCollapsed)} className="p-2">
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      <nav className="p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon
          return (
            <Button
              key={item.id}
              variant={activeTab === item.id ? "default" : "ghost"}
              className={cn(
                "w-full justify-start",
                isCollapsed ? "px-2" : "px-4",
                activeTab === item.id && "bg-blue-600 text-white hover:bg-blue-700",
              )}
              onClick={() => onTabChange(item.id)}
            >
              <Icon className={cn("w-4 h-4", !isCollapsed && "mr-3")} />
              {!isCollapsed && item.label}
            </Button>
          )
        })}
      </nav>
    </div>
  )
}
