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

interface ContractFormData {
  name: string
  client: string
  type: string
  status: string
  description: string
  currency: string
  amount: string
  startDate: string
  endDate: string
  riskLevel: string
  riskNotes: string
  state: string
}

export default function NewContractPage() {
  const { t } = useLanguage()
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [extracting, setExtracting] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [uploadedFileUrl, setUploadedFileUrl] = useState<string | null>(null)
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null)
  const [extractedClauses, setExtractedClauses] = useState<any[]>([])
  const [formData, setFormData] = useState<ContractFormData>({
    name: "",
    client: "",
    type: "",
    status: "draft",
    description: "",
    currency: "USD",
    amount: "",
    startDate: "",
    endDate: "",
    riskLevel: "low",
    riskNotes: "",
    state: "",
  })

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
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
      const formData = new FormData()
      formData.append("file", file)

      const response = await fetch("/api/contracts/extract", {
        method: "POST",
        body: formData,
      })

      const result = await response.json()

      if (result.success && result.data) {
        // Auto-fill form with extracted data
        setFormData((prev) => ({
          ...prev,
          name: result.data.name || prev.name,
          client: result.data.client || prev.client,
          type: result.data.type || prev.type,
          description: result.data.description || prev.description,
          amount: result.data.amount?.toString() || prev.amount,
          currency: result.data.currency || prev.currency,
          startDate: result.data.startDate || prev.startDate,
          endDate: result.data.endDate || prev.endDate,
          riskLevel: result.data.riskLevel || prev.riskLevel,
          riskNotes: result.data.riskNotes || prev.riskNotes,
        }))

        // Guardar cláusulas extraídas
        if (result.data.clauses && result.data.clauses.length > 0) {
          setExtractedClauses(result.data.clauses)
        }

        // Guardar información del archivo
        if (result.fileUrl) {
          setUploadedFileUrl(result.fileUrl)
          setUploadedFileName(result.fileName || file.name)
        }

        const clausesCount = result.data.clauses?.length || 0
        toast({
          title: "Información extraída",
          description: `Datos del contrato extraídos${clausesCount > 0 ? ` incluyendo ${clausesCount} cláusula(s)` : ""}. Documento guardado.`,
        })
      } else {
        throw new Error(result.error || "Error al extraer información")
      }
    } catch (error) {
      console.error("[v0] Error extracting contract:", error)
      toast({
        title: "Error",
        description: "No se pudo extraer la información del documento",
        variant: "destructive",
      })
    } finally {
      setExtracting(false)
    }
  }

  const handleFieldChange = (field: keyof ContractFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Preparar documentos si hay archivo cargado
      const documents = uploadedFileUrl && uploadedFileName
        ? [
            {
              name: uploadedFileName,
              type: "Contract",
              url: uploadedFileUrl,
              uploadedAt: new Date().toISOString(),
              uploadedBy: "Current User",
              status: "approved",
            },
          ]
        : []

      // Preparar historial inicial
      const history = [
        {
          event: "Contrato creado",
          description: uploadedFileName
            ? `Contrato creado desde documento: ${uploadedFileName}`
            : "Contrato creado manualmente",
          user: "Current User",
          timestamp: new Date().toISOString(),
        },
      ]

      const response = await fetch("/api/contracts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          amount: parseFloat(formData.amount) || 0,
          clauses: extractedClauses.length > 0 ? extractedClauses : undefined,
          documents: documents.length > 0 ? documents : undefined,
          history,
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: "Contrato creado",
          description: "El contrato ha sido creado exitosamente",
        })
        router.push("/contracts")
      } else {
        toast({
          title: "Error",
          description: data.error || "Error al crear contrato",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Error al conectar con el servidor",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <Link href="/contracts">
          <Button variant="ghost" className="gap-2 mb-4">
            <ArrowLeft className="h-4 w-4" />
            Volver a Contratos
          </Button>
        </Link>
        <h1 className="text-3xl font-bold text-foreground">Nuevo Contrato</h1>
        <p className="text-muted-foreground mt-1">Complete la información para crear un nuevo contrato</p>
      </div>

      <Card className="mb-6 border-2 border-dashed">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center gap-4 py-8">
            {extracting ? (
              <>
                <Loader2 className="h-12 w-12 text-primary animate-spin" />
                <div className="text-center">
                  <p className="text-lg font-medium">Extrayendo información con IA...</p>
                  <p className="text-sm text-muted-foreground">Analizando el documento del contrato</p>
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
                  <p className="text-lg font-medium">Cargar Contrato PDF</p>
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
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle>Información Básica</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name">{t("name")} *</Label>
                    <Input
                      id="name"
                      placeholder="Nombre del contrato"
                      required
                      value={formData.name}
                      onChange={(e) => handleFieldChange("name", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="client">{t("client")} *</Label>
                    <Input
                      id="client"
                      placeholder="Nombre del cliente"
                      required
                      value={formData.client}
                      onChange={(e) => handleFieldChange("client", e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="type">{t("type")} *</Label>
                    <Select required value={formData.type} onValueChange={(value) => handleFieldChange("type", value)}>
                      <SelectTrigger id="type">
                        <SelectValue placeholder="Seleccione tipo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="services">Servicios</SelectItem>
                        <SelectItem value="nda">NDA</SelectItem>
                        <SelectItem value="lease">Arrendamiento</SelectItem>
                        <SelectItem value="purchase">Compra</SelectItem>
                        <SelectItem value="partnership">Asociación</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status">{t("status")} *</Label>
                    <Select value={formData.status} onValueChange={(value) => handleFieldChange("status", value)}>
                      <SelectTrigger id="status">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="draft">{t("draft")}</SelectItem>
                        <SelectItem value="active">{t("active")}</SelectItem>
                        <SelectItem value="expired">{t("expired")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Descripción</Label>
                  <Textarea
                    id="description"
                    placeholder="Descripción del contrato"
                    rows={4}
                    value={formData.description}
                    onChange={(e) => handleFieldChange("description", e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Financial Details */}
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
                    <Label htmlFor="amount">{t("amount")} *</Label>
                    <Input
                      id="amount"
                      type="number"
                      placeholder="0.00"
                      step="0.01"
                      required
                      value={formData.amount}
                      onChange={(e) => handleFieldChange("amount", e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Dates */}
            <Card>
              <CardHeader>
                <CardTitle>Fechas</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="startDate">Fecha de Inicio *</Label>
                    <Input
                      id="startDate"
                      type="date"
                      required
                      value={formData.startDate}
                      onChange={(e) => handleFieldChange("startDate", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="endDate">Fecha de Vencimiento *</Label>
                    <Input
                      id="endDate"
                      type="date"
                      required
                      value={formData.endDate}
                      onChange={(e) => handleFieldChange("endDate", e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Risk Assessment */}
            <Card>
              <CardHeader>
                <CardTitle>Evaluación de Riesgo</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="riskLevel">Nivel de Riesgo *</Label>
                  <Select value={formData.riskLevel} onValueChange={(value) => handleFieldChange("riskLevel", value)}>
                    <SelectTrigger id="riskLevel">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">{t("low")}</SelectItem>
                      <SelectItem value="medium">{t("medium")}</SelectItem>
                      <SelectItem value="high">{t("high")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="riskNotes">Notas de Riesgo</Label>
                  <Textarea
                    id="riskNotes"
                    placeholder="Detalles sobre el nivel de riesgo"
                    rows={3}
                    value={formData.riskNotes}
                    onChange={(e) => handleFieldChange("riskNotes", e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="state">Estado de México</Label>
                  <Select value={formData.state} onValueChange={(value) => handleFieldChange("state", value)}>
                    <SelectTrigger id="state">
                      <SelectValue placeholder="Selecciona un estado" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CDMX">Ciudad de México</SelectItem>
                      <SelectItem value="JAL">Jalisco</SelectItem>
                      <SelectItem value="NL">Nuevo León</SelectItem>
                      <SelectItem value="MEX">Estado de México</SelectItem>
                      <SelectItem value="PUE">Puebla</SelectItem>
                      <SelectItem value="GTO">Guanajuato</SelectItem>
                      <SelectItem value="VER">Veracruz</SelectItem>
                      <SelectItem value="QRO">Querétaro</SelectItem>
                      <SelectItem value="CHIH">Chihuahua</SelectItem>
                      <SelectItem value="COAH">Coahuila</SelectItem>
                      <SelectItem value="TAMPS">Tamaulipas</SelectItem>
                      <SelectItem value="SIN">Sinaloa</SelectItem>
                      <SelectItem value="BCN">Baja California</SelectItem>
                      <SelectItem value="YUC">Yucatán</SelectItem>
                      <SelectItem value="SON">Sonora</SelectItem>
                      <SelectItem value="CHIS">Chiapas</SelectItem>
                      <SelectItem value="OAX">Oaxaca</SelectItem>
                      <SelectItem value="TAB">Tabasco</SelectItem>
                      <SelectItem value="CAMP">Campeche</SelectItem>
                      <SelectItem value="QROO">Quintana Roo</SelectItem>
                      <SelectItem value="AGS">Aguascalientes</SelectItem>
                      <SelectItem value="BCS">Baja California Sur</SelectItem>
                      <SelectItem value="COL">Colima</SelectItem>
                      <SelectItem value="DGO">Durango</SelectItem>
                      <SelectItem value="GRO">Guerrero</SelectItem>
                      <SelectItem value="HGO">Hidalgo</SelectItem>
                      <SelectItem value="MICH">Michoacán</SelectItem>
                      <SelectItem value="MOR">Morelos</SelectItem>
                      <SelectItem value="NAY">Nayarit</SelectItem>
                      <SelectItem value="SLP">San Luis Potosí</SelectItem>
                      <SelectItem value="TLAX">Tlaxcala</SelectItem>
                      <SelectItem value="ZAC">Zacatecas</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card>
              <CardContent className="pt-6 space-y-3">
                <Button type="submit" className="w-full gap-2" disabled={loading || extracting}>
                  <Save className="h-4 w-4" />
                  {loading ? "Guardando..." : "Guardar Contrato"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full bg-transparent"
                  onClick={() => router.push("/contracts")}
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
