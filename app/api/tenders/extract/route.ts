import { NextResponse } from "next/server"
import { calculateCompleteness, shouldStopExtraction, generateCompletenessReport, getMissingFieldsPrioritized, cleanFieldValue, detectEmptyJsonFields } from "@/lib/tender-completeness"
import { createImprovedPrompt } from "@/lib/tender-extraction-prompts"
import { combineWithSourceTracking, updateExtractionMetadata, generateSourceReport } from "@/lib/tender-source-tracking"

// Tipos para el sistema de extracción progresiva mejorado
interface TenderData {
  name: string | null
  entity: string | null
  category: string | null
  description: string | null
  estimatedValue: number | null
  currency: string
  deadline: string | null
  deliveryDate: string | null
  priority: string | null
  requirements: string
  
  // Tipo de licitación
  tenderType: string | null
  tenderObject: string | null
  
  // Cronograma - Fechas clave
  publicationDate: string | null
  clarificationMeetingDate: string | null
  proposalSubmissionDate: string | null
  awardDate: string | null
  contractSigningDate: string | null
  
  // Especificaciones Técnicas
  technicalSpecifications: string[]
  specializedEquipment: string[]
  technicalRequirements: string[]
  
  // Condiciones
  duration: string | null
  volume: string | null
  maintenance: string | null
  repositioningPolicies: string | null
  deliveryDeadline: string | null
  executionDeadline: string | null
  
  // Requisitos
  requiredDocumentation: string[]
  previousExperience: string | null
  requestedGuarantees: string[]
  participationRequirements: string[]
  legalRequirements: string[]
  financialRequirements: string[]
  guaranteeAmount: number | null
  guaranteeType: string | null
  
  // Evaluación
  technicalCriteria: string[]
  economicCriteria: string[]
  criteriaWeighting: Array<{
    criterion: string
    weight: number
    description?: string
  }>
  evaluationCriteria: string[]
  
  // Precio y Costos
  basePrice: number | null
  costBreakdown: Array<{
    concept: string
    amount: number
    description?: string
  }>
  paymentConditions: string | null
  
  // Normativas y Obligaciones
  regulationsToComply: string[]
  insuranceObligations: string[]
}

