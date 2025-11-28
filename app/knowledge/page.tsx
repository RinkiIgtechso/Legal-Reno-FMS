"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useLanguage } from "@/lib/i18n/language-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Search, FileText, BookOpen, Tag, Calendar, Loader2, Brain } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function KnowledgeBasePage() {
  const { t } = useLanguage()
  const router = useRouter()
  const { toast } = useToast()

  const [searchQuery, setSearchQuery] = useState("")
  const [searching, setSearching] = useState(false)
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [aiAnalysis, setAiAnalysis] = useState("")

  const stats = [
    { label: "Documentos", value: "1,234", icon: FileText, color: "text-primary" },
    { label: "Categorías", value: "45", icon: BookOpen, color: "text-info" },
    { label: "Etiquetas", value: "128", icon: Tag, color: "text-success" },
    { label: "Actualizado Hoy", value: "8", icon: Calendar, color: "text-warning" },
  ]

  const articles = [
    {
      id: 1,
      title: "Guía de Redacción de Contratos Comerciales",
      category: "Contratos",
      tags: ["comercial", "redacción", "plantilla"],
      author: "Legal Team",
      date: "2025-11-20",
      views: 1234,
    },
    {
      id: 2,
      title: "Proceso de Licitación Pública en México",
      category: "Licitaciones",
      tags: ["licitación", "gobierno", "proceso"],
      author: "Legal Team",
      date: "2025-11-18",
      views: 856,
    },
    {
      id: 3,
      title: "Cumplimiento PLD/KYC: Mejores Prácticas",
      category: "Cumplimiento",
      tags: ["PLD", "KYC", "cumplimiento"],
      author: "Compliance Team",
      date: "2025-11-15",
      views: 2341,
    },
  ]

  const handleSearch = async () => {
    if (!searchQuery.trim()) return

    setSearching(true)
    setSearchResults([])
    setAiAnalysis("")

    try {
      // Perform semantic search
      const searchResponse = await fetch("/api/knowledge/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: searchQuery }),
      })

      const searchData = await searchResponse.json()

      if (searchData.success) {
        setSearchResults(searchData.results)

        // Analyze with AI
        const analysisResponse = await fetch("/api/knowledge/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: searchQuery,
            context: searchData.results,
          }),
        })

        const analysisData = await analysisResponse.json()

        if (analysisData.success) {
          setAiAnalysis(analysisData.answer)
        }
      }
    } catch (error) {
      console.error("[v0] Error searching:", error)
      toast({
        title: "Error",
        description: "No se pudo realizar la búsqueda",
        variant: "destructive",
      })
    } finally {
      setSearching(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">{t("knowledgeBase")}</h1>
          <p className="text-muted-foreground mt-1">Centro de conocimiento legal con búsqueda semántica IA</p>
        </div>
        <Button
          className="gap-2"
          onClick={() => {
            console.log("[v0] Navigating to /knowledge/create")
            router.push("/knowledge/create")
          }}
        >
          <Plus className="h-4 w-4" />
          Nuevo Artículo
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <Card key={index}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="text-2xl font-bold mt-1">{stat.value}</p>
                  </div>
                  <Icon className={`h-8 w-8 ${stat.color}`} />
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar con IA en toda la base de conocimiento..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    handleSearch()
                  }
                }}
              />
            </div>
            <Button onClick={handleSearch} disabled={searching}>
              {searching ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Buscando...
                </>
              ) : (
                <>
                  <Brain className="mr-2 h-4 w-4" />
                  Buscar con IA
                </>
              )}
            </Button>
          </div>

          {aiAnalysis && (
            <div className="mt-4 p-4 bg-primary/5 rounded-lg border border-primary/20">
              <div className="flex items-start gap-3">
                <Brain className="h-5 w-5 text-primary mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-semibold text-sm mb-2">Análisis IA</h4>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">{aiAnalysis}</p>
                </div>
              </div>
            </div>
          )}

          {searchResults.length > 0 && (
            <div className="mt-4">
              <h4 className="font-semibold text-sm mb-3">Resultados más relevantes:</h4>
              <div className="space-y-2">
                {searchResults.map((result) => (
                  <div
                    key={result.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h5 className="font-medium text-sm">{result.title}</h5>
                        <Badge variant="secondary" className="text-xs">
                          {result.category}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {Math.round(result.similarity * 100)}% relevante
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{result.content}</p>
                    </div>
                    <Button size="sm" variant="ghost">
                      Ver
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Artículos y Documentación</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all">
            <TabsList>
              <TabsTrigger value="all">Todos</TabsTrigger>
              <TabsTrigger value="contracts">Contratos</TabsTrigger>
              <TabsTrigger value="tenders">Licitaciones</TabsTrigger>
              <TabsTrigger value="compliance">Cumplimiento</TabsTrigger>
            </TabsList>
            <TabsContent value="all" className="mt-6">
              <div className="space-y-4">
                {articles.map((article) => (
                  <div
                    key={article.id}
                    className="flex items-start justify-between p-4 rounded-lg border border-border hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <BookOpen className="h-5 w-5 text-primary" />
                        <h3 className="font-semibold text-lg">{article.title}</h3>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
                        <span>Categoría: {article.category}</span>
                        <span>Por {article.author}</span>
                        <span>{article.date}</span>
                        <span>{article.views} vistas</span>
                      </div>
                      <div className="flex gap-2">
                        {article.tags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => router.push(`/knowledge/${article.id}`)}>
                      Leer
                    </Button>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
