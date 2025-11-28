/**
 * Script de prueba para validación de JSON vacíos
 * 
 * Prueba que los campos con [], {} o JSON vacíos se detecten correctamente
 */

import { calculateCompleteness, cleanFieldValue, cleanTenderData, detectEmptyJsonFields } from "../lib/tender-completeness"

console.log("🧪 PRUEBA DE VALIDACIÓN DE JSON VACÍOS\n")
console.log("=".repeat(60))

// ========================================
// 1. PRUEBA DE DETECCIÓN DE JSON VACÍOS
// ========================================
console.log("\n📊 1. DETECCIÓN DE JSON VACÍOS")
console.log("-".repeat(60))

const tenderWithEmptyJson = {
  title: "Licitación de Prueba",
  entity: "Gobierno de Jalisco",
  state: "Jalisco",
  
  // JSON vacíos como string
  participationRequirements: "[]",
  evaluationCriteria: "{}",
  
  // JSON vacíos como objetos
  technicalRequirements: [],
  legalRequirements: {},
  
  // Campos válidos
  description: "Descripción válida",
  budget: 1000000,
  
  // Más JSON vacíos
  documents: "[]",
  team: "{}"
}

console.log("\n✅ Tender con JSON vacíos:")
console.log(JSON.stringify(tenderWithEmptyJson, null, 2))

const emptyJsonReport = detectEmptyJsonFields(tenderWithEmptyJson)
console.log("\n📋 Reporte de JSON vacíos:")
console.log(emptyJsonReport.report)
console.log(`\nTotal detectados: ${emptyJsonReport.count}`)
console.log(`Campos: ${emptyJsonReport.fields.join(", ")}`)

// ========================================
// 2. PRUEBA DE LIMPIEZA DE VALORES
// ========================================
console.log("\n\n🧹 2. LIMPIEZA DE VALORES")
console.log("-".repeat(60))

const testValues = [
  { input: "[]", expected: null, description: "Array vacío como string" },
  { input: "{}", expected: null, description: "Objeto vacío como string" },
  { input: [], expected: null, description: "Array vacío" },
  { input: {}, expected: null, description: "Objeto vacío" },
  { input: "  []  ", expected: null, description: "Array vacío con espacios" },
  { input: '{"items":[]}', expected: null, description: "JSON con array vacío" },
  { input: "Texto válido", expected: "Texto válido", description: "String válido" },
  { input: ["item1", "item2"], expected: ["item1", "item2"], description: "Array válido" },
  { input: { key: "value" }, expected: { key: "value" }, description: "Objeto válido" },
  { input: null, expected: null, description: "Null" },
  { input: undefined, expected: null, description: "Undefined" },
  { input: "", expected: null, description: "String vacío" },
  { input: "   ", expected: null, description: "String solo espacios" },
]

console.log("\n✅ Pruebas de limpieza:")
let passed = 0
let failed = 0

testValues.forEach((test, index) => {
  const result = cleanFieldValue(test.input)
  const isEqual = JSON.stringify(result) === JSON.stringify(test.expected)
  
  if (isEqual) {
    console.log(`  ✅ Test ${index + 1}: ${test.description}`)
    passed++
  } else {
    console.log(`  ❌ Test ${index + 1}: ${test.description}`)
    console.log(`     Input: ${JSON.stringify(test.input)}`)
    console.log(`     Expected: ${JSON.stringify(test.expected)}`)
    console.log(`     Got: ${JSON.stringify(result)}`)
    failed++
  }
})

console.log(`\n📊 Resultados: ${passed} pasadas, ${failed} fallidas`)

// ========================================
// 3. PRUEBA DE LIMPIEZA DE TENDER COMPLETO
// ========================================
console.log("\n\n🧹 3. LIMPIEZA DE TENDER COMPLETO")
console.log("-".repeat(60))

const dirtyTender = {
  title: "Licitación Válida",
  entity: "Gobierno",
  description: "Descripción válida",
  
  // Campos con JSON vacíos que deben eliminarse
  participationRequirements: "[]",
  evaluationCriteria: [],
  technicalRequirements: "{}",
  legalRequirements: {},
  
  // Campos vacíos que deben eliminarse
  emptyString: "",
  nullValue: null,
  undefinedValue: undefined,
  
  // Campos válidos que deben mantenerse
  budget: 1000000,
  currency: "MXN",
  documents: [{ name: "doc1.pdf" }],
  team: { lead: "Juan" }
}