interface ExtractionResult {
  data: TenderData
  pagesProcessed: number
  method: string
}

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

    // Extraer texto del PDF con Google Vision API
    let pdfText = ""
    let result: any = null
    const usedOCR = true
    
    const apiKey = process.env.GOOGLE_VISION_API_KEY
    
    if (!apiKey) {
      return NextResponse.json(
        { 
          error: "Google Vision API Key no configurada. Configure GOOGLE_VISION_API_KEY en .env",
          success: false 
        },
        { status: 500 }
      )
    }

    try {
      console.log(`\n🔍 Extrayendo texto con Google Vision API...`)
      
      // Convertir PDF a base64
      const base64Pdf = buffer.toString("base64")
      
      // Usar el endpoint correcto para PDFs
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
        const errorText = await response.text()
        console.error(`❌ Error de API: ${response.status} - ${errorText}`)
        throw new Error(`Google Vision API error: ${response.status}`)
      }

      result = await response.json()
      
      // Verificar si hay errores en la respuesta
      if (result.responses?.[0]?.error) {
        const error = result.responses[0].error
        console.error(`❌ Error en la respuesta:`, error.message)
        throw new Error(`Google Vision API error: ${error.message}`)
      }

      // Extraer texto - manejar dos casos posibles
      let fullText = ""
      
      // Caso 1: responses[0].responses => array por página (PDFs multipágina)
      if (result.responses?.[0]?.responses && Array.isArray(result.responses[0].responses)) {
        console.log(`📄 Caso 1: Array de páginas (${result.responses[0].responses.length} páginas)`)
        for (const pageResp of result.responses[0].responses) {
          const pageText = 
            pageResp?.fullTextAnnotation?.text ||
            pageResp?.textAnnotations?.[0]?.description ||
            ""
          if (pageText) {
            fullText += pageText + "\n"
          }
        }
      }
      // Caso 2: responses[0] directamente (respuesta simple)
      else if (result.responses?.[0]) {
        console.log(`📄 Caso 2: Respuesta directa`)
        fullText = 
          result.responses[0]?.fullTextAnnotation?.text ||
          result.responses[0]?.textAnnotations?.[0]?.description ||
          ""
      }
      
      pdfText = fullText.trim()
      
      console.log(`✅ Texto extraído: ${pdfText.length} caracteres`)
      console.log(`📝 Texto:\n${pdfText}\n`)
      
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

    if (!pdfText || pdfText.trim().length === 0) {
      return NextResponse.json(
        { error: "No se pudo extraer texto del PDF" },
        { status: 400 }
      )
    }
    
    console.log(`Texto final para análisis: ${pdfText.length} caracteres, usedOCR: ${usedOCR}`)

    // Verificar si hay API key de OpenAI
    const hasOpenAIKey = !!process.env.OPENAI_API_KEY

    if (!hasOpenAIKey) {
      const fileName = file.name.replace(".pdf", "")
      
      return NextResponse.json({
        success: true,
        data: {
          name: fileName,
          entity: "",
          description: pdfText.substring(0, 200) + "...",
          estimatedValue: 0,
          currency: "MXN",
          deadline: "",
          priority: "medium",
          requirements: "",
        },
        usedOCR,
        warning: "Configure OPENAI_API_KEY para extracción automática con IA.",
      })
    }

    // Usar OpenAI para analizar el texto con extracción progresiva
    try {
      const extractedData = await extractDataProgressively(pdfText, buffer)
      
      return NextResponse.json({ 
        success: true, 
        data: extractedData.data,
        usedOCR,
        textLength: pdfText.length,
        pagesProcessed: extractedData.pagesProcessed,
        extractionMethod: extractedData.method,
      })
    } catch (aiError: any) {
      console.error("Error con IA:", aiError)
      
      const fileName = file.name.replace(".pdf", "")
      
      return NextResponse.json({
        success: true,
        data: {
          name: fileName,
          entity: "",
          description: pdfText.substring(0, 200) + "...",
          estimatedValue: 0,
          currency: "MXN",
          deadline: "",
          priority: "medium",
          requirements: "",
        },
        usedOCR,
        warning: `Error con IA: ${aiError.message}`,
      })
    }
  } catch (error: any) {
    console.error("Error extracting tender data:", error)
    return NextResponse.json(
      { error: "Error al procesar el documento", details: error.message },
      { status: 500 }
    )
  }
}

