import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getCollection } from "@/lib/db"
import { AIConversation } from "@/lib/db/schema"
import { ObjectId } from "mongodb"

// GET - Obtener una conversación específica
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const conversations = await getCollection<AIConversation>("ai_conversations")
    
    const conversation = await conversations.findOne({
      _id: new ObjectId(params.id),
      userId: new ObjectId((session.user as any).id)
    })

    if (!conversation) {
      return NextResponse.json(
        { error: "Conversación no encontrada" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      conversation
    })
  } catch (error: any) {
    console.error("Error fetching conversation:", error)
    return NextResponse.json(
      { error: "Error al obtener conversación" },
      { status: 500 }
    )
  }
}

// PUT - Actualizar conversación (agregar mensaje)
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const { messages, title } = body

    const conversations = await getCollection<AIConversation>("ai_conversations")

    const updateData: any = {
      updatedAt: new Date()
    }

    if (messages) {
      updateData.messages = messages.map((m: any) => ({
        ...m,
        timestamp: new Date(m.timestamp || Date.now())
      }))
    }

    if (title) {
      updateData.title = title
    }

    const result = await conversations.findOneAndUpdate(
      {
        _id: new ObjectId(params.id),
        userId: new ObjectId((session.user as any).id)
      },
      { $set: updateData },
      { returnDocument: "after" }
    )

    if (!result) {
      return NextResponse.json(
        { error: "Conversación no encontrada" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      conversation: result
    })
  } catch (error: any) {
    console.error("Error updating conversation:", error)
    return NextResponse.json(
      { error: "Error al actualizar conversación" },
      { status: 500 }
    )
  }
}

// DELETE - Eliminar conversación
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const conversations = await getCollection<AIConversation>("ai_conversations")

    const result = await conversations.deleteOne({
      _id: new ObjectId(params.id),
      userId: new ObjectId((session.user as any).id)
    })

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: "Conversación no encontrada" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: "Conversación eliminada"
    })
  } catch (error: any) {
    console.error("Error deleting conversation:", error)
    return NextResponse.json(
      { error: "Error al eliminar conversación" },
      { status: 500 }
    )
  }
}
