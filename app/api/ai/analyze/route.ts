import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { analyzeDocument } from "@/lib/bedrock"
import { getDb } from "@/lib/db"
import { Contract, Tender } from "@/lib/db/schema"
import { ObjectId } from "mongodb"

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const { 
      documentId, 
      documentType, 
      analysisType = "summary",
      customText 
    } = body as {
      documentId?: string
      documentType?: "contract" | "tender"
      analysisType?: "risk" | "summary" | "clauses" | "compliance"
      customText?: string
    }

    let documentText = ""

    // Si se proporciona texto personalizado
    if (customText) {
      documentText = customText
    }
    // Si se proporciona ID de documento
    else if (documentId && documentType) {
      if (!ObjectId.isValid(documentId)) {
        return NextResponse.json(
          { error: "ID de documento inválido" },
          { status: 400 }
        )
      }

      const db = await getDb()

      if (documentType === "contract") {
        const contracts = db.collection<Contract>("contracts")
        const contract = await contracts.findOne({ _id: new ObjectId(documentId) })
        
        if (!contract) {
          return NextResponse.json(
            { error: "Contrato no encontrado" },
            { status: 404 }
          )
        }

        documentText = `
Contrato: ${contract.name}
Cliente: ${contract.client}
Tipo: ${contract.type}
Descripción: ${contract.description}
Monto: ${contract.amount} ${contract.currency}
Fecha inicio: ${contract.startDate}
Fecha fin: ${contract.endDate}
Estado: ${contract.status}
Nivel de riesgo: ${contract.riskLevel}
${contract.riskNotes ? `Notas de riesgo: ${contract.riskNotes}` : ""}

${contract.clauses && contract.clauses.length > 0 ? `
Cláusulas:
${contract.clauses.map(c => `- ${c.name}: ${c.description} (Riesgo: ${c.riskLevel})`).join("\n")}
` : ""}
`
      } else if (documentType === "tender") {
        const tenders = db.collection<Tender>("tenders")
        const tender = await tenders.findOne({ _id: new ObjectId(documentId) })
        
        if (!tender) {
          return NextResponse.json(
            { error: "Licitación no encontrada" },
            { status: 404 }
          )
        }

        documentText = `
Licitación: ${tender.title}
Entidad: ${tender.entity}
Referencia: ${tender.reference}
Descripción: ${tender.description}
Monto: ${tender.amount} ${tender.currency}
Fecha límite: ${tender.deadline}
Estado: ${tender.status}

${tender.requirements && tender.requirements.length > 0 ? `
Requisitos:
${tender.requirements.map(r => `- ${r}`).join("\n")}
` : ""}
`
      }
    } else {
      return NextResponse.json(
        { error: "Se requiere documentId y documentType, o customText" },
        { status: 400 }
      )
    }

    // Analizar documento
    const analysis = await analyzeDocument(documentText, analysisType)

    return NextResponse.json({
      success: true,
      analysis,
      analysisType,
      documentType: documentType || "custom"
    })
  } catch (error: any) {
    console.error("Error analyzing document:", error)
    return NextResponse.json(
      { 
        error: "Error al analizar documento",
        details: error.message 
      },
      { status: 500 }
    )
  }
}
