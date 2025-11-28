import { NextResponse } from "next/server"
import { getCollection } from "@/lib/db"
import { Tender } from "@/lib/db/schema"
import { ObjectId } from "mongodb"
import { calculateCompleteness, shouldStopExtraction } from "@/lib/tender-completeness"

interface BatchProcessRequest {
  tenderIds?: string[]
  mode: "missing-fields" | "full-reprocess" | "auto-detect"
  maxConcurrent?: number
}

interface BatchProcessResult {
  success: boolean
  processed: number
  failed: number
  results: {
    tenderId: string
    status: "success" | "error" | "skipped"
    fieldsUpdated?: number
    error?: string
    completeness?: number
  }[]
  summary: {
    totalRequested: number
    totalProcessed: number
    totalFailed: number
    totalSkipped: number
    averageCompleteness: number
    processingTime: number
  }
}

export async function POST(request: Request) {
  const startTime = Date.now()
  
  try {
    const body: BatchProcessRequest = await request.json()
    const { tenderIds, mode, maxConcurrent = 5 } = body

    console.log(`\n🔄 PROCESAMIENTO BATCH INICIADO`)
    console.log(`${"=".repeat(50)}`)
    console.log(`📋 Modo: ${mode}`)
    console.log(`🎯 Licitaciones: ${tenderIds?.length || 'auto-detect'}`)
    console.log(`⚡ Concurrencia máxima: ${maxConcurrent}`)
    console.log(`${"=".repeat(50)}\n`)

    const tenders = await getCollection<Tender>("tenders")
    let targetTenders: Tender[]

    // Determinar qué licitaciones procesar
    if (tenderIds && tenderIds.length > 0) {
      // Procesar licitaciones específicas
      const objectIds = tenderIds.map(id => new ObjectId(id))
      targetTenders = await tenders.find({ _id: { $in: objectIds } }).toArray()
    } else {
      // Auto-detectar licitaciones que necesitan procesamiento
      const query: any = {}
      
      if (mode === "missing-fields") {
        // Licitaciones con campos faltantes
        query.$or = [
          { processingStatus: { $ne: "processed" } },
          { "extractionMetadata.completenessPercentage": { $lt: 90 } },
          { extractionMetadata: { $exists: false } }
        ]
      } else if (mode === "full-reprocess") {
        // Todas las licitaciones
        query.status = { $ne: "archived" }
      } else {
        // Auto-detect: licitaciones pendientes o incompletas
        query.$or = [
          { processingStatus: "pending" },
          { processingStatus: "error" },
          { "extractionMetadata.completenessPercentage": { $lt: 85 } }
        ]
      }
      
      targetTenders = await tenders.find(query).limit(100).toArray()
    }

    console.log(`📊 Licitaciones encontradas: ${targetTenders.length}`)

    if (targetTenders.length === 0) {
      return NextResponse.json({
        success: true,
        message: "No hay licitaciones para procesar",
        processed: 0,
        failed: 0,
        results: []
      })
    }

    // Procesar en lotes para evitar sobrecarga
    const results: BatchProcessResult['results'] = []
    const chunks = chunkArray(targetTenders, maxConcurrent)

    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i]
      console.log(`\n📦 Procesando lote ${i + 1}/${chunks.length} (${chunk.length} licitaciones)`)
      
      // Procesar chunk en paralelo
      const chunkPromises = chunk.map(tender => processSingleTender(tender, mode))
      const chunkResults = await Promise.allSettled(chunkPromises)
      
      chunkResults.forEach((result, index) => {
        const tender = chunk[index]
        if (result.status === "fulfilled") {
          results.push({
            tenderId: tender._id.toString(),
            ...result.value
          })
        } else {
          results.push({
            tenderId: tender._id.toString(),
            status: "error",
            error: result.reason?.message || "Error desconocido"
          })
        }
      })
      
      // Pausa entre lotes para no sobrecargar APIs
      if (i < chunks.length - 1) {
        await sleep(2000)
      }
    }

    // Calcular estadísticas
    const processed = results.filter(r => r.status === "success").length
    const failed = results.filter(r => r.status === "error").length
    const skipped = results.filter(r => r.status === "skipped").length
    
    const completenessValues = results
      .filter(r => r.completeness !== undefined)
      .map(r => r.completeness!)
    
    const averageCompleteness = completenessValues.length > 0
      ? Math.round(completenessValues.reduce((sum, c) => sum + c, 0) / completenessValues.length)
      : 0

    const processingTime = Date.now() - startTime

    console.log(`\n✅ PROCESAMIENTO BATCH COMPLETADO`)
    console.log(`${"=".repeat(50)}`)
    console.log(`✅ Procesadas: ${processed}`)
    console.log(`❌ Fallidas: ${failed}`)
    console.log(`⏭️ Omitidas: ${skipped}`)
    console.log(`📊 Completitud promedio: ${averageCompleteness}%`)
    console.log(`⏱️ Tiempo total: ${Math.round(processingTime / 1000)}s`)
    console.log(`${"=".repeat(50)}\n`)

    const response: BatchProcessResult = {
      success: true,
      processed,
      failed,
      results,
      summary: {
        totalRequested: targetTenders.length,
        totalProcessed: processed,
        totalFailed: failed,
        totalSkipped: skipped,
        averageCompleteness,
        processingTime
      }
    }

    return NextResponse.json(response)

  } catch (error: any) {
    console.error("❌ Error en procesamiento batch:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Error en procesamiento batch",
        details: error.message
      },
      { status: 500 }
    )
  }
}

