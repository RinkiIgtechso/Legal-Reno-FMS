import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getCollection } from "@/lib/db"
import { Tender } from "@/lib/db/schema"
import { createNotification } from "@/lib/notifications"

// GET - Obtener todas las licitaciones
export async function GET(request: Request) {
  try {
    const session = await auth()
    
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")
    const priority = searchParams.get("priority")
    const search = searchParams.get("search")
    const limit = searchParams.get("limit") ? parseInt(searchParams.get("limit")!) : undefined

    const tenders = await getCollection<Tender>("tenders")
    
    let query: any = {}
    
    // Filtrar por usuario (admin ve todos, usuario normal solo los suyos)
    const userRole = (session.user as any).role
    if (userRole !== "admin") {
      query.userId = (session.user as any).id
    }

    if (status && status !== "all") {
      query.status = status
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { entity: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ]
    }

    let tendersQuery = tenders.find(query).sort({ createdAt: -1 })
    
    if (limit) {
      tendersQuery = tendersQuery.limit(limit)
    }
    
    const results = await tendersQuery.toArray()

    return NextResponse.json({
      success: true,
      tenders: results,
    })
  } catch (error: any) {
    console.error("Error fetching tenders:", error)
    return NextResponse.json(
      { error: "Error al obtener licitaciones", details: error.message },
      { status: 500 }
    )
  }
}

// POST - Crear nueva licitación
export async function POST(request: Request) {
  try {
    const session = await auth()
    
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const tenders = await getCollection<Tender>("tenders")

    const newTender: Tender = {
      userId: (session.user as any).id,
      title: body.title,
      entity: body.entity,
      reference: body.reference || `TND-${Date.now()}`,
      description: body.description,
      amount: body.amount,
      currency: body.currency,
      deadline: new Date(body.deadline),
      status: body.status || "open",
      requirements: body.requirements || [],
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await tenders.insertOne(newTender as any)

    // Crear notificación para el usuario
    await createNotification({
      userId: (session.user as any).id,
      type: "tender_created",
      title: "Nueva licitación creada",
      message: `Se ha creado la licitación "${body.title}" con fecha límite ${new Date(body.deadline).toLocaleDateString()}`,
      relatedId: result.insertedId,
      relatedType: "tender",
    })

    return NextResponse.json({
      success: true,
      tender: { ...newTender, _id: result.insertedId },
    })
  } catch (error: any) {
    console.error("Error creating tender:", error)
    return NextResponse.json(
      { error: "Error al crear licitación", details: error.message },
      { status: 500 }
    )
  }
}
