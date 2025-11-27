import { NextRequest, NextResponse } from "next/server"
import { validateApiKey, hasPermission, checkRateLimit } from "@/lib/api-auth"
import { getDb } from "@/lib/db"
import { Tender } from "@/lib/db/schema"
import { ObjectId } from "mongodb"

// POST - Crear nueva licitación desde RPA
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

    // Rate limiting
    const rateLimit = checkRateLimit(authResult.keyData.key, 100, 60000)
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Límite de solicitudes excedido. Intenta en 1 minuto." },
        { 
          status: 429,
          headers: {
            "X-RateLimit-Limit": "100",
            "X-RateLimit-Remaining": "0",
            "X-RateLimit-Reset": new Date(Date.now() + 60000).toISOString()
          }
        }
      )
    }

    // Obtener datos del body
    const body = await request.json()

    // Validar campos requeridos
    const requiredFields = ["title", "entity", "amount", "deadline"]
    const missingFields = requiredFields.filter(field => !body[field])
    
    if (missingFields.length > 0) {
      return NextResponse.json(
        { 
          error: "Campos requeridos faltantes",
          missingFields 
        },
        { status: 400 }
      )
    }

    const db = await getDb()
    const tenders = db.collection<Tender>("tenders")

    // Verificar si ya existe (por reference o título)
    if (body.reference) {
      const existing = await tenders.findOne({ reference: body.reference })
      if (existing) {
        return NextResponse.json(
          { 
            error: "Licitación duplicada",
            message: "Ya existe una licitación con esta referencia",
            existingId: existing._id.toString()
          },
          { status: 409 }
        )
      }
    }

    // Crear licitación
    const newTender: Omit<Tender, "_id"> = {
      userId: new ObjectId("000000000000000000000000"), // Usuario del sistema RPA
      title: body.title,
      entity: body.entity,
      reference: body.reference || `RPA-${Date.now()}`,
      description: body.description || "",
      amount: parseFloat(body.amount),
      currency: body.currency || "MXN",
      deadline: new Date(body.deadline),
      status: body.status || "open",
      state: body.state, // Estado de México (opcional)
      requirements: body.requirements || [],
      documents: [],
      team: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await tenders.insertOne(newTender as any)

    return NextResponse.json(
      {
        success: true,
        message: "Licitación creada exitosamente",
        tender: {
          id: result.insertedId.toString(),
          reference: newTender.reference,
          title: newTender.title,
          entity: newTender.entity,
          amount: newTender.amount,
          deadline: newTender.deadline,
        }
      },
      { 
        status: 201,
        headers: {
          "X-RateLimit-Limit": "100",
          "X-RateLimit-Remaining": rateLimit.remaining.toString()
        }
      }
    )
  } catch (error: any) {
    console.error("Error creating tender from RPA:", error)
    return NextResponse.json(
      { 
        error: "Error al crear licitación",
        details: error.message 
      },
      { status: 500 }
    )
  }
}

// GET - Obtener licitaciones (para verificación)
export async function GET(request: NextRequest) {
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
    if (!hasPermission(authResult.keyData, "tenders:read")) {
      return NextResponse.json(
        { error: "Sin permisos para leer licitaciones" },
        { status: 403 }
      )
    }

    const { searchParams } = new URL(request.url)
    const reference = searchParams.get("reference")
    const limit = parseInt(searchParams.get("limit") || "10")
    const status = searchParams.get("status")

    const db = await getDb()
    const tenders = db.collection<Tender>("tenders")

    let query: any = {}
    
    if (reference) {
      query.reference = reference
    }
    
    if (status) {
      query.status = status
    }

    const results = await tenders
      .find(query)
      .sort({ createdAt: -1 })
      .limit(Math.min(limit, 100))
      .toArray()

    return NextResponse.json({
      success: true,
      count: results.length,
      tenders: results.map(t => ({
        id: t._id.toString(),
        reference: t.reference,
        title: t.title,
        entity: t.entity,
        amount: t.amount,
        currency: t.currency,
        deadline: t.deadline,
        status: t.status,
        state: t.state,
        createdAt: t.createdAt,
      }))
    })
  } catch (error: any) {
    console.error("Error fetching tenders from RPA:", error)
    return NextResponse.json(
      { error: "Error al obtener licitaciones" },
      { status: 500 }
    )
  }
}
