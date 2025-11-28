import { NextResponse } from "next/server"
import { getCollection } from "@/lib/db"
import { Tender } from "@/lib/db/schema"
import { ObjectId } from "mongodb"

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File
    const tenderId = formData.get("tenderId") as string

    if (!file || !tenderId) {
      return NextResponse.json(
        { error: "Archivo o ID de licitación faltante" },
        { status: 400 }
      )
    }

    // Verificar que sea un PDF
    if (file.type !== "application/pdf") {
      return NextResponse.json(
        { error: "Solo se permiten archivos PDF" },
        { status: 400 }
      )
    }

    // Obtener la licitación actual
    const tenders = await getCollection<Tender>("tenders")
    const currentTender = await tenders.findOne({ _id: new ObjectId(tenderId) })

    if (!currentTender) {
      return NextResponse.json(
        { error: "Licitación no encontrada" },
        { status: 404 }
      )
    }

    console.log("\n🔍 EXTRACCIÓN INCREMENTAL DE CAMPOS FALTANTES")
    console.log("=" .repeat(60))

    // Identificar campos vacíos
    const missingFields = identifyMissingFields(currentTender)
    
    console.log(`📋 Campos faltantes detectados: ${missingFields.length}`)
    console.log(`   ${missingFields.join(", ")}`)

    if (missingFields.length === 0) {
      console.log("✅ No hay campos faltantes, omitiendo extracción")
      return NextResponse.json({
        success: true,
        fieldsUpdated: 0,
        message: "No hay campos faltantes por extraer",
      })
    }

    // Extraer texto del PDF con Google Vision API
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    
    let pdfText = ""
    const apiKey = process.env.GOOGLE_VISION_API_KEY
    
    if (!apiKey) {
      return NextResponse.json(
        { 
          error: "Google Vision API Key no configurada",
          success: false 
        },
        { status: 500 }
      )
    }

    try {
      console.log(`🔍 Extrayendo texto con Google Vision API...`)
      
      const base64Pdf = buffer.toString("base64")
      
      const response = await fetch(
        `https://vision.googleapis.com/v1/files:annotate?key=${apiKey}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            requests: [
              {
                inputConfig: {
                  mimeType: "application/pdf",
                  content: base64Pdf,
                },
                features: [
                  {
                    type: "DOCUMENT_TEXT_DETECTION",
                  },
                ],
              },
            ],
          }),
        }
      )

      if (!response.ok) {
        throw new Error(`Google Vision API error: ${response.status}`)
      }

      const result = await response.json()
      
      if (result.responses?.[0]?.error) {
        throw new Error(`Google Vision API error: ${result.responses[0].error.message}`)
      }

      // Extraer texto
      let fullText = ""
      
      if (result.responses?.[0]?.responses && Array.isArray(result.responses[0].responses)) {
        for (const pageResp of result.responses[0].responses) {
          const pageText = 
            pageResp?.fullTextAnnotation?.text ||
            pageResp?.textAnnotations?.[0]?.description ||
            ""
          if (pageText) {
            fullText += pageText + "\n"
          }
        }
      } else if (result.responses?.[0]) {
        fullText = 
          result.responses[0]?.fullTextAnnotation?.text ||
          result.responses[0]?.textAnnotations?.[0]?.description ||
          ""
      }
      
      pdfText = fullText.trim()
      console.log(`✅ Texto extraído: ${pdfText.length} caracteres`)
      
      if (pdfText.length === 0) {
        throw new Error("No se pudo extraer texto del PDF")
      }
    } catch (error) {
      console.error("❌ Error:", error instanceof Error ? error.message : error)
      return NextResponse.json(
        { 
          error: `Error al extraer texto: ${error instanceof Error ? error.message : 'Error desconocido'}`,
          success: false 
        },
        { status: 500 }
      )
    }

    // Verificar si hay API key de OpenAI
    const hasOpenAIKey = !!process.env.OPENAI_API_KEY

    if (!hasOpenAIKey) {
      return NextResponse.json({
        success: true,
        fieldsUpdated: 0,
        warning: "Configure OPENAI_API_KEY para extracción automática con IA.",
      })
    }

    // Usar OpenAI para extraer solo los campos faltantes
    try {
      const extractedData = await extractMissingFieldsWithAI(pdfText, missingFields, currentTender)
      
      // Actualizar solo los campos que se encontraron
      const updateData: any = {}
      let fieldsUpdated = 0
      
      for (const field of missingFields) {
        if (extractedData[field] !== null && extractedData[field] !== undefined) {
          // Para arrays, verificar que no esté vacío
          if (Array.isArray(extractedData[field])) {
            if (extractedData[field].length > 0) {
              updateData[field] = extractedData[field]
              fieldsUpdated++
            }
          } else {
            updateData[field] = extractedData[field]
            fieldsUpdated++
          }
        }
      }
      
      console.log(`\n📊 Campos a actualizar: ${fieldsUpdated}`)
      console.log(`   ${Object.keys(updateData).join(", ")}`)
      
      if (fieldsUpdated > 0) {
        // Actualizar la licitación
        await tenders.updateOne(
          { _id: new ObjectId(tenderId) },
          {
            $set: {
              ...updateData,
              updatedAt: new Date(),
            },
          }
        )
        
        console.log("✅ Licitación actualizada con campos faltantes")
      }
      
      return NextResponse.json({ 
        success: true, 
        data: updateData,
        fieldsUpdated,
        missingFieldsCount: missingFields.length,
      })
    } catch (aiError: any) {
      console.error("Error con IA:", aiError)
      
      return NextResponse.json({
        success: false,
        error: `Error con IA: ${aiError.message}`,
      }, { status: 500 })
    }
  } catch (error: any) {
    console.error("Error extracting missing fields:", error)
    return NextResponse.json(
      { error: "Error al procesar el documento", details: error.message },
      { status: 500 }
    )
  }
}

// Identificar campos vacíos en la licitación
function identifyMissingFields(tender: Tender): string[] {
  const missing: string[] = []
  
  // Campos básicos
  if (!tender.tenderType) missing.push("tenderType")
  if (!tender.tenderObject) missing.push("tenderObject")
  
  // Cronograma
  if (!tender.publicationDate) missing.push("publicationDate")
  if (!tender.clarificationMeetingDate) missing.push("clarificationMeetingDate")
  if (!tender.proposalSubmissionDate) missing.push("proposalSubmissionDate")
  if (!tender.awardDate) missing.push("awardDate")
  if (!tender.contractSigningDate) missing.push("contractSigningDate")
  
  // Especificaciones Técnicas
  if (!tender.technicalSpecifications || tender.technicalSpecifications.length === 0) missing.push("technicalSpecifications")
  if (!tender.specializedEquipment || tender.specializedEquipment.length === 0) missing.push("specializedEquipment")
  if (!tender.technicalRequirements || tender.technicalRequirements.length === 0) missing.push("technicalRequirements")
  
  // Condiciones
  if (!tender.duration) missing.push("duration")
  if (!tender.volume) missing.push("volume")
  if (!tender.maintenance) missing.push("maintenance")
  if (!tender.repositioningPolicies) missing.push("repositioningPolicies")
  if (!tender.executionDeadline) missing.push("executionDeadline")
  if (!tender.deliveryDeadline) missing.push("deliveryDeadline")
  
  // Requisitos
  if (!tender.requiredDocumentation || tender.requiredDocumentation.length === 0) missing.push("requiredDocumentation")
  if (!tender.previousExperience) missing.push("previousExperience")
  if (!tender.requestedGuarantees || tender.requestedGuarantees.length === 0) missing.push("requestedGuarantees")
  if (!tender.participationRequirements || tender.participationRequirements.length === 0) missing.push("participationRequirements")
  if (!tender.legalRequirements || tender.legalRequirements.length === 0) missing.push("legalRequirements")
  if (!tender.financialRequirements || tender.financialRequirements.length === 0) missing.push("financialRequirements")
  if (tender.guaranteeAmount === null || tender.guaranteeAmount === undefined) missing.push("guaranteeAmount")
  if (!tender.guaranteeType) missing.push("guaranteeType")
  
  // Evaluación
  if (!tender.technicalCriteria || tender.technicalCriteria.length === 0) missing.push("technicalCriteria")
  if (!tender.economicCriteria || tender.economicCriteria.length === 0) missing.push("economicCriteria")
  if (!tender.criteriaWeighting || tender.criteriaWeighting.length === 0) missing.push("criteriaWeighting")
  if (!tender.evaluationCriteria || tender.evaluationCriteria.length === 0) missing.push("evaluationCriteria")
  
  // Precio y Costos
  if (tender.basePrice === null || tender.basePrice === undefined) missing.push("basePrice")
  if (!tender.costBreakdown || tender.costBreakdown.length === 0) missing.push("costBreakdown")
  if (!tender.paymentConditions) missing.push("paymentConditions")
  
  // Normativas
  if (!tender.regulationsToComply || tender.regulationsToComply.length === 0) missing.push("regulationsToComply")
  if (!tender.insuranceObligations || tender.insuranceObligations.length === 0) missing.push("insuranceObligations")
  
  return missing
}

// Extraer solo los campos faltantes con IA
async function extractMissingFieldsWithAI(text: string, missingFields: string[], currentTender: Tender): Promise<any> {
  const { generateText } = await import("ai")
  const { openai } = await import("@ai-sdk/openai")

  // Crear prompt enfocado solo en los campos faltantes
  const fieldDescriptions: Record<string, string> = {
    tenderType: '"tenderType": "publica o adjudicacion_directa"',
    tenderObject: '"tenderObject": "descripción detallada del objeto"',
    publicationDate: '"publicationDate": "YYYY-MM-DD"',
    clarificationMeetingDate: '"clarificationMeetingDate": "YYYY-MM-DD"',
    proposalSubmissionDate: '"proposalSubmissionDate": "YYYY-MM-DD"',
    awardDate: '"awardDate": "YYYY-MM-DD"',
    contractSigningDate: '"contractSigningDate": "YYYY-MM-DD"',
    technicalSpecifications: '"technicalSpecifications": ["spec1", "spec2"]',
    specializedEquipment: '"specializedEquipment": ["equipo1", "equipo2"]',
    technicalRequirements: '"technicalRequirements": ["req1", "req2"]',
    duration: '"duration": "12 meses"',
    volume: '"volume": "cantidad"',
    maintenance: '"maintenance": "condiciones"',
    repositioningPolicies: '"repositioningPolicies": "políticas"',
    executionDeadline: '"executionDeadline": "90 días"',
    deliveryDeadline: '"deliveryDeadline": "60 días"',
    requiredDocumentation: '"requiredDocumentation": ["doc1", "doc2"]',
    previousExperience: '"previousExperience": "descripción"',
    requestedGuarantees: '"requestedGuarantees": ["garantía1", "garantía2"]',
    participationRequirements: '"participationRequirements": ["req1", "req2"]',
    legalRequirements: '"legalRequirements": ["req1", "req2"]',
    financialRequirements: '"financialRequirements": ["req1", "req2"]',
    guaranteeAmount: '"guaranteeAmount": número',
    guaranteeType: '"guaranteeType": "tipo"',
    technicalCriteria: '"technicalCriteria": ["criterio1", "criterio2"]',
    economicCriteria: '"economicCriteria": ["criterio1", "criterio2"]',
    criteriaWeighting: '"criteriaWeighting": [{"criterion": "Precio", "weight": 50}]',
    evaluationCriteria: '"evaluationCriteria": ["criterio1", "criterio2"]',
    basePrice: '"basePrice": número',
    costBreakdown: '"costBreakdown": [{"concept": "Concepto", "amount": 1000}]',
    paymentConditions: '"paymentConditions": "condiciones"',
    regulationsToComply: '"regulationsToComply": ["norma1", "norma2"]',
    insuranceObligations: '"insuranceObligations": ["seguro1", "seguro2"]',
  }

  const fieldsToExtract = missingFields.map(f => fieldDescriptions[f] || `"${f}": null`).join(",\n  ")

  const prompt = `Analiza este documento de licitación y extrae SOLO los siguientes campos faltantes.

INFORMACIÓN ACTUAL DE LA LICITACIÓN:
- Título: ${currentTender.title}
- Entidad: ${currentTender.entity}
- Descripción: ${currentTender.description}

TEXTO DEL DOCUMENTO:
${text.substring(0, 8000)}

EXTRAE SOLO ESTOS CAMPOS FALTANTES:
{
  ${fieldsToExtract}
}

REGLAS:
- Si un campo no está en el documento, usa null (números) o "" (texto) o [] (arrays)
- Para fechas: formato YYYY-MM-DD
- Para montos: solo números sin símbolos
- Sé preciso y conciso
- NO inventes información

Responde SOLO con JSON válido (sin markdown):`

  console.log(`\n📤 Enviando prompt a GPT-4o-mini para ${missingFields.length} campos`)

  const result = await generateText({
    model: openai("gpt-4o-mini"),
    prompt,
    temperature: 0.1,
  })

  console.log(`📥 Respuesta recibida`)

  // Limpiar y parsear respuesta
  let jsonText = result.text.trim()
  
  if (jsonText.startsWith("```json")) {
    jsonText = jsonText.replace(/```json\n?/g, "").replace(/```\n?/g, "")
  } else if (jsonText.startsWith("```")) {
    jsonText = jsonText.replace(/```\n?/g, "")
  }

  const extractedData = JSON.parse(jsonText)
  
  console.log(`✅ Datos extraídos:`, Object.keys(extractedData))

  return extractedData
}
