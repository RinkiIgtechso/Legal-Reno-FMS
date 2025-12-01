import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getDb } from "@/lib/db"
import { KYC } from "@/lib/db/schema"
import { ObjectId } from "mongodb"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const { id } = await params

    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "ID inválido" }, { status: 400 })
    }

    const db = await getDb()
    const kycCollection = db.collection<KYC>("kyc")

    const client = await kycCollection.findOne({ _id: new ObjectId(id) })

    if (!client) {
      return NextResponse.json(
        { error: "Cliente no encontrado" },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, client })
  } catch (error) {
    console.error("Error fetching KYC client:", error)
    return NextResponse.json(
      { error: "Error al obtener cliente" },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const { id } = await params

    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "ID inválido" }, { status: 400 })
    }

    const body = await request.json()
    const {
      clientName,
      clientType,
      rfc,
      address,
      phone,
      email,
      status,
      riskLevel,
      notes,
      documents,
    } = body

    const db = await getDb()
    const kycCollection = db.collection<KYC>("kyc")

    const updateData: Partial<KYC> = {
      updatedAt: new Date(),
    }

    if (clientName) updateData.clientName = clientName
    if (clientType) updateData.clientType = clientType
    if (rfc !== undefined) updateData.rfc = rfc
    if (address !== undefined) updateData.address = address
    if (phone !== undefined) updateData.phone = phone
    if (email !== undefined) updateData.email = email
    if (status) updateData.status = status
    if (riskLevel) updateData.riskLevel = riskLevel
    if (notes !== undefined) updateData.notes = notes
    if (documents) updateData.documents = documents

    // Si se está aprobando o rechazando, agregar información del revisor
    if (status === "approved" || status === "rejected") {
      updateData.reviewedBy = new ObjectId(session.user.id)
      updateData.reviewedAt = new Date()
    }

    const result = await kycCollection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: updateData },
      { returnDocument: "after" }
    )

    if (!result) {
      return NextResponse.json(
        { error: "Cliente no encontrado" },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, client: result })
  } catch (error) {
    console.error("Error updating KYC client:", error)
    return NextResponse.json(
      { error: "Error al actualizar cliente" },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const { id } = await params

    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "ID inválido" }, { status: 400 })
    }

    const db = await getDb()
    const kycCollection = db.collection<KYC>("kyc")

    const result = await kycCollection.deleteOne({ _id: new ObjectId(id) })

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: "Cliente no encontrado" },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting KYC client:", error)
    return NextResponse.json(
      { error: "Error al eliminar cliente" },
      { status: 500 }
    )
  }
}
