import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getCollection } from "@/lib/db"
import { Tender, User } from "@/lib/db/schema"
import { ObjectId } from "mongodb"

// GET - Obtener equipo de una licitación
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const session = await auth()
    if (!session?.user?.email) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const tenders = await getCollection<Tender>("tenders")
    const tender = await tenders.findOne({ _id: new ObjectId(id) })

    if (!tender) {
      return NextResponse.json(
        { error: "Licitación no encontrada" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      team: tender.team || [],
    })
  } catch (error: any) {
    console.error("Error fetching team:", error)
    return NextResponse.json(
      { error: "Error al obtener equipo", details: error.message },
      { status: 500 }
    )
  }
}

// POST - Agregar miembro al equipo
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const session = await auth()
    if (!session?.user?.email) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const { userId, role } = body

    if (!userId || !role) {
      return NextResponse.json(
        { error: "userId y role son requeridos" },
        { status: 400 }
      )
    }

    // Obtener información del usuario a agregar
    const users = await getCollection<User>("users")
    const userToAdd = await users.findOne({ _id: new ObjectId(userId) })

    if (!userToAdd) {
      return NextResponse.json(
        { error: "Usuario no encontrado" },
        { status: 404 }
      )
    }

    // Verificar que la licitación existe
    const tenders = await getCollection<Tender>("tenders")
    const tender = await tenders.findOne({ _id: new ObjectId(id) })

    if (!tender) {
      return NextResponse.json(
        { error: "Licitación no encontrada" },
        { status: 404 }
      )
    }

    // Verificar que el usuario no esté ya en el equipo
    if (tender.team?.some((member) => member.userId.toString() === userId)) {
      return NextResponse.json(
        { error: "El usuario ya está en el equipo" },
        { status: 400 }
      )
    }

    // Agregar miembro al equipo
    const teamMember = {
      userId: new ObjectId(userId),
      name: userToAdd.name,
      email: userToAdd.email,
      role,
      addedAt: new Date(),
      addedBy: session.user.email,
    }

    const result = await tenders.updateOne(
      { _id: new ObjectId(id) },
      {
        $push: { team: teamMember },
        $set: { updatedAt: new Date() },
      }
    )

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: "Licitación no encontrada" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      member: teamMember,
      message: "Miembro agregado al equipo exitosamente",
    })
  } catch (error: any) {
    console.error("Error adding team member:", error)
    return NextResponse.json(
      { error: "Error al agregar miembro", details: error.message },
      { status: 500 }
    )
  }
}

// DELETE - Eliminar miembro del equipo
export async function DELETE(request: Request) {
  try {
    const session = await auth()
    if (!session?.user?.email) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const tenderId = searchParams.get("tenderId")
    const userId = searchParams.get("userId")

    if (!tenderId || !userId) {
      return NextResponse.json(
        { error: "Parámetros faltantes" },
        { status: 400 }
      )
    }

    const tenders = await getCollection<Tender>("tenders")

    const result = await tenders.updateOne(
      { _id: new ObjectId(tenderId) },
      {
        $pull: { team: { userId: new ObjectId(userId) } },
        $set: { updatedAt: new Date() },
      }
    )

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: "Licitación no encontrada" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: "Miembro eliminado del equipo exitosamente",
    })
  } catch (error: any) {
    console.error("Error removing team member:", error)
    return NextResponse.json(
      { error: "Error al eliminar miembro", details: error.message },
      { status: 500 }
    )
  }
}

// PATCH - Actualizar rol de un miembro
export async function PATCH(request: Request) {
  try {
    const session = await auth()
    if (!session?.user?.email) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const { tenderId, userId, role } = body

    if (!tenderId || !userId || !role) {
      return NextResponse.json(
        { error: "Parámetros faltantes" },
        { status: 400 }
      )
    }

    const tenders = await getCollection<Tender>("tenders")

    const result = await tenders.updateOne(
      {
        _id: new ObjectId(tenderId),
        "team.userId": new ObjectId(userId),
      },
      {
        $set: {
          "team.$.role": role,
          updatedAt: new Date(),
        },
      }
    )

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: "Licitación o miembro no encontrado" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: "Rol actualizado exitosamente",
    })
  } catch (error: any) {
    console.error("Error updating team member role:", error)
    return NextResponse.json(
      { error: "Error al actualizar rol", details: error.message },
      { status: 500 }
    )
  }
}
