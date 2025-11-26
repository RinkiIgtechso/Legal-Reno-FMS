import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"

export const runtime = "edge"

export async function POST(req: Request) {
  try {
    const { query, context } = await req.json()

    const { text } = await generateText({
      model: openai("gpt-4o"),
      system: `Eres un asistente legal experto con acceso a una base de conocimiento completa.
Tu trabajo es analizar y responder consultas basándote en el contexto proporcionado de contratos,
licitaciones, documentos de cumplimiento y artículos legales.

Proporciona respuestas precisas, citando las fuentes relevantes cuando sea posible.
Si la información no está en el contexto, indícalo claramente.`,
      prompt: `Contexto de la base de conocimiento:
${context
  .map(
    (doc: any) => `
Fuente: ${doc.title} (${doc.category})
Contenido: ${doc.content}
Fecha: ${doc.date}
`,
  )
  .join("\n---\n")}

Consulta del usuario: ${query}

Por favor, proporciona una respuesta detallada basada en el contexto anterior.`,
    })

    return Response.json({
      success: true,
      answer: text,
      sources: context.map((doc: any) => ({
        title: doc.title,
        category: doc.category,
      })),
    })
  } catch (error) {
    console.error("[v0] Error analyzing query:", error)
    return Response.json({ error: "Failed to analyze query" }, { status: 500 })
  }
}
