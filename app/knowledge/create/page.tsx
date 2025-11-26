"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useLanguage } from "@/lib/i18n/language-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Upload, FileText, Loader2, X, Plus } from "lucide-react"

export default function NewKnowledgeArticlePage() {
  const { t } = useLanguage()
  const router = useRouter()
  const { toast } = useToast()

  const [uploading, setUploading] = useState(false)
  const [extracting, setExtracting] = useState(false)
  const [file, setFile] = useState<File | null>(null)

  const [formData, setFormData] = useState({
    title: "",
    category: "",
    documentType: "",
    content: "",
    summary: "",
    tags: [] as string[],
    topics: [] as string[],
  })

  const [currentTag, setCurrentTag] = useState("")
  const [currentTopic, setCurrentTopic] = useState("")

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (!selectedFile) return

    setFile(selectedFile)
    setExtracting(true)

    try {
      const formData = new FormData()
      formData.append("file", selectedFile)

      const response = await fetch("/api/knowledge/extract", {
        method: "POST",
        body: formData,
      })

      const data = await response.json()

      if (data.success) {
        setFormData({
          title: data.title,
          category: data.category,
          documentType: data.documentType,
          content: "",
          summary: data.summary,
          tags: data.tags || [],
          topics: data.topics || [],
        })

        toast({
          title: "Documento analizado",
          description: "La información ha sido extraída automáticamente",
        })
      }
    } catch (error) {
      console.error("[v0] Error extracting document:", error)
      toast({
        title: "Error",
        description: "No se pudo procesar el documento",
        variant: "destructive",
      })
    } finally {
      setExtracting(false)
    }
  }

  const addTag = () => {
    if (currentTag && !formData.tags.includes(currentTag)) {
      setFormData({ ...formData, tags: [...formData.tags, currentTag] })
      setCurrentTag("")
    }
  }

  const removeTag = (tag: string) => {
    setFormData({ ...formData, tags: formData.tags.filter((t) => t !== tag) })
  }

  const addTopic = () => {
    if (currentTopic && !formData.topics.includes(currentTopic)) {
      setFormData({ ...formData, topics: [...formData.topics, currentTopic] })
      setCurrentTopic("")
    }
  }

  const removeTopic = (topic: string) => {
    setFormData({
      ...formData,
      topics: formData.topics.filter((t) => t !== topic),
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setUploading(true)

    try {
      // Generate embeddings for the article
      const fullText = `${formData.title}\n${formData.summary}\n${formData.content}\n${formData.topics.join(" ")}\n${formData.tags.join(" ")}`

      await fetch("/api/knowledge/embed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: fullText,
          metadata: {
            ...formData,
            source: "manual",
            createdAt: new Date().toISOString(),
          },
        }),
      })

      toast({
        title: "Artículo creado",
        description: "El artículo ha sido agregado a la base de conocimiento",
      })

      router.push("/knowledge")
    } catch (error) {
      console.error("[v0] Error creating article:", error)
      toast({
        title: "Error",
        description: "No se pudo crear el artículo",
        variant: "destructive",
      })
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="p-6">
      <Button variant="ghost" className="mb-6" onClick={() => router.push("/knowledge")}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Volver a Base de Conocimiento
      </Button>

      <div className="mb-6">
        <h1 className="text-3xl font-bold">Nuevo Artículo</h1>
        <p className="text-muted-foreground mt-1">Agrega un nuevo artículo o documento a la base de conocimiento</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Cargar Documento (Opcional)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
              {extracting ? (
                <div className="flex flex-col items-center gap-4">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <p className="text-sm text-muted-foreground">Analizando documento con IA...</p>
                </div>
              ) : file ? (
                <div className="flex items-center justify-center gap-3">
                  <FileText className="h-6 w-6 text-primary" />
                  <span className="text-sm font-medium">{file.name}</span>
                  <Button type="button" variant="ghost" size="sm" onClick={() => setFile(null)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div>
                  <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-sm text-muted-foreground mb-2">
                    Arrastra un archivo PDF o haz clic para seleccionar
                  </p>
                  <p className="text-xs text-muted-foreground mb-4">
                    La IA extraerá automáticamente la información del documento
                  </p>
                  <Input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileChange}
                    className="max-w-xs mx-auto"
                  />
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Información del Artículo</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="title">Título *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Título del artículo"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Categoría *</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData({ ...formData, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar categoría" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Contratos">Contratos</SelectItem>
                    <SelectItem value="Licitaciones">Licitaciones</SelectItem>
                    <SelectItem value="Cumplimiento">Cumplimiento</SelectItem>
                    <SelectItem value="Legal">Legal</SelectItem>
                    <SelectItem value="Regulatorio">Regulatorio</SelectItem>
                    <SelectItem value="Guías">Guías y Procedimientos</SelectItem>
                    <SelectItem value="Otro">Otro</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="documentType">Tipo de Documento *</Label>
                <Select
                  value={formData.documentType}
                  onValueChange={(value) => setFormData({ ...formData, documentType: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Artículo">Artículo</SelectItem>
                    <SelectItem value="Guía">Guía</SelectItem>
                    <SelectItem value="Procedimiento">Procedimiento</SelectItem>
                    <SelectItem value="Plantilla">Plantilla</SelectItem>
                    <SelectItem value="Análisis">Análisis</SelectItem>
                    <SelectItem value="Reporte">Reporte</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="summary">Resumen Ejecutivo *</Label>
              <Textarea
                id="summary"
                value={formData.summary}
                onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                placeholder="Resumen breve del contenido..."
                rows={4}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">Contenido Completo</Label>
              <Textarea
                id="content"
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                placeholder="Contenido detallado del artículo..."
                rows={10}
              />
            </div>

            <div className="space-y-2">
              <Label>Temas Principales</Label>
              <div className="flex gap-2 mb-2">
                <Input
                  value={currentTopic}
                  onChange={(e) => setCurrentTopic(e.target.value)}
                  placeholder="Agregar tema"
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      addTopic()
                    }
                  }}
                />
                <Button type="button" onClick={addTopic} size="sm">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.topics.map((topic) => (
                  <Badge key={topic} variant="secondary" className="gap-1">
                    {topic}
                    <button type="button" onClick={() => removeTopic(topic)} className="ml-1 hover:text-destructive">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Etiquetas</Label>
              <div className="flex gap-2 mb-2">
                <Input
                  value={currentTag}
                  onChange={(e) => setCurrentTag(e.target.value)}
                  placeholder="Agregar etiqueta"
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      addTag()
                    }
                  }}
                />
                <Button type="button" onClick={addTag} size="sm">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.tags.map((tag) => (
                  <Badge key={tag} variant="outline" className="gap-1">
                    {tag}
                    <button type="button" onClick={() => removeTag(tag)} className="ml-1 hover:text-destructive">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => router.push("/knowledge")}>
            Cancelar
          </Button>
          <Button type="submit" disabled={uploading}>
            {uploading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Guardando...
              </>
            ) : (
              "Guardar Artículo"
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
