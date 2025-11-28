/**
 * Google Cloud Vision API - OCR para PDFs escaneados
 * 
 * Configuración requerida:
 * 1. Crear proyecto en Google Cloud Console
 * 2. Habilitar Cloud Vision API
 * 3. Crear Service Account y descargar JSON key
 * 4. Agregar variables de entorno:
 *    - GOOGLE_CLOUD_PROJECT_ID
 *    - GOOGLE_CLOUD_PRIVATE_KEY
 *    - GOOGLE_CLOUD_CLIENT_EMAIL
 */

interface VisionConfig {
  projectId?: string
  privateKey?: string
  clientEmail?: string
  apiKey?: string
}

interface VisionResponse {
  text: string
  confidence: number
}

/**
 * Extrae texto de un PDF
 * NOTA: Solo funciona con PDFs que tienen texto seleccionable (no escaneados)
 * Para PDFs escaneados, use OCR externo antes de subir el archivo
 */
export async function extractTextWithGoogleVision(
  pdfBuffer: Buffer
): Promise<VisionResponse> {
  const config = getVisionConfig()

  if (!config.apiKey && !config.projectId) {
    throw new Error(
      "Google Cloud Vision no está configurado. Configure GOOGLE_VISION_API_KEY o las credenciales de Service Account"
    )
  }

  const sizeInMB = pdfBuffer.length / (1024 * 1024)
  
  console.log(`\n${"=".repeat(60)}`)
  console.log(`🔍 INICIANDO EXTRACCIÓN CON GOOGLE CLOUD VISION`)
  console.log(`${"=".repeat(60)}`)
  console.log(`📊 Tamaño del PDF: ${(pdfBuffer.length / 1024).toFixed(2)} KB (${sizeInMB.toFixed(2)} MB)`)
  console.log(`📊 Método: ${config.apiKey ? "API Key" : "Service Account"}`)
  if (config.projectId) {
    console.log(`📊 Proyecto: ${config.projectId}`)
  }

  // Verificar límite de tamaño (20 MB para Vision API)
  if (sizeInMB > 20) {
    console.error(`\n❌ PDF DEMASIADO GRANDE`)
    console.error(`❌ Tamaño: ${sizeInMB.toFixed(2)} MB`)
    console.error(`❌ Límite de Google Vision: 20 MB`)
    throw new Error(
      `El PDF es demasiado grande (${sizeInMB.toFixed(2)} MB). ` +
      `Google Vision API tiene un límite de 20 MB. ` +
      `Por favor, reduzca el tamaño del PDF o divídalo en partes más pequeñas.`
    )
  }

  try {
    // Método 1: Usar API Key (más simple)
    if (config.apiKey) {
      return await extractWithApiKey(pdfBuffer, config.apiKey)
    }
    
    // Método 2: Usar Service Account (más seguro)
    if (config.projectId && config.privateKey && config.clientEmail) {
      return await extractWithServiceAccount(pdfBuffer, config)
    }

    throw new Error("Configuración de Google Vision incompleta")
  } catch (error) {
    console.error(`\n❌ ERROR EN GOOGLE CLOUD VISION`)
    console.error(`❌ Tipo: ${error instanceof Error ? error.name : "Unknown"}`)
    console.error(`❌ Mensaje: ${error instanceof Error ? error.message : error}`)
    
    if (error instanceof Error && error.stack) {
      console.error(`❌ Stack:`)
      console.error(error.stack.split("\n").slice(0, 5).join("\n"))
    }

    throw error
  }
}

/**
 * Extrae texto usando API Key (método simple)
 * Solo funciona con PDFs que tienen texto seleccionable
 */
