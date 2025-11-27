import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getUnreadCount } from "@/lib/notifications"

export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const count = await getUnreadCount(session.user.id)

    return NextResponse.json({ count })
  } catch (error) {
    console.error("Error fetching unread count:", error)
    return NextResponse.json({ error: "Error al obtener contador" }, { status: 500 })
  }
}
