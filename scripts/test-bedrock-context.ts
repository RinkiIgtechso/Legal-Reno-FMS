import { getDb } from "../lib/db"

async function testBedrockContext() {
  console.log("🔍 Probando contexto de Bedrock...\n")

  try {
    const db = await getDb()
    const tenders = db.collection("tenders")

    // Obtener una licitación de ejemplo
    const sampleTender = await tenders.findOne({})

    if (!sampleTender) {
      console.log("❌ No hay licitaciones en la base de datos")
      return
    }

    console.log("✅ Licitación de ejemplo encontrada:")
    console.log(`   Título: ${sampleTender.title}`)
    console.log(`   Entidad: ${sampleTender.entity}`)
    console.log(`   Referencia: ${sampleTender.reference}`)
    console.log(`   Monto: ${sampleTender.currency} $${sampleTender.amount?.toLocaleString() || 'N/A'}`)
    console.log(`   Estado: ${sampleTender.status}\n`)

    // Verificar campos detallados
    console.log("📋 Campos detallados disponibles:")
    const detailedFields = [
      'tenderType',
      'tenderObject',
      'publicationDate',
      'deadline',
      'technicalSpecifications',
      'technicalRequirements',
      'requiredDocumentation',
      'participationRequirements',
      'legalRequirements',
      'financialRequirements',
      'evaluationCriteria',
      'technicalCriteria',
      'economicCriteria',
      'basePrice',
      'paymentConditions',
      'guaranteeAmount',
      'guaranteeType',
      'duration',
      'deliveryDeadline',
      'executionDeadline'
    ]

    let fieldsWithData = 0
    detailedFields.forEach(field => {
      const value = sampleTender[field]
      if (value !== undefined && value !== null && value !== '' && 
          (!Array.isArray(value) || value.length > 0)) {
        fieldsWithData++
        console.log(`   ✓ ${field}: ${Array.isArray(value) ? `${value.length} items` : 'Disponible'}`)
      }
    })

    console.log(`\n📊 Resumen: ${fieldsWithData}/${detailedFields.length} campos con datos`)

    if (fieldsWithData < 5) {
      console.log("\n⚠️  ADVERTENCIA: Pocos campos con datos.")
      console.log("   Bedrock tendrá información limitada para responder.")
      console.log("   Considera extraer más información de los documentos.")
    } else {
      console.log("\n✅ Buena cantidad de datos disponibles para Bedrock")
    }

    // Simular el contexto que se enviaría a Bedrock
    console.log("\n📤 Ejemplo de contexto que se enviaría a Bedrock:")
    console.log("─".repeat(60))
    
    const contextExample = []
    contextExample.push(`Título: ${sampleTender.title}`)
    contextExample.push(`Entidad: ${sampleTender.entity}`)
    contextExample.push(`Referencia: ${sampleTender.reference}`)
    if (sampleTender.amount) contextExample.push(`Monto: ${sampleTender.currency} $${sampleTender.amount.toLocaleString()}`)
    if (sampleTender.tenderType) contextExample.push(`Tipo: ${sampleTender.tenderType}`)
    if (sampleTender.deadline) contextExample.push(`Fecha límite: ${new Date(sampleTender.deadline).toLocaleDateString()}`)
    if (sampleTender.technicalRequirements?.length) {
      contextExample.push(`Requisitos técnicos: ${sampleTender.technicalRequirements.slice(0, 3).join(", ")}${sampleTender.technicalRequirements.length > 3 ? '...' : ''}`)
    }
    if (sampleTender.evaluationCriteria?.length) {
      contextExample.push(`Criterios evaluación: ${sampleTender.evaluationCriteria.length} criterios`)
    }

    console.log(contextExample.join("\n"))
    console.log("─".repeat(60))

  } catch (error) {
    console.error("❌ Error:", error)
  }

  process.exit(0)
}

testBedrockContext()