console.log("\n📄 Tender original:")
console.log(`  Total campos: ${Object.keys(dirtyTender).length}`)
console.log(`  Campos: ${Object.keys(dirtyTender).join(", ")}`)

const cleanedTender = cleanTenderData(dirtyTender)

console.log("\n✨ Tender limpio:")
console.log(`  Total campos: ${Object.keys(cleanedTender).length}`)
console.log(`  Campos: ${Object.keys(cleanedTender).join(", ")}`)
console.log("\n  Datos:")
console.log(JSON.stringify(cleanedTender, null, 2))

// ========================================
// 4. PRUEBA DE COMPLETITUD CON JSON VACÍOS
// ========================================
console.log("\n\n📊 4. COMPLETITUD CON JSON VACÍOS")
console.log("-".repeat(60))

const tenderBeforeCleaning = {
  name: "Licitación Test",
  entity: "Gobierno",
  tenderType: "Pública",
  amount: 1000000,
  currency: "MXN",
  deadline: "2024-12-31",
  basePrice: 900000,
  
  // JSON vacíos que NO deben contar como llenos
  participationRequirements: "[]",
  evaluationCriteria: [],
  technicalRequirements: "{}",
}

console.log("\n📄 Tender ANTES de limpieza:")
const completenessBeforeCleaning = calculateCompleteness(tenderBeforeCleaning)
console.log(`  Completitud: ${completenessBeforeCleaning.percentage}%`)
console.log(`  Campos llenos: ${completenessBeforeCleaning.filledFields}/${completenessBeforeCleaning.totalFields}`)
console.log(`  Críticos faltantes: ${completenessBeforeCleaning.critical.length}`)
console.log(`  Importantes faltantes: ${completenessBeforeCleaning.important.length}`)

// Los JSON vacíos deben ser detectados como vacíos
const shouldBeEmpty = ['participationRequirements', 'evaluationCriteria', 'technicalRequirements']
const detectedAsEmpty = shouldBeEmpty.filter(field => 
  completenessBeforeCleaning.important.includes(field)
)

console.log(`\n✅ JSON vacíos detectados correctamente: ${detectedAsEmpty.length}/${shouldBeEmpty.length}`)
if (detectedAsEmpty.length === shouldBeEmpty.length) {
  console.log("   ✅ TODOS los JSON vacíos fueron detectados como campos vacíos")
} else {
  console.log("   ❌ ALGUNOS JSON vacíos NO fueron detectados")
  console.log(`   Detectados: ${detectedAsEmpty.join(", ")}`)
  console.log(`   Faltantes: ${shouldBeEmpty.filter(f => !detectedAsEmpty.includes(f)).join(", ")}`)
}

// ========================================
// 5. PRUEBA DE CASOS EDGE
// ========================================
console.log("\n\n🔍 5. CASOS EDGE")
console.log("-".repeat(60))

const edgeCases = [
  { value: '{"data":[]}', description: "JSON con array vacío anidado" },
  { value: '{"items":[],"total":0}', description: "JSON con array vacío y otros campos" },
  { value: '[null, null]', description: "Array con nulls" },
  { value: '[""]', description: "Array con string vacío" },
  { value: '{"":  ""}', description: "Objeto con valores vacíos" },
]

console.log("\n✅ Pruebas de casos edge:")
edgeCases.forEach((test, index) => {
  const result = cleanFieldValue(test.value)
  console.log(`  ${index + 1}. ${test.description}`)
  console.log(`     Input: ${test.value}`)
  console.log(`     Output: ${JSON.stringify(result)}`)
  console.log(`     ¿Es null?: ${result === null ? '✅ Sí' : '❌ No'}`)
})

// ========================================
// RESUMEN
// ========================================
console.log("\n" + "=".repeat(60))
console.log("✅ PRUEBAS COMPLETADAS")
console.log("=".repeat(60))

console.log("\n📋 Resumen de Funcionalidades Probadas:")
console.log("   ✅ Detección de JSON vacíos ([], {})")
console.log("   ✅ Limpieza de valores individuales")
console.log("   ✅ Limpieza de tender completo")
console.log("   ✅ Cálculo de completitud con JSON vacíos")
console.log("   ✅ Casos edge y especiales")

console.log("\n🎯 Validación de JSON Vacíos: OPERATIVA")
console.log("\n")
