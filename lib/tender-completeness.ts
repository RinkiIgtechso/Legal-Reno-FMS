/**
 * Utilidades para calcular y gestionar la completitud de licitaciones
 */

interface TenderData {
  [key: string]: any
}

interface CompletenessResult {
  totalFields: number
  filledFields: number
  percentage: number
  critical: string[]
  important: string[]
  optional: string[]
  isComplete: boolean
}

// Definición de campos por prioridad
const FIELD_PRIORITIES = {
  critical: [
    'name',
    'entity',
    'tenderType',
    'amount',
    'currency',
    'deadline',
    'basePrice',
  ],
  important: [
    'description',
    'tenderObject',
    'publicationDate',
    'proposalSubmissionDate',
    'awardDate',
    'participationRequirements',
    'evaluationCriteria',
    'technicalRequirements',
    'legalRequirements',
    'financialRequirements',
  ],
  optional: [
    'category',
    'priority',
    'clarificationMeetingDate',
    'contractSigningDate',
    'technicalSpecifications',
    'specializedEquipment',
    'duration',
    'volume',
    'maintenance',
    'repositioningPolicies',
    'executionDeadline',
    'deliveryDeadline',
    'requiredDocumentation',
    'previousExperience',
    'requestedGuarantees',
    'guaranteeAmount',
    'guaranteeType',
    'technicalCriteria',
    'economicCriteria',
    'criteriaWeighting',
    'costBreakdown',
    'paymentConditions',
    'regulationsToComply',
    'insuranceObligations',
    'requirements',
  ],
}

/**
 * Verifica si un campo está vacío
 * Incluye validación para JSON vacíos: [], {}
 */
function isFieldEmpty(value: any): boolean {
  // Null o undefined
  if (value === null || value === undefined) return true
  
  // String vacío
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (trimmed === '') return true
    
    // Detectar JSON vacíos como string
    if (trimmed === '[]' || trimmed === '{}') return true
    
    // Intentar parsear y verificar si es JSON vacío
    try {
      const parsed = JSON.parse(trimmed)
      if (Array.isArray(parsed) && parsed.length === 0) return true
      if (typeof parsed === 'object' && Object.keys(parsed).length === 0) return true
    } catch {
      // No es JSON válido, continuar con otras validaciones
    }
  }
  
  // Array vacío
  if (Array.isArray(value) && value.length === 0) return true
  
  // Objeto vacío
  if (typeof value === 'object' && !Array.isArray(value)) {
    if (Object.keys(value).length === 0) return true
  }
  
  // Número inválido
  if (typeof value === 'number' && isNaN(value)) return true
  
  return false
}

/**
 * Calcula la completitud de una licitación
 */
export function calculateCompleteness(tender: TenderData): CompletenessResult {
  const critical: string[] = []
  const important: string[] = []
  const optional: string[] = []

  // Verificar campos críticos
  FIELD_PRIORITIES.critical.forEach(field => {
    if (isFieldEmpty(tender[field])) {
      critical.push(field)
    }
  })

  // Verificar campos importantes
  FIELD_PRIORITIES.important.forEach(field => {
    if (isFieldEmpty(tender[field])) {
      important.push(field)
    }
  })

  // Verificar campos opcionales
  FIELD_PRIORITIES.optional.forEach(field => {
    if (isFieldEmpty(tender[field])) {
      optional.push(field)
    }
  })

  const totalFields = 
    FIELD_PRIORITIES.critical.length +
    FIELD_PRIORITIES.important.length +
    FIELD_PRIORITIES.optional.length

  const missingFields = critical.length + important.length + optional.length
  const filledFields = totalFields - missingFields
  const percentage = Math.round((filledFields / totalFields) * 100)

  // Considerar completo si:
  // - Todos los campos críticos están llenos
  // - Al menos 80% de campos importantes están llenos
  // - Completitud general >= 90%
  const isComplete = 
    critical.length === 0 &&
    important.length <= Math.ceil(FIELD_PRIORITIES.important.length * 0.2) &&
    percentage >= 90

  return {
    totalFields,
    filledFields,
    percentage,
    critical,
    important,
    optional,
    isComplete,
  }
}

/**
 * Obtiene los campos faltantes priorizados
 */
export function getMissingFieldsPrioritized(tender: TenderData): string[] {
  const completeness = calculateCompleteness(tender)
  
  // Retornar primero críticos, luego importantes, luego opcionales
  return [
    ...completeness.critical,
    ...completeness.important,
    ...completeness.optional,
  ]
}

/**
 * Verifica si se debe detener la extracción
 */
export function shouldStopExtraction(tender: TenderData): boolean {
  const completeness = calculateCompleteness(tender)
  return completeness.isComplete
}

/**
 * Genera un reporte de completitud legible
 */
