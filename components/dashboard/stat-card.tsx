import type { LucideIcon } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import Link from "next/link"

interface StatCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  variant?: "default" | "primary" | "success" | "warning" | "destructive"
  href?: string
}

export function StatCard({ title, value, icon: Icon, variant = "default", href }: StatCardProps) {
  const variantClasses = {
    default: "bg-card",
    primary: "bg-primary text-primary-foreground",
    success: "bg-success text-success-foreground",
    warning: "bg-warning text-warning-foreground",
    destructive: "bg-destructive text-destructive-foreground",
  }

  const content = (
    <Card
      className={cn(
        "border-0",
        variantClasses[variant],
        href && "cursor-pointer transition-all hover:scale-105 hover:shadow-lg",
      )}
    >
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium opacity-90">{title}</p>
            <p className="text-3xl font-bold mt-2">{value}</p>
          </div>
          <Icon className="h-12 w-12 opacity-80" />
        </div>
      </CardContent>
    </Card>
  )

  if (href) {
    return <Link href={href}>{content}</Link>
  }

  return content
}