/**
 * Procesa una sola licitación
 */
async function processSingleTender(
  tender: Tender,
  mode: string
): Promise<{
  status: "success" | "error" | "skipped"
  fieldsUpdated?: number
  error?: string
  completeness?: number
}> {
  try {
    console.log(`  🔄 Procesando: ${tender.title} (${tender._id})`)
    
    // Verificar si ya está completo (para modo missing-fields)
    if (mode === "missing-fields") {
      const completeness = calculateCompleteness(tender)
      if (shouldStopExtraction(tender)) {
        console.log(`  ⏭️ Omitiendo: Ya está completo (${completeness.percentage}%)`)
        return {
          status: "skipped",
          completeness: completeness.percentage
        }
      }
    }

    // Actualizar estado a "processing"
    const tenders = await getCollection<Tender>("tenders")
    await tenders.updateOne(
      { _id: tender._id },
      {
        $set: {
          processingStatus: "processing",
          updatedAt: new Date()
        }
      }
    )

    // Buscar documentos PDF para procesar
    const pdfDocuments = tender.documents?.filter(doc => 
      doc.url.toLowerCase().endsWith('.pdf')
    ) || []

    if (pdfDocuments.length === 0) {
      console.log(`  ⚠️ Sin PDFs para procesar`)
      await tenders.updateOne(
        { _id: tender._id },
        {
          $set: {
            processingStatus: "processed",
            processingError: "No hay documentos PDF para procesar",
            updatedAt: new Date()
          }
        }
      )
      return {
        status: "skipped",
        error: "No hay documentos PDF"
      }
    }

    let totalFieldsUpdated = 0

    // Procesar cada PDF
    for (const doc of pdfDocuments) {
      try {
        console.log(`    📄 Procesando: ${doc.name}`)
        
        // Llamar al endpoint de extracción incremental
        const extractResponse = await fetch(`${process.env.NEXTAUTH_URL}/api/tenders/extract-missing`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            tenderId: tender._id.toString(),
            documentUrl: doc.url,
            mode: mode
          })
        })

        if (extractResponse.ok) {
          const extractResult = await extractResponse.json()
          if (extractResult.fieldsUpdated) {
            totalFieldsUpdated += extractResult.fieldsUpdated
            console.log(`    ✅ ${extractResult.fieldsUpdated} campos actualizados`)
          }
        }
      } catch (docError) {
        console.log(`    ❌ Error procesando ${doc.name}:`, docError)
      }
    }

    // Calcular completitud final
    const updatedTender = await tenders.findOne({ _id: tender._id })
    const finalCompleteness = updatedTender ? calculateCompleteness(updatedTender) : { percentage: 0 }

    // Actualizar estado final
    await tenders.updateOne(
      { _id: tender._id },
      {
        $set: {
          processingStatus: "processed",
          processingProgress: finalCompleteness.percentage,
          lastProcessedAt: new Date(),
          updatedAt: new Date()
        },
        $unset: {
          processingError: ""
        }
      }
    )

    console.log(`  ✅ Completado: ${totalFieldsUpdated} campos, ${finalCompleteness.percentage}% completo`)

    return {
      status: "success",
      fieldsUpdated: totalFieldsUpdated,
      completeness: finalCompleteness.percentage
    }

  } catch (error: any) {
    console.log(`  ❌ Error:`, error.message)
    
    // Actualizar estado de error
    const tenders = await getCollection<Tender>("tenders")
    await tenders.updateOne(
      { _id: tender._id },
      {
        $set: {
          processingStatus: "error",
          processingError: error.message,
          updatedAt: new Date()
        }
      }
    )

    return {
      status: "error",
      error: error.message
    }
  }
}

/**
 * Divide un array en chunks
 */
function chunkArray<T>(array: T[], size: number): T[][] {
  const chunks: T[][] = []
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size))
  }
  return chunks
}

/**
 * Pausa la ejecución
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}
