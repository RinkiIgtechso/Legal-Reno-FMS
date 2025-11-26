"use client"

import { useParams } from "next/navigation"
import { useState } from "react"
import { useLanguage } from "@/lib/i18n/language-context"
import { getTranslation } from "@/lib/i18n/translations"
import { mockKycClients } from "@/lib/mock-data"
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
} from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"

export default function PldKycDetailPage() {
  const params = useParams()
  const { language } = useLanguage()
  const { toast } = useToast()
  const t = (key: string) => getTranslation(language, key)
  const [activeTab, setActiveTab] = useState("overview")

  const client = mockKycClients.find((c) => c.id === params.id)

  const handleUpdateRiskScore = () => {
    toast({
      title: t("updateRiskScore"),
      description: "Esta funcionalidad está en desarrollo",
    })
  }

  const handleApprove = () => {
    toast({
      title: t("approveClient"),
      description: "Cliente aprobado exitosamente",
    })
  }

  if (!client) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <div className="text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground" />
          <h2 className="mt-4 text-xl font-semibold">Cliente no encontrado</h2>
          <p className="mt-2 text-muted-foreground">El cliente solicitado no existe</p>
          <Link href="/pld-kyc">
            <Button className="mt-4">{t("backToPldKyc")}</Button>
          </Link>
        </div>
      </div>
    )
  }

  const getRiskColor = (score: number) => {
    if (score < 30) return "text-green-600"
    if (score < 60) return "text-yellow-600"
    return "text-red-600"
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-800"
      case "underReview":
        return "bg-yellow-100 text-yellow-800"
      case "requiresAction":
        return "bg-orange-100 text-orange-800"
      case "suspended":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="p-6">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/pld-kyc">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">{client.name}</h1>
              <p className="text-muted-foreground">{t("clientInformation")}</p>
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
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{t("riskScore")}</p>
                  <p className={`text-4xl font-bold ${getRiskColor(client.riskScore)}`}>{client.riskScore}</p>
                </div>
                <AlertCircle className={`h-12 w-12 ${getRiskColor(client.riskScore)}`} />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{t("status")}</p>
                  <Badge className={`mt-2 ${getStatusColor(client.status)}`}>{t(client.status)}</Badge>
                </div>
                <CheckCircle className="h-12 w-12 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{t("lastReview")}</p>
                  <p className="mt-2 text-lg font-semibold">{client.lastReview}</p>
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
                    {client.type === "legal" ? (
                      <Building className="h-5 w-5 text-muted-foreground" />
                    ) : (
                      <User className="h-5 w-5 text-muted-foreground" />
                    )}
                    <div>
                      <p className="text-sm text-muted-foreground">{t("clientType")}</p>
                      <p className="font-medium">{t(client.type)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">{t("country")}</p>
                      <p className="font-medium">{client.country}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Identificación</p>
                      <p className="font-medium">{client.identificationNumber}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Email</p>
                      <p className="font-medium">{client.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Teléfono</p>
                      <p className="font-medium">{client.phone}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Dirección</p>
                      <p className="font-medium">{client.address}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Briefcase className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Actividad</p>
                      <p className="font-medium">{client.businessActivity}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <DollarSign className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Ingresos Anuales</p>
                      <p className="font-medium">{client.annualRevenue}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="risk" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>{t("riskAssessment")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="mb-4 font-semibold">{t("complianceChecks")}</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between rounded-lg border p-4">
                      <div className="flex items-center gap-3">
                        {client.pep ? (
                          <XCircle className="h-5 w-5 text-red-500" />
                        ) : (
                          <CheckCircle className="h-5 w-5 text-green-500" />
                        )}
                        <span>Persona Políticamente Expuesta (PEP)</span>
                      </div>
                      <Badge variant={client.pep ? "destructive" : "outline"}>
                        {client.pep ? "Detectado" : "No Detectado"}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between rounded-lg border p-4">
                      <div className="flex items-center gap-3">
                        {client.sanctionsList ? (
                          <XCircle className="h-5 w-5 text-red-500" />
                        ) : (
                          <CheckCircle className="h-5 w-5 text-green-500" />
                        )}
                        <span>Listas de Sanciones</span>
                      </div>
                      <Badge variant={client.sanctionsList ? "destructive" : "outline"}>
                        {client.sanctionsList ? "En Lista" : "Limpio"}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between rounded-lg border p-4">
                      <div className="flex items-center gap-3">
                        {client.adverseMedia ? (
                          <XCircle className="h-5 w-5 text-red-500" />
                        ) : (
                          <CheckCircle className="h-5 w-5 text-green-500" />
                        )}
                        <span>Medios Adversos</span>
                      </div>
                      <Badge variant={client.adverseMedia ? "destructive" : "outline"}>
                        {client.adverseMedia ? "Detectado" : "No Detectado"}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="mb-4 font-semibold">{t("riskFactors")}</h3>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">País de Origen</span>
                      <div className="h-2 w-48 overflow-hidden rounded-full bg-gray-200">
                        <div className="h-full bg-green-500" style={{ width: "30%" }} />
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Tipo de Cliente</span>
                      <div className="h-2 w-48 overflow-hidden rounded-full bg-gray-200">
                        <div className="h-full bg-green-500" style={{ width: "20%" }} />
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Actividad Comercial</span>
                      <div className="h-2 w-48 overflow-hidden rounded-full bg-gray-200">
                        <div
                          className="h-full bg-yellow-500"
                          style={{ width: client.pep || client.adverseMedia ? "60%" : "25%" }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">PEP / Medios Adversos</span>
                      <div className="h-2 w-48 overflow-hidden rounded-full bg-gray-200">
                        <div
                          className="h-full bg-red-500"
                          style={{ width: client.pep || client.adverseMedia ? "80%" : "0%" }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="documents" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>{t("documents")}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-center text-muted-foreground">No hay documentos disponibles</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>{t("history")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex gap-4 border-l-2 border-primary pl-4">
                    <div>
                      <p className="font-medium">{client.lastReview}</p>
                      <p className="text-sm text-muted-foreground">Última revisión de cumplimiento</p>
                    </div>
                  </div>
                  <div className="flex gap-4 border-l-2 border-muted pl-4">
                    <div>
                      <p className="font-medium">2024-10-15</p>
                      <p className="text-sm text-muted-foreground">Actualización de documentación</p>
                    </div>
                  </div>
                  <div className="flex gap-4 border-l-2 border-muted pl-4">
                    <div>
                      <p className="font-medium">2024-09-01</p>
                      <p className="text-sm text-muted-foreground">Cliente registrado</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
