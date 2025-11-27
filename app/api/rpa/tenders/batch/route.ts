import { NextRequest, NextResponse } from "next/server"
import { validateApiKey, hasPermission, checkRateLimit } from "@/lib/api-auth"
import { getDb } from "@/lib/db"
import { Tender } from "@/lib/db/schema"
import { ObjectId } from "mongodb"

// POST - Crear múltiples licitaciones en batch
export async function POST(request: NextRequest) {
  try {
    // Validar API Key
    const authResult = await validateApiKey(request)
    if (!authResult.valid || !authResult.keyData) {
      return NextResponse.json(
        { error: authResult.error || "No autorizado" },
        { status: 401 }
      )
    }

    // Verificar permisos
    if (!hasPermission(authResult.keyData, "tenders:create")) {
      return NextResponse.json(
        { error: "Sin permisos para crear licitaciones" },
        { status: 403 }
      )
    }

    // Rate limiting (más permisivo para batch)
    const rateLimit = checkRateLimit(authResult.keyData.key + ":batch", 10, 60000)
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Límite de solicitudes batch excedido. Intenta en 1 minuto." },
        { status: 429 }
      )
    }

    // Obtener datos del body
    const body = await request.json()

    if (!Array.isArray(body.tenders)) {
      return NextResponse.json(
        { error: "Se esperaba un array de licitaciones en 'tenders'" },
        { status: 400 }
      )
    }

    if (body.tenders.length === 0) {
      return NextResponse.json(
        { error: "El array de licitaciones está vacío" },
        { status: 400 }
      )
    }

    if (body.tenders.length > 100) {
      return NextResponse.json(
        { error: "Máximo 100 licitaciones por batch" },
        { status: 400 }
      )
    }

    const db = await getDb()
    const tenders = db.collection<Tender>("tenders")

    const results = {
      success: [] as any[],
      failed: [] as any[],
      duplicates: [] as any[]
    }

    // Procesar cada licitación
    for (let i = 0; i < body.tenders.length; i++) {
      const tenderData = body.tenders[i]

      try {
        // Validar campos requeridos
        if (!tenderData.title || !tenderData.entity || !tenderData.amount || !tenderData.deadline) {
          results.failed.push({
            index: i,
            data: tenderData,
            error: "Campos requeridos faltantes"
          })
          continue
        }

        // Verificar duplicados
        if (tenderData.reference) {
          const existing = await tenders.findOne({ reference: tenderData.reference })
          if (existing) {
            results.duplicates.push({
              index: i,
              reference: tenderData.reference,
              existingId: existing._id.toString()
            })
            continue
          }
        }

        // Crear licitación
        const newTender: Omit<Tender, "_id"> = {
          userId: new ObjectId("000000000000000000000000"),
          title: tenderData.title,
          entity: tenderData.entity,
          reference: tenderData.reference || `RPA-${Date.now()}-${i}`,
          description: tenderData.description || "",
          amount: parseFloat(tenderData.amount),
          currency: tenderData.currency || "MXN",
          deadline: new Date(tenderData.deadline),
          status: tenderData.status || "open",
          state: tenderData.state,
          requirements: tenderData.requirements || [],
          documents: [],
          team: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        }

        const result = await tenders.insertOne(newTender as any)

        results.success.push({
          index: i,
          id: result.insertedId.toString(),
          reference: newTender.reference,
          title: newTender.title
        })
      } catch (error: any) {
        results.failed.push({
          index: i,
          data: tenderData,
          error: error.message
        })
      }
    }

    return NextResponse.json({
      success: true,
      summary: {
        total: body.tenders.length,
        created: results.success.length,
        failed: results.failed.length,
        duplicates: results.duplicates.length
      },
      results
    }, { status: 201 })
  } catch (error: any) {
    console.error("Error creating tenders batch from RPA:", error)
    return NextResponse.json(
      { 
        error: "Error al crear licitaciones en batch",
        details: error.message 
      },
      { status: 500 }
    )
  }
}