// Sistema de extracción progresiva e inteligente
async function extractDataProgressively(fullText: string, pdfBuffer: Buffer): Promise<ExtractionResult> {
  const { generateText } = await import("ai")
  const { openai } = await import("@ai-sdk/openai")

  // Inicializar datos acumulados con campos mejorados
  const accumulatedData: TenderData = {
    name: null,
    entity: null,
    category: null,
    description: null,
    estimatedValue: null,
    currency: "MXN",
    deadline: null,
    deliveryDate: null,
    priority: null,
    requirements: "",
    
    // Tipo de licitación
    tenderType: null,
    tenderObject: null,
    
    // Cronograma
    publicationDate: null,
    clarificationMeetingDate: null,
    proposalSubmissionDate: null,
    awardDate: null,
    contractSigningDate: null,
    
    // Especificaciones Técnicas
    technicalSpecifications: [],
    specializedEquipment: [],
    technicalRequirements: [],
    
    // Condiciones
    duration: null,
    volume: null,
    maintenance: null,
    repositioningPolicies: null,
    deliveryDeadline: null,
    executionDeadline: null,
    
    // Requisitos
    requiredDocumentation: [],
    previousExperience: null,
    requestedGuarantees: [],
    participationRequirements: [],
    legalRequirements: [],
    financialRequirements: [],
    guaranteeAmount: null,
    guaranteeType: null,
    
    // Evaluación
    technicalCriteria: [],
    economicCriteria: [],
    criteriaWeighting: [],
    evaluationCriteria: [],
    
    // Precio y Costos
    basePrice: null,
    costBreakdown: [],
    paymentConditions: null,
    
    // Normativas y Obligaciones
    regulationsToComply: [],
    insuranceObligations: [],
  }

  // Dividir el texto en páginas (aproximadamente 2000 caracteres por página)
  // Si el texto es muy corto, usar páginas más pequeñas para aprovechar todo
  const CHARS_PER_PAGE = fullText.length < 500 ? Math.max(fullText.length, 100) : 2000
  const pages: string[] = []
  for (let i = 0; i < fullText.length; i += CHARS_PER_PAGE) {
    pages.push(fullText.substring(i, i + CHARS_PER_PAGE))
  }
  
  console.log(`📄 Total de caracteres en el texto: ${fullText.length}`)
  console.log(`📄 Caracteres por página: ${CHARS_PER_PAGE}`)

  let pagesProcessed = 0
  const MAX_PAGES = 15 // Máximo de páginas a procesar

  console.log(`\n${"=".repeat(60)}`)
  console.log(`�  INICIANDO EXTRACCIÓN PROGRESIVA`)
  console.log(`${"=".repeat(60)}`)
  console.log(`📄 Total de páginas de texto: ${pages.length}`)
  console.log(`📄 Caracteres por página: ${CHARS_PER_PAGE}`)
  console.log(`📄 Máximo de páginas a procesar: ${MAX_PAGES}`)
  console.log(`🤖 Modelo: GPT-4o-mini`)
  console.log(`${"=".repeat(60)}\n`)

  // Procesar página por página
  for (let i = 0; i < Math.min(pages.length, MAX_PAGES); i++) {
    const pageText = pages[i]
    pagesProcessed++

    console.log(`\n🔍 Procesando página ${i + 1}/${Math.min(pages.length, MAX_PAGES)}...`)

    // Determinar qué campos faltan
    const missingFields = getMissingFields(accumulatedData)
    
    if (missingFields.length === 0) {
      console.log(`\n${"=".repeat(60)}`)
      console.log(`✅ EXTRACCIÓN COMPLETADA`)
      console.log(`${"=".repeat(60)}`)
      console.log(`✅ Todos los campos completados en página ${i + 1}`)
      console.log(`� Totalf de páginas procesadas: ${i + 1}/${Math.min(pages.length, MAX_PAGES)}`)
      console.log(`💰 Ahorro estimado: ${Math.round((1 - (i + 1) / pages.length) * 100)}%`)
      console.log(`${"=".repeat(60)}\n`)
      break
    }

    console.log(`📋 Campos faltantes (${missingFields.length}): ${missingFields.join(", ")}`)
    console.log(`📝 Texto de la página (${pageText.length} caracteres):`)
    console.log(`   "${pageText.substring(0, 100)}..."`)
    console.log(``)

    // Crear prompt dinámico solo para campos faltantes
    const prompt = createDynamicPrompt(pageText, missingFields, accumulatedData)

    try {
      console.log(`\n📤 ENVIANDO PROMPT A GPT-4o-mini`)
      console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`)
      console.log(`Longitud del prompt: ${prompt.length} caracteres`)
      console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`)
      console.log(prompt)
      console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`)
      
      const result = await generateText({
        model: openai("gpt-4o-mini"), // Modelo GPT-4o-mini
        prompt,
        temperature: 0.1, // Baja temperatura para respuestas más precisas
      })

      console.log(`\n📥 Respuesta recibida del modelo:`)
      console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`)
      console.log(result.text)
      console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`)

      // Limpiar y parsear respuesta
      let jsonText = result.text.trim()
      console.log(`🔧 Limpiando respuesta...`)
      
      if (jsonText.startsWith("```json")) {
        jsonText = jsonText.replace(/```json\n?/g, "").replace(/```\n?/g, "")
        console.log(`   ✓ Removido markdown json`)
      } else if (jsonText.startsWith("```")) {
        jsonText = jsonText.replace(/```\n?/g, "")
        console.log(`   ✓ Removido markdown genérico`)
      }

      console.log(`\n📋 JSON limpio a parsear:`)
      console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`)
      console.log(jsonText)
      console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`)

      const pageData = JSON.parse(jsonText)
      
      console.log(`✅ JSON parseado exitosamente:`)
      console.log(JSON.stringify(pageData, null, 2))

      // Actualizar datos acumulados solo con campos nuevos encontrados
      updateAccumulatedData(accumulatedData, pageData)

      const foundFields = Object.keys(pageData).filter(k => 
        pageData[k] !== null && 
        pageData[k] !== "" && 
        pageData[k] !== undefined &&
        !(Array.isArray(pageData[k]) && pageData[k].length === 0)
      )

      console.log(`\n✅ Página ${i + 1} procesada. Campos encontrados: ${foundFields.join(", ")}`)
      console.log(`📊 Datos acumulados hasta ahora:`)
      console.log(JSON.stringify(accumulatedData, null, 2))

    } catch (pageError) {
      console.error(`\n❌ Error procesando página ${i + 1}:`)
      console.error(`   Tipo: ${pageError instanceof Error ? pageError.name : 'Unknown'}`)
      console.error(`   Mensaje: ${pageError instanceof Error ? pageError.message : pageError}`)
      if (pageError instanceof Error && pageError.stack) {
        console.error(`   Stack: ${pageError.stack}`)
      }
      
      // Si el modelo rechaza el prompt, detener el proceso
      if (pageError instanceof Error && pageError.message.includes("I'm sorry")) {
        console.error(`\n⚠️ El modelo rechazó el prompt. Posibles causas:`)
        console.error(`   - Texto insuficiente o inválido`)
        console.error(`   - Contenido que viola políticas de OpenAI`)
        console.error(`   - Formato de prompt incorrecto`)
        console.error(`\n🛑 Deteniendo extracción y retornando datos básicos`)
        break
      }
      
      // Continuar con la siguiente página para otros errores
    }
  }

  // Aplicar valores por defecto para campos que siguen vacíos
  console.log(`\n${"=".repeat(60)}`)
  console.log(`🔧 APLICANDO VALORES POR DEFECTO`)
  console.log(`${"=".repeat(60)}`)
  
  const beforeDefaults = JSON.stringify(accumulatedData)
  applyDefaults(accumulatedData)
  const afterDefaults = JSON.stringify(accumulatedData)
  
  if (beforeDefaults !== afterDefaults) {
    console.log(`✓ Valores por defecto aplicados`)
  } else {
    console.log(`✓ No se requirieron valores por defecto`)
  }
  
  console.log(`\n${"=".repeat(60)}`)
  console.log(`📊 RESULTADO FINAL`)
  console.log(`${"=".repeat(60)}`)
  console.log(JSON.stringify(accumulatedData, null, 2))
  console.log(`${"=".repeat(60)}`)
  console.log(`✅ Páginas procesadas: ${pagesProcessed}`)
  console.log(`✅ Método: progressive-extraction`)
  console.log(`${"=".repeat(60)}\n`)

  return {
    data: accumulatedData,
    pagesProcessed,
    method: "progressive-extraction",
  }
}

// Determinar qué campos faltan por extraer (priorizar campos más importantes)
function getMissingFields(data: TenderData): string[] {
  const missing: string[] = []
  
  // Campos básicos (prioridad alta)
  if (!data.name) missing.push("name")
  if (!data.entity) missing.push("entity")
  if (!data.tenderType) missing.push("tenderType")
  if (!data.tenderObject) missing.push("tenderObject")
  if (data.estimatedValue === null) missing.push("estimatedValue")
  
  // Cronograma - Fechas clave (prioridad alta)
  if (!data.publicationDate) missing.push("publicationDate")
  if (!data.clarificationMeetingDate) missing.push("clarificationMeetingDate")
  if (!data.proposalSubmissionDate) missing.push("proposalSubmissionDate")
  if (!data.awardDate) missing.push("awardDate")
  if (!data.contractSigningDate) missing.push("contractSigningDate")
  if (!data.deadline) missing.push("deadline")
  
  // Precio y Costos (prioridad alta)
  if (data.basePrice === null) missing.push("basePrice")
  if (!data.costBreakdown || data.costBreakdown.length === 0) missing.push("costBreakdown")
  if (!data.paymentConditions) missing.push("paymentConditions")
  
  // Especificaciones Técnicas (prioridad media)
  if (!data.technicalSpecifications || data.technicalSpecifications.length === 0) missing.push("technicalSpecifications")
  if (!data.specializedEquipment || data.specializedEquipment.length === 0) missing.push("specializedEquipment")
  if (!data.technicalRequirements || data.technicalRequirements.length === 0) missing.push("technicalRequirements")
  
  // Condiciones (prioridad media)
  if (!data.duration) missing.push("duration")
  if (!data.volume) missing.push("volume")
  if (!data.maintenance) missing.push("maintenance")
  if (!data.repositioningPolicies) missing.push("repositioningPolicies")
  if (!data.executionDeadline) missing.push("executionDeadline")
  if (!data.deliveryDeadline) missing.push("deliveryDeadline")
  
  // Requisitos (prioridad media)
  if (!data.requiredDocumentation || data.requiredDocumentation.length === 0) missing.push("requiredDocumentation")
  if (!data.previousExperience) missing.push("previousExperience")
  if (!data.requestedGuarantees || data.requestedGuarantees.length === 0) missing.push("requestedGuarantees")
  if (!data.participationRequirements || data.participationRequirements.length === 0) missing.push("participationRequirements")
  if (!data.legalRequirements || data.legalRequirements.length === 0) missing.push("legalRequirements")
  if (!data.financialRequirements || data.financialRequirements.length === 0) missing.push("financialRequirements")
  if (data.guaranteeAmount === null) missing.push("guaranteeAmount")
  if (!data.guaranteeType) missing.push("guaranteeType")
  
  // Evaluación (prioridad media)
  if (!data.technicalCriteria || data.technicalCriteria.length === 0) missing.push("technicalCriteria")
  if (!data.economicCriteria || data.economicCriteria.length === 0) missing.push("economicCriteria")
  if (!data.criteriaWeighting || data.criteriaWeighting.length === 0) missing.push("criteriaWeighting")
  if (!data.evaluationCriteria || data.evaluationCriteria.length === 0) missing.push("evaluationCriteria")
  
  // Normativas y Obligaciones (prioridad media-baja)
  if (!data.regulationsToComply || data.regulationsToComply.length === 0) missing.push("regulationsToComply")
  if (!data.insuranceObligations || data.insuranceObligations.length === 0) missing.push("insuranceObligations")
  
  // Campos adicionales (prioridad baja)
  if (!data.category) missing.push("category")
  if (!data.description) missing.push("description")
  if (!data.deliveryDate) missing.push("deliveryDate")
  if (!data.priority) missing.push("priority")
  if (!data.requirements || data.requirements.trim().length === 0) missing.push("requirements")

  return missing
}

// Crear prompt dinámico solo para campos faltantes
function createDynamicPrompt(pageText: string, missingFields: string[], currentData: TenderData): string {
  const fieldDescriptions: Record<string, string> = {
    // Campos básicos
    name: '"name": "título oficial completo de la licitación"',
    entity: '"entity": "nombre completo de la entidad convocante"',
    category: '"category": "infrastructure, services, technology, consulting o supplies"',
    description: '"description": "descripción detallada del objeto"',
    estimatedValue: '"estimatedValue": número sin símbolos ni comas',
    
    // Tipo de licitación
    tenderType: '"tenderType": "publica o adjudicacion_directa. Buscar: \'tipo de procedimiento\', \'modalidad\', \'carácter de la licitación\'"',
    tenderObject: '"tenderObject": "descripción completa y detallada del objeto de la licitación"',
    
    // Cronograma - Fechas clave
    publicationDate: '"publicationDate": "fecha de publicación en formato YYYY-MM-DD. Buscar: \'fecha de publicación\', \'publicado el\'"',
    clarificationMeetingDate: '"clarificationMeetingDate": "fecha de junta de aclaraciones en formato YYYY-MM-DD. Buscar: \'junta de aclaraciones\', \'visita al sitio\'"',
    proposalSubmissionDate: '"proposalSubmissionDate": "fecha de presentación de ofertas en formato YYYY-MM-DD. Buscar: \'presentación de propuestas\', \'entrega de ofertas\'"',
    awardDate: '"awardDate": "fecha de fallo en formato YYYY-MM-DD. Buscar: \'fecha de fallo\', \'adjudicación\'"',
    contractSigningDate: '"contractSigningDate": "fecha de firma de contratos en formato YYYY-MM-DD. Buscar: \'firma de contrato\', \'formalización\'"',
    deadline: '"deadline": "fecha límite final en formato YYYY-MM-DD"',
    deliveryDate: '"deliveryDate": "fecha de entrega en formato YYYY-MM-DD"',
    
    // Especificaciones Técnicas
    technicalSpecifications: '"technicalSpecifications": array de strings con características técnicas detalladas. Buscar: \'especificaciones técnicas\', \'características\'"',
    specializedEquipment: '"specializedEquipment": array de strings con equipo especializado requerido. Buscar: \'equipo especializado\', \'maquinaria\', \'herramientas\'"',
    technicalRequirements: '"technicalRequirements": array de strings con requisitos técnicos generales. Buscar: \'requisitos técnicos\'"',
    
    // Condiciones
    duration: '"duration": "duración del contrato como texto. Ej: \'12 meses\', \'2 años\'. Buscar: \'duración\', \'vigencia del contrato\'"',
    volume: '"volume": "volumen de productos o servicios. Buscar: \'volumen\', \'cantidad\', \'unidades\'"',
    maintenance: '"maintenance": "condiciones de mantenimiento. Buscar: \'mantenimiento\', \'servicio post-venta\'"',
    repositioningPolicies: '"repositioningPolicies": "políticas de reposición. Buscar: \'reposición\', \'devoluciones\', \'cambios\'"',
    executionDeadline: '"executionDeadline": "plazo de ejecución. Ej: \'90 días\'. Buscar: \'plazo de ejecución\'"',
    deliveryDeadline: '"deliveryDeadline": "plazos de entrega. Buscar: \'plazo de entrega\', \'tiempo de entrega\'"',
    
    // Requisitos
    requiredDocumentation: '"requiredDocumentation": array de strings con documentación requerida. Buscar: \'documentación requerida\', \'documentos a presentar\'"',
    previousExperience: '"previousExperience": "experiencia previa requerida como texto. Buscar: \'experiencia\', \'años de experiencia\', \'proyectos similares\'"',
    requestedGuarantees: '"requestedGuarantees": array de strings con garantías solicitadas. Buscar: \'garantías solicitadas\', \'fianzas\', \'pólizas\'"',
    participationRequirements: '"participationRequirements": array de strings con requisitos de participación. Buscar: \'requisitos de participación\', \'elegibilidad\'"',
    legalRequirements: '"legalRequirements": array de strings con requisitos legales. Buscar: \'requisitos legales\', \'documentación legal\'"',
    financialRequirements: '"financialRequirements": array de strings con requisitos financieros. Buscar: \'requisitos financieros\', \'solvencia económica\'"',
    guaranteeAmount: '"guaranteeAmount": número del monto de garantía sin símbolos',
    guaranteeType: '"guaranteeType": "tipo de garantía. Buscar: \'garantía de seriedad\', \'fianza\'"',
    
    // Evaluación
    technicalCriteria: '"technicalCriteria": array de strings con criterios técnicos. Buscar: \'criterios técnicos\', \'evaluación técnica\'"',
    economicCriteria: '"economicCriteria": array de strings con criterios económicos. Buscar: \'criterios económicos\', \'evaluación económica\', \'precio\'"',
    criteriaWeighting: '"criteriaWeighting": array de objetos {criterion: string, weight: number, description?: string} con ponderación de criterios. Buscar: \'ponderación\', \'puntos\', \'porcentaje\'"',
    evaluationCriteria: '"evaluationCriteria": array de strings con criterios de evaluación generales. Buscar: \'criterios de evaluación\'"',
    
    // Precio y Costos
    basePrice: '"basePrice": número del precio base sin símbolos. Buscar: \'precio base\', \'monto estimado\', \'presupuesto\'"',
    costBreakdown: '"costBreakdown": array de objetos {concept: string, amount: number, description?: string} con desglose de costos. Buscar: \'desglose\', \'partidas\', \'conceptos\'"',
    paymentConditions: '"paymentConditions": "condiciones de pago como texto. Buscar: \'condiciones de pago\', \'forma de pago\', \'calendario de pagos\'"',
    
    // Normativas y Obligaciones
    regulationsToComply: '"regulationsToComply": array de strings con normativas a cumplir. Buscar: \'normativas\', \'normas\', \'leyes aplicables\', \'regulaciones\'"',
    insuranceObligations: '"insuranceObligations": array de strings con obligaciones de seguros. Buscar: \'seguros\', \'pólizas obligatorias\', \'cobertura\'"',
    
    // Campos adicionales
    priority: '"priority": "high, medium o low según urgencia y monto"',
    requirements: '"requirements": "otros requisitos generales como texto"',
  }

  const fieldsToExtract = missingFields.map(f => fieldDescriptions[f]).join(",\n  ")

  // Si el texto es muy corto, usar un prompt simplificado
  if (pageText.trim().length < 200) {
    return `Analiza este texto breve de una licitación y extrae la información disponible.

TEXTO:
${pageText}

Responde SOLO con un JSON válido (sin texto adicional, sin markdown):
{
  ${fieldsToExtract}
}

IMPORTANTE:
- Si NO hay información suficiente para un campo, usa null (números) o "" (texto)
- NO inventes información
- Extrae solo lo que está explícitamente en el texto`
  }

  return `Eres un experto en análisis de licitaciones. Analiza el siguiente fragmento de texto y extrae SOLO los campos solicitados.

TEXTO:
${pageText}

CAMPOS YA ENCONTRADOS (NO extraer de nuevo):
${JSON.stringify(currentData, null, 2)}

EXTRAE SOLO ESTOS CAMPOS FALTANTES y responde con JSON válido (sin markdown):
{
  ${fieldsToExtract}
}

REGLAS:
- Si un campo no está en este fragmento, usa null (números) o "" (texto)
- Para fechas: formato YYYY-MM-DD
- Para montos: solo números sin símbolos
- Sé preciso y conciso`
}

// Actualizar datos acumulados con nuevos datos encontrados
function updateAccumulatedData(accumulated: TenderData, newData: any): void {
  // Limpiar JSON vacíos del newData antes de procesar
  Object.keys(newData).forEach(key => {
    const value = newData[key]
    
    // Detectar y limpiar JSON vacíos
    if (typeof value === 'string') {
      const trimmed = value.trim()
      if (trimmed === '[]' || trimmed === '{}') {
        delete newData[key]
        return
      }
      
      try {
        const parsed = JSON.parse(trimmed)
        if (Array.isArray(parsed) && parsed.length === 0) {
          delete newData[key]
          return
        }
        if (typeof parsed === 'object' && Object.keys(parsed).length === 0) {
          delete newData[key]
          return
        }
      } catch {
        // No es JSON, continuar
      }
    } else if (Array.isArray(value) && value.length === 0) {
      delete newData[key]
      return
    } else if (typeof value === 'object' && value !== null && Object.keys(value).length === 0) {
      delete newData[key]
      return
    }
  })
  
  // Campos simples - solo actualizar si estaban vacíos
  const simpleFields = [
    'name', 'entity', 'category', 'description', 'deadline', 'deliveryDate', 'priority',
    'tenderType', 'tenderObject', 
    // Cronograma
    'publicationDate', 'clarificationMeetingDate', 'proposalSubmissionDate', 'awardDate', 'contractSigningDate',
    // Condiciones
    'duration', 'volume', 'maintenance', 'repositioningPolicies', 'executionDeadline', 'deliveryDeadline',
    // Requisitos
    'previousExperience', 'guaranteeType',
    // Precio
    'paymentConditions'
  ]
  
  simpleFields.forEach(field => {
    if (!accumulated[field as keyof TenderData] && newData[field]) {
      (accumulated as any)[field] = newData[field]
    }
  })
  
  // Campos numéricos
  if (accumulated.estimatedValue === null && newData.estimatedValue !== null) {
    accumulated.estimatedValue = newData.estimatedValue
  }
  if (accumulated.guaranteeAmount === null && newData.guaranteeAmount !== null) {
    accumulated.guaranteeAmount = newData.guaranteeAmount
  }
  if (accumulated.basePrice === null && newData.basePrice !== null) {
    accumulated.basePrice = newData.basePrice
  }
  
  // Currency
  if (newData.currency && newData.currency !== "MXN") accumulated.currency = newData.currency
  
  // Arrays de strings - acumular sin duplicados
  const arrayFields = [
    'participationRequirements', 'evaluationCriteria', 'technicalRequirements',
    'legalRequirements', 'financialRequirements', 'technicalSpecifications',
    'specializedEquipment', 'requiredDocumentation', 'requestedGuarantees',
    'technicalCriteria', 'economicCriteria', 'regulationsToComply', 'insuranceObligations'
  ]
  
  arrayFields.forEach(field => {
    if (newData[field] && Array.isArray(newData[field]) && newData[field].length > 0) {
      const current = (accumulated as any)[field] || []
      const newItems = newData[field].filter((item: string) => !current.includes(item))
      ;(accumulated as any)[field] = [...current, ...newItems]
    }
  })
  
  // Arrays de objetos - acumular sin duplicados (criteriaWeighting, costBreakdown)
  if (newData.criteriaWeighting && Array.isArray(newData.criteriaWeighting) && newData.criteriaWeighting.length > 0) {
    const current = accumulated.criteriaWeighting || []
    const newItems = newData.criteriaWeighting.filter((item: any) => 
      !current.some(c => c.criterion === item.criterion)
    )
    accumulated.criteriaWeighting = [...current, ...newItems]
  }
  
  if (newData.costBreakdown && Array.isArray(newData.costBreakdown) && newData.costBreakdown.length > 0) {
    const current = accumulated.costBreakdown || []
    const newItems = newData.costBreakdown.filter((item: any) => 
      !current.some(c => c.concept === item.concept)
    )
    accumulated.costBreakdown = [...current, ...newItems]
  }
  
  // Requirements - acumular como texto
  if (newData.requirements && newData.requirements.trim().length > 0) {
    if (accumulated.requirements) {
      accumulated.requirements += "\n" + newData.requirements
    } else {
      accumulated.requirements = newData.requirements
    }
  }
}

// Aplicar valores por defecto
function applyDefaults(data: TenderData): void {
  // Campos de texto
  if (!data.name) data.name = ""
  if (!data.entity) data.entity = ""
  if (!data.description) data.description = ""
  if (!data.requirements) data.requirements = ""
  if (!data.tenderObject) data.tenderObject = data.description || ""
  if (!data.category) data.category = null
  if (!data.priority) data.priority = "medium"
  if (!data.tenderType) data.tenderType = null
  
  // Condiciones
  if (!data.duration) data.duration = null
  if (!data.volume) data.volume = null
  if (!data.maintenance) data.maintenance = null
  if (!data.repositioningPolicies) data.repositioningPolicies = null
  if (!data.executionDeadline) data.executionDeadline = null
  if (!data.deliveryDeadline) data.deliveryDeadline = null
  
  // Requisitos
  if (!data.previousExperience) data.previousExperience = null
  if (!data.guaranteeType) data.guaranteeType = null
  
  // Precio
  if (!data.paymentConditions) data.paymentConditions = null
  
  // Campos numéricos
  if (data.estimatedValue === null) data.estimatedValue = null
  if (data.guaranteeAmount === null) data.guaranteeAmount = null
  if (data.basePrice === null) data.basePrice = null
  
  // Fechas
  if (!data.deadline) data.deadline = null
  if (!data.deliveryDate) data.deliveryDate = null
  if (!data.publicationDate) data.publicationDate = null
  if (!data.clarificationMeetingDate) data.clarificationMeetingDate = null
  if (!data.proposalSubmissionDate) data.proposalSubmissionDate = null
  if (!data.awardDate) data.awardDate = null
  if (!data.contractSigningDate) data.contractSigningDate = null
  
  // Arrays de strings
  if (!data.participationRequirements) data.participationRequirements = []
  if (!data.evaluationCriteria) data.evaluationCriteria = []
  if (!data.technicalRequirements) data.technicalRequirements = []
  if (!data.legalRequirements) data.legalRequirements = []
  if (!data.financialRequirements) data.financialRequirements = []
  if (!data.technicalSpecifications) data.technicalSpecifications = []
  if (!data.specializedEquipment) data.specializedEquipment = []
  if (!data.requiredDocumentation) data.requiredDocumentation = []
  if (!data.requestedGuarantees) data.requestedGuarantees = []
  if (!data.technicalCriteria) data.technicalCriteria = []
  if (!data.economicCriteria) data.economicCriteria = []
  if (!data.regulationsToComply) data.regulationsToComply = []
  if (!data.insuranceObligations) data.insuranceObligations = []
  
  // Arrays de objetos
  if (!data.criteriaWeighting) data.criteriaWeighting = []
  if (!data.costBreakdown) data.costBreakdown = []
}


