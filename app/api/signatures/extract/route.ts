import { generateText } from "ai"

export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const file = formData.get("file") as File

    if (!file) {
      return Response.json({ error: "No file provided" }, { status: 400 })
    }

    const fileBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(fileBuffer)

    const { text } = await generateText({
      model: "anthropic/claude-sonnet-4.5",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Analiza este documento y extrae la siguiente información en formato JSON:
              {
                "documentName": "nombre del documento",
                "signers": ["lista de firmantes o destinatarios"],
                "signatureType": "simple, advanced o qualified según el tipo de firma requerido",
                "dueDate": "fecha límite en formato YYYY-MM-DD si se menciona",
                "description": "breve descripción del documento",
                "priority": "low, medium, high o urgent según la importancia"
              }
              
              Si no encuentras algún campo, usa valores por defecto razonables.`,
            },
            {
              type: "file",
              data: buffer,
              mimeType: file.type,
            },
          ],
        },
      ],
    })

    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      return Response.json({ error: "Could not extract information" }, { status: 500 })
    }

    const extractedData = JSON.parse(jsonMatch[0])

    return Response.json({
      success: true,
      data: extractedData,
    })
  } catch (error) {
    console.error("[v0] Error extracting signature data:", error)
    return Response.json({ error: "Failed to extract document information" }, { status: 500 })
  }
}
