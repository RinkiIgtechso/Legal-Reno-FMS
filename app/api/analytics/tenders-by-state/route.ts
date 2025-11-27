import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getDb } from "@/lib/db"
import { Tender } from "@/lib/db/schema"

// Función para extraer el estado desde el nombre de la entidad
function extractStateFromEntity(entity: string): string | null {
  const entityLower = entity.toLowerCase()
  
  // Mapeo de palabras clave a códigos de estado
  const stateKeywords: Record<string, string[]> = {
    "CDMX": ["ciudad de méxico", "cdmx", "ciudad de mexico"],
    "JAL": ["jalisco", "guadalajara"],
    "NL": ["nuevo león", "nuevo leon", "monterrey"],
    "MEX": ["estado de méxico", "estado de mexico", "edomex", "toluca"],
    "PUE": ["puebla"],
    "GTO": ["guanajuato"],
    "VER": ["veracruz"],
    "QRO": ["querétaro", "queretaro"],
    "CHIH": ["chihuahua"],
    "COAH": ["coahuila"],
    "TAMPS": ["tamaulipas"],
    "SIN": ["sinaloa", "culiacán", "culiacan"],
    "BCN": ["baja california", "tijuana", "mexicali"],
    "YUC": ["yucatán", "yucatan", "mérida", "merida"],
    "SON": ["sonora", "hermosillo"],
    "CHIS": ["chiapas"],
    "OAX": ["oaxaca"],
    "TAB": ["tabasco"],
    "CAMP": ["campeche"],
    "QROO": ["quintana roo", "cancún", "cancun"],
    "AGS": ["aguascalientes"],
    "BCS": ["baja california sur", "la paz"],
    "COL": ["colima"],
    "DGO": ["durango"],
    "GRO": ["guerrero", "acapulco"],
    "HGO": ["hidalgo", "pachuca"],
    "MICH": ["michoacán", "michoacan", "morelia"],
    "MOR": ["morelos", "cuernavaca"],
    "NAY": ["nayarit"],
    "SLP": ["san luis potosí", "san luis potosi"],
    "TLAX": ["tlaxcala"],
    "ZAC": ["zacatecas"]
  }
  
  // Buscar coincidencias
  for (const [stateCode, keywords] of Object.entries(stateKeywords)) {
    for (const keyword of keywords) {
      if (entityLower.includes(keyword)) {
        return stateCode
      }
    }
  }
  
  return null
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const db = await getDb()
    const tenders = db.collection<Tender>("tenders")

    // Obtener todas las licitaciones activas
    const activeTenders = await tenders.find({
      status: { $in: ["open", "in-progress", "submitted"] }
    }).toArray()

    // Agrupar por estado extrayendo desde entity o usando state si existe
    const stateGroups: Record<string, { count: number; totalAmount: number }> = {}
    
    for (const tender of activeTenders) {
      // Usar el campo state si existe, sino extraer del entity
      let stateCode: string | null | undefined = tender.state
      if (!stateCode && tender.entity) {
        stateCode = extractStateFromEntity(tender.entity)
      }
      
      if (stateCode) {
        if (!stateGroups[stateCode]) {
          stateGroups[stateCode] = { count: 0, totalAmount: 0 }
        }
        stateGroups[stateCode].count++
        stateGroups[stateCode].totalAmount += tender.amount || 0
      }
    }

    // Convertir a array
    const results = Object.entries(stateGroups).map(([stateCode, data]) => ({
      _id: stateCode,
      count: data.count,
      totalAmount: data.totalAmount
    })).sort((a, b) => b.count - a.count)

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
        tenders: result.count,
        totalAmount: result.totalAmount,
        coordinates: stateCoordinates[result._id]?.coordinates || { x: 400, y: 350 },
      }))

    return NextResponse.json({
      states: formattedResults,
      total: formattedResults.reduce((acc, s) => acc + s.tenders, 0),
    })
  } catch (error) {
    console.error("Error fetching tenders by state:", error)
    return NextResponse.json({ error: "Error al obtener datos" }, { status: 500 })
  }
}
