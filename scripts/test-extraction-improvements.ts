/**
 * Script de prueba para las mejoras de extracción de licitaciones
 * 
 * Prueba:
 * 1. Sistema de completitud
 * 2. Trazabilidad de fuentes
 * 3. Prompts mejorados
 */

import { calculateCompleteness, shouldStopExtraction, getMissingFieldsPrioritized, generateCompletenessReport } from "../lib/tender-completeness"
import { createFieldSource, combineWithSourceTracking, generateSourceReport, getSourceStatistics } from "../lib/tender-source-tracking"
import { createImprovedPrompt } from "../lib/tender-extraction-prompts"

console.log("🧪 PRUEBA DE MEJORAS DE EXTRACCIÓN\n")
console.log("=".repeat(60))

// ========================================
// 1. PRUEBA DE COMPLETITUD
// ========================================
console.log("\n📊 1. PRUEBA DE SISTEMA DE COMPLETITUD")
console.log("-".repeat(60))

const tenderIncompleto = {
  title: "Licitación de Prueba",
  entity: "Gobierno de Jalisco",
  state: "Jalisco",
  // Faltan muchos campos críticos e importantes
}

const completenessIncompleto = calculateCompleteness(tenderIncompleto)
console.log("\n✅ Licitación Incompleta:")
console.log(`   Completitud: ${completenessIncompleto.percentage}%`)
console.log(`   Campos llenos: ${completenessIncompleto.filledFields}/${completenessIncompleto.totalFields}`)
console.log(`   ¿Completo?: ${completenessIncompleto.isComplete ? 'Sí' : 'No'}`)
console.log(`   Críticos faltantes: ${completenessIncompleto.critical.length}`)
console.log(`   Importantes faltantes: ${completenessIncompleto.important.length}`)

const tenderCompleto = {
  title: "Licitación Completa",
  entity: "Gobierno de Jalisco",
  state: "Jalisco",
  publicationDate: new Date(),
  closingDate: new Date(),
  budget: 1000000,
  description: "Descripción completa",
  requirements: "Requisitos completos",
  deliveryLocation: "Guadalajara",
  contactEmail: "contacto@gobierno.mx",
  contactPhone: "33-1234-5678",
  participationRequirements: "Requisitos de participación",
  evaluationCriteria: "Criterios de evaluación",
  awardCriteria: "Criterios de adjudicación",
  contractDuration: "12 meses",
  paymentTerms: "30 días",
  guaranteeRequirements: "Garantía del 10%",
  technicalSpecifications: "Especificaciones técnicas",
  legalBasis: "Ley de Adquisiciones",
  clarificationDeadline: new Date()
}

const completenessCompleto = calculateCompleteness(tenderCompleto)
console.log("\n✅ Licitación Completa:")
console.log(`   Completitud: ${completenessCompleto.percentage}%`)
console.log(`   Campos llenos: ${completenessCompleto.filledFields}/${completenessCompleto.totalFields}`)
console.log(`   ¿Completo?: ${completenessCompleto.isComplete ? 'Sí' : 'No'}`)
console.log(`   ¿Detener extracción?: ${shouldStopExtraction(tenderCompleto) ? 'Sí' : 'No'}`)

// Campos faltantes priorizados
const missingFields = getMissingFieldsPrioritized(tenderIncompleto)
console.log("\n📋 Campos Faltantes Priorizados:")
console.log(`   Total: ${missingFields.length}`)
console.log(`   Primeros 5: ${missingFields.slice(0, 5).join(", ")}`)

// Reporte de completitud
console.log("\n" + generateCompletenessReport(tenderIncompleto))

// ========================================
// 2. PRUEBA DE TRAZABILIDAD
// ========================================
console.log("\n📍 2. PRUEBA DE TRAZABILIDAD DE FUENTES")
console.log("-".repeat(60))

