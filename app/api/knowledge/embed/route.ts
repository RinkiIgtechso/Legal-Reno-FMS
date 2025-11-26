import { embed } from "ai"
import { openai } from "@ai-sdk/openai"

export const runtime = "edge"

export async function POST(req: Request) {
  try {
    const { text, metadata } = await req.json()

    // Generate embeddings for the text
    const { embedding } = await embed({
      model: openai.embedding("text-embedding-3-small"),
      value: text,
    })

    // In production, store embedding in vector database (Upstash Vector, Pinecone, etc.)
    // For now, return the embedding
    return Response.json({
      success: true,
      embedding,
      metadata,
    })
  } catch (error) {
    console.error("[v0] Error generating embedding:", error)
    return Response.json({ error: "Failed to generate embedding" }, { status: 500 })
  }
}
