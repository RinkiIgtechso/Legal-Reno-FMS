import { generateText } from "ai"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Extract text and information from PDF using AI
    const result = await generateText({
      model: "anthropic/claude-sonnet-4",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Analiza este contrato y extrae la siguiente información en formato JSON:
              {
                "name": "nombre del contrato",
                "client": "nombre del cliente o parte contratante",
                "type": "tipo de contrato (services, nda, lease, purchase, partnership)",
                "description": "descripción breve del contrato",
                "amount": "monto del contrato (solo número)",
                "currency": "moneda (USD, EUR, MXN)",
                "startDate": "fecha de inicio (formato YYYY-MM-DD)",
                "endDate": "fecha de vencimiento (formato YYYY-MM-DD)",
                "riskLevel": "nivel de riesgo estimado (low, medium, high)",
                "riskNotes": "notas sobre el riesgo identificado"
              }
              
              Si algún campo no está disponible en el documento, usa null. Responde SOLO con el JSON, sin texto adicional.`,
            },
            {
              type: "file",
              data: buffer,
              mimeType: "application/pdf",
            },
          ],
        },
      ],
    })

    // Parse the JSON response
    const extractedData = JSON.parse(result.text)

    return NextResponse.json({ success: true, data: extractedData })
  } catch (error) {
    console.error("[v0] Error extracting contract data:", error)
    return NextResponse.json({ error: "Error al procesar el documento", details: String(error) }, { status: 500 })
  }
}
