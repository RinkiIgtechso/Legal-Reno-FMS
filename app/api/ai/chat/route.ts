import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { invokeBedrock, Message, BEDROCK_MODELS } from "@/lib/bedrock"
import { getDb } from "@/lib/db"
import { Contract, Tender } from "@/lib/db/schema"

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const { messages, includeContext = true } = body as { 
      messages: Message[]
      includeContext?: boolean 
    }

    if (!messages || messages.length === 0) {
      return NextResponse.json(
        { error: "Se requiere al menos un mensaje" },
        { status: 400 }
      )
    }

    // Obtener contexto de la base de datos si se solicita
    let contextInfo = ""
    if (includeContext) {
      const db = await getDb()
      const contracts = db.collection<Contract>("contracts")
      const tenders = db.collection<Tender>("tenders")

      // Obtener estadísticas básicas
      const contractCount = await contracts.countDocuments({})
      const tenderCount = await tenders.countDocuments({})
      
      // Buscar licitaciones relevantes basadas en el mensaje del usuario
      const lastUserMessage = messages[messages.length - 1].content.toLowerCase()
      let relevantTenders: any[] = []
      
      // Si el mensaje menciona palabras clave, buscar licitaciones específicas
      const keywords = lastUserMessage.match(/\b\w{4,}\b/g) || []
      if (keywords.length > 0) {
        // Buscar por texto en título, descripción, entidad o referencia
        relevantTenders = await tenders
          .find({
            $or: [
              { title: { $regex: keywords.join("|"), $options: "i" } },
              { description: { $regex: keywords.join("|"), $options: "i" } },
              { entity: { $regex: keywords.join("|"), $options: "i" } },
              { reference: { $regex: keywords.join("|"), $options: "i" } }
            ]
          })
          .sort({ createdAt: -1 })
          .limit(10)
          .toArray()
      }
      
      // Si no hay licitaciones relevantes, obtener las más recientes
      if (relevantTenders.length === 0) {
        relevantTenders = await tenders
          .find({})
          .sort({ createdAt: -1 })
          .limit(5)
          .toArray()
      }

      // Obtener contratos recientes
      const recentContracts = await contracts
        .find({})
        .sort({ createdAt: -1 })
        .limit(5)
        .toArray()

      // Formatear información detallada de licitaciones
      const tendersDetails = relevantTenders.map(t => {
        const details = []
        details.push(`Título: ${t.title}`)
        details.push(`Entidad: ${t.entity}`)
        details.push(`Referencia: ${t.reference}`)
        details.push(`Estado: ${t.status}`)
        if (t.description) details.push(`Descripción: ${t.description}`)
        if (t.amount) details.push(`Monto: ${t.currency} $${t.amount.toLocaleString()}`)
        if (t.state) details.push(`Estado (México): ${t.state}`)
        
        // Tipo y objeto
        if (t.tenderType) details.push(`Tipo: ${t.tenderType}`)
        if (t.tenderObject) details.push(`Objeto: ${t.tenderObject}`)
        
        // Fechas importantes
        if (t.publicationDate) details.push(`Publicación: ${new Date(t.publicationDate).toLocaleDateString()}`)
        if (t.deadline) details.push(`Fecha límite: ${new Date(t.deadline).toLocaleDateString()}`)
        if (t.proposalSubmissionDate) details.push(`Entrega propuestas: ${new Date(t.proposalSubmissionDate).toLocaleDateString()}`)
        if (t.clarificationMeetingDate) details.push(`Junta aclaraciones: ${new Date(t.clarificationMeetingDate).toLocaleDateString()}`)
        if (t.awardDate) details.push(`Fallo: ${new Date(t.awardDate).toLocaleDateString()}`)
        if (t.contractSigningDate) details.push(`Firma contrato: ${new Date(t.contractSigningDate).toLocaleDateString()}`)
        
        // Especificaciones técnicas
        if (t.technicalSpecifications && t.technicalSpecifications.length > 0) {
          details.push(`Especificaciones técnicas: ${t.technicalSpecifications.join(", ")}`)
        }
        if (t.specializedEquipment && t.specializedEquipment.length > 0) {
          details.push(`Equipo especializado: ${t.specializedEquipment.join(", ")}`)
        }
        if (t.technicalRequirements && t.technicalRequirements.length > 0) {
          details.push(`Requisitos técnicos: ${t.technicalRequirements.join(", ")}`)
        }
        
        // Condiciones
        if (t.duration) details.push(`Duración: ${t.duration}`)
        if (t.volume) details.push(`Volumen: ${t.volume}`)
        if (t.deliveryDeadline) details.push(`Plazo entrega: ${t.deliveryDeadline}`)
        if (t.executionDeadline) details.push(`Plazo ejecución: ${t.executionDeadline}`)
        
        // Requisitos
        if (t.requirements && t.requirements.length > 0) {
          details.push(`Requisitos generales: ${t.requirements.join(", ")}`)
        }
        if (t.requiredDocumentation && t.requiredDocumentation.length > 0) {
          details.push(`Documentación requerida: ${t.requiredDocumentation.join(", ")}`)
        }
        if (t.participationRequirements && t.participationRequirements.length > 0) {
          details.push(`Requisitos participación: ${t.participationRequirements.join(", ")}`)
        }
        if (t.legalRequirements && t.legalRequirements.length > 0) {
          details.push(`Requisitos legales: ${t.legalRequirements.join(", ")}`)
        }
        if (t.financialRequirements && t.financialRequirements.length > 0) {
          details.push(`Requisitos financieros: ${t.financialRequirements.join(", ")}`)
        }
        if (t.previousExperience) details.push(`Experiencia requerida: ${t.previousExperience}`)
        
        // Garantías
        if (t.guaranteeAmount) details.push(`Monto garantía: $${t.guaranteeAmount.toLocaleString()}`)
        if (t.guaranteeType) details.push(`Tipo garantía: ${t.guaranteeType}`)
        if (t.requestedGuarantees && t.requestedGuarantees.length > 0) {
          details.push(`Garantías solicitadas: ${t.requestedGuarantees.join(", ")}`)
        }
        
        // Evaluación
        if (t.evaluationCriteria && t.evaluationCriteria.length > 0) {
          const criteria = t.evaluationCriteria.map((c: any) => 
            `${c.criterion}${c.weight ? ` (${c.weight}%)` : ''}${c.description ? `: ${c.description}` : ''}`
          ).join("; ")
          details.push(`Criterios evaluación: ${criteria}`)
        }
        if (t.technicalCriteria && t.technicalCriteria.length > 0) {
          details.push(`Criterios técnicos: ${t.technicalCriteria.join(", ")}`)
        }
        if (t.economicCriteria && t.economicCriteria.length > 0) {
          details.push(`Criterios económicos: ${t.economicCriteria.join(", ")}`)
        }
        
        // Precio y costos
        if (t.basePrice) details.push(`Precio base: $${t.basePrice.toLocaleString()}`)
        if (t.paymentConditions) details.push(`Condiciones pago: ${t.paymentConditions}`)
        if (t.costBreakdown && t.costBreakdown.length > 0) {
          const costs = t.costBreakdown.map((c: any) => `${c.concept}: $${c.amount.toLocaleString()}`).join("; ")
          details.push(`Desglose costos: ${costs}`)
        }
        
        // Normativas
        if (t.regulationsToComply && t.regulationsToComply.length > 0) {
          details.push(`Normativas: ${t.regulationsToComply.join(", ")}`)
        }
        if (t.insuranceObligations && t.insuranceObligations.length > 0) {
          details.push(`Seguros obligatorios: ${t.insuranceObligations.join(", ")}`)
        }
        
        return details.join("\n  ")
      }).join("\n\n")

      // Formatear información detallada de contratos
      const contractsDetails = recentContracts.map(c => {
        const details = []
        details.push(`Nombre: ${c.name}`)
        details.push(`Cliente: ${c.client}`)
        details.push(`Tipo: ${c.type}`)
        details.push(`Estado: ${c.status}`)
        if (c.amount) details.push(`Monto: ${c.currency} $${c.amount.toLocaleString()}`)
        if (c.startDate) details.push(`Inicio: ${new Date(c.startDate).toLocaleDateString()}`)
        if (c.endDate) details.push(`Fin: ${new Date(c.endDate).toLocaleDateString()}`)
        if (c.description) details.push(`Descripción: ${c.description}`)
        if (c.riskLevel) details.push(`Nivel riesgo: ${c.riskLevel}`)
        if (c.riskNotes) details.push(`Notas riesgo: ${c.riskNotes}`)
        if (c.state) details.push(`Estado (México): ${c.state}`)
        
        return details.join("\n  ")
      }).join("\n\n")

      contextInfo = `
INFORMACIÓN DEL SISTEMA:
- Total de contratos: ${contractCount}
- Total de licitaciones: ${tenderCount}

LICITACIONES DISPONIBLES (${relevantTenders.length} encontradas - Información Completa):
${tendersDetails || "No hay licitaciones disponibles"}

CONTRATOS RECIENTES:
${contractsDetails || "No hay contratos disponibles"}

NOTA: Tienes acceso a información detallada de ${relevantTenders.length} licitaciones. Utiliza esta información para proporcionar análisis precisos y completos.
`
    }

    // Preparar mensajes con contexto
    const enhancedMessages: Message[] = contextInfo
      ? [
          {
            role: "user" as const,
            content: `Contexto del sistema:\n${contextInfo}\n\nPregunta del usuario: ${messages[messages.length - 1].content}`
          }
        ]
      : messages

    // Invocar Bedrock
    const response = await invokeBedrock(enhancedMessages, {
      model: BEDROCK_MODELS.CLAUDE_3_5_SONNET,
      systemPrompt: `Eres un asistente legal experto especializado en licitaciones y contratos en México. 

CAPACIDADES:
- Analizar contratos y licitaciones con información detallada
- Identificar riesgos legales y oportunidades
- Responder preguntas sobre cumplimiento normativo
- Proporcionar recomendaciones legales estratégicas
- Explicar términos y cláusulas legales complejas
- Analizar presupuestos, fechas límite y requisitos
- Evaluar criterios de evaluación y modalidades
- Revisar términos de pago y condiciones de entrega

INFORMACIÓN DISPONIBLE:
Tienes acceso a información completa de licitaciones incluyendo:
- Datos básicos (título, entidad, número, estado)
- Información financiera (presupuesto, términos de pago)
- Fechas importantes (publicación, límite de entrega, apertura)
- Requisitos técnicos y legales
- Criterios de evaluación
- Modalidades y tipos de participación
- Información de contacto
- Condiciones de entrega

INSTRUCCIONES:
- Proporciona respuestas claras, precisas y basadas en el contexto proporcionado
- Utiliza la información detallada disponible para dar análisis completos
- Si necesitas información adicional específica, indícalo claramente
- Menciona números, fechas y montos específicos cuando estén disponibles
- Identifica riesgos y oportunidades basándote en los datos reales
- Sé proactivo en señalar aspectos importantes que el usuario podría pasar por alto`,
      temperature: 0.7,
      maxTokens: 3000
    })

    return NextResponse.json({
      success: true,
      message: response,
      model: BEDROCK_MODELS.CLAUDE_3_5_SONNET
    })
  } catch (error: any) {
    console.error("Error in AI chat:", error)
    return NextResponse.json(
      { 
        error: "Error al procesar la solicitud",
        details: error.message 
      },
      { status: 500 }
    )
  }
}
