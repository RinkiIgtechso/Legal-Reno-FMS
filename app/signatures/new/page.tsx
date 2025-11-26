"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useLanguage } from "@/lib/i18n/language-context"
import { getTranslation } from "@/lib/i18n/translations"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { ArrowLeft, Upload, FileText, Loader2, X, Send } from "lucide-react"
import Link from "next/link"
import { signatureProviders } from "@/lib/signature-providers"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

interface Signer {
  name: string
  email: string
}

export default function NewSignaturePage() {
  const router = useRouter()
  const { language } = useLanguage()
  const { toast } = useToast()
  const t = (key: string) => getTranslation(language, key)

  const [isExtracting, setIsExtracting] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [signers, setSigners] = useState<Signer[]>([])
  const [currentSignerName, setCurrentSignerName] = useState("")
  const [currentSignerEmail, setCurrentSignerEmail] = useState("")
  const [selectedProvider, setSelectedProvider] = useState("internal")

  const [formData, setFormData] = useState({
    documentName: "",
    signatureType: "",
    dueDate: "",
    description: "",
    priority: "",
  })

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadedFile(file)
    setIsExtracting(true)

    try {
      const formData = new FormData()
      formData.append("file", file)

      const response = await fetch("/api/signatures/extract", {
        method: "POST",
        body: formData,
      })

      const result = await response.json()

      if (result.success) {
        setFormData({
          documentName: result.data.documentName || "",
          signatureType: result.data.signatureType || "",
          dueDate: result.data.dueDate || "",
          description: result.data.description || "",
          priority: result.data.priority || "",
        })

        if (result.data.signers && Array.isArray(result.data.signers)) {
          const parsedSigners = result.data.signers.map((s: string) => {
            const parts = s.split(" - ")
            return {
              name: parts[0] || s,
              email: parts[1] || "",
            }
          })
          setSigners(parsedSigners)
        }

        toast({
          title: "Documento analizado",
          description: "La información ha sido extraída automáticamente del documento.",
        })
      } else {
        toast({
          title: "Error",
          description: "No se pudo extraer la información del documento.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("[v0] Error uploading file:", error)
      toast({
        title: "Error",
        description: "Ocurrió un error al procesar el documento.",
        variant: "destructive",
      })
    } finally {
      setIsExtracting(false)
    }
  }

  const addSigner = () => {
    if (currentSignerName.trim() && currentSignerEmail.trim()) {
      setSigners([...signers, { name: currentSignerName.trim(), email: currentSignerEmail.trim() }])
      setCurrentSignerName("")
      setCurrentSignerEmail("")
    }
  }

  const removeSigner = (index: number) => {
    setSigners(signers.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!uploadedFile) {
      toast({
        title: "Error",
        description: "Debes subir un documento para continuar",
        variant: "destructive",
      })
      return
    }

    if (signers.length === 0) {
      toast({
        title: "Error",
        description: "Debes agregar al menos un firmante",
        variant: "destructive",
      })
      return
    }

    setIsSending(true)

    try {
      const sendFormData = new FormData()
      sendFormData.append("provider", selectedProvider)
      sendFormData.append("document", uploadedFile)
      sendFormData.append("signers", JSON.stringify(signers))
      sendFormData.append("documentName", formData.documentName)
      sendFormData.append("message", formData.description)

      const response = await fetch("/api/signatures/send", {
        method: "POST",
        body: sendFormData,
      })

      const result = await response.json()

      if (result.success) {
        toast({
          title: "Solicitud enviada",
          description: result.message,
        })
        router.push("/signatures")
      } else {
        toast({
          title: "Error",
          description: "No se pudo enviar la solicitud de firma",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("[v0] Error sending signature request:", error)
      toast({
        title: "Error",
        description: "Ocurrió un error al enviar la solicitud",
        variant: "destructive",
      })
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <Link href="/signatures">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t("back")}
          </Button>
        </Link>
      </div>

      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t("newSignatureRequest")}</h1>
          <p className="text-muted-foreground">{t("createSignatureRequest")}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Cargar Documento
            </CardTitle>
            <CardDescription>Sube el documento PDF y la IA extraerá automáticamente la información</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8">
              {uploadedFile ? (
                <div className="flex items-center gap-4">
                  <FileText className="h-8 w-8 text-primary" />
                  <div>
                    <p className="font-medium">{uploadedFile.name}</p>
                    <p className="text-sm text-muted-foreground">{(uploadedFile.size / 1024).toFixed(2)} KB</p>
                  </div>
                  {isExtracting && (
                    <div className="flex items-center gap-2 text-primary">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="text-sm">Extrayendo información...</span>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <Upload className="mb-4 h-12 w-12 text-muted-foreground" />
                  <p className="mb-2 text-sm font-medium">Arrastra tu documento o haz clic para seleccionar</p>
                  <p className="mb-4 text-xs text-muted-foreground">PDF hasta 10MB</p>
                </>
              )}
              <Input type="file" accept=".pdf" onChange={handleFileUpload} className="hidden" id="file-upload" />
              <label htmlFor="file-upload">
                <Button type="button" variant="outline" asChild>
                  <span>{uploadedFile ? "Cambiar documento" : "Seleccionar archivo"}</span>
                </Button>
              </label>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Proveedor de Firma Digital</CardTitle>
            <CardDescription>Selecciona el servicio que usarás para enviar el documento</CardDescription>
          </CardHeader>
          <CardContent>
            <RadioGroup value={selectedProvider} onValueChange={setSelectedProvider} className="space-y-3">
              {signatureProviders.map((provider) => (
                <div key={provider.id} className="flex items-start space-x-3 rounded-lg border p-4 hover:bg-accent/50">
                  <RadioGroupItem value={provider.id} id={provider.id} className="mt-1" />
                  <div className="flex-1">
                    <Label htmlFor={provider.id} className="flex items-center gap-2 cursor-pointer">
                      <span className="text-2xl">{provider.logo.startsWith("http") ? "📄" : provider.logo}</span>
                      <div>
                        <div className="font-semibold">{provider.name}</div>
                        <div className="text-sm text-muted-foreground">{provider.description}</div>
                      </div>
                    </Label>
                  </div>
                </div>
              ))}
            </RadioGroup>
          </CardContent>
        </Card>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Información del Documento</CardTitle>
              <CardDescription>Detalles de la solicitud de firma</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="documentName">Nombre del Documento *</Label>
                  <Input
                    id="documentName"
                    value={formData.documentName}
                    onChange={(e) => setFormData({ ...formData, documentName: e.target.value })}
                    placeholder="Ej: Contrato de Servicios"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signatureType">Tipo de Firma *</Label>
                  <Select
                    value={formData.signatureType}
                    onValueChange={(value) => setFormData({ ...formData, signatureType: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="simple">Simple</SelectItem>
                      <SelectItem value="advanced">Avanzada</SelectItem>
                      <SelectItem value="qualified">Cualificada</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dueDate">Fecha Límite *</Label>
                  <Input
                    id="dueDate"
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="priority">Prioridad *</Label>
                  <Select
                    value={formData.priority}
                    onValueChange={(value) => setFormData({ ...formData, priority: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona prioridad" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Baja</SelectItem>
                      <SelectItem value="medium">Media</SelectItem>
                      <SelectItem value="high">Alta</SelectItem>
                      <SelectItem value="urgent">Urgente</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Descripción</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe brevemente el documento..."
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Firmantes</CardTitle>
              <CardDescription>Agrega las personas que deben firmar el documento</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2 md:grid-cols-[1fr_1fr_auto]">
                <Input
                  value={currentSignerName}
                  onChange={(e) => setCurrentSignerName(e.target.value)}
                  placeholder="Nombre del firmante"
                  onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addSigner())}
                />
                <Input
                  type="email"
                  value={currentSignerEmail}
                  onChange={(e) => setCurrentSignerEmail(e.target.value)}
                  placeholder="Correo electrónico"
                  onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addSigner())}
                />
                <Button type="button" onClick={addSigner}>
                  Agregar
                </Button>
              </div>

              {signers.length > 0 && (
                <div className="space-y-2">
                  {signers.map((signer, index) => (
                    <div key={index} className="flex items-center justify-between rounded-lg border p-3">
                      <div>
                        <p className="font-medium">{signer.name}</p>
                        <p className="text-sm text-muted-foreground">{signer.email}</p>
                      </div>
                      <Button type="button" variant="ghost" size="sm" onClick={() => removeSigner(index)}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex gap-3">
            <Button type="submit" className="flex-1" disabled={isSending}>
              {isSending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Enviando...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Enviar para Firma
                </>
              )}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.push("/signatures")} disabled={isSending}>
              Cancelar
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
