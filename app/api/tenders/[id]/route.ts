import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getCollection } from "@/lib/db"
import { Tender } from "@/lib/db/schema"
import { ObjectId } from "mongodb"

// GET - Obtener una licitación específica
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const session = await auth()
    
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "ID de licitación inválido" },
        { status: 400 }
      )
    }

    const tenders = await getCollection<Tender>("tenders")
    const tender = await tenders.findOne({ _id: new ObjectId(id) })

    if (!tender) {
      return NextResponse.json(
        { error: "Licitación no encontrada" },
        { status: 404 }
      )
    }

    // Verificar permisos
    const userRole = (session.user as any).role
    const userId = (session.user as any).id
    
    if (
      userRole !== "admin" &&
      tender.userId?.toString() !== userId
    ) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    return NextResponse.json({
      success: true,
      tender,
    })
  } catch (error: any) {
    console.error("Error fetching tender:", error)
    return NextResponse.json(
      { error: "Error al obtener licitación", details: error.message },
      { status: 500 }
    )
  }
}

// PUT - Actualizar licitación
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const session = await auth()
    
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const tenders = await getCollection<Tender>("tenders")

    const existingTender = await tenders.findOne({
      _id: new ObjectId(id),
    })

    if (!existingTender) {
      return NextResponse.json(
        { error: "Licitación no encontrada" },
        { status: 404 }
      )
    }

    if (
      (session.user as any).role !== "admin" &&
      existingTender.userId.toString() !== (session.user as any).id
    ) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const updateData = {
      ...body,
      updatedAt: new Date(),
    }

    if (body.deadline) updateData.deadline = new Date(body.deadline)

    const result = await tenders.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: updateData },
      { returnDocument: "after" }
    )

    return NextResponse.json({
      success: true,
      tender: result,
    })
  } catch (error) {
    console.error("Error updating tender:", error)
    return NextResponse.json(
      { error: "Error al actualizar licitación" },
      { status: 500 }
    )
  }
}

// DELETE - Eliminar licitación
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const session = await auth()
    
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const tenders = await getCollection<Tender>("tenders")

    const existingTender = await tenders.findOne({
      _id: new ObjectId(id),
    })

    if (!existingTender) {
      return NextResponse.json(
        { error: "Licitación no encontrada" },
        { status: 404 }
      )
    }

    if (
      (session.user as any).role !== "admin" &&
      existingTender.userId.toString() !== (session.user as any).id
    ) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    await tenders.deleteOne({ _id: new ObjectId(id) })

    return NextResponse.json({
      success: true,
      message: "Licitación eliminada",
    })
  } catch (error) {
    console.error("Error deleting tender:", error)
    return NextResponse.json(
      { error: "Error al eliminar licitación" },
      { status: 500 }
    )
  }
}
