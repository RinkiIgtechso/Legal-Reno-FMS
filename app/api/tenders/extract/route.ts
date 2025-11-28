import { NextResponse } from "next/server"
import { createWorker } from "tesseract.js"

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
  
  // Nuevos campos mejorados
  tenderType: string | null // Tipo de licitación
  tenderObject: string | null // Objeto detallado
  publicationDate: string | null // Fecha de publicación
  clarificationMeetingDate: string | null // Junta de aclaraciones
  proposalSubmissionDate: string | null // Presentación de propuestas
  awardDate: string | null // Fecha de fallo
  participationRequirements: string[] // Requisitos de participación
  evaluationCriteria: string[] // Criterios de evaluación
  executionDeadline: string | null // Plazo de ejecución
  technicalRequirements: string[] // Requisitos técnicos
  legalRequirements: string[] // Requisitos legales
  financialRequirements: string[] // Requisitos financieros
  guaranteeAmount: number | null // Monto de garantía
  guaranteeType: string | null // Tipo de garantía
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

    // Intentar extraer texto con pdf-parse primero (para PDFs con texto)
    let pdfText = ""
    let usedOCR = false
    
    try {
      const pdfParse = await import("pdf-parse")
      // @ts-ignore - pdf-parse tiene problemas con tipos en ESM
      const pdfData = await pdfParse(buffer)
      pdfText = pdfData.text
      
      console.log(`📄 PDF-Parse: ${pdfText.length} caracteres extraídos`)
      console.log(`📄 Páginas en PDF: ${pdfData.numpages}`)
      
      // Si el texto extraído es muy corto, probablemente sea un escaneo
      if (pdfText.trim().length < 100) {
        console.log("⚠️ PDF parece ser un escaneo (< 100 chars), usando OCR...")
        usedOCR = true
        try {
          pdfText = await extractTextWithOCR(buffer)
          console.log(`✅ OCR completado: ${pdfText.length} caracteres extraídos`)
        } catch (ocrError) {
          console.error("❌ Error con OCR:", ocrError)
          // Si OCR falla, usar el texto que se pudo extraer
          if (pdfText.trim().length === 0) {
            pdfText = `Licitación: ${file.name}`
          }
        }
      } else {
        console.log(`✅ Texto suficiente extraído con pdf-parse, no se requiere OCR`)
      }
    } catch (pdfError) {
      console.error("❌ Error parsing PDF, intentando con OCR:", pdfError)
      usedOCR = true
      try {
        pdfText = await extractTextWithOCR(buffer)
        console.log(`✅ OCR completado: ${pdfText.length} caracteres extraídos`)
      } catch (ocrError) {
        console.error("❌ Error con OCR:", ocrError)
        // Si todo falla, usar el nombre del archivo
        pdfText = `Licitación: ${file.name}`
      }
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
    
    // Nuevos campos
    tenderType: null,
    tenderObject: null,
    publicationDate: null,
    clarificationMeetingDate: null,
    proposalSubmissionDate: null,
    awardDate: null,
    participationRequirements: [],
    evaluationCriteria: [],
    executionDeadline: null,
    technicalRequirements: [],
    legalRequirements: [],
    financialRequirements: [],
    guaranteeAmount: null,
    guaranteeType: null,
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
  
  // Fechas clave (prioridad alta)
  if (!data.publicationDate) missing.push("publicationDate")
  if (!data.proposalSubmissionDate) missing.push("proposalSubmissionDate")
  if (!data.deadline) missing.push("deadline")
  if (!data.awardDate) missing.push("awardDate")
  if (!data.clarificationMeetingDate) missing.push("clarificationMeetingDate")
  
  // Requisitos (prioridad media)
  if (!data.participationRequirements || data.participationRequirements.length === 0) missing.push("participationRequirements")
  if (!data.evaluationCriteria || data.evaluationCriteria.length === 0) missing.push("evaluationCriteria")
  if (!data.technicalRequirements || data.technicalRequirements.length === 0) missing.push("technicalRequirements")
  if (!data.legalRequirements || data.legalRequirements.length === 0) missing.push("legalRequirements")
  if (!data.financialRequirements || data.financialRequirements.length === 0) missing.push("financialRequirements")
  
  // Plazos y garantías (prioridad media)
  if (!data.executionDeadline) missing.push("executionDeadline")
  if (data.guaranteeAmount === null) missing.push("guaranteeAmount")
  if (!data.guaranteeType) missing.push("guaranteeType")
  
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
    tenderType: '"tenderType": "publica, invitacion_restringida, adjudicacion_directa u otro. Buscar: \'tipo de procedimiento\', \'modalidad\', \'carácter de la licitación\'"',
    tenderObject: '"tenderObject": "descripción completa y detallada del objeto de la licitación, incluyendo bienes, servicios u obras requeridos"',
    
    // Fechas clave
    publicationDate: '"publicationDate": "fecha de publicación en formato YYYY-MM-DD. Buscar: \'fecha de publicación\', \'publicado el\'"',
    clarificationMeetingDate: '"clarificationMeetingDate": "fecha de junta de aclaraciones en formato YYYY-MM-DD. Buscar: \'junta de aclaraciones\', \'visita al sitio\'"',
    proposalSubmissionDate: '"proposalSubmissionDate": "fecha de presentación de propuestas en formato YYYY-MM-DD. Buscar: \'presentación de propuestas\', \'entrega de ofertas\'"',
    deadline: '"deadline": "fecha límite final en formato YYYY-MM-DD"',
    awardDate: '"awardDate": "fecha de fallo o adjudicación en formato YYYY-MM-DD. Buscar: \'fecha de fallo\', \'adjudicación\'"',
    deliveryDate: '"deliveryDate": "fecha de entrega en formato YYYY-MM-DD"',
    
    // Requisitos
    participationRequirements: '"participationRequirements": array de strings con requisitos de participación. Buscar: \'requisitos de participación\', \'pueden participar\', \'elegibilidad\'"',
    evaluationCriteria: '"evaluationCriteria": array de strings con criterios de evaluación. Buscar: \'criterios de evaluación\', \'ponderación\', \'puntos\'"',
    technicalRequirements: '"technicalRequirements": array de strings con requisitos técnicos. Buscar: \'especificaciones técnicas\', \'requisitos técnicos\'"',
    legalRequirements: '"legalRequirements": array de strings con requisitos legales. Buscar: \'requisitos legales\', \'documentación legal\'"',
    financialRequirements: '"financialRequirements": array de strings con requisitos financieros. Buscar: \'requisitos financieros\', \'solvencia económica\'"',
    
    // Plazos y garantías
    executionDeadline: '"executionDeadline": "plazo de ejecución como texto. Ej: \'90 días\', \'6 meses\'. Buscar: \'plazo de ejecución\', \'tiempo de entrega\'"',
    guaranteeAmount: '"guaranteeAmount": número del monto de garantía sin símbolos',
    guaranteeType: '"guaranteeType": "tipo de garantía requerida. Buscar: \'garantía de seriedad\', \'fianza\', \'póliza\'"',
    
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
  // Campos simples - solo actualizar si estaban vacíos
  const simpleFields = ['name', 'entity', 'category', 'description', 'deadline', 'deliveryDate', 
    'priority', 'tenderType', 'tenderObject', 'publicationDate', 'clarificationMeetingDate',
    'proposalSubmissionDate', 'awardDate', 'executionDeadline', 'guaranteeType']
  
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
  
  // Currency
  if (newData.currency && newData.currency !== "MXN") accumulated.currency = newData.currency
  
  // Arrays - acumular sin duplicados
  const arrayFields = ['participationRequirements', 'evaluationCriteria', 'technicalRequirements',
    'legalRequirements', 'financialRequirements']
  
  arrayFields.forEach(field => {
    if (newData[field] && Array.isArray(newData[field]) && newData[field].length > 0) {
      const current = (accumulated as any)[field] || []
      const newItems = newData[field].filter((item: string) => !current.includes(item))
      ;(accumulated as any)[field] = [...current, ...newItems]
    }
  })
  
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
  if (!data.executionDeadline) data.executionDeadline = null
  if (!data.guaranteeType) data.guaranteeType = null
  
  // Campos con valores por defecto
  if (!data.category) data.category = null
  if (!data.priority) data.priority = "medium"
  if (!data.tenderType) data.tenderType = null
  
  // Campos numéricos
  if (data.estimatedValue === null) data.estimatedValue = null
  if (data.guaranteeAmount === null) data.guaranteeAmount = null
  
  // Fechas
  if (!data.deadline) data.deadline = null
  if (!data.deliveryDate) data.deliveryDate = null
  if (!data.publicationDate) data.publicationDate = null
  if (!data.clarificationMeetingDate) data.clarificationMeetingDate = null
  if (!data.proposalSubmissionDate) data.proposalSubmissionDate = null
  if (!data.awardDate) data.awardDate = null
  
  // Arrays
  if (!data.participationRequirements) data.participationRequirements = []
  if (!data.evaluationCriteria) data.evaluationCriteria = []
  if (!data.technicalRequirements) data.technicalRequirements = []
  if (!data.legalRequirements) data.legalRequirements = []
  if (!data.financialRequirements) data.financialRequirements = []
}

