import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getCollection } from "@/lib/db"
import { Contract } from "@/lib/db/schema"
import { ObjectId } from "mongodb"

// GET - Obtener un contrato específico
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    console.log("=== GET Contract API ===")
    console.log("Contract ID:", id)
    
    const session = await auth()
    console.log("Session:", session ? "exists" : "null")
    console.log("User:", session?.user?.email)
    
    if (!session?.user) {
      console.log("No session, returning 401")
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    // Validar que el ID sea un ObjectId válido
    if (!ObjectId.isValid(id)) {
      console.log("Invalid ObjectId format")
      return NextResponse.json(
        { error: "ID de contrato inválido" },
        { status: 400 }
      )
    }

    const contracts = await getCollection<Contract>("contracts")
    console.log("Searching for contract with ID:", id)
    
    const contract = await contracts.findOne({ _id: new ObjectId(id) })
    console.log("Contract found:", contract ? "yes" : "no")

    if (!contract) {
      return NextResponse.json(
        { error: "Contrato no encontrado" },
        { status: 404 }
      )
    }

    // Verificar permisos
    const userRole = (session.user as any).role
    const userId = (session.user as any).id
    console.log("User role:", userRole)
    console.log("User ID:", userId)
    console.log("Contract userId:", contract.userId?.toString())
    
    if (
      userRole !== "admin" &&
      contract.userId?.toString() !== userId
    ) {
      console.log("Permission denied")
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    console.log("Returning contract successfully")
    return NextResponse.json({
      success: true,
      contract,
    })
  } catch (error: any) {
    console.error("Error fetching contract:", error)
    return NextResponse.json(
      { 
        error: "Error al obtener contrato",
        details: error.message,
      },
      { status: 500 }
    )
  }
}

// PUT - Actualizar contrato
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
    const contracts = await getCollection<Contract>("contracts")

    // Verificar que el contrato existe y el usuario tiene permisos
    const existingContract = await contracts.findOne({
      _id: new ObjectId(id),
    })

    if (!existingContract) {
      return NextResponse.json(
        { error: "Contrato no encontrado" },
        { status: 404 }
      )
    }

    if (
      (session.user as any).role !== "admin" &&
      existingContract.userId.toString() !== (session.user as any).id
    ) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    // Actualizar
    const updateData = {
      ...body,
      updatedAt: new Date(),
    }

    // Convertir fechas si vienen como strings
    if (body.startDate) updateData.startDate = new Date(body.startDate)
    if (body.endDate) updateData.endDate = new Date(body.endDate)

    const result = await contracts.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: updateData },
      { returnDocument: "after" }
    )

    return NextResponse.json({
      success: true,
      contract: result,
    })
  } catch (error) {
    console.error("Error updating contract:", error)
    return NextResponse.json(
      { error: "Error al actualizar contrato" },
      { status: 500 }
    )
  }
}

// DELETE - Eliminar contrato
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

    const contracts = await getCollection<Contract>("contracts")

    // Verificar permisos
    const existingContract = await contracts.findOne({
      _id: new ObjectId(id),
    })

    if (!existingContract) {
      return NextResponse.json(
        { error: "Contrato no encontrado" },
        { status: 404 }
      )
    }

    if (
      (session.user as any).role !== "admin" &&
      existingContract.userId.toString() !== (session.user as any).id
    ) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    await contracts.deleteOne({ _id: new ObjectId(id) })

    return NextResponse.json({
      success: true,
      message: "Contrato eliminado",
    })
  } catch (error) {
    console.error("Error deleting contract:", error)
    return NextResponse.json(
      { error: "Error al eliminar contrato" },
      { status: 500 }
    )
  }
}
