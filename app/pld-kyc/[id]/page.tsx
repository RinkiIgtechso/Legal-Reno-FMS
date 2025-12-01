"use client"

import { useParams, useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { useLanguage } from "@/lib/i18n/language-context"
import { getTranslation } from "@/lib/i18n/translations"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  ArrowLeft,
  AlertCircle,
  CheckCircle,
  XCircle,
  User,
  Building,
  MapPin,
  Mail,
  Phone,
  DollarSign,
  Briefcase,
  FileText,
  Loader2,
} from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"

interface KycClient {
  _id: string
  clientName: string
  clientType: "individual" | "company"
  rfc?: string
  address?: string
  phone?: string
  email?: string
  status: "pending" | "in-review" | "approved" | "rejected"
  riskLevel: "low" | "medium" | "high"
  riskScore?: number
  documents?: string[]
  notes?: string
  reviewedBy?: string
  reviewedAt?: string
  createdAt: string
  updatedAt: string
}

export default function PldKycDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { language } = useLanguage()
  const { toast } = useToast()
  const t = (key: string) => getTranslation(language, key)
  const [activeTab, setActiveTab] = useState("overview")
  const [client, setClient] = useState<KycClient | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadClient()
  }, [])

  const loadClient = async () => {
    try {
      const response = await fetch(`/api/kyc/${params.id}`)
      const data = await response.json()
      
      if (data.success) {
        setClient(data.client)
      } else {
        toast({
          title: "Error",
          description: "No se pudo cargar el cliente",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error loading client:", error)
      toast({
        title: "Error",
        description: "Error al cargar el cliente",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdateRiskScore = () => {
    router.push(`/pld-kyc/${params.id}/edit`)
  }

  const handleApprove = () => {
    toast({
      title: t("approveClient"),
      description: "Cliente aprobado exitosamente",
    })
  }

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!client) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <div className="text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground" />
          <h2 className="mt-4 text-xl font-semibold">Cliente no encontrado</h2>
          <p className="mt-2 text-muted-foreground">El cliente solicitado no existe</p>
          <Link href="/pld-kyc">
            <Button className="mt-4">Volver a PLD / KYC</Button>
          </Link>
        </div>
      </div>
    )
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-800"
      case "in-review":
        return "bg-yellow-100 text-yellow-800"
      case "pending":
        return "bg-orange-100 text-orange-800"
      case "rejected":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/pld-kyc">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{client.clientName}</h1>
            <p className="text-muted-foreground">Información del Cliente</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleUpdateRiskScore}>
            <AlertCircle className="mr-2 h-4 w-4" />
            {t("updateRiskScore")}
          </Button>
          {client.status !== "approved" && (
            <Button onClick={handleApprove} className="bg-green-600 hover:bg-green-700">
              <CheckCircle className="mr-2 h-4 w-4" />
              {t("approveClient")}
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Nivel de Riesgo</p>
                <div className="mt-2 flex items-center gap-3">
                  <Badge className={getRiskLevelColor(client.riskLevel)}>
                    {client.riskLevel === "low" ? "Bajo" : client.riskLevel === "medium" ? "Medio" : "Alto"}
                  </Badge>
                  {client.riskScore !== undefined && (
                    <span className="text-2xl font-bold text-muted-foreground">
                      {client.riskScore}
                    </span>
                  )}
                </div>
                {client.riskScore !== undefined && (
                  <div className="mt-3">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
                      <div
                        className={`h-full transition-all ${
                          client.riskScore <= 30 ? "bg-green-500" :
                          client.riskScore <= 70 ? "bg-yellow-500" : "bg-red-500"
                        }`}
                        style={{ width: `${client.riskScore}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
              <AlertCircle className="h-12 w-12 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Estado</p>
                  <Badge className={`mt-2 ${getStatusColor(client.status)}`}>
                    {client.status === "pending" ? "Pendiente" : 
                     client.status === "in-review" ? "En Revisión" :
                     client.status === "approved" ? "Aprobado" : "Rechazado"}
                  </Badge>
                </div>
                <CheckCircle className="h-12 w-12 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Última Actualización</p>
                  <p className="mt-2 text-lg font-semibold">
                    {new Date(client.updatedAt).toLocaleDateString("es-MX")}
                  </p>
                </div>
                <FileText className="h-12 w-12 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">{t("overview")}</TabsTrigger>
          <TabsTrigger value="risk">{t("riskAssessment")}</TabsTrigger>
          <TabsTrigger value="documents">{t("documents")}</TabsTrigger>
          <TabsTrigger value="history">{t("history")}</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Información General</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex items-center gap-3">
                  {client.clientType === "company" ? (
                    <Building className="h-5 w-5 text-muted-foreground" />
                  ) : (
                    <User className="h-5 w-5 text-muted-foreground" />
                  )}
                  <div>
                    <p className="text-sm text-muted-foreground">Tipo de Cliente</p>
                    <p className="font-medium">
                      {client.clientType === "individual" ? "Persona Física" : "Persona Moral"}
                    </p>
                  </div>
                </div>
                {client.rfc && (
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">RFC</p>
                      <p className="font-medium">{client.rfc}</p>
                    </div>
                  </div>
                )}
                {client.email && (
                  <div className="flex items-center gap-3">
                    <Mail className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Email</p>
                      <p className="font-medium">{client.email}</p>
                    </div>
                  </div>
                )}
                {client.phone && (
                  <div className="flex items-center gap-3">
                    <Phone className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Teléfono</p>
                      <p className="font-medium">{client.phone}</p>
                    </div>
                  </div>
                )}
                {client.address && (
                  <div className="flex items-center gap-3">
                    <MapPin className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Dirección</p>
                      <p className="font-medium">{client.address}</p>
                    </div>
                  </div>
                )}
              </div>
              
              {client.notes && (
                <div className="mt-6 pt-6 border-t">
                  <h3 className="font-semibold mb-2">Notas</h3>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">{client.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="risk" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Evaluación de Riesgo</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <p className="text-sm text-muted-foreground">Nivel de Riesgo</p>
                    <Badge className={`mt-2 ${getRiskLevelColor(client.riskLevel)}`}>
                      {client.riskLevel === "low" ? "Bajo" : client.riskLevel === "medium" ? "Medio" : "Alto"}
                    </Badge>
                  </div>
                  {client.riskScore !== undefined && (
                    <div>
                      <p className="text-sm text-muted-foreground">Puntuación de Riesgo</p>
                      <div className="mt-2 flex items-center gap-3">
                        <div className="flex-1">
                          <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
                            <div
                              className={`h-full transition-all ${
                                client.riskScore <= 30 ? "bg-green-500" :
                                client.riskScore <= 70 ? "bg-yellow-500" : "bg-red-500"
                              }`}
                              style={{ width: `${client.riskScore}%` }}
                            />
                          </div>
                        </div>
                        <span className="text-2xl font-bold">{client.riskScore}</span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        0-30: Bajo | 31-70: Medio | 71-100: Alto
                      </p>
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Fecha de Evaluación</p>
                  <p className="font-medium">{new Date(client.updatedAt).toLocaleDateString("es-MX")}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Documentos</CardTitle>
            </CardHeader>
            <CardContent>
              {client.documents && client.documents.length > 0 ? (
                <div className="space-y-3">
                  {client.documents.map((doc, index) => (
                    <div key={index} className="flex items-center justify-between rounded-lg border p-4">
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-muted-foreground" />
                        <span className="text-sm font-medium">{doc}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No hay documentos disponibles</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Historial</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {client.reviewedAt && (
                  <div className="flex gap-4 border-l-2 border-green-500 pl-4">
                    <div>
                      <p className="font-medium">{new Date(client.reviewedAt).toLocaleDateString("es-MX")}</p>
                      <p className="text-sm text-muted-foreground">
                        Revisado {client.reviewedBy ? `por ${client.reviewedBy}` : ''}
                      </p>
                    </div>
                  </div>
                )}
                <div className="flex gap-4 border-l-2 border-primary pl-4">
                  <div>
                    <p className="font-medium">{new Date(client.updatedAt).toLocaleDateString("es-MX")}</p>
                    <p className="text-sm text-muted-foreground">Última actualización</p>
                  </div>
                </div>
                <div className="flex gap-4 border-l-2 border-muted pl-4">
                  <div>
                    <p className="font-medium">{new Date(client.createdAt).toLocaleDateString("es-MX")}</p>
                    <p className="text-sm text-muted-foreground">Cliente registrado</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
