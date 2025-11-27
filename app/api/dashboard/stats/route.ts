import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getDb } from "@/lib/db"
import { Contract, Tender } from "@/lib/db/schema"
import { ObjectId } from "mongodb"

export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const db = await getDb()
    const contracts = db.collection<Contract>("contracts")
    const tenders = db.collection<Tender>("tenders")

    const userId = new ObjectId((session.user as any).id)
    const userRole = (session.user as any).role
    const isAdmin = userRole === "admin"

    // Fecha actual y 30 días adelante
    const now = new Date()
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)

    // 1. Contratos próximos a vencer (30 días)
    const expiringContractsQuery: any = isAdmin 
      ? { endDate: { $gte: now, $lte: thirtyDaysFromNow }, status: "active" }
      : { userId, endDate: { $gte: now, $lte: thirtyDaysFromNow }, status: "active" }
    
    const expiringContracts = await contracts.countDocuments(expiringContractsQuery)

    // 2. Licitaciones próximas (deadline en los próximos 7 días)
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
    const upcomingTendersQuery: any = isAdmin
      ? { deadline: { $gte: now, $lte: sevenDaysFromNow }, status: { $in: ["open", "in-progress"] } }
      : { userId, deadline: { $gte: now, $lte: sevenDaysFromNow }, status: { $in: ["open", "in-progress"] } }
    
    const upcomingTenders = await tenders.countDocuments(upcomingTendersQuery)

    // 3. Nivel de riesgo promedio de contratos activos
    const activeContractsQuery: any = isAdmin ? { status: "active" } : { userId, status: "active" }
    const activeContracts = await contracts.find(activeContractsQuery).toArray()
    
    let averageRisk = "low"
    if (activeContracts.length > 0) {
      const riskScores = activeContracts.map(c => {
        switch (c.riskLevel) {
          case "high": return 3
          case "medium": return 2
          case "low": return 1
          default: return 1
        }
      })
      const avgScore = riskScores.reduce((a, b) => a + b, 0) / riskScores.length
      
      if (avgScore >= 2.5) averageRisk = "high"
      else if (avgScore >= 1.5) averageRisk = "medium"
      else averageRisk = "low"
    }

    // 4. Alertas activas (contratos de alto riesgo + licitaciones urgentes)
    const highRiskContractsQuery: any = isAdmin
      ? { status: "active", riskLevel: "high" }
      : { userId, status: "active", riskLevel: "high" }
    
    const highRiskContracts = await contracts.countDocuments(highRiskContractsQuery)

    // Licitaciones urgentes (vencen en 3 días o menos)
    const threeDaysFromNow = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000)
    const urgentTendersQuery: any = isAdmin
      ? { deadline: { $gte: now, $lte: threeDaysFromNow }, status: { $in: ["open", "in-progress"] } }
      : { userId, deadline: { $gte: now, $lte: threeDaysFromNow }, status: { $in: ["open", "in-progress"] } }
    
    const urgentTenders = await tenders.countDocuments(urgentTendersQuery)

    const activeAlerts = highRiskContracts + urgentTenders

    // 5. Estadísticas adicionales
    const totalContractsQuery = isAdmin ? {} : { userId }
    const totalContracts = await contracts.countDocuments(totalContractsQuery)
    
    const totalTendersQuery = isAdmin ? {} : { userId }
    const totalTenders = await tenders.countDocuments(totalTendersQuery)

    return NextResponse.json({
      success: true,
      stats: {
        expiringContracts,
        upcomingTenders,
        averageRisk,
        activeAlerts,
        totalContracts,
        totalTenders,
        highRiskContracts,
        urgentTenders
      }
    })
  } catch (error: any) {
    console.error("Error fetching dashboard stats:", error)
    return NextResponse.json(
      { error: "Error al obtener estadísticas" },
      { status: 500 }
    )
  }
}
