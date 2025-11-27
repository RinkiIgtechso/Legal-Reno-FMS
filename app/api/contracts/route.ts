import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getCollection } from "@/lib/db"
import { Contract } from "@/lib/db/schema"
import { ObjectId } from "mongodb"
import { createNotification } from "@/lib/notifications"

// GET - Obtener todos los contratos del usuario
export async function GET(request: Request) {
  try {
    const session = await auth()
    
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")
    const type = searchParams.get("type")
    const riskLevel = searchParams.get("riskLevel")
    const search = searchParams.get("search")
    const limit = searchParams.get("limit") ? parseInt(searchParams.get("limit")!) : undefined

    const contracts = await getCollection<Contract>("contracts")
    
    // Construir filtro
    const filter: any = {}
    
    // Filtrar por usuario (admin ve todos, otros solo los suyos)
    if ((session.user as any).role !== "admin") {
      filter.userId = new ObjectId((session.user as any).id)
    }
    
    if (status && status !== "all") {
      filter.status = status
    }
    
    if (type && type !== "all") {
      filter.type = type
    }
    
    if (riskLevel && riskLevel !== "all") {
      filter.riskLevel = riskLevel
    }
    
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { client: { $regex: search, $options: "i" } },
      ]
    }

    let query = contracts.find(filter).sort({ createdAt: -1 })
    
    if (limit) {
      query = query.limit(limit)
    }
    
    const contractsList = await query.toArray()

    return NextResponse.json({
      success: true,
      contracts: contractsList,
    })
  } catch (error) {
    console.error("Error fetching contracts:", error)
    return NextResponse.json(
      { error: "Error al obtener contratos" },
      { status: 500 }
    )
  }
}

// POST - Crear nuevo contrato
export async function POST(request: Request) {
  try {
    const session = await auth()
    
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const {
      name,
      client,
      type,
      description,
      amount,
      currency,
      startDate,
      endDate,
      riskLevel,
      riskNotes,
      fileUrl,
      clauses,
      documents,
      history,
    } = body

    // Validaciones
    if (!name || !client || !type) {
      return NextResponse.json(
        { error: "Faltan campos requeridos" },
        { status: 400 }
      )
    }

    const contracts = await getCollection<Contract>("contracts")

    const newContract: Omit<Contract, "_id"> = {
      userId: new ObjectId((session.user as any).id),
      name,
      client,
      type,
      description: description || "",
      amount: amount || 0,
      currency: currency || "MXN",
      startDate: startDate ? new Date(startDate) : new Date(),
      endDate: endDate ? new Date(endDate) : new Date(),
      status: body.status || "draft",
      riskLevel: riskLevel || "low",
      riskNotes,
      fileUrl,
      clauses: clauses || [],
      documents: documents
        ? documents.map((doc: any) => ({
            ...doc,
            uploadedAt: new Date(doc.uploadedAt),
          }))
        : [],
      history: history
        ? history.map((h: any) => ({
            ...h,
            timestamp: new Date(h.timestamp),
          }))
        : [],
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await contracts.insertOne(newContract as any)

    // Crear notificación para el usuario
    await createNotification({
      userId: (session.user as any).id,
      type: "contract_created",
      title: "Nuevo contrato creado",
      message: `Se ha creado el contrato "${name}" con ${client}. Fecha de finalización: ${new Date(endDate).toLocaleDateString()}`,
      relatedId: result.insertedId,
      relatedType: "contract",
    })

    return NextResponse.json(
      {
        success: true,
        contract: { ...newContract, _id: result.insertedId },
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("Error creating contract:", error)
    return NextResponse.json(
      { error: "Error al crear contrato" },
      { status: 500 }
    )
  }
}
