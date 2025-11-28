"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useLanguage } from "@/lib/i18n/language-context"
import { getTranslation } from "@/lib/i18n/translations"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { ArrowLeft, Upload, AlertCircle, Loader2, CheckCircle } from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"

export default function NewKycClientPage() {
  const router = useRouter()
  const { language } = useLanguage()
  const { toast } = useToast()
  const t = (key: string) => getTranslation(language, key)

  const [isLoading, setIsLoading] = useState(false)
  const [isExtracting, setIsExtracting] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [autoRiskAssessment, setAutoRiskAssessment] = useState(true)

  const [formData, setFormData] = useState({
    name: "",
    type: "",
    country: "",
    taxId: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
    industry: "",
    businessActivity: "",
    sourceOfFunds: "",
    expectedTransactionVolume: "",
    pepStatus: false,
    sanctionedCountry: false,
    highRiskIndustry: false,
    adverseMedia: false,
    politicallyExposed: false,
    notes: "",
    riskScore: 0,
    riskLevel: "",
  })

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.type !== "application/pdf") {
      toast({
        title: "Error",
        description: "Solo se permiten archivos PDF",
        variant: "destructive",
      })
      return
    }

    setUploadedFile(file)
    setIsExtracting(true)

    try {
      const formData = new FormData()
      formData.append("file", file)

      const response = await fetch("/api/kyc/extract", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) throw new Error("Error al extraer datos")

      const data = await response.json()

      setFormData((prev) => ({
        ...prev,
        ...data.extractedData,
      }))

      toast({
        title: "Extracción exitosa",
        description: "Los datos del cliente han sido extraídos automáticamente",
      })
    } catch (error) {
      console.error(error)
      toast({
        title: "Error",
        description: "No se pudo extraer la información del documento",
        variant: "destructive",
      })
    } finally {
      setIsExtracting(false)
    }
  }

  const calculateRiskScore = () => {
    let score = 0

    // Base risk by country (simplified)
    const highRiskCountries = ["russia", "north korea", "iran", "syria"]
    if (highRiskCountries.includes(formData.country.toLowerCase())) {
      score += 30
    }

    // PEP status
    if (formData.pepStatus || formData.politicallyExposed) {
      score += 25
    }

    // Sanctioned country
    if (formData.sanctionedCountry) {
      score += 20
    }

    // High risk industry
    if (formData.highRiskIndustry) {
      score += 15
    }

    // Adverse media
    if (formData.adverseMedia) {
      score += 10
    }

    // Transaction volume
    const volume = Number.parseInt(formData.expectedTransactionVolume) || 0
    if (volume > 1000000) {
      score += 10
    } else if (volume > 500000) {
      score += 5
    }

    let riskLevel = "low"
    if (score >= 60) {
      riskLevel = "high"
    } else if (score >= 30) {
      riskLevel = "medium"
    }

    setFormData((prev) => ({
      ...prev,
      riskScore: score,
      riskLevel,
    }))

    return { score, riskLevel }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Calculate risk if auto assessment is enabled
    if (autoRiskAssessment) {
      calculateRiskScore()
    }

    // Simulate API call
    setTimeout(() => {
      toast({
        title: "Cliente creado",
        description: "El cliente ha sido agregado exitosamente al sistema PLD/KYC",
      })
      setIsLoading(false)
      router.push("/pld-kyc")
    }, 1500)
  }

  const getRiskColor = (score: number) => {
    if (score < 30) return "text-green-600"
    if (score < 60) return "text-yellow-600"
    return "text-red-600"
  }

  const getRiskLevelColor = (level: string) => {
    switch (level) {
      case "low":
        return "bg-green-100 text-green-800"
      case "medium":
        return "bg-yellow-100 text-yellow-800"
      case "high":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/pld-kyc">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Nuevo Cliente PLD/KYC</h1>
          <p className="text-muted-foreground">Registra y evalúa un nuevo cliente</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Document Upload */}
        <Card>
          <CardHeader>
            <CardTitle>Cargar Documentos KYC</CardTitle>
            <CardDescription>Sube los documentos del cliente para extracción automática</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center rounded-lg border-2 border-dashed p-8">
              {isExtracting ? (
                <div className="flex flex-col items-center gap-2">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <p className="text-sm text-muted-foreground">Extrayendo información del documento...</p>
                </div>
              ) : uploadedFile ? (
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span className="text-sm font-medium">{uploadedFile.name}</span>
                  <Button type="button" variant="ghost" size="sm" onClick={() => setUploadedFile(null)}>
                    Cambiar
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <Upload className="h-8 w-8 text-muted-foreground" />
                  <div className="text-center">
                    <Label htmlFor="file-upload" className="cursor-pointer text-sm font-medium text-primary">
                      Haz clic para subir
                    </Label>
                    <p className="text-xs text-muted-foreground">o arrastra y suelta</p>
                    <p className="text-xs text-muted-foreground">PDF hasta 10MB</p>
                  </div>
                  <Input id="file-upload" type="file" accept=".pdf" className="hidden" onChange={handleFileUpload} />
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>Información Básica</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Nombre / Razón Social *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Tipo de Cliente *</Label>
                <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                  <SelectTrigger id="type">
                    <SelectValue placeholder="Selecciona tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="individual">Individual</SelectItem>
                    <SelectItem value="legal">Legal</SelectItem>
                    <SelectItem value="corporate">Corporativo</SelectItem>
                    <SelectItem value="government">Gubernamental</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="country">País *</Label>
                <Input
                  id="country"
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="taxId">RFC / Tax ID *</Label>
                <Input
                  id="taxId"
                  value={formData.taxId}
                  onChange={(e) => setFormData({ ...formData, taxId: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Teléfono</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="address">Dirección</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">Ciudad</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="postalCode">Código Postal</Label>
                <Input
                  id="postalCode"
                  value={formData.postalCode}
                  onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Business Information */}
        <Card>
          <CardHeader>
            <CardTitle>Información de Negocio</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="industry">Industria</Label>
                <Select
                  value={formData.industry}
                  onValueChange={(value) => setFormData({ ...formData, industry: value })}
                >
                  <SelectTrigger id="industry">
                    <SelectValue placeholder="Selecciona industria" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="financial">Financiera</SelectItem>
                    <SelectItem value="technology">Tecnología</SelectItem>
                    <SelectItem value="real-estate">Inmobiliaria</SelectItem>
                    <SelectItem value="healthcare">Salud</SelectItem>
                    <SelectItem value="retail">Comercio</SelectItem>
                    <SelectItem value="manufacturing">Manufactura</SelectItem>
                    <SelectItem value="construction">Construcción</SelectItem>
                    <SelectItem value="other">Otra</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="expectedTransactionVolume">Volumen de Transacciones Esperado (USD)</Label>
                <Input
                  id="expectedTransactionVolume"
                  type="number"
                  value={formData.expectedTransactionVolume}
                  onChange={(e) => setFormData({ ...formData, expectedTransactionVolume: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="businessActivity">Actividad de Negocio</Label>
              <Textarea
                id="businessActivity"
                value={formData.businessActivity}
                onChange={(e) => setFormData({ ...formData, businessActivity: e.target.value })}
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="sourceOfFunds">Fuente de Fondos</Label>
              <Textarea
                id="sourceOfFunds"
                value={formData.sourceOfFunds}
                onChange={(e) => setFormData({ ...formData, sourceOfFunds: e.target.value })}
                rows={2}
              />
            </div>
          </CardContent>
        </Card>

        {/* Risk Assessment */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Evaluación de Riesgo</span>
              <div className="flex items-center gap-2">
                <Label htmlFor="auto-risk" className="text-sm font-normal">
                  Cálculo Automático
                </Label>
                <Switch id="auto-risk" checked={autoRiskAssessment} onCheckedChange={setAutoRiskAssessment} />
              </div>
            </CardTitle>
            <CardDescription>Identifica factores de riesgo del cliente</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-muted-foreground" />
                  <Label htmlFor="pep" className="cursor-pointer">
                    Persona Políticamente Expuesta (PEP)
                  </Label>
                </div>
                <Switch
                  id="pep"
                  checked={formData.pepStatus}
                  onCheckedChange={(checked) => setFormData({ ...formData, pepStatus: checked })}
                />
              </div>

              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-muted-foreground" />
                  <Label htmlFor="sanctioned" className="cursor-pointer">
                    País Sancionado
                  </Label>
                </div>
                <Switch
                  id="sanctioned"
                  checked={formData.sanctionedCountry}
                  onCheckedChange={(checked) => setFormData({ ...formData, sanctionedCountry: checked })}
                />
              </div>

              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-muted-foreground" />
                  <Label htmlFor="high-risk" className="cursor-pointer">
                    Industria de Alto Riesgo
                  </Label>
                </div>
                <Switch
                  id="high-risk"
                  checked={formData.highRiskIndustry}
                  onCheckedChange={(checked) => setFormData({ ...formData, highRiskIndustry: checked })}
                />
              </div>

              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-muted-foreground" />
                  <Label htmlFor="adverse" className="cursor-pointer">
                    Medios Adversos
                  </Label>
                </div>
                <Switch
                  id="adverse"
                  checked={formData.adverseMedia}
                  onCheckedChange={(checked) => setFormData({ ...formData, adverseMedia: checked })}
                />
              </div>
            </div>

            {autoRiskAssessment && (
              <div className="rounded-lg border bg-muted/50 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Puntuación de Riesgo Estimada</p>
                    <p className="text-xs text-muted-foreground">Basada en los factores seleccionados</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-2xl font-bold ${getRiskColor(formData.riskScore)}`}>
                      {formData.riskScore}
                    </span>
                    {formData.riskLevel && (
                      <Badge className={getRiskLevelColor(formData.riskLevel)}>{t(formData.riskLevel)}</Badge>
                    )}
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-2 bg-transparent"
                  onClick={calculateRiskScore}
                >
                  Recalcular
                </Button>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="notes">Notas Adicionales</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
                placeholder="Información adicional relevante para la evaluación..."
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button type="submit" disabled={isLoading} className="bg-primary">
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Guardando...
              </>
            ) : (
              "Crear Cliente"
            )}
          </Button>
          <Link href="/pld-kyc">
            <Button type="button" variant="outline">
              Cancelar
            </Button>
          </Link>
        </div>
      </form>
    </div>
  )
}
