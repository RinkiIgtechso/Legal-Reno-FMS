import { NextResponse } from "next/server"
import { generateText } from "ai"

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

    // Use AI SDK to extract information from PDF
    const { text } = await generateText({
      model: "anthropic/claude-sonnet-4",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Analiza este documento KYC y extrae la siguiente información en formato JSON:
              - name: Nombre completo o razón social
              - type: Tipo de cliente (individual, legal, corporate, government)
              - country: País
              - taxId: RFC o Tax ID
              - email: Correo electrónico
              - phone: Teléfono
              - address: Dirección
              - city: Ciudad
              - postalCode: Código postal
              - industry: Industria (financial, technology, real-estate, healthcare, retail, manufacturing, construction, other)
              - businessActivity: Descripción de la actividad de negocio
              - sourceOfFunds: Fuente de fondos
              - expectedTransactionVolume: Volumen de transacciones esperado en USD (número)
              - pepStatus: ¿Es persona políticamente expuesta? (boolean)
              - sanctionedCountry: ¿Está en país sancionado? (boolean)
              - highRiskIndustry: ¿Es industria de alto riesgo? (boolean)
              - adverseMedia: ¿Aparece en medios adversos? (boolean)
              
              Responde SOLO con el objeto JSON, sin texto adicional.`,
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

    // Parse the AI response
    const extractedData = JSON.parse(text)

    return NextResponse.json({ extractedData })
  } catch (error) {
    console.error("Error extracting KYC data:", error)
    return NextResponse.json({ error: "Failed to extract KYC data" }, { status: 500 })
  }
}
