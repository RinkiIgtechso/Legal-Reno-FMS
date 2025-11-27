import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getDb } from "@/lib/db"
import { Contract, Tender } from "@/lib/db/schema"
import OpenAI from "openai"

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const { messages, includeContext = true } = body

    if (!messages || messages.length === 0) {
      return NextResponse.json(
        { error: "Se requiere al menos un mensaje" },
        { status: 400 }
      )
    }

    // Obtener contexto de la base de datos
    let contextInfo = ""
    if (includeContext) {
      const db = await getDb()
      const contracts = db.collection<Contract>("contracts")
      const tenders = db.collection<Tender>("tenders")

      const contractCount = await contracts.countDocuments({})
      const tenderCount = await tenders.countDocuments({})
      
      const recentContracts = await contracts
        .find({})
        .sort({ createdAt: -1 })
        .limit(5)
        .toArray()

      const recentTenders = await tenders
        .find({})
        .sort({ createdAt: -1 })
        .limit(5)
        .toArray()

      contextInfo = `
Información del sistema:
- Total de contratos: ${contractCount}
- Total de licitaciones: ${tenderCount}

Contratos recientes:
${recentContracts.map(c => `- ${c.name} (${c.client}) - Estado: ${c.status}`).join("\n")}

Licitaciones recientes:
${recentTenders.map(t => `- ${t.title} (${t.entity}) - Estado: ${t.status}`).join("\n")}
`
    }

    // Preparar mensajes para OpenAI
    const systemMessage = {
      role: "system" as const,
      content: `Eres un asistente legal experto especializado en licitaciones y contratos en México. 
Tu función es ayudar a los usuarios a:
- Analizar contratos y licitaciones
- Identificar riesgos legales
- Responder preguntas sobre cumplimiento
- Proporcionar recomendaciones legales
- Explicar términos y cláusulas legales

Siempre proporciona respuestas claras, precisas y basadas en el contexto proporcionado.
Si no tienes suficiente información, indícalo claramente y sugiere qué información adicional necesitas.

${contextInfo ? `\nContexto del sistema:\n${contextInfo}` : ""}`
    }

    const userMessages = messages.map((m: any) => ({
      role: m.role,
      content: m.content
    }))

    // Llamar a OpenAI
    const completion = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [systemMessage, ...userMessages],
      temperature: 0.7,
      max_tokens: 2048,
    })

    const responseMessage = completion.choices[0].message.content

    return NextResponse.json({
      success: true,
      message: responseMessage,
      model: "gpt-4-turbo-preview"
    })
  } catch (error: any) {
    console.error("Error in AI chat (OpenAI):", error)
    return NextResponse.json(
      { 
        error: "Error al procesar la solicitud",
        details: error.message 
      },
      { status: 500 }
    )
  }
}