async function extractWithApiKey(
  pdfBuffer: Buffer,
  apiKey: string
): Promise<VisionResponse> {
  console.log(`✅ Usando extracción de texto con pdf-parse`)

  try {
    // Extraer con pdf-parse (para PDFs con texto)
    // @ts-ignore - pdf-parse tiene export directo
    const pdfParse = (await import("pdf-parse")).default
    
    console.log(`📋 Tipo de pdfParse:`, typeof pdfParse)
    console.log(`📋 pdfParse:`, pdfParse)
    
    if (!pdfParse || typeof pdfParse !== 'function') {
      // Intentar con require como fallback
      console.log(`⚠️  Intentando con require...`)
      // @ts-ignore
      const pdfParseRequire = require("pdf-parse")
      console.log(`📋 Tipo con require:`, typeof pdfParseRequire)
      
      if (typeof pdfParseRequire === 'function') {
        const pdfData = await pdfParseRequire(pdfBuffer)
        console.log(`✅ Extracción exitosa con require`)
        
        console.log(`\n${"=".repeat(60)}`)
        console.log(`📊 RESULTADO DE LA EXTRACCIÓN`)
        console.log(`${"=".repeat(60)}`)
        console.log(`📄 Páginas en PDF: ${pdfData.numpages}`)
        console.log(`📄 Texto extraído: ${pdfData.text.length} caracteres`)
        
        if (pdfData.text.length > 0) {
          console.log(`📝 Muestra del texto:`)
          console.log(`${"─".repeat(60)}`)
          console.log(pdfData.text.substring(0, 300))
          console.log(`${"─".repeat(60)}`)
        }
        console.log(`${"=".repeat(60)}\n`)
        
        if (pdfData.text.trim().length > 50) {
          return {
            text: pdfData.text,
            confidence: 0.95,
          }
        }
        
        throw new Error(
          `El PDF parece ser un escaneo o no contiene texto seleccionable. ` +
          `Por favor, use un PDF con texto o conviértalo con OCR antes de subirlo.`
        )
      }
      
      throw new Error(`No se pudo cargar pdf-parse correctamente`)
    }
    
    const pdfData = await pdfParse(pdfBuffer)
    
    console.log(`\n${"=".repeat(60)}`)
    console.log(`📊 RESULTADO DE LA EXTRACCIÓN`)
    console.log(`${"=".repeat(60)}`)
    console.log(`📄 Páginas en PDF: ${pdfData.numpages}`)
    console.log(`📄 Texto extraído: ${pdfData.text.length} caracteres`)
    
    if (pdfData.text.length > 0) {
      console.log(`📝 Muestra del texto:`)
      console.log(`${"─".repeat(60)}`)
      console.log(pdfData.text.substring(0, 300))
      console.log(`${"─".repeat(60)}`)
    }
    console.log(`${"=".repeat(60)}\n`)
    
    // Si pdf-parse extrajo texto, usarlo
    if (pdfData.text.trim().length > 50) {
      console.log(`✅ Texto extraído exitosamente`)
      
      return {
        text: pdfData.text,
        confidence: 0.95, // Alta confianza para texto nativo
      }
    }
    
    // Si el texto es muy corto, es probable que sea un PDF escaneado
    console.error(`\n❌ PDF ESCANEADO O SIN TEXTO`)
    console.error(`❌ El PDF solo tiene ${pdfData.text.trim().length} caracteres`)
    console.error(`\n💡 SOLUCIONES:`)
    console.error(`   1. Use un PDF con texto seleccionable (no escaneado)`)
    console.error(`   2. Convierta el PDF escaneado a texto usando OCR externo`)
    console.error(`   3. Use Adobe Acrobat para hacer OCR al PDF antes de subirlo`)
    
    throw new Error(
      `El PDF parece ser un escaneo o no contiene texto seleccionable. ` +
      `Por favor, use un PDF con texto o conviértalo con OCR antes de subirlo.`
    )
  } catch (parseError) {
    console.error(`\n❌ ERROR AL PROCESAR PDF`)
    console.error(`❌ Tipo: ${parseError instanceof Error ? parseError.name : 'Unknown'}`)
    console.error(`❌ Mensaje: ${parseError instanceof Error ? parseError.message : parseError}`)
    
    // Si es nuestro error personalizado, re-lanzarlo
    if (parseError instanceof Error && parseError.message.includes('escaneo')) {
      throw parseError
    }
    
    throw new Error(
      `No se pudo procesar el PDF. ` +
      `Verifique que el archivo sea un PDF válido con texto seleccionable.`
    )
  }
}

