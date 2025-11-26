import type { Metadata } from "next"
import KnowledgeArticleClient from "./client"

interface PageProps {
  params: Promise<{ id: string }>
}

// Fetching metadata on the server-side
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params

  if (id === "new") {
    return {
      title: "Nuevo Artículo - LegalHub",
    }
  }

  // Mock data for metadata generation
  const articles: Record<string, any> = {
    "1": { title: "Guía de Redacción de Contratos Comerciales" },
    "2": { title: "Proceso de Licitación Pública en México" },
    "3": { title: "Cumplimiento PLD/KYC: Mejores Prácticas" },
  }

  const article = articles[id]

  return {
    title: article ? `${article.title} - LegalHub` : "Artículo - LegalHub",
  }
}

// Server component that renders the client component
export default async function KnowledgeArticlePage({ params }: PageProps) {
  const { id } = await params

  // Next.js handles static routes like /knowledge/new before dynamic routes automatically

  return <KnowledgeArticleClient id={id} />
}
