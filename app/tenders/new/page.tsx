"use client"

import type React from "react"

import { useLanguage } from "@/lib/i18n/language-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, Save, Upload, FileText, Loader2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { useToast } from "@/hooks/use-toast"

interface TenderFormData {
  name: string
  entity: string
  category: string
  description: string
  currency: string
  estimatedValue: string
  deadline: string
  deliveryDate: string
  priority: string
  requirements: string
}

export default function NewTenderPage() {
  const { t } = useLanguage()
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [extracting, setExtracting] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [formData, setFormData] = useState<TenderFormData>({
    name: "",
    entity: "",
    category: "",
    description: "",
    currency: "USD",
    estimatedValue: "",
    deadline: "",
    deliveryDate: "",
    priority: "medium",
    requirements: "",
  })

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.type !== "application/pdf") {
      toast({
        title: "Archivo no válido",
        description: "Por favor sube un archivo PDF",
        variant: "destructive",
      })
      return
    }

    setUploadedFile(file)
    setExtracting(true)

    try {
      const formDataUpload = new FormData()
      formDataUpload.append("file", file)

      const response = await fetch("/api/tenders/extract", {
        method: "POST",
        body: formDataUpload,
      })

      const result = await response.json()

      if (result.success && result.data) {
        setFormData((prev) => ({
          ...prev,
          name: result.data.name || prev.name,
          entity: result.data.entity || prev.entity,
          category: result.data.category || prev.category,
          description: result.data.description || prev.description,
          estimatedValue: result.data.estimatedValue?.toString() || prev.estimatedValue,
          currency: result.data.currency || prev.currency,
          deadline: result.data.deadline || prev.deadline,
          deliveryDate: result.data.deliveryDate || prev.deliveryDate,
          priority: result.data.priority || prev.priority,
          requirements: result.data.requirements || prev.requirements,
        }))

        toast({
          title: "Información extraída",
          description: "Los datos de la licitación han sido extraídos automáticamente",
        })
      } else {
        throw new Error(result.error || "Error al extraer información")
      }
    } catch (error) {
      console.error("[v0] Error extracting tender:", error)
      toast({
        title: "Error",
        description: "No se pudo extraer la información del documento",
        variant: "destructive",
      })
    } finally {
      setExtracting(false)
    }
  }

  const handleFieldChange = (field: keyof TenderFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch("/api/tenders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: formData.name,
          entity: formData.entity,
          description: formData.description,
          amount: parseFloat(formData.estimatedValue) || 0,
          currency: formData.currency,
          deadline: formData.deadline,
          status: "open",
          requirements: formData.requirements ? formData.requirements.split("\n").filter(r => r.trim()) : [],
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: "Licitación creada",
          description: "La licitación ha sido creada exitosamente",
        })
        router.push("/tenders")
      } else {
        throw new Error(data.error || "Error al crear licitación")
      }
    } catch (error: any) {
      console.error("Error creating tender:", error)
      toast({
        title: "Error",
        description: error.message || "No se pudo crear la licitación",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <Link href="/tenders">
          <Button variant="ghost" className="gap-2 mb-4">
            <ArrowLeft className="h-4 w-4" />
            Volver a Licitaciones
          </Button>
        </Link>
        <h1 className="text-3xl font-bold text-foreground">Nueva Licitación</h1>
        <p className="text-muted-foreground mt-1">Complete la información para crear una nueva licitación</p>
      </div>

      <Card className="mb-6 border-2 border-dashed">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center gap-4 py-8">
            {extracting ? (
              <>
                <Loader2 className="h-12 w-12 text-primary animate-spin" />
                <div className="text-center">
                  <p className="text-lg font-medium">Extrayendo información con IA...</p>
                  <p className="text-sm text-muted-foreground">Analizando el documento de licitación</p>
                </div>
              </>
            ) : uploadedFile ? (
              <>
                <FileText className="h-12 w-12 text-green-600" />
                <div className="text-center">
                  <p className="text-lg font-medium">{uploadedFile.name}</p>
                  <p className="text-sm text-muted-foreground">Información extraída y cargada en el formulario</p>
                </div>
                <Button
                  variant="outline"
                  onClick={() => {
                    setUploadedFile(null)
                    const input = document.getElementById("file-upload") as HTMLInputElement
                    if (input) input.value = ""
                  }}
                >
                  Cargar otro documento
                </Button>
              </>
            ) : (
              <>
                <Upload className="h-12 w-12 text-muted-foreground" />
                <div className="text-center">
                  <p className="text-lg font-medium">Cargar Documento de Licitación PDF</p>
                  <p className="text-sm text-muted-foreground">
                    La IA extraerá automáticamente toda la información del documento
                  </p>
                </div>
                <label htmlFor="file-upload">
                  <Button type="button" asChild>
                    <span className="cursor-pointer">
                      <Upload className="h-4 w-4 mr-2" />
                      Seleccionar Archivo PDF
                    </span>
                  </Button>
                </label>
                <input
                  id="file-upload"
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </>
            )}
          </div>
        </CardContent>
      </Card>

      <form onSubmit={handleSubmit}>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Información Básica</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nombre de la Licitación *</Label>
                  <Input
                    id="name"
                    placeholder="Nombre de la licitación"
                    required
                    value={formData.name}
                    onChange={(e) => handleFieldChange("name", e.target.value)}
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="entity">Entidad Convocante *</Label>
                    <Input
                      id="entity"
                      placeholder="Nombre de la entidad"
                      required
                      value={formData.entity}
                      onChange={(e) => handleFieldChange("entity", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category">Categoría *</Label>
                    <Select
                      required
                      value={formData.category}
                      onValueChange={(value) => handleFieldChange("category", value)}
                    >
                      <SelectTrigger id="category">
                        <SelectValue placeholder="Seleccione categoría" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="infrastructure">Infraestructura</SelectItem>
                        <SelectItem value="services">Servicios</SelectItem>
                        <SelectItem value="technology">Tecnología</SelectItem>
                        <SelectItem value="consulting">Consultoría</SelectItem>
                        <SelectItem value="supplies">Suministros</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Descripción</Label>
                  <Textarea
                    id="description"
                    placeholder="Descripción de la licitación"
                    rows={4}
                    value={formData.description}
                    onChange={(e) => handleFieldChange("description", e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="requirements">Requisitos</Label>
                  <Textarea
                    id="requirements"
                    placeholder="Requisitos principales de la licitación"
                    rows={3}
                    value={formData.requirements}
                    onChange={(e) => handleFieldChange("requirements", e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Detalles Financieros</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="currency">Moneda *</Label>
                    <Select value={formData.currency} onValueChange={(value) => handleFieldChange("currency", value)}>
                      <SelectTrigger id="currency">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USD">USD</SelectItem>
                        <SelectItem value="EUR">EUR</SelectItem>
                        <SelectItem value="MXN">MXN</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="md:col-span-2 space-y-2">
                    <Label htmlFor="estimatedValue">Valor Estimado *</Label>
                    <Input
                      id="estimatedValue"
                      type="number"
                      placeholder="0.00"
                      step="0.01"
                      required
                      value={formData.estimatedValue}
                      onChange={(e) => handleFieldChange("estimatedValue", e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Fechas Importantes</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="deadline">Fecha Límite *</Label>
                    <Input
                      id="deadline"
                      type="date"
                      required
                      value={formData.deadline}
                      onChange={(e) => handleFieldChange("deadline", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="deliveryDate">Fecha de Entrega Estimada</Label>
                    <Input
                      id="deliveryDate"
                      type="date"
                      value={formData.deliveryDate}
                      onChange={(e) => handleFieldChange("deliveryDate", e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Prioridad</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="priority">Nivel de Prioridad *</Label>
                  <Select value={formData.priority} onValueChange={(value) => handleFieldChange("priority", value)}>
                    <SelectTrigger id="priority">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="high">{t("high")}</SelectItem>
                      <SelectItem value="medium">{t("medium")}</SelectItem>
                      <SelectItem value="low">{t("low")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 space-y-3">
                <Button type="submit" className="w-full gap-2" disabled={loading || extracting}>
                  <Save className="h-4 w-4" />
                  {loading ? "Guardando..." : "Guardar Licitación"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full bg-transparent"
                  onClick={() => router.push("/tenders")}
                  disabled={loading || extracting}
                >
                  Cancelar
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  )
}
