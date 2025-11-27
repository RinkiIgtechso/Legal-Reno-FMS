"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useLanguage } from "@/lib/i18n/language-context"
import { useSidebar } from "@/lib/sidebar-context"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  FileText,
  Gavel,
  PenTool,
  FolderOpen,
  Shield,
  Bot,
  BookOpen,
  MessageSquare,
  Settings,
  Scale,
  Users,
} from "lucide-react"

const navigationItems = [
  { key: "dashboard", href: "/", icon: LayoutDashboard },
  { key: "contracts", href: "/contracts", icon: FileText },
  { key: "tenders", href: "/tenders", icon: Gavel },
  { key: "digitalSignatures", href: "/signatures", icon: PenTool },
  { key: "dataRoom", href: "/data-room", icon: FolderOpen },
  { key: "pldKyc", href: "/pld-kyc", icon: Shield },
  { key: "legalRpas", href: "/rpas", icon: Bot },
  { key: "knowledgeBase", href: "/knowledge", icon: BookOpen },
  { key: "aiChat", href: "/ai-chat", icon: MessageSquare },
  { key: "users", href: "/users", icon: Users },
  { key: "settings", href: "/settings", icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()
  const { t } = useLanguage()
  const { isCollapsed } = useSidebar()

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-screen bg-sidebar border-r border-sidebar-border transition-all duration-300",
        isCollapsed ? "w-16" : "w-64",
      )}
    >
      <div className="flex h-16 items-center justify-center border-b border-sidebar-border px-6">
        <Scale className="h-8 w-8 text-primary shrink-0" />
        {!isCollapsed && <span className="ml-2 text-xl font-bold text-sidebar-foreground">LegalHub</span>}
      </div>
      <nav className="space-y-1 p-4">
        {navigationItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          return (
            <Link
              key={item.key}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                isCollapsed && "justify-center",
              )}
              title={isCollapsed ? t(item.key) : undefined}
            >
              <Icon className="h-5 w-5 shrink-0" />
              {!isCollapsed && t(item.key)}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
