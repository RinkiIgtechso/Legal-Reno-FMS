"use client"

import { useSession } from "next-auth/react"

export function useAuth() {
  const { data: session, status } = useSession()

  return {
    user: session?.user,
    isAuthenticated: !!session,
    isLoading: status === "loading",
    isAdmin: (session?.user as any)?.role === "admin",
    isUser: (session?.user as any)?.role === "user",
    isViewer: (session?.user as any)?.role === "viewer",
    role: (session?.user as any)?.role,
  }
}
