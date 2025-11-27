"use client"

import type React from "react"

import { useLanguage } from "@/lib/i18n/language-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, Save, Loader2 } from "lucide-react"
import Link from "next/link"
import { useRouter, useParams } from "next/navigation"
import { useState, useEffect } from "react"
import { useToast } from "@/hooks/use-toast"

interface TenderFormData {
  title: string
  entity: string
  description: string
  currency: string
  amount: string
  deadline: string
  status: string
  requirements: string
}

export default function EditTenderPage() {
  const { t } = useLanguage()
  const router = useRouter()
  const params = useParams()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [formData, setFormData] = useState<TenderFormData>({
    title: "",
    entity: "",
    description: "",
    currency: "USD",
    amount: "",
    deadline: "",
    status: "open",
    requirements: "",
  })

  useEffect(() => {
    if (params.id) {
      fetchTender()
    }
  }, [params.id])

  const fetchTender = async () => {
    try {
      setFetching(true)
      const response = await fetch(`/api/tenders/${params.id}`)
      const data = await response.json()

      if (data.success && data.tender) {
        const tender = data.tender
        setFormData({
          title: tender.title || "",
          entity: tender.entity || "",
          description: tender.description || "",
          currency: tender.currency || "USD",
          amount: tender.amount?.toString() || "",
          deadline: tender.deadline ? new Date(tender.deadline).toISOString().split("T")[0] : "",
          status: tender.status || "open",
          requirements: tender.requirements?.join("\n") || "",
        })
      } else {
        toast({
          title: "Error",
          description: "No se pudo cargar la licitación",
          variant: "destructive",
        })
        router.push("/tenders")
      }
    } catch (error) {
      console.error("Error fetching tender:", error)
      toast({
        title: "Error",
        description: "Error al conectar con el servidor",
        variant: "destructive",
      })
      router.push("/tenders")
    } finally {
      setFetching(false)
    }
  }

  const handleFieldChange = (field: keyof TenderFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch(`/api/tenders/${params.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: formData.title,
          entity: formData.entity,
          description: formData.description,
          amount: parseFloat(formData.amount) || 0,
          currency: formData.currency,
          deadline: formData.deadline,
          status: formData.status,
          requirements: formData.requirements ? formData.requirements.split("\n").filter(r => r.trim()) : [],
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: "Licitación actualizada",
          description: "Los cambios se guardaron correctamente",
        })
        router.push(`/tenders/${params.id}`)
      } else {
        throw new Error(data.error || "Error al actualizar licitación")
      }
    } catch (error: any) {
      console.error("Error updating tender:", error)
      toast({
        title: "Error",
        description: error.message || "No se pudo actualizar la licitación",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  if (fetching) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <Link href={`/tenders/${params.id}`}>
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Volver a la Licitación
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Editar Licitación</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Información Básica */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">{t("basicInformation")}</h3>
              
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="title">Título de la Licitación *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => handleFieldChange("title", e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="entity">Entidad Convocante *</Label>
                  <Input
                    id="entity"
                    value={formData.entity}
                    onChange={(e) => handleFieldChange("entity", e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">{t("description")}</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleFieldChange("description", e.target.value)}
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="requirements">{t("requirements")}</Label>
                <Textarea
                  id="requirements"
                  value={formData.requirements}
                  onChange={(e) => handleFieldChange("requirements", e.target.value)}
                  rows={4}
                  placeholder="Un requisito por línea"
                />
              </div>
            </div>

            {/* Información Financiera */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">{t("financialInformation")}</h3>
              
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="amount">{t("amount")} *</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    value={formData.amount}
                    onChange={(e) => handleFieldChange("amount", e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="currency">{t("currency")} *</Label>
                  <Select value={formData.currency} onValueChange={(value) => handleFieldChange("currency", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder={t("selectCurrency")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">USD</SelectItem>
                      <SelectItem value="EUR">EUR</SelectItem>
                      <SelectItem value="MXN">MXN</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Fechas y Estado */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Fechas y Estado</h3>
              
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="deadline">{t("deadline")} *</Label>
                  <Input
                    id="deadline"
                    type="date"
                    value={formData.deadline}
                    onChange={(e) => handleFieldChange("deadline", e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">{t("status")} *</Label>
                  <Select value={formData.status} onValueChange={(value) => handleFieldChange("status", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder={t("selectStatus")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="open">Abierta</SelectItem>
                      <SelectItem value="in-progress">En Progreso</SelectItem>
                      <SelectItem value="submitted">{t("submitted")}</SelectItem>
                      <SelectItem value="awarded">{t("awarded")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Botones */}
            <div className="flex gap-3 justify-end pt-4 border-t">
              <Link href={`/tenders/${params.id}`}>
                <Button type="button" variant="outline">
                  {t("cancel")}
                </Button>
              </Link>
              <Button type="submit" disabled={loading} className="gap-2">
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t("saving")}
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    {t("saveChanges")}
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