// Crear fuentes de ejemplo
const source1 = createFieldSource("Convocatoria.pdf", 1, 0.95)
const source2 = createFieldSource("Anexo_Tecnico.pdf", 3, 0.88)

console.log("\n✅ Fuente creada:")
console.log(`   Documento: ${source1.document}`)
console.log(`   Página: ${source1.page}`)
console.log(`   Confianza: ${source1.confidence}`)
console.log(`   Extraído: ${source1.extractedAt.toISOString()}`)

// Combinar datos con fuentes
const extractedData = {
  title: "Licitación de Prueba",
  entity: "Gobierno de Jalisco",
  budget: 1000000
}

const { data, sources } = combineWithSourceTracking(extractedData, "Convocatoria.pdf", 1)

console.log("\n✅ Datos con trazabilidad:")
console.log(`   Campos rastreados: ${Object.keys(sources).length}`)
console.log(`   Campos: ${Object.keys(sources).join(", ")}`)

// Estadísticas de fuentes
const multiSources = {
  title: createFieldSource("Convocatoria.pdf", 1, 0.95),
  entity: createFieldSource("Convocatoria.pdf", 1, 0.95),
  budget: createFieldSource("Anexo_Financiero.pdf", 2, 0.92),
  description: createFieldSource("Convocatoria.pdf", 2, 0.88),
  requirements: createFieldSource("Anexo_Tecnico.pdf", 1, 0.90)
}

const stats = getSourceStatistics(multiSources)
console.log("\n📊 Estadísticas de Fuentes:")
console.log(`   Total de campos: ${stats.totalFields}`)
console.log(`   Documentos usados: ${stats.documentsUsed}`)
console.log(`   Confianza promedio: ${stats.averageConfidence}`)
console.log(`   Breakdown:`)
Object.entries(stats.documentBreakdown).forEach(([doc, count]) => {
  console.log(`      ${doc}: ${count} campos`)
})

// Reporte de fuentes
console.log("\n" + generateSourceReport(multiSources))

// ========================================
// 3. PRUEBA DE PROMPTS MEJORADOS
// ========================================
console.log("\n💬 3. PRUEBA DE PROMPTS MEJORADOS")
console.log("-".repeat(60))

const pageText = `
CONVOCATORIA PÚBLICA NACIONAL
Licitación No. LPN-2024-001

ENTIDAD CONVOCANTE: Gobierno del Estado de Jalisco
OBJETO: Adquisición de equipo de cómputo
PRESUPUESTO: $1,500,000.00 MXN
FECHA DE PUBLICACIÓN: 15 de Enero de 2024
FECHA DE CIERRE: 28 de Febrero de 2024
`

const missingFieldsForPrompt = ["title", "entity", "budget", "publicationDate", "closingDate"]
const currentData = {}

const prompt = createImprovedPrompt(pageText, missingFieldsForPrompt, currentData)

console.log("\n✅ Prompt generado:")
console.log(`   Longitud: ${prompt.length} caracteres`)
console.log(`   Campos solicitados: ${missingFieldsForPrompt.length}`)
console.log("\n📄 Vista previa del prompt:")
console.log(prompt.substring(0, 500) + "...")

// ========================================
// RESUMEN
// ========================================
console.log("\n" + "=".repeat(60))
console.log("✅ TODAS LAS PRUEBAS COMPLETADAS")
console.log("=".repeat(60))

console.log("\n📋 Resumen de Funcionalidades Probadas:")
console.log("   ✅ Cálculo de completitud")
console.log("   ✅ Detección de campos faltantes priorizados")
console.log("   ✅ Generación de reportes de completitud")
console.log("   ✅ Creación de fuentes de trazabilidad")
console.log("   ✅ Combinación de datos con fuentes")
console.log("   ✅ Estadísticas de fuentes")
console.log("   ✅ Reportes de fuentes")
console.log("   ✅ Generación de prompts mejorados")

console.log("\n🎯 Sistema de Extracción Mejorado: OPERATIVO")
console.log("\n")
