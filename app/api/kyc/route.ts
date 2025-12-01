import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getDb } from "@/lib/db"
import { KYC } from "@/lib/db/schema"
import { ObjectId } from "mongodb"

export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const db = await getDb()
    const kycCollection = db.collection<KYC>("kyc")

    const clients = await kycCollection
      .find({})
      .sort({ createdAt: -1 })
      .toArray()

    return NextResponse.json({ success: true, clients })
  } catch (error) {
    console.error("Error fetching KYC clients:", error)
    return NextResponse.json(
      { error: "Error al obtener clientes" },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const {
      clientName,
      clientType,
      rfc,
      address,
      phone,
      email,
      riskLevel,
      notes,
    } = body

    if (!clientName || !clientType) {
      return NextResponse.json(
        { error: "Nombre y tipo de cliente son requeridos" },
        { status: 400 }
      )
    }

    const db = await getDb()
    const kycCollection = db.collection<KYC>("kyc")

    const newClient: Omit<KYC, "_id"> = {
      userId: new ObjectId(session.user.id),
      clientName,
      clientType,
      rfc,
      address,
      phone,
      email,
      status: "pending",
      riskLevel: riskLevel || "low",
      documents: [],
      notes,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await kycCollection.insertOne(newClient as KYC)

    return NextResponse.json({
      success: true,
      client: { _id: result.insertedId, ...newClient },
    })
  } catch (error) {
    console.error("Error creating KYC client:", error)
    return NextResponse.json(
      { error: "Error al crear cliente" },
      { status: 500 }
    )
  }
}
