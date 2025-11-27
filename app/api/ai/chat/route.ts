import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { invokeBedrock, Message, BEDROCK_MODELS } from "@/lib/bedrock"
import { getDb } from "@/lib/db"
import { Contract, Tender } from "@/lib/db/schema"

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const { messages, includeContext = true } = body as { 
      messages: Message[]
      includeContext?: boolean 
    }

    if (!messages || messages.length === 0) {
      return NextResponse.json(
        { error: "Se requiere al menos un mensaje" },
        { status: 400 }
      )
    }

    // Obtener contexto de la base de datos si se solicita
    let contextInfo = ""
    if (includeContext) {
      const db = await getDb()
      const contracts = db.collection<Contract>("contracts")
      const tenders = db.collection<Tender>("tenders")

      // Obtener estadísticas básicas
      const contractCount = await contracts.countDocuments({})
      const tenderCount = await tenders.countDocuments({})
      
      // Obtener contratos y licitaciones recientes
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

    // Preparar mensajes con contexto
    const enhancedMessages: Message[] = contextInfo
      ? [
          {
            role: "user" as const,
            content: `Contexto del sistema:\n${contextInfo}\n\nPregunta del usuario: ${messages[messages.length - 1].content}`
          }
        ]
      : messages

    // Invocar Bedrock
    const response = await invokeBedrock(enhancedMessages, {
      model: BEDROCK_MODELS.CLAUDE_3_5_SONNET,
      systemPrompt: `Eres un asistente legal experto especializado en licitaciones y contratos en México. 
Tu función es ayudar a los usuarios a:
- Analizar contratos y licitaciones
- Identificar riesgos legales
- Responder preguntas sobre cumplimiento
- Proporcionar recomendaciones legales
- Explicar términos y cláusulas legales

Siempre proporciona respuestas claras, precisas y basadas en el contexto proporcionado.
Si no tienes suficiente información, indícalo claramente y sugiere qué información adicional necesitas.`,
      temperature: 0.7,
      maxTokens: 2048
    })

    return NextResponse.json({
      success: true,
      message: response,
      model: BEDROCK_MODELS.CLAUDE_3_5_SONNET
    })
  } catch (error: any) {
    console.error("Error in AI chat:", error)
    return NextResponse.json(
      { 
        error: "Error al procesar la solicitud",
        details: error.message 
      },
      { status: 500 }
    )
  }
}
