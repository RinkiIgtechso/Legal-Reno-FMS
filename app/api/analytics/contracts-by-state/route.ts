import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getDb } from "@/lib/db"
import { Contract } from "@/lib/db/schema"

export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const db = await getDb()
    const contracts = db.collection<Contract>("contracts")

    // Agregación para contar contratos por estado
    const pipeline = [
      {
        $match: {
          status: { $in: ["active", "draft"] }, // Solo contratos activos o en borrador
        },
      },
      {
        $group: {
          _id: "$state", // Asumiendo que hay un campo 'state' en los contratos
          count: { $sum: 1 },
          totalAmount: { $sum: "$amount" },
        },
      },
      {
        $sort: { count: -1 },
      },
    ]

    const results = await contracts.aggregate(pipeline).toArray()

    // Mapeo de estados de México con coordenadas
    const stateCoordinates: Record<string, { name: string; coordinates: { x: number; y: number } }> = {
      "CDMX": { name: "Ciudad de México", coordinates: { x: 450, y: 380 } },
      "JAL": { name: "Jalisco", coordinates: { x: 320, y: 380 } },
      "NL": { name: "Nuevo León", coordinates: { x: 450, y: 280 } },
      "MEX": { name: "Estado de México", coordinates: { x: 460, y: 370 } },
      "PUE": { name: "Puebla", coordinates: { x: 490, y: 400 } },
      "GTO": { name: "Guanajuato", coordinates: { x: 400, y: 360 } },
      "VER": { name: "Veracruz", coordinates: { x: 510, y: 400 } },
      "QRO": { name: "Querétaro", coordinates: { x: 420, y: 360 } },
      "CHIH": { name: "Chihuahua", coordinates: { x: 320, y: 220 } },
      "COAH": { name: "Coahuila", coordinates: { x: 400, y: 260 } },
      "TAMPS": { name: "Tamaulipas", coordinates: { x: 480, y: 300 } },
      "SIN": { name: "Sinaloa", coordinates: { x: 300, y: 300 } },
      "BCN": { name: "Baja California", coordinates: { x: 180, y: 200 } },
      "YUC": { name: "Yucatán", coordinates: { x: 600, y: 380 } },
      "SON": { name: "Sonora", coordinates: { x: 260, y: 240 } },
      "CHIS": { name: "Chiapas", coordinates: { x: 560, y: 480 } },
      "OAX": { name: "Oaxaca", coordinates: { x: 520, y: 450 } },
      "TAB": { name: "Tabasco", coordinates: { x: 560, y: 420 } },
      "CAMP": { name: "Campeche", coordinates: { x: 580, y: 400 } },
      "QROO": { name: "Quintana Roo", coordinates: { x: 620, y: 380 } },
      "AGS": { name: "Aguascalientes", coordinates: { x: 380, y: 360 } },
      "BCS": { name: "Baja California Sur", coordinates: { x: 220, y: 300 } },
      "COL": { name: "Colima", coordinates: { x: 320, y: 400 } },
      "DGO": { name: "Durango", coordinates: { x: 340, y: 300 } },
      "GRO": { name: "Guerrero", coordinates: { x: 460, y: 430 } },
      "HGO": { name: "Hidalgo", coordinates: { x: 470, y: 370 } },
      "MICH": { name: "Michoacán", coordinates: { x: 380, y: 400 } },
      "MOR": { name: "Morelos", coordinates: { x: 470, y: 400 } },
      "NAY": { name: "Nayarit", coordinates: { x: 300, y: 360 } },
      "SLP": { name: "San Luis Potosí", coordinates: { x: 420, y: 340 } },
      "TLAX": { name: "Tlaxcala", coordinates: { x: 480, y: 390 } },
      "ZAC": { name: "Zacatecas", coordinates: { x: 380, y: 340 } },
    }

    // Formatear resultados con coordenadas
    const formattedResults = results
      .filter((r) => r._id && stateCoordinates[r._id])
      .map((result) => ({
        id: result._id,
        name: stateCoordinates[result._id]?.name || result._id,
        contracts: result.count,
        totalAmount: result.totalAmount,
        coordinates: stateCoordinates[result._id]?.coordinates || { x: 400, y: 350 },
      }))

    // Si no hay datos reales, devolver datos de ejemplo
    if (formattedResults.length === 0) {
      return NextResponse.json({
        states: [
          { id: "CDMX", name: "Ciudad de México", contracts: 0, totalAmount: 0, coordinates: { x: 450, y: 380 } },
          { id: "JAL", name: "Jalisco", contracts: 0, totalAmount: 0, coordinates: { x: 320, y: 380 } },
          { id: "NL", name: "Nuevo León", contracts: 0, totalAmount: 0, coordinates: { x: 450, y: 280 } },
        ],
        total: 0,
      })
    }

    return NextResponse.json({
      states: formattedResults,
      total: formattedResults.reduce((acc, s) => acc + s.contracts, 0),
    })
  } catch (error) {
    console.error("Error fetching contracts by state:", error)
    return NextResponse.json({ error: "Error al obtener datos" }, { status: 500 })
  }
}
