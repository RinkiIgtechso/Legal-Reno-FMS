import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getCollection } from "@/lib/db"
import { AIConversation } from "@/lib/db/schema"
import { ObjectId } from "mongodb"

// GET - Obtener todas las conversaciones del usuario
export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const conversations = await getCollection<AIConversation>("ai_conversations")
    
    const userConversations = await conversations
      .find({ userId: new ObjectId((session.user as any).id) })
      .sort({ updatedAt: -1 })
      .toArray()

    return NextResponse.json({
      success: true,
      conversations: userConversations
    })
  } catch (error: any) {
    console.error("Error fetching conversations:", error)
    return NextResponse.json(
      { error: "Error al obtener conversaciones" },
      { status: 500 }
    )
  }
}

// POST - Crear nueva conversación
export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const { title } = body

    const conversations = await getCollection<AIConversation>("ai_conversations")

    const newConversation: Omit<AIConversation, "_id"> = {
      userId: new ObjectId((session.user as any).id),
      title: title || "Nueva conversación",
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date()
    }

    const result = await conversations.insertOne(newConversation as any)

    return NextResponse.json({
      success: true,
      conversation: {
        ...newConversation,
        _id: result.insertedId
      }
    }, { status: 201 })
  } catch (error: any) {
    console.error("Error creating conversation:", error)
    return NextResponse.json(
      { error: "Error al crear conversación" },
      { status: 500 }
    )
  }
}
