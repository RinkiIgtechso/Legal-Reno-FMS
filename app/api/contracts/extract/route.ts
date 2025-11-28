import { NextResponse } from "next/server"
import { writeFile } from "fs/promises"
import { join } from "path"

// Tipos para el sistema de extracción progresiva
interface ContractData {
  name: string | null
  client: string | null
  type: string | null
  description: string | null
  amount: number | null
  currency: string
  startDate: string | null
  endDate: string | null
  riskLevel: string | null
  riskNotes: string
  clauses: Array<{
    name: string
    description: string
    riskLevel: string
    order: number
  }>
}

interface ExtractionResult {
  data: ContractData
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

    // Extraer texto del PDF con Google Vision API
    let pdfText = ""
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
      console.log(`🔍 Extrayendo texto con Google Vision API...`)
      console.log(`📄 Tamaño del PDF: ${(buffer.length / 1024).toFixed(2)} KB`)
      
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

      console.log(`📊 Status: ${response.status} ${response.statusText}`)

      if (!response.ok) {
        const errorText = await response.text()
        console.error(`❌ Error de API:`, errorText)
        throw new Error(`Google Vision API error: ${response.status} - ${errorText}`)
      }

      const result = await response.json()
      
      console.log(`✅ Respuesta recibida`)
      
      // Verificar si hay errores en la respuesta
      if (result.responses?.[0]?.error) {
        const error = result.responses[0].error
        console.error(`❌ Error en la respuesta:`, error)
        throw new Error(`Google Vision API error: ${error.message || JSON.stringify(error)}`)
      }

      // Extraer texto - manejar dos casos posibles
      let fullText = ""
      
