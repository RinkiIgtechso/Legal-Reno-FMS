/**
 * Prompts mejorados con ejemplos para extracción de licitaciones
 */

export const EXTRACTION_EXAMPLES = {
  tenderType: "publica",
  tenderObject: "Adquisición de equipo médico especializado para unidades de cuidados intensivos",
  publicationDate: "2024-01-15",
  clarificationMeetingDate: "2024-01-25",
  proposalSubmissionDate: "2024-02-05",
  awardDate: "2024-02-15",
  contractSigningDate: "2024-02-25",
  basePrice: 5000000,
  costBreakdown: [
    {
      concept: "Equipos médicos",
      amount: 3500000,
      description: "50 ventiladores y 30 monitores"
    },
    {
      concept: "Instalación",
      amount: 500000
    }
  ],
  technicalSpecifications: [
    "Ventiladores con modos invasivos y no invasivos",
    "Monitores con 8 parámetros vitales"
  ],
  specializedEquipment: [
    "Sistema GPS de rastreo",
    "Cámaras de seguridad integradas"
  ],
  duration: "36 meses",
  volume: "25 unidades",
  maintenance: "Mantenimiento incluido cada 10,000 km",
  repositioningPolicies: "Reemplazo a los 150,000 km o 3 años",
  executionDeadline: "90 días naturales",
  deliveryDeadline: "60 días a partir de la firma",
  requiredDocumentation: [
    "Certificado ISO 9001",
    "Historial financiero de 2 años"
  ],
  previousExperience: "Mínimo 5 años en arrendamiento de flotas",
  requestedGuarantees: [
    "Garantía bancaria del 10% del monto",
    "Fianza de cumplimiento"
  ],
  participationRequirements: [
    "Estar inscrito en el Registro Nacional",
    "Experiencia mínima de 3 años"
  ],
  legalRequirements: [
    "Acta constitutiva",
    "Poder notarial del representante"
  ],
  financialRequirements: [
    "Estados financieros auditados",
    "Capital contable mínimo de $10,000,000"
  ],
  guaranteeAmount: 250000,
  guaranteeType: "Fianza de seriedad de propuesta",
  technicalCriteria: [
    "Certificaciones medioambientales",
    "Especificaciones superiores a las mínimas"
  ],
  economicCriteria: [
    "Precio competitivo",
    "Financiamiento ofrecido"
  ],
  criteriaWeighting: [
    {
      criterion: "Precio",
      weight: 50,
      description: "Propuesta económica más competitiva"
    },
    {
      criterion: "Calidad Técnica",
      weight: 30
    },
    {
      criterion: "Tiempo de Entrega",
      weight: 20
    }
  ],
  paymentConditions: "30 días después de facturación",
  regulationsToComply: [
    "Ley 1234 de contrataciones públicas",
    "Reglamento CE-015"
  ],
  insuranceObligations: [
    "Cobertura total contra daños",
    "Responsabilidad civil por $10,000,000"
  ]
}

/**
 * Genera un prompt mejorado con ejemplos
 */
export function createImprovedPrompt(
  pageText: string,
  missingFields: string[],
  currentData: any
): string {
  // Filtrar ejemplos solo para campos faltantes
  const relevantExamples: any = {}
  missingFields.forEach(field => {
    if (EXTRACTION_EXAMPLES[field as keyof typeof EXTRACTION_EXAMPLES]) {
      relevantExamples[field] = EXTRACTION_EXAMPLES[field as keyof typeof EXTRACTION_EXAMPLES]
    }
  })

  const prompt = `Eres un experto en análisis de licitaciones mexicanas. Analiza el siguiente fragmento de texto y extrae SOLO los campos solicitados.

IMPORTANTE: Solo devuelve los campos que encuentres en el texto. NO devuelvas campos con null o vacíos.

EJEMPLOS DE FORMATO ESPERADO:
${JSON.stringify(relevantExamples, null, 2)}

CAMPOS YA ENCONTRADOS (NO extraer de nuevo):
${JSON.stringify(currentData, null, 2)}

TEXTO A ANALIZAR:
${pageText}

EXTRAE SOLO ESTOS CAMPOS FALTANTES:
${missingFields.join(', ')}

REGLAS:
- Solo devuelve campos que encuentres explícitamente en el texto
- NO inventes información
- NO devuelvas campos con null, undefined o vacíos
- Para fechas: formato YYYY-MM-DD
- Para montos: solo números sin símbolos
- Para arrays: usa formato JSON array
- Para objetos: usa formato JSON object
- Sé preciso y conciso

Responde SOLO con JSON válido (sin markdown, sin texto adicional):`

  return prompt
}

/**
 * Genera descripción de campo para prompts
 */
export function getFieldDescription(field: string): string {
  const descriptions: Record<string, string> = {
    tenderType: 'Tipo de licitación: "publica" o "adjudicacion_directa". Buscar: "tipo de procedimiento", "modalidad"',
    basePrice: 'Precio base como número. Buscar: "precio base", "monto estimado", "presupuesto"',
    costBreakdown: 'Array de objetos con concept, amount y description. Buscar: "desglose", "partidas", "conceptos"',
    criteriaWeighting: 'Array de objetos con criterion, weight y description. Buscar: "ponderación", "puntos", "porcentaje"',
    // ... más descripciones
  }
  
  return descriptions[field] || `Campo: ${field}`
}
