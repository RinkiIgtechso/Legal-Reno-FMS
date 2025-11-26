import { NextResponse } from "next/server"
import { writeFile } from "fs/promises"
import { join } from "path"

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    // Verificar que sea un PDF
    if (file.type !== "application/pdf") {
      return NextResponse.json(
        { error: "Solo se permiten archivos PDF" },
        { status: 400 }
      )
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Generar nombre único para el archivo
    const timestamp = Date.now()
    const sanitizedFileName = file.name
      .replace(/[^a-zA-Z0-9.-]/g, "_")
      .replace(/_{2,}/g, "_")
    const uniqueFileName = `${timestamp}_${sanitizedFileName}`
    
    // Guardar el archivo en public/documents
    const filePath = join(process.cwd(), "public", "documents", uniqueFileName)
    
    try {
      await writeFile(filePath, buffer)
      console.log("✅ Archivo guardado:", uniqueFileName)
    } catch (saveError) {
      console.error("Error guardando archivo:", saveError)
      // Continuar aunque falle el guardado
    }

    // Extraer texto del PDF usando dynamic import
    let pdfText = ""
    try {
      const pdfParse = await import("pdf-parse")
      // @ts-ignore - pdf-parse tiene problemas con tipos en ESM
      const pdfData = await pdfParse(buffer)
      pdfText = pdfData.text
    } catch (pdfError) {
      console.error("Error parsing PDF:", pdfError)
      // Si falla la extracción de PDF, usar el nombre del archivo
      pdfText = `Documento: ${file.name}`
    }

    if (!pdfText || pdfText.trim().length === 0) {
      return NextResponse.json(
        { error: "No se pudo extraer texto del PDF" },
        { status: 400 }
      )
    }

    // Verificar si hay API key de OpenAI
    const hasOpenAIKey = !!process.env.OPENAI_API_KEY

    if (!hasOpenAIKey) {
      // Sin API key, retornar datos básicos
      const fileName = file.name.replace(".pdf", "")
      
      return NextResponse.json({
        success: true,
        data: {
          name: fileName,
          client: "Cliente Ejemplo",
          type: "services",
          description: `Contrato extraído de: ${fileName}`,
          amount: 0,
          currency: "MXN",
          startDate: new Date().toISOString().split("T")[0],
          endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
            .toISOString()
            .split("T")[0],
          riskLevel: "low",
          riskNotes: "Configure OPENAI_API_KEY para extracción automática con IA.",
        },
        fileUrl: `/documents/${uniqueFileName}`,
        fileName: file.name,
        warning: "Extracción con IA no disponible. Configure OPENAI_API_KEY en .env",
      })
    }

    // Usar OpenAI para analizar el texto
    try {
      const { generateText } = await import("ai")
      const { openai } = await import("@ai-sdk/openai")

      // Limitar el texto a los primeros 4000 caracteres para no exceder límites
      const textToAnalyze = pdfText.substring(0, 4000)

      const result = await generateText({
        model: openai("gpt-4o-mini"),
        prompt: `Analiza el siguiente texto extraído de un contrato PDF y extrae la información en formato JSON.

Texto del contrato:
${textToAnalyze}

Extrae la siguiente información y responde SOLO con un JSON válido (sin markdown, sin texto adicional):
{
  "name": "nombre del contrato",
  "client": "nombre del cliente o parte contratante",
  "type": "tipo de contrato (services, nda, lease, purchase, partnership)",
  "description": "descripción breve del contrato",
  "amount": número del monto (solo número, sin símbolos ni texto),
  "currency": "moneda (USD, EUR, MXN)",
  "startDate": "fecha de inicio (formato YYYY-MM-DD)",
  "endDate": "fecha de vencimiento (formato YYYY-MM-DD)",
  "riskLevel": "nivel de riesgo estimado (low, medium, high)",
  "riskNotes": "notas sobre el riesgo identificado",
  "clauses": [
    {
      "name": "nombre de la cláusula",
      "description": "descripción de la cláusula",
      "riskLevel": "low, medium o high",
      "order": número de orden
    }
  ]
}

IMPORTANTE: 
- Extrae TODAS las cláusulas que encuentres en el contrato
- Ordénalas según aparecen en el documento
- Si no hay cláusulas explícitas, retorna un array vacío
- Si algún campo no está disponible, usa null.`,
      })

      // Limpiar la respuesta por si viene con markdown
      let jsonText = result.text.trim()
      if (jsonText.startsWith("```json")) {
        jsonText = jsonText.replace(/```json\n?/g, "").replace(/```\n?/g, "")
      } else if (jsonText.startsWith("```")) {
        jsonText = jsonText.replace(/```\n?/g, "")
      }

      const extractedData = JSON.parse(jsonText)
      
      return NextResponse.json({ 
        success: true, 
        data: extractedData,
        fileUrl: `/documents/${uniqueFileName}`,
        fileName: file.name,
        textLength: pdfText.length,
      })
    } catch (aiError: any) {
      console.error("Error con IA:", aiError)
      
      // Si falla la IA, retornar datos básicos del archivo
      const fileName = file.name.replace(".pdf", "")
      
      return NextResponse.json({
        success: true,
        data: {
          name: fileName,
          client: "",
          type: "services",
          description: pdfText.substring(0, 200) + "...",
          amount: 0,
          currency: "MXN",
          startDate: new Date().toISOString().split("T")[0],
          endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
            .toISOString()
            .split("T")[0],
          riskLevel: "low",
          riskNotes: "Extracción automática falló. Complete manualmente.",
        },
        fileUrl: `/documents/${uniqueFileName}`,
        fileName: file.name,
        warning: `Error con IA: ${aiError.message}`,
      })
    }
  } catch (error: any) {
    console.error("Error extracting contract data:", error)
    return NextResponse.json(
      { error: "Error al procesar el documento", details: error.message },
      { status: 500 }
    )
  }
}
