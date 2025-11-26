"use client"

import { useParams, useRouter } from "next/navigation"
import { useLanguage } from "@/lib/i18n/language-context"
import { getTranslation } from "@/lib/i18n/translations"
import { mockSignatureRequests } from "@/lib/mock-data"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, FileText, Clock, User, CheckCircle2, XCircle, Download, FileSignature } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function SignatureDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { language } = useLanguage()
  const { toast } = useToast()
  const t = (key: string) => getTranslation(language, key)

  const signature = mockSignatureRequests.find((s) => s.id === params.id)

  if (!signature) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-lg text-muted-foreground">Solicitud de firma no encontrada</p>
      </div>
    )
  }

  const handleSign = () => {
    toast({
      title: t("signDocument"),
      description: "Función de firma en desarrollo",
    })
  }

  const handleReject = () => {
    toast({
      title: t("rejectDocument"),
      description: "Documento rechazado",
      variant: "destructive",
    })
  }

  const handleDownload = () => {
    toast({
      title: t("download"),
      description: `Descargando ${signature.documentName}`,
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "signed":
        return "bg-green-100 text-green-800"
      case "rejected":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getSignerStatusIcon = (status: string) => {
    switch (status) {
      case "signed":
        return <CheckCircle2 className="h-5 w-5 text-green-600" />
      case "rejected":
        return <XCircle className="h-5 w-5 text-red-600" />
      default:
        return <Clock className="h-5 w-5 text-yellow-600" />
    }
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <Button variant="ghost" onClick={() => router.push("/signatures")} className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t("backToSignatures")}
        </Button>

        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <FileSignature className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold">{signature.documentName}</h1>
              <Badge className={getStatusColor(signature.status)}>{t(signature.status)}</Badge>
            </div>
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <span>{signature.client}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span>
                  {t("dueDate")}: {signature.dueDate}
                </span>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleDownload}>
              <Download className="mr-2 h-4 w-4" />
              {t("download")}
            </Button>
            {signature.status === "pending" && (
              <>
                <Button variant="outline" onClick={handleReject}>
                  <XCircle className="mr-2 h-4 w-4" />
                  {t("rejectDocument")}
                </Button>
                <Button onClick={handleSign} className="bg-primary">
                  <FileSignature className="mr-2 h-4 w-4" />
                  {t("signDocument")}
                </Button>
              </>
            )}
          </div>
        </div>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList>
            <TabsTrigger value="overview">{t("overview")}</TabsTrigger>
            <TabsTrigger value="signers">{t("signers")}</TabsTrigger>
            <TabsTrigger value="history">{t("history")}</TabsTrigger>
            <TabsTrigger value="preview">{t("preview")}</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>{t("signatureInformation")}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{t("signatureType")}</p>
                    <p className="text-lg font-semibold capitalize">{signature.signatureType}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{t("requestedBy")}</p>
                    <p className="text-lg font-semibold">{signature.requestedBy}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{t("createdDate")}</p>
                    <p className="text-lg font-semibold">{signature.createdDate}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{t("dueDate")}</p>
                    <p className="text-lg font-semibold">{signature.dueDate}</p>
                  </div>
                  {signature.completionDate && (
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">{t("completionDate")}</p>
                      <p className="text-lg font-semibold">{signature.completionDate}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>{t("documents")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between rounded-lg border p-4">
                    <div className="flex items-center gap-3">
                      <FileText className="h-8 w-8 text-primary" />
                      <div>
                        <p className="font-medium">{signature.documentName}</p>
                        <p className="text-sm text-muted-foreground">PDF Document</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={handleDownload}>
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="signers">
            <Card>
              <CardHeader>
                <CardTitle>{t("signers")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {signature.signers.map((signer, index) => (
                    <div key={index} className="flex items-center justify-between rounded-lg border p-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                          <User className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{signer.name}</p>
                          <p className="text-sm text-muted-foreground">{signer.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getSignerStatusIcon(signer.status)}
                        <span className="text-sm font-medium capitalize">{t(signer.status)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history">
            <Card>
              <CardHeader>
                <CardTitle>{t("signatureHistory")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary">
                        <CheckCircle2 className="h-4 w-4 text-primary-foreground" />
                      </div>
                      <div className="h-full w-px bg-border" />
                    </div>
                    <div className="flex-1 pb-8">
                      <p className="font-medium">Solicitud creada</p>
                      <p className="text-sm text-muted-foreground">{signature.createdDate}</p>
                      <p className="text-sm text-muted-foreground">Por {signature.requestedBy}</p>
                    </div>
                  </div>
                  {signature.signers
                    .filter((s) => s.status === "signed")
                    .map((signer, index) => (
                      <div key={index} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-500">
                            <CheckCircle2 className="h-4 w-4 text-white" />
                          </div>
                          <div className="h-full w-px bg-border" />
                        </div>
                        <div className="flex-1 pb-8">
                          <p className="font-medium">Documento firmado</p>
                          <p className="text-sm text-muted-foreground">{signature.completionDate}</p>
                          <p className="text-sm text-muted-foreground">Por {signer.name}</p>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="preview">
            <Card>
              <CardHeader>
                <CardTitle>{t("preview")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex h-96 items-center justify-center rounded-lg border bg-muted/20">
                  <div className="text-center">
                    <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
                    <p className="mt-2 text-sm text-muted-foreground">Vista previa del documento</p>
                    <p className="text-xs text-muted-foreground">{signature.documentName}</p>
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