export function generateCompletenessReport(tender: TenderData): string {
  const completeness = calculateCompleteness(tender)
  
  let report = `Completitud: ${completeness.percentage}% (${completeness.filledFields}/${completeness.totalFields} campos)\n`
  
  if (completeness.critical.length > 0) {
    report += `\n⚠️ Campos CRÍTICOS faltantes (${completeness.critical.length}):\n`
    report += completeness.critical.map(f => `  - ${f}`).join('\n')
  }
  
  if (completeness.important.length > 0) {
    report += `\n\n📋 Campos IMPORTANTES faltantes (${completeness.important.length}):\n`
    report += completeness.important.map(f => `  - ${f}`).join('\n')
  }
  
  if (completeness.optional.length > 0) {
    report += `\n\n📝 Campos OPCIONALES faltantes (${completeness.optional.length}):\n`
    report += completeness.optional.map(f => `  - ${f}`).join('\n')
  }
  
  if (completeness.isComplete) {
    report += `\n\n✅ Licitación COMPLETA - Se puede detener la extracción`
  }
  
  return report
}

/**
 * Limpia y normaliza un valor, convirtiendo JSON vacíos a null
 */
export function cleanFieldValue(value: any): any {
  // Si está vacío según nuestra definición, retornar null
  if (isFieldEmpty(value)) return null
  
  // Si es string, limpiar espacios
  if (typeof value === 'string') {
    const trimmed = value.trim()
    
    // Detectar y convertir JSON vacíos a null
    if (trimmed === '[]' || trimmed === '{}') return null
    
    // Intentar parsear JSON strings
    try {
      const parsed = JSON.parse(trimmed)
      if (Array.isArray(parsed) && parsed.length === 0) return null
      if (typeof parsed === 'object' && Object.keys(parsed).length === 0) return null
      // Si es JSON válido y no vacío, retornar el objeto parseado
      return parsed
    } catch {
      // No es JSON, retornar el string limpio
      return trimmed
    }
  }
  
  // Retornar el valor tal cual
  return value
}

/**
 * Limpia todos los campos de un objeto tender
 */
export function cleanTenderData(tender: TenderData): TenderData {
  const cleaned: TenderData = {}
  
  Object.entries(tender).forEach(([key, value]) => {
    const cleanedValue = cleanFieldValue(value)
    // Solo incluir si no es null
    if (cleanedValue !== null) {
      cleaned[key] = cleanedValue
    }
  })
  
  return cleaned
}

/**
 * Valida y reporta campos con JSON vacíos
 */
export function detectEmptyJsonFields(tender: TenderData): {
  fields: string[]
  count: number
  report: string
} {
  const emptyJsonFields: string[] = []
  
  Object.entries(tender).forEach(([key, value]) => {
    if (typeof value === 'string') {
      const trimmed = value.trim()
      if (trimmed === '[]' || trimmed === '{}') {
        emptyJsonFields.push(key)
      } else {
        try {
          const parsed = JSON.parse(trimmed)
          if (Array.isArray(parsed) && parsed.length === 0) {
            emptyJsonFields.push(key)
          } else if (typeof parsed === 'object' && Object.keys(parsed).length === 0) {
            emptyJsonFields.push(key)
          }
        } catch {
          // No es JSON, ignorar
        }
      }
    } else if (Array.isArray(value) && value.length === 0) {
      emptyJsonFields.push(key)
    } else if (typeof value === 'object' && value !== null && Object.keys(value).length === 0) {
      emptyJsonFields.push(key)
    }
  })
  
  let report = ''
  if (emptyJsonFields.length > 0) {
    report = `⚠️ Campos con JSON vacíos detectados (${emptyJsonFields.length}):\n`
    report += emptyJsonFields.map(f => `  - ${f}`).join('\n')
    report += '\n\nEstos campos se consideran vacíos para el cálculo de completitud.'
  }
  
  return {
    fields: emptyJsonFields,
    count: emptyJsonFields.length,
    report
  }
}

/**
 * Obtiene el nombre legible de un campo
 */
export function getFieldLabel(field: string): string {
  const labels: Record<string, string> = {
    name: 'Nombre',
    entity: 'Entidad',
    tenderType: 'Tipo de Licitación',
    amount: 'Monto',
    currency: 'Moneda',
    deadline: 'Fecha Límite',
    basePrice: 'Precio Base',
    description: 'Descripción',
    tenderObject: 'Objeto',
    publicationDate: 'Fecha de Publicación',
    proposalSubmissionDate: 'Fecha de Presentación',
    awardDate: 'Fecha de Fallo',
    participationRequirements: 'Requisitos de Participación',
    evaluationCriteria: 'Criterios de Evaluación',
    technicalRequirements: 'Requisitos Técnicos',
    legalRequirements: 'Requisitos Legales',
    financialRequirements: 'Requisitos Financieros',
    // ... agregar más según necesidad
  }
  
  return labels[field] || field
}
