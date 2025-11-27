import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { answerLegalQuestion } from "@/lib/bedrock"
import { getDb } from "@/lib/db"
import { Knowledge } from "@/lib/db/schema"

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const { question, category } = body as {
      question: string
      category?: string
    }

    if (!question) {
      return NextResponse.json(
        { error: "Se requiere una pregunta" },
        { status: 400 }
      )
    }

    const db = await getDb()
    const knowledgeBase = db.collection<Knowledge>("knowledge")

    // Buscar documentos relevantes en la base de conocimientos
    const query: any = {}
    
    if (category) {
      query.category = category
    }

    // Búsqueda por texto (simple - en producción usarías embeddings)
    const keywords = question.toLowerCase().split(" ").filter(w => w.length > 3)
    if (keywords.length > 0) {
      query.$or = keywords.map(keyword => ({
        $or: [
          { title: { $regex: keyword, $options: "i" } },
          { content: { $regex: keyword, $options: "i" } },
          { tags: { $regex: keyword, $options: "i" } }
        ]
      }))
    }

    // Obtener documentos relevantes
    const relevantDocs = await knowledgeBase
      .find(query)
      .limit(5)
      .toArray()

    // Si no hay documentos relevantes, buscar todos
    let context = ""
    if (relevantDocs.length === 0) {
      const allDocs = await knowledgeBase
        .find({})
        .limit(10)
        .toArray()
      
      context = allDocs.length > 0
        ? `Base de conocimientos (documentos generales):\n\n${allDocs.map(doc => 
            `Título: ${doc.title}\nCategoría: ${doc.category}\nContenido: ${doc.content.substring(0, 500)}...\n`
          ).join("\n---\n")}`
        : "No hay documentos en la base de conocimientos."
    } else {
      context = `Base de conocimientos (documentos relevantes):\n\n${relevantDocs.map(doc => 
        `Título: ${doc.title}\nCategoría: ${doc.category}\nContenido: ${doc.content}\nFuente: ${doc.source}\n${doc.tags ? `Tags: ${doc.tags.join(", ")}` : ""}`
      ).join("\n---\n")}`
    }

    // Responder pregunta usando el contexto
    const answer = await answerLegalQuestion(question, context)

    return NextResponse.json({
      success: true,
      answer,
      relevantDocuments: relevantDocs.length,
      sources: relevantDocs.map(doc => ({
        id: doc._id.toString(),
        title: doc.title,
        category: doc.category
      }))
    })
  } catch (error: any) {
    console.error("Error in knowledge base query:", error)
    return NextResponse.json(
      { 
        error: "Error al consultar base de conocimientos",
        details: error.message 
      },
      { status: 500 }
    )
  }
}
