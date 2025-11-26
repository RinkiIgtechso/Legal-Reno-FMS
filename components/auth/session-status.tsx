"use client"

import { useSession } from "next-auth/react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { User, Mail, Shield } from "lucide-react"

export function SessionStatus() {
  const { data: session, status } = useSession()

  if (status === "loading") {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-muted rounded w-3/4" />
            <div className="h-4 bg-muted rounded w-1/2" />
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!session?.user) {
    return null
  }

  const user = session.user
  const initials = user.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase() || "U"

  const roleColors = {
    admin: "bg-red-500",
    user: "bg-blue-500",
    viewer: "bg-gray-500",
  }

  const roleLabels = {
    admin: "Administrador",
    user: "Usuario",
    viewer: "Visualizador",
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Sesión Activa</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-12 w-12">
            <AvatarImage src={user.image || ""} alt={user.name || ""} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="font-medium truncate">{user.name}</p>
            <p className="text-sm text-muted-foreground truncate">{user.email}</p>
          </div>
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">Rol:</span>
            <Badge className={roleColors[(user as any).role as keyof typeof roleColors]}>
              {roleLabels[(user as any).role as keyof typeof roleLabels]}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
