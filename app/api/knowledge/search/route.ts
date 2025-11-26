import { embed } from "ai"
import { openai } from "@ai-sdk/openai"

export const runtime = "edge"

export async function POST(req: Request) {
  try {
    const { query } = await req.json()

    // Generate embedding for the search query
    const { embedding } = await embed({
      model: openai.embedding("text-embedding-3-small"),
      value: query,
    })

    // In production, perform vector similarity search in database
    // For demo, return mock results with high semantic similarity
    const mockResults = [
      {
        id: "1",
        title: "Contratos de Servicios TI - TechCorp",
        content: "Análisis completo del contrato de servicios con TechCorp SA...",
        category: "Contratos",
        source: "contract",
        similarity: 0.95,
        date: "2025-11-20",
      },
      {
        id: "2",
        title: "Guía de Licitaciones Gubernamentales",
        content: "Proceso detallado para participar en licitaciones públicas...",
        category: "Licitaciones",
        source: "article",
        similarity: 0.87,
        date: "2025-11-18",
      },
      {
        id: "3",
        title: "Evaluación KYC - InnovaSoft Inc",
        content: "Resultados de la evaluación de cumplimiento para cliente...",
        category: "Cumplimiento",
        source: "kyc",
        similarity: 0.82,
        date: "2025-11-15",
      },
    ]

    return Response.json({
      success: true,
      results: mockResults,
      query,
    })
  } catch (error) {
    console.error("[v0] Error searching knowledge base:", error)
    return Response.json({ error: "Failed to search knowledge base" }, { status: 500 })
  }
}
