"use client"

import type React from "react"

import { Sidebar } from "@/components/layout/sidebar"
import { Topbar } from "@/components/layout/topbar"
import { useSidebar } from "@/lib/sidebar-context"
import { ThemeProvider } from "@/lib/theme-context"

export function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const { isCollapsed } = useSidebar()

  return (
    <ThemeProvider>
      <div className="flex h-screen overflow-hidden bg-background">
        <Sidebar />
        <div
          className="flex flex-1 flex-col overflow-hidden transition-all duration-300"
          style={{ marginLeft: isCollapsed ? "4rem" : "16rem" }}
        >
          <Topbar />
          <main className="flex-1 overflow-y-auto p-6">{children}</main>
        </div>
      </div>
    </ThemeProvider>
  )
}
