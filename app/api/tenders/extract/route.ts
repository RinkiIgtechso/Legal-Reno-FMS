import { generateText } from "ai"

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return Response.json({ success: false, error: "No file provided" }, { status: 400 })
    }

    const buffer = await file.arrayBuffer()

    const { text } = await generateText({
      model: "anthropic/claude-sonnet-4",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Extrae la siguiente información de este documento de licitación y devuélvela en formato JSON:
              - name: nombre de la licitación
              - entity: entidad que convoca
              - description: descripción breve
              - estimatedValue: valor estimado (solo número)
              - currency: moneda (USD, EUR, MXN)
              - deadline: fecha límite (formato YYYY-MM-DD)
              - deliveryDate: fecha de entrega estimada (formato YYYY-MM-DD)
              - requirements: requisitos principales (texto breve)
              - category: categoría (infrastructure, services, technology, consulting, supplies)
              - priority: prioridad (high, medium, low)
              
              Responde SOLO con el objeto JSON, sin texto adicional.`,
            },
            {
              type: "file",
              data: Buffer.from(buffer),
              mimeType: "application/pdf",
            },
          ],
        },
      ],
    })

    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      throw new Error("No JSON found in response")
    }

    const extractedData = JSON.parse(jsonMatch[0])

    return Response.json({
      success: true,
      data: extractedData,
    })
  } catch (error) {
    console.error("[v0] Error extracting tender data:", error)
    return Response.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to extract tender information",
      },
      { status: 500 },
    )
  }
}
