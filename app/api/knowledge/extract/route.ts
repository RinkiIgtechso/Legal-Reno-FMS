import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"

export const runtime = "edge"

export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const file = formData.get("file") as File

    if (!file) {
      return Response.json({ error: "No file provided" }, { status: 400 })
    }

    const buffer = await file.arrayBuffer()

    const { text } = await generateText({
      model: openai("gpt-4o"),
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Extrae la información clave de este documento y proporciona:
1. Título del documento
2. Categoría (Contratos, Licitaciones, Cumplimiento, Legal, Otro)
3. Resumen ejecutivo (2-3 párrafos)
4. Temas principales (lista de 5-10 temas clave)
5. Etiquetas relevantes (5-8 palabras clave)
6. Tipo de documento (Artículo, Contrato, Licitación, Evaluación KYC, Guía, etc.)

Responde en formato JSON con esta estructura:
{
  "title": "...",
  "category": "...",
  "summary": "...",
  "topics": ["..."],
  "tags": ["..."],
  "documentType": "..."
}`,
            },
            {
              type: "file",
              data: Buffer.from(buffer),
              mimeType: file.type,
            },
          ],
        },
      ],
    })

    const extracted = JSON.parse(text)

    return Response.json({
      success: true,
      ...extracted,
    })
  } catch (error) {
    console.error("[v0] Error extracting document:", error)
    return Response.json({ error: "Failed to extract document information" }, { status: 500 })
  }
}
