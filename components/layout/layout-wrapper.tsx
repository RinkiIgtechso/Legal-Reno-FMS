"use client"

import type React from "react"
import { usePathname } from "next/navigation"
import { useSession } from "next-auth/react"

import { Sidebar } from "@/components/layout/sidebar"
import { Topbar } from "@/components/layout/topbar"
import { useSidebar } from "@/lib/sidebar-context"
import { ThemeProvider } from "@/lib/theme-context"

export function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const { isCollapsed } = useSidebar()
  const pathname = usePathname()
  const { data: session, status } = useSession()

  // Rutas donde no se debe mostrar el layout (sidebar + topbar)
  const isAuthPage = pathname?.startsWith("/login") || pathname?.startsWith("/register")
  const showLayout = !isAuthPage && status === "authenticated"

  return (
    <ThemeProvider>
      {showLayout ? (
        <div className="flex h-screen overflow-hidden bg-background">
          <Sidebar />
          <div
            className="flex flex-1 flex-col transition-all duration-300"
            style={{ marginLeft: isCollapsed ? "4rem" : "16rem" }}
          >
            <Topbar />
            <main className="flex-1 overflow-y-auto">
              <div className="p-6">{children}</div>
            </main>
          </div>
        </div>
      ) : (
        <div className="min-h-screen bg-background">
          {children}
        </div>
      )}
    </ThemeProvider>
  )
}
