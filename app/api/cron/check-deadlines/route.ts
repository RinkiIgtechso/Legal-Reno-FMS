import { NextRequest, NextResponse } from "next/server"
import { notifyUpcomingDeadlines, notifyExpiringContracts } from "@/lib/notifications"

// Esta ruta debe ser llamada por un cron job (ej: Vercel Cron, GitHub Actions, etc.)
// O puede ser configurada con un servicio externo como cron-job.org
export async function GET(request: NextRequest) {
  try {
    // Verificar token de autorización para seguridad
    const authHeader = request.headers.get("authorization")
    const cronSecret = process.env.CRON_SECRET || "your-secret-key"
    
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    // Ejecutar verificaciones
    const tendersNotified = await notifyUpcomingDeadlines()
    const contractsNotified = await notifyExpiringContracts()

    return NextResponse.json({
      success: true,
      tendersNotified,
      contractsNotified,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Error in cron job:", error)
    return NextResponse.json(
      { error: "Error al ejecutar verificaciones" },
      { status: 500 }
    )
  }
}