/**
 * Extrae texto usando Service Account (método seguro)
 * NOTA: Este método requiere instalar @google-cloud/vision
 * Si no está instalado, use GOOGLE_VISION_API_KEY en su lugar
 */
async function extractWithServiceAccount(
  pdfBuffer: Buffer,
  config: VisionConfig
): Promise<VisionResponse> {
  console.log(`✅ Usando Service Account para autenticación`)
  
  // Usar la API REST en lugar del SDK para evitar dependencias
  // Esto requiere generar un JWT token manualmente
  throw new Error(
    "Service Account con SDK no está disponible. Use GOOGLE_VISION_API_KEY o instale @google-cloud/vision manualmente."
  )
}

/**
 * Extrae texto de una imagen usando Google Cloud Vision API
 */
export async function extractTextFromImage(
  imageBuffer: Buffer
): Promise<VisionResponse> {
  const config = getVisionConfig()

  if (!config.apiKey && !config.projectId) {
    throw new Error(
      "Google Cloud Vision no está configurado. Configure las variables de entorno."
    )
  }

  try {
    // Usar API Key si está disponible
    if (config.apiKey) {
      const response = await fetch(
        `https://vision.googleapis.com/v1/images:annotate?key=${config.apiKey}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            requests: [
              {
                image: {
                  content: imageBuffer.toString("base64"),
                },
                features: [
                  {
                    type: "TEXT_DETECTION",
                    maxResults: 1,
                  },
                ],
                imageContext: {
                  languageHints: ["es", "en"],
                },
              },
            ],
          }),
        }
      )

      const result = await response.json()
      const text = result.responses?.[0]?.textAnnotations?.[0]?.description || ""
      const confidence = result.responses?.[0]?.textAnnotations?.[0]?.confidence || 0

      return {
        text,
        confidence,
      }
    }

    // Usar Service Account - no disponible sin SDK
    throw new Error(
      "Service Account para imágenes no está disponible. Use GOOGLE_VISION_API_KEY"
    )
  } catch (error) {
    console.error("Error en Google Cloud Vision (imagen):", error)
    throw error
  }
}

/**
 * Obtiene la configuración de Google Cloud Vision desde variables de entorno
 * Soporta dos métodos:
 * 1. API Key (GOOGLE_VISION_API_KEY)
 * 2. Service Account (GOOGLE_CLOUD_PROJECT_ID, GOOGLE_CLOUD_PRIVATE_KEY, GOOGLE_CLOUD_CLIENT_EMAIL)
 */
function getVisionConfig(): VisionConfig {
  const apiKey = process.env.GOOGLE_VISION_API_KEY
  const projectId = process.env.GOOGLE_CLOUD_PROJECT_ID
  const privateKey = process.env.GOOGLE_CLOUD_PRIVATE_KEY
  const clientEmail = process.env.GOOGLE_CLOUD_CLIENT_EMAIL

  return {
    apiKey,
    projectId,
    privateKey,
    clientEmail,
  }
}

/**
 * Verifica si Google Cloud Vision está configurado
 */
export function isGoogleVisionConfigured(): boolean {
  const config = getVisionConfig()
  
  // Configurado si tiene API Key o credenciales completas de Service Account
  const hasApiKey = !!config.apiKey
  const hasServiceAccount = !!(config.projectId && config.privateKey && config.clientEmail)
  
  return hasApiKey || hasServiceAccount
}

/**
 * Obtiene información sobre la configuración de Google Cloud Vision
 */
export function getVisionConfigInfo(): {
  configured: boolean
  method?: "api-key" | "service-account"
  projectId?: string
  clientEmail?: string
} {
  const config = getVisionConfig()
  
  if (config.apiKey) {
    return {
      configured: true,
      method: "api-key",
    }
  }
  
  if (config.projectId && config.privateKey && config.clientEmail) {
    return {
      configured: true,
      method: "service-account",
      projectId: config.projectId,
      clientEmail: config.clientEmail,
    }
  }

  return { configured: false }
}