      // Caso 1: responses[0].responses => array por página (PDFs multipágina)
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
      }
      // Caso 2: responses[0] directamente (respuesta simple)
      else if (result.responses?.[0]) {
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
      console.error("Error extrayendo texto del PDF:", error)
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
          clauses: [],
        },
        fileUrl: `/documents/${uniqueFileName}`,
        fileName: file.name,
        usedOCR,
        warning: "Extracción con IA no disponible. Configure OPENAI_API_KEY en .env",
      })
    }

    // Usar OpenAI para analizar el texto con extracción progresiva
    try {
      const extractedData = await extractDataProgressively(pdfText, buffer)
      
      return NextResponse.json({ 
        success: true, 
        data: extractedData.data,
        fileUrl: `/documents/${uniqueFileName}`,
        fileName: file.name,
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
          clauses: [],
        },
        fileUrl: `/documents/${uniqueFileName}`,
        fileName: file.name,
        usedOCR,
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

// Sistema de extracción progresiva e inteligente
async function extractDataProgressively(fullText: string, pdfBuffer: Buffer): Promise<ExtractionResult> {
  const { generateText } = await import("ai")
  const { openai } = await import("@ai-sdk/openai")

  // Inicializar datos acumulados
  const accumulatedData: ContractData = {
    name: null,
    client: null,
    type: null,
    description: null,
    amount: null,
    currency: "MXN",
    startDate: null,
    endDate: null,
    riskLevel: null,
    riskNotes: "",
    clauses: [],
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

  console.log(`📄 Total de páginas de texto: ${pages.length}`)

  let pagesProcessed = 0
  const MAX_PAGES = 15 // Máximo de páginas a procesar

  // Procesar página por página
  for (let i = 0; i < Math.min(pages.length, MAX_PAGES); i++) {
    const pageText = pages[i]
    pagesProcessed++

    console.log(`\n🔍 Procesando página ${i + 1}/${Math.min(pages.length, MAX_PAGES)}...`)

    // Determinar qué campos faltan
    const missingFields = getMissingFields(accumulatedData)
    
    if (missingFields.length === 0) {
      console.log(`✅ Todos los campos completados en página ${i + 1}. Deteniendo extracción.`)
      break
    }

    console.log(`📋 Campos faltantes: ${missingFields.join(", ")}`)

    // Crear prompt dinámico solo para campos faltantes
    const prompt = createDynamicPrompt(pageText, missingFields, accumulatedData)

    try {
      const result = await generateText({
        model: openai("gpt-4o-mini"), // Modelo GPT-4o-mini
        prompt,
        temperature: 0.1, // Baja temperatura para respuestas más precisas
      })

      // Limpiar y parsear respuesta
      let jsonText = result.text.trim()
      if (jsonText.startsWith("```json")) {
        jsonText = jsonText.replace(/```json\n?/g, "").replace(/```\n?/g, "")
      } else if (jsonText.startsWith("```")) {
        jsonText = jsonText.replace(/```\n?/g, "")
      }

      const pageData = JSON.parse(jsonText)

      // Actualizar datos acumulados solo con campos nuevos encontrados
      updateAccumulatedData(accumulatedData, pageData)

      console.log(`✅ Página ${i + 1} procesada. Campos encontrados:`, 
        Object.keys(pageData).filter(k => pageData[k] !== null && pageData[k] !== "" && pageData[k] !== undefined))

    } catch (pageError) {
      console.error(`❌ Error procesando página ${i + 1}:`, pageError)
      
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
  applyDefaults(accumulatedData)

  return {
    data: accumulatedData,
    pagesProcessed,
    method: "progressive-extraction",
  }
}

// Determinar qué campos faltan por extraer
function getMissingFields(data: ContractData): string[] {
  const missing: string[] = []
  
  if (!data.name) missing.push("name")
  if (!data.client) missing.push("client")
  if (!data.type) missing.push("type")
  if (!data.description) missing.push("description")
  if (data.amount === null) missing.push("amount")
  if (!data.startDate) missing.push("startDate")
  if (!data.endDate) missing.push("endDate")
  if (!data.riskLevel) missing.push("riskLevel")
  if (!data.riskNotes || data.riskNotes.trim().length === 0) missing.push("riskNotes")
  if (data.clauses.length < 3) missing.push("clauses") // Buscar al menos 3 cláusulas

  return missing
}

// Crear prompt dinámico solo para campos faltantes
function createDynamicPrompt(pageText: string, missingFields: string[], currentData: ContractData): string {
  const fieldDescriptions: Record<string, string> = {
    name: '"name": "nombre o título completo del contrato"',
    client: '"client": "nombre completo del cliente o parte contratante"',
    type: '"type": "services, nda, lease, purchase, o partnership"',
    description: '"description": "descripción detallada del objeto del contrato"',
    amount: '"amount": número del monto total (SOLO número, sin símbolos)',
    startDate: '"startDate": "fecha de inicio en formato YYYY-MM-DD"',
    endDate: '"endDate": "fecha de terminación en formato YYYY-MM-DD"',
    riskLevel: '"riskLevel": "high, medium, o low basado en penalizaciones y obligaciones"',
    riskNotes: '"riskNotes": "descripción de riesgos identificados"',
    clauses: '"clauses": [{"name": "nombre", "description": "descripción", "riskLevel": "high/medium/low", "order": número}]',
  }

  const fieldsToExtract = missingFields.map(f => fieldDescriptions[f]).join(",\n  ")

  // Si el texto es muy corto, ajustar el prompt
  if (pageText.trim().length < 200) {
    return `Analiza este texto breve de un contrato y extrae la información disponible.

TEXTO:
${pageText}

Responde SOLO con un JSON válido (sin texto adicional, sin markdown):
{
  ${fieldsToExtract}
}

IMPORTANTE:
- Si NO hay información suficiente para un campo, usa null (números) o "" (texto) o [] (arrays)
- NO inventes información
- Extrae solo lo que está explícitamente en el texto`
  }

  return `Eres un experto en análisis de contratos legales. Analiza el siguiente fragmento y extrae SOLO los campos solicitados.

TEXTO:
${pageText}

CAMPOS YA ENCONTRADOS (NO extraer de nuevo):
${JSON.stringify(currentData, null, 2)}

EXTRAE SOLO ESTOS CAMPOS FALTANTES y responde con JSON válido (sin markdown):
{
  ${fieldsToExtract}
}

REGLAS:
- Si un campo no está en este fragmento, usa null (números) o "" (texto) o [] (arrays)
- Para fechas: formato YYYY-MM-DD
- Para montos: solo números sin símbolos
- Para clauses: extrae todas las que encuentres en este fragmento
- Sé preciso y conciso`
}

// Actualizar datos acumulados con nuevos datos encontrados
function updateAccumulatedData(accumulated: ContractData, newData: any): void {
  // Solo actualizar campos que estaban vacíos y ahora tienen valor
  if (!accumulated.name && newData.name) accumulated.name = newData.name
  if (!accumulated.client && newData.client) accumulated.client = newData.client
  if (!accumulated.type && newData.type) accumulated.type = newData.type
  if (!accumulated.description && newData.description) accumulated.description = newData.description
  if (accumulated.amount === null && newData.amount !== null) {
    accumulated.amount = newData.amount
  }
  if (newData.currency && newData.currency !== "MXN") accumulated.currency = newData.currency
  if (!accumulated.startDate && newData.startDate) accumulated.startDate = newData.startDate
  if (!accumulated.endDate && newData.endDate) accumulated.endDate = newData.endDate
  if (!accumulated.riskLevel && newData.riskLevel) accumulated.riskLevel = newData.riskLevel
  
  // Para riskNotes, acumular (no reemplazar)
  if (newData.riskNotes && newData.riskNotes.trim().length > 0) {
    if (accumulated.riskNotes) {
      accumulated.riskNotes += "\n" + newData.riskNotes
    } else {
      accumulated.riskNotes = newData.riskNotes
    }
  }

  // Para clauses, acumular (no reemplazar)
  if (newData.clauses && Array.isArray(newData.clauses) && newData.clauses.length > 0) {
    accumulated.clauses.push(...newData.clauses)
  }
}

// Aplicar valores por defecto
function applyDefaults(data: ContractData): void {
  if (!data.name) data.name = ""
  if (!data.client) data.client = ""
  if (!data.type) data.type = "services"
  if (!data.description) data.description = ""
  if (data.amount === null) data.amount = null
  if (!data.startDate) data.startDate = new Date().toISOString().split("T")[0]
  if (!data.endDate) {
    data.endDate = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  }
  if (!data.riskLevel) data.riskLevel = "low"
  if (!data.riskNotes) data.riskNotes = ""
  if (!data.clauses) data.clauses = []
}