async function extractTextWithOCR(pdfBuffer: Buffer): Promise<string> {
  const fs = await import("fs/promises")
  const path = await import("path")
  // @ts-ignore - pdf-poppler no tiene tipos
  const { convert } = await import("pdf-poppler")
  
  // Crear directorio temporal si no existe
  const tempDir = path.join(process.cwd(), "temp")
  try {
    await fs.mkdir(tempDir, { recursive: true })
  } catch (e) {
    // Directorio ya existe
  }

  // Guardar PDF temporalmente
  const tempPdfPath = path.join(tempDir, `pdf-${Date.now()}.pdf`)
  await fs.writeFile(tempPdfPath, pdfBuffer)

  try {
    console.log("Convirtiendo PDF a imágenes...")
    
    // Opciones para pdf-poppler
    const opts = {
      format: "png",
      out_dir: tempDir,
      out_prefix: `page-${Date.now()}`,
      page: null, // Convertir todas las páginas (limitaremos después)
    }

    // Convertir PDF a imágenes
    const res = await convert(tempPdfPath, opts)
    console.log("✅ PDF convertido a imágenes")

    // Crear worker de Tesseract
    const worker = await createWorker("spa", 1, {
      logger: (m) => {
        if (m.status === "recognizing text") {
          console.log(`🔍 OCR Progress: ${Math.round(m.progress * 100)}%`)
        }
      },
    })

    let fullText = ""
    
    // Leer las imágenes generadas (aumentado a 10 páginas para mejor extracción)
    const files = await fs.readdir(tempDir)
    const imageFiles = files
      .filter(f => f.startsWith(opts.out_prefix) && f.endsWith(".png"))
      .sort()
      .slice(0, 10) // Máximo 10 páginas

    console.log(`📄 Total de imágenes encontradas: ${files.filter(f => f.endsWith(".png")).length}`)
    console.log(`📄 Imágenes con el prefijo correcto: ${files.filter(f => f.startsWith(opts.out_prefix) && f.endsWith(".png")).length}`)
    console.log(`📄 Procesando ${imageFiles.length} páginas con OCR (límite: 10)...`)
    
    if (imageFiles.length === 0) {
      console.error(`❌ No se encontraron imágenes con el prefijo: ${opts.out_prefix}`)
      console.log(`📋 Archivos en temp:`, files.slice(0, 20))
    }

    for (let i = 0; i < imageFiles.length; i++) {
      const imageFile = imageFiles[i]
      try {
        const imagePath = path.join(tempDir, imageFile)
        console.log(`📄 Procesando página ${i + 1}/${imageFiles.length}: ${imageFile}...`)
        
        const { data: { text } } = await worker.recognize(imagePath)
        fullText += text + "\n\n"
        
        console.log(`✅ Página ${i + 1} procesada: ${text.length} caracteres extraídos`)
        
        // Eliminar imagen después de procesarla
        await fs.unlink(imagePath).catch(() => {})
      } catch (pageError) {
        console.error(`❌ Error procesando ${imageFile}:`, pageError)
      }
    }

    await worker.terminate()

    // Limpiar archivo PDF temporal
    await fs.unlink(tempPdfPath).catch(() => {})

    if (fullText.trim().length === 0) {
      throw new Error("No se pudo extraer texto del PDF")
    }

    return fullText
  } catch (ocrError) {
    // Limpiar en caso de error
    await fs.unlink(tempPdfPath).catch(() => {})
    console.error("Error en OCR:", ocrError)
    throw new Error(`Error en OCR: ${ocrError instanceof Error ? ocrError.message : "Error desconocido"}`)
  }
}
