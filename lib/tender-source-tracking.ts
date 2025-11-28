/**
 * Sistema de trazabilidad de fuente para campos extraídos
 */

export interface FieldSource {
  document: string
  page: number
  extractedAt: Date
  confidence: number
}

export interface TrackedField {
  value: any
  source: FieldSource
}

export interface ExtractionMetadata {
  totalFields: number
  filledFields: number
  completenessPercentage: number
  lastExtractionAt: Date
  documentsProcessed: string[]
  fieldSources: Record<string, FieldSource>
}

/**
 * Crea metadata de fuente para un campo
 */
export function createFieldSource(
  document: string,
  page: number,
  confidence: number = 0.95
): FieldSource {
  return {
    document,
    page,
    extractedAt: new Date(),
    confidence
  }
}

/**
 * Rastrea la fuente de un campo extraído
 */
export function trackFieldSource(
  field: string,
  value: any,
  document: string,
  page: number,
  confidence: number = 0.95
): TrackedField {
  return {
    value,
    source: createFieldSource(document, page, confidence)
  }
}

/**
 * Combina datos extraídos con metadata de fuente
 */
export function combineWithSourceTracking(
  extractedData: any,
  document: string,
  page: number
): {
  data: any
  sources: Record<string, FieldSource>
} {
  const data: any = {}
  const sources: Record<string, FieldSource> = {}

  Object.entries(extractedData).forEach(([field, value]) => {
    if (value !== null && value !== undefined) {
      data[field] = value
      sources[field] = createFieldSource(document, page)
    }
  })

  return { data, sources }
}

/**
 * Genera un reporte de fuentes
 */
export function generateSourceReport(sources: Record<string, FieldSource>): string {
  let report = "📋 FUENTES DE INFORMACIÓN:\n"
  report += "=".repeat(50) + "\n"

  const groupedByDocument: Record<string, string[]> = {}
  
  Object.entries(sources).forEach(([field, source]) => {
    const docKey = `${source.document} (pág. ${source.page})`
    if (!groupedByDocument[docKey]) {
      groupedByDocument[docKey] = []
    }
    groupedByDocument[docKey].push(field)
  })

  Object.entries(groupedByDocument).forEach(([docInfo, fields]) => {
    report += `\n📄 ${docInfo}:\n`
    fields.forEach(field => {
      report += `   • ${field}\n`
    })
  })

  return report
}

/**
 * Actualiza metadata de extracción
 */
export function updateExtractionMetadata(
  currentMetadata: ExtractionMetadata | undefined,
  newSources: Record<string, FieldSource>,
  document: string,
  totalFields: number,
  filledFields: number
): ExtractionMetadata {
  const documentsProcessed = currentMetadata?.documentsProcessed || []
  if (!documentsProcessed.includes(document)) {
    documentsProcessed.push(document)
  }

  return {
    totalFields,
    filledFields,
    completenessPercentage: Math.round((filledFields / totalFields) * 100),
    lastExtractionAt: new Date(),
    documentsProcessed,
    fieldSources: {
      ...currentMetadata?.fieldSources,
      ...newSources
    }
  }
}

/**
 * Formatea un valor con su fuente para mostrar en UI
 */
export function formatValueWithSource(value: any, source?: FieldSource): string {
  if (!source) return String(value)
  
  const docName = source.document.split('/').pop() || source.document
  return `${value} (${docName}, pág. ${source.page})`
}

/**
 * Obtiene estadísticas de fuentes
 */
export function getSourceStatistics(sources: Record<string, FieldSource>): {
  totalFields: number
  documentsUsed: number
  averageConfidence: number
  documentBreakdown: Record<string, number>
} {
  const totalFields = Object.keys(sources).length
  const documentsUsed = new Set(Object.values(sources).map(s => s.document)).size
  const averageConfidence = Object.values(sources)
    .reduce((sum, s) => sum + s.confidence, 0) / totalFields

  const documentBreakdown: Record<string, number> = {}
  Object.values(sources).forEach(source => {
    const docName = source.document.split('/').pop() || source.document
    documentBreakdown[docName] = (documentBreakdown[docName] || 0) + 1
  })

  return {
    totalFields,
    documentsUsed,
    averageConfidence: Math.round(averageConfidence * 100) / 100,
    documentBreakdown
  }
}
