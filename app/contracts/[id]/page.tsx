"use client"

import { useLanguage } from "@/lib/i18n/language-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ArrowLeft, FileText, AlertCircle, Clock, Shield, Loader2, Edit, Plus, Download, Info } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"

interface Contract {
  _id: string
  name: string
  client: string
  type: string
  description: string
  amount: number
  currency: string
  startDate: string
  endDate: string
  status: string
  riskLevel: string
  riskNotes?: string
  clauses?: {
    name: string
    description: string
    riskLevel: string
    order: number
  }[]
  documents?: {
    name: string
    type: string
    url: string
    uploadedAt: string
    uploadedBy: string
    status: string
  }[]
  history?: {
    event: string
    description?: string
    user: string
    timestamp: string
  }[]
  createdAt: string
  updatedAt: string
}

export default function ContractDetailPage() {
  const { t } = useLanguage()
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const [contract, setContract] = useState<Contract | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedClause, setSelectedClause] = useState<any>(null)
  const [isClauseModalOpen, setIsClauseModalOpen] = useState(false)

  useEffect(() => {
    if (params.id) {
      fetchContract()
    }
  }, [params.id])

  const handleDownloadDocument = (doc: any) => {
    if (doc.url) {
      // Extraer el nombre del archivo de la URL
      const filename = doc.url.split("/").pop()
      // Usar el endpoint API para servir el documento
      const downloadUrl = `/api/documents/${filename}`
      
      // Crear un enlace temporal para forzar la descarga
      const link = document.createElement("a")
      link.href = downloadUrl
      link.download = doc.name
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      toast({
        title: "Descargando documento",
        description: `"${doc.name}" se está descargando...`,
      })
    } else {
      toast({
        title: "Error",
        description: "El documento no tiene una URL válida",
        variant: "destructive",
      })
    }
  }

  const handlePreviewDocument = (doc: any) => {
    if (doc.url) {
      // Extraer el nombre del archivo de la URL
      const filename = doc.url.split("/").pop()
      // Usar el endpoint API para servir el documento
      const previewUrl = `/api/documents/${filename}`
      
      // Abrir en nueva pestaña
      window.open(previewUrl, "_blank")
      
      toast({
        title: "Abriendo documento",
        description: `"${doc.name}" se abrirá en una nueva pestaña`,
      })
    } else {
      toast({
        title: "Error",
        description: "El documento no tiene una URL válida",
        variant: "destructive",
      })
    }
  }

  const fetchContract = async () => {
    try {
      setLoading(true)
      console.log("Fetching contract with ID:", params.id)
      
      const response = await fetch(`/api/contracts/${params.id}`)
      console.log("Response status:", response.status)
      
      const data = await response.json()
      console.log("Response data:", data)

      if (data.success) {
        setContract(data.contract)
      } else {
        console.error("Error from API:", data.error)
        toast({
          title: "Error",
          description: data.error || "Error al cargar contrato",
          variant: "destructive",
        })
        router.push("/contracts")
      }
    } catch (error) {
      console.error("Fetch error:", error)
      toast({
        title: "Error",
        description: "Error al conectar con el servidor",
        variant: "destructive",
      })
      router.push("/contracts")
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!contract) {
    return null
  }

  const startDate = new Date(contract.startDate)
  const endDate = new Date(contract.endDate)
  const daysUntilExpiry = Math.ceil((endDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
  const hasAlert = daysUntilExpiry < 90 && daysUntilExpiry > 0

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/contracts">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            {t("backToContracts")}
          </Button>
        </Link>
        <Link href={`/contracts/${contract._id}/edit`}>
          <Button className="gap-2">
            <Edit className="h-4 w-4" />
            {t("editContract")}
          </Button>
        </Link>
      </div>

      {/* Header */}
      <div className="mb-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">{contract.name}</h1>
            <p className="text-muted-foreground mt-1">{contract.client}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              className={
                contract.status === "active"
                  ? "bg-success text-success-foreground"
                  : contract.status === "draft"
                    ? "bg-warning text-warning-foreground"
                    : "bg-muted text-muted-foreground"
              }
            >
              {t(contract.status)}
            </Badge>
            <Badge
              className={
                contract.riskLevel === "low"
                  ? "bg-success/10 text-success"
                  : contract.riskLevel === "medium"
                    ? "bg-warning/10 text-warning"
                    : "bg-destructive/10 text-destructive"
              }
            >
              {t(contract.riskLevel)}
            </Badge>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-6 md:grid-cols-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <FileText className="h-8 w-8 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">{t("amount")}</p>
                <p className="text-lg font-bold">
                  {contract.currency} {contract.amount.toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Clock className="h-8 w-8 text-info" />
              <div>
                <p className="text-xs text-muted-foreground">{t("validity")}</p>
                <p className="text-lg font-bold">
                  {startDate.getFullYear()} - {endDate.getFullYear()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Shield
                className={`h-8 w-8 ${
                  contract.riskLevel === "low"
                    ? "text-success"
                    : contract.riskLevel === "medium"
                      ? "text-warning"
                      : "text-destructive"
                }`}
              />
              <div>
                <p className="text-xs text-muted-foreground">{t("riskLevel")}</p>
                <p className="text-lg font-bold capitalize">{t(contract.riskLevel)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <AlertCircle
                className={`h-8 w-8 ${hasAlert ? "text-warning" : "text-muted-foreground"}`}
              />
              <div>
                <p className="text-xs text-muted-foreground">{t("daysRemaining")}</p>
                <p className="text-lg font-bold">
                  {daysUntilExpiry > 0 ? daysUntilExpiry : t("expired")}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

        {/* Tabs */}
        <Tabs defaultValue="summary" className="space-y-6">
          <TabsList>
            <TabsTrigger value="summary">{t("summary")}</TabsTrigger>
            <TabsTrigger value="clauses">{t("clauses")}</TabsTrigger>
            <TabsTrigger value="documents">{t("documents")}</TabsTrigger>
            <TabsTrigger value="alerts">{t("alerts")}</TabsTrigger>
            <TabsTrigger value="history">{t("history")}</TabsTrigger>
          </TabsList>

          <TabsContent value="summary">
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>{t("generalInformation")}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">{t("contractType")}</p>
                      <p className="font-medium capitalize">{t(contract.type)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">{t("status")}</p>
                      <p className="font-medium capitalize">{t(contract.status)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">{t("startDate")}</p>
                      <p className="font-medium">
                        {startDate.toLocaleDateString("es-MX", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">{t("endDate")}</p>
                      <p className="font-medium">
                        {endDate.toLocaleDateString("es-MX", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">{t("createdDate")}</p>
                      <p className="font-medium">
                        {new Date(contract.createdAt).toLocaleDateString("es-MX")}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">{t("lastUpdate")}</p>
                      <p className="font-medium">
                        {new Date(contract.updatedAt).toLocaleDateString("es-MX")}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>{t("contractParties")}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="font-medium">{t("client")}</p>
                    <p className="text-sm text-muted-foreground">{contract.client}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="font-medium">{t("provider")}</p>
                    <p className="text-sm text-muted-foreground">LegalReno</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle>{t("contractDescription")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {contract.description || "Sin descripción disponible"}
                  </p>
                </CardContent>
              </Card>

              {contract.riskNotes && (
                <Card className="md:col-span-2">
                  <CardHeader>
                    <CardTitle>{t("riskNotes")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-3 p-4 rounded-lg bg-warning/10 border border-warning/20">
                      <Shield className="h-5 w-5 text-warning flex-shrink-0 mt-0.5" />
                      <p className="text-sm">{contract.riskNotes}</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="clauses">
            <Card>
              <CardHeader>
                <CardTitle>{t("contractClauses")}</CardTitle>
              </CardHeader>
              <CardContent>
                {contract.clauses && contract.clauses.length > 0 ? (
                  <div className="space-y-3">
                    {contract.clauses
                      .sort((a, b) => a.order - b.order)
                      .map((clause, index) => (
                        <div
                          key={index}
                          className="p-4 rounded-lg border border-border hover:bg-accent/50 transition-colors cursor-pointer"
                          onClick={() => {
                            setSelectedClause(clause)
                            setIsClauseModalOpen(true)
                          }}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <p className="font-medium">{clause.name}</p>
                                <Badge
                                  className={
                                    clause.riskLevel === "low"
                                      ? "bg-success/10 text-success"
                                      : clause.riskLevel === "medium"
                                        ? "bg-warning/10 text-warning"
                                        : "bg-destructive/10 text-destructive"
                                  }
                                >
                                  {t(clause.riskLevel)}
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {t("clause")} {clause.order}
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={(e) => {
                                e.stopPropagation()
                                setSelectedClause(clause)
                                setIsClauseModalOpen(true)
                              }}
                            >
                              <Info className="h-4 w-4" />
                            </Button>
                          </div>
                          <p className="text-sm mt-2 line-clamp-2">{clause.description}</p>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>{t("noClauses")}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="documents">
            <Card>
              <CardHeader>
                <CardTitle>{t("documents")}</CardTitle>
              </CardHeader>
              <CardContent>
                {contract.documents && contract.documents.length > 0 ? (
                  <>
                    <div className="mb-4 flex items-center justify-between">
                      <p className="text-sm text-muted-foreground">
                        {contract.documents.length} documento(s) adjunto(s)
                      </p>
                      <Button className="bg-primary">
                        <Plus className="mr-2 h-4 w-4" />
                        {t("addDocument")}
                      </Button>
                    </div>

                    <div className="rounded-lg border">
                      <table className="w-full">
                        <thead className="border-b bg-muted/50">
                          <tr>
                            <th className="p-3 text-left text-sm font-medium">{t("documentName")}</th>
                            <th className="p-3 text-left text-sm font-medium">{t("uploadedBy")}</th>
                            <th className="p-3 text-left text-sm font-medium">{t("date")}</th>
                            <th className="p-3 text-left text-sm font-medium">{t("status")}</th>
                            <th className="p-3 text-left text-sm font-medium">{t("actions")}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {contract.documents.map((doc, index) => (
                            <tr key={index} className="border-b hover:bg-muted/30">
                              <td className="p-3">
                                <div className="flex items-center gap-2">
                                  <FileText className="h-4 w-4 text-primary" />
                                  <div>
                                    <p className="font-medium text-sm">{doc.name}</p>
                                    <p className="text-xs text-muted-foreground">{doc.type}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="p-3 text-sm">{doc.uploadedBy}</td>
                              <td className="p-3 text-sm">
                                {new Date(doc.uploadedAt).toLocaleDateString("es-MX")}
                              </td>
                              <td className="p-3">
                                <Badge
                                  className={
                                    doc.status === "approved"
                                      ? "bg-success/10 text-success"
                                      : doc.status === "pending"
                                        ? "bg-warning/10 text-warning"
                                        : "bg-destructive/10 text-destructive"
                                  }
                                >
                                  {doc.status === "approved"
                                    ? "Aprobado"
                                    : doc.status === "pending"
                                      ? "Pendiente"
                                      : "Rechazado"}
                                </Badge>
                              </td>
                              <td className="p-3">
                                <div className="flex gap-1">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    title="Ver"
                                    onClick={() => handlePreviewDocument(doc)}
                                  >
                                    <FileText className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    title="Descargar"
                                    onClick={() => handleDownloadDocument(doc)}
                                  >
                                    <Download className="h-4 w-4" />
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <FileText className="h-16 w-16 mx-auto mb-4 opacity-50" />
                    <p className="text-lg font-medium mb-2">{t("noDocuments")}</p>
                    <p className="text-sm mb-4">Agrega documentos relacionados con este contrato</p>
                    <Button>
                      <Plus className="mr-2 h-4 w-4" />
                      {t("addFirstDocument")}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="alerts">
            <Card>
              <CardHeader>
                <CardTitle>{t("alerts")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {daysUntilExpiry < 0 ? (
                    <div className="flex gap-3 p-4 rounded-lg bg-destructive/10 border border-destructive/20">
                      <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-sm">{t("contractExpired")}</p>
                        <p className="text-sm text-muted-foreground mt-1">
                          El contrato venció el{" "}
                          {endDate.toLocaleDateString("es-MX", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })}
                        </p>
                      </div>
                    </div>
                  ) : daysUntilExpiry < 30 ? (
                    <div className="flex gap-3 p-4 rounded-lg bg-destructive/10 border border-destructive/20">
                      <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-sm">{t("urgentRenewal")}</p>
                        <p className="text-sm text-muted-foreground mt-1">
                          {t("expiresIn")} {daysUntilExpiry} {t("days")} -{" "}
                          {endDate.toLocaleDateString("es-MX")}
                        </p>
                      </div>
                    </div>
                  ) : daysUntilExpiry < 90 ? (
                    <div className="flex gap-3 p-4 rounded-lg bg-warning/10 border border-warning/20">
                      <AlertCircle className="h-5 w-5 text-warning flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-sm">{t("upcomingRenewal")}</p>
                        <p className="text-sm text-muted-foreground mt-1">
                          {t("expiresIn")} {daysUntilExpiry} {t("days")} -{" "}
                          {endDate.toLocaleDateString("es-MX")}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex gap-3 p-4 rounded-lg bg-success/10 border border-success/20">
                      <AlertCircle className="h-5 w-5 text-success flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-sm">{t("activeContract")}</p>
                        <p className="text-sm text-muted-foreground mt-1">
                          {t("expiresIn")} {daysUntilExpiry} {t("days")}.
                        </p>
                      </div>
                    </div>
                  )}

                  {contract.riskLevel === "high" && (
                    <div className="flex gap-3 p-4 rounded-lg bg-destructive/10 border border-destructive/20">
                      <Shield className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-sm">{t("highRisk")}</p>
                        <p className="text-sm text-muted-foreground mt-1">
                          {contract.riskNotes || "Este contrato requiere atención especial"}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history">
            <Card>
              <CardHeader>
                <CardTitle>{t("history")}</CardTitle>
              </CardHeader>
              <CardContent>
                {contract.history && contract.history.length > 0 ? (
                  <div className="space-y-4">
                    {contract.history
                      .sort(
                        (a, b) =>
                          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
                      )
                      .map((item, index) => (
                        <div key={index} className="flex gap-4">
                          <div className="flex flex-col items-center">
                            <div className="w-3 h-3 bg-primary rounded-full flex-shrink-0" />
                            {index < contract.history!.length - 1 && (
                              <div className="w-0.5 flex-1 bg-border mt-2" />
                            )}
                          </div>
                          <div className="flex-1 pb-6">
                            <p className="font-medium">{item.event}</p>
                            {item.description && (
                              <p className="text-sm text-muted-foreground mt-1">
                                {item.description}
                              </p>
                            )}
                            <p className="text-xs text-muted-foreground mt-2">
                              {new Date(item.timestamp).toLocaleDateString("es-MX", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}{" "}
                              • {item.user}
                            </p>
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Clock className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>{t("noHistory")}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Modal de Cláusula */}
        <Dialog open={isClauseModalOpen} onOpenChange={setIsClauseModalOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                {selectedClause?.name}
              </DialogTitle>
              <DialogDescription>
                {t("clause")} {selectedClause?.order} del contrato
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Badge
                    className={
                      selectedClause?.riskLevel === "low"
                        ? "bg-success/10 text-success"
                        : selectedClause?.riskLevel === "medium"
                          ? "bg-warning/10 text-warning"
                          : "bg-destructive/10 text-destructive"
                    }
                  >
                    {t("riskLevel")}: {t(selectedClause?.riskLevel || "low")}
                  </Badge>
                </div>
                <div className="prose prose-sm max-w-none">
                  <p className="text-sm leading-relaxed">{selectedClause?.description}</p>
                </div>
              </div>

              {selectedClause?.riskLevel === "high" && (
                <div className="flex gap-3 p-4 rounded-lg bg-destructive/10 border border-destructive/20">
                  <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">{t("attentionRequired")}</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Esta cláusula tiene un nivel de riesgo alto y requiere revisión especial.
                    </p>
                  </div>
                </div>
              )}

              {selectedClause?.riskLevel === "medium" && (
                <div className="flex gap-3 p-4 rounded-lg bg-warning/10 border border-warning/20">
                  <AlertCircle className="h-5 w-5 text-warning flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">{t("reviewRecommended")}</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Esta cláusula tiene un nivel de riesgo medio. Se recomienda revisión legal.
                    </p>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={() => setIsClauseModalOpen(false)}
                >
                  {t("close")}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
    </div>
  )
}
