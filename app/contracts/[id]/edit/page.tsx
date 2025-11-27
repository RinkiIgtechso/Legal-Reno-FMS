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
}

export default function EditContractPage() {
  const { t } = useLanguage()
  const router = useRouter()
  const params = useParams()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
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
  })

  useEffect(() => {
    if (params.id) {
      fetchContract()
    }
  }, [params.id])

  const fetchContract = async () => {
    try {
      setFetching(true)
      const response = await fetch(`/api/contracts/${params.id}`)
      const data = await response.json()

      if (data.success && data.contract) {
        const contract = data.contract
        setFormData({
          name: contract.name || "",
          client: contract.client || "",
          type: contract.type || "",
          status: contract.status || "draft",
          description: contract.description || "",
          currency: contract.currency || "USD",
          amount: contract.amount?.toString() || "",
          startDate: contract.startDate ? new Date(contract.startDate).toISOString().split("T")[0] : "",
          endDate: contract.endDate ? new Date(contract.endDate).toISOString().split("T")[0] : "",
          riskLevel: contract.riskLevel || "low",
          riskNotes: contract.riskNotes || "",
        })
      } else {
        toast({
          title: "Error",
          description: "No se pudo cargar el contrato",
          variant: "destructive",
        })
        router.push("/contracts")
      }
    } catch (error) {
      console.error("Error fetching contract:", error)
      toast({
        title: "Error",
        description: "Error al conectar con el servidor",
        variant: "destructive",
      })
      router.push("/contracts")
    } finally {
      setFetching(false)
    }
  }

  const handleFieldChange = (field: keyof ContractFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch(`/api/contracts/${params.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          amount: parseFloat(formData.amount) || 0,
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: "Contrato actualizado",
          description: "Los cambios se guardaron correctamente",
        })
        router.push(`/contracts/${params.id}`)
      } else {
        throw new Error(data.error || "Error al actualizar contrato")
      }
    } catch (error: any) {
      console.error("Error updating contract:", error)
      toast({
        title: "Error",
        description: error.message || "No se pudo actualizar el contrato",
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
        <Link href={`/contracts/${params.id}`}>
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            {t("backToContracts")}
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("editContract")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Información Básica */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">{t("basicInformation")}</h3>
              
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">{t("contractName")} *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleFieldChange("name", e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="client">{t("client")} *</Label>
                  <Input
                    id="client"
                    value={formData.client}
                    onChange={(e) => handleFieldChange("client", e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="type">{t("contractType")} *</Label>
                  <Select value={formData.type} onValueChange={(value) => handleFieldChange("type", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder={t("selectType")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="services">{t("services")}</SelectItem>
                      <SelectItem value="nda">{t("nda")}</SelectItem>
                      <SelectItem value="lease">{t("lease")}</SelectItem>
                      <SelectItem value="purchase">{t("purchase")}</SelectItem>
                      <SelectItem value="partnership">{t("partnership")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">{t("status")} *</Label>
                  <Select value={formData.status} onValueChange={(value) => handleFieldChange("status", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder={t("selectStatus")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">{t("draft")}</SelectItem>
                      <SelectItem value="active">{t("active")}</SelectItem>
                      <SelectItem value="expired">{t("expired")}</SelectItem>
                      <SelectItem value="terminated">Terminado</SelectItem>
                    </SelectContent>
                  </Select>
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

            {/* Fechas */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">{t("validity")}</h3>
              
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="startDate">{t("startDate")} *</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => handleFieldChange("startDate", e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="endDate">{t("endDate")} *</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => handleFieldChange("endDate", e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Evaluación de Riesgo */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">{t("riskAssessment")}</h3>
              
              <div className="space-y-2">
                <Label htmlFor="riskLevel">{t("riskLevel")} *</Label>
                <Select value={formData.riskLevel} onValueChange={(value) => handleFieldChange("riskLevel", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder={t("selectRiskLevel")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">{t("low")}</SelectItem>
                    <SelectItem value="medium">{t("medium")}</SelectItem>
                    <SelectItem value="high">{t("high")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="riskNotes">{t("riskNotes")}</Label>
                <Textarea
                  id="riskNotes"
                  value={formData.riskNotes}
                  onChange={(e) => handleFieldChange("riskNotes", e.target.value)}
                  rows={3}
                  placeholder={t("describeRisks")}
                />
              </div>
            </div>

            {/* Botones */}
            <div className="flex gap-3 justify-end pt-4 border-t">
              <Link href={`/contracts/${params.id}`}>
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
