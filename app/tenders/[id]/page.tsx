"use client"

import { Sidebar } from "@/components/layout/sidebar"
import { Topbar } from "@/components/layout/topbar"
import { useLanguage } from "@/lib/i18n/language-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  ArrowLeft,
  Calendar,
  DollarSign,
  Building2,
  FileText,
  Users,
  Download,
  Edit,
  CheckCircle2,
  AlertCircle,
  Plus,
} from "lucide-react"
import { mockTenders } from "@/lib/mock-data"
import Link from "next/link"
import { useParams } from "next/navigation"
import { useToast } from "@/hooks/use-toast"

export default function TenderDetailsPage() {
  const { t } = useLanguage()
  const params = useParams()
  const tenderId = params?.id as string
  const { toast } = useToast()

  const tender = mockTenders.find((c) => c.id === tenderId)

  const handleEdit = () => {
    toast({
      title: t("edit"),
      description: "Funcionalidad de edición en desarrollo",
    })
  }

  const handleDownload = () => {
    if (!tender) {
      return
    }

    toast({
      title: t("download"),
      description: `Descargando información de ${tender.name}`,
    })

    const tenderInfo = `
LICITACIÓN: ${tender.name}
Referencia: ${tender.id}
Estado: ${t(tender.status)}
Entidad: ${tender.entity}
Fecha Límite: ${tender.deadline}
Valor Estimado: ${tender.estimatedValue}
Categoría: ${tender.category || "N/A"}

DESCRIPCIÓN:
${tender.description}

REQUISITOS:
- Experiencia mínima de 5 años en proyectos similares
- Certificación ISO 9001 vigente
- Capacidad técnica y financiera comprobada
- Garantía de propuesta del 2% del valor estimado
    `.trim()

    const blob = new Blob([tenderInfo], { type: "text/plain" })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `licitacion-${tender.id}.txt`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  }

  if (!tender) {
    return (
      <div className="min-h-screen bg-background">
        <Sidebar />
        <Topbar />
        <main className="ml-64 mt-16 p-6">
          <div className="text-center py-12">
            <p className="text-muted-foreground">{t("tenderNotFound")}</p>
            <Link href="/tenders">
              <Button className="mt-4">{t("backToTenders")}</Button>
            </Link>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <Topbar />
      <main className="ml-64 mt-16 p-6">
        <div className="mb-6">
          <Link href="/tenders">
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t("backToTenders")}
            </Button>
          </Link>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold text-foreground">{tender.name}</h1>
                <Badge
                  variant={
                    tender.status === "preparation"
                      ? "default"
                      : tender.status === "submitted"
                        ? "secondary"
                        : "outline"
                  }
                >
                  {t(tender.status)}
                </Badge>
              </div>
              <div className="flex items-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  {tender.entity}
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  {t("deadline")}: {tender.deadline}
                </div>
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  {tender.estimatedValue}
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleEdit}>
                <Edit className="h-4 w-4 mr-2" />
                {t("edit")}
              </Button>
              <Button variant="outline" onClick={handleDownload}>
                <Download className="h-4 w-4 mr-2" />
                {t("download")}
              </Button>
            </div>
          </div>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">{t("overview")}</TabsTrigger>
            <TabsTrigger value="documents">{t("documents")}</TabsTrigger>
            <TabsTrigger value="timeline">{t("timeline")}</TabsTrigger>
            <TabsTrigger value="team">{t("team")}</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-3">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">{t("tenderInformation")}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground">{t("reference")}</p>
                    <p className="font-medium">{tender.id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t("category")}</p>
                    <p className="font-medium">{tender.category || "Construcción"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t("estimatedValue")}</p>
                    <p className="font-medium">{tender.estimatedValue}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t("deadline")}</p>
                    <p className="font-medium">{tender.deadline}</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle className="text-base">{t("description")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground leading-relaxed">{tender.description}</p>
                  <div className="mt-4 p-4 bg-accent/50 rounded-lg">
                    <h4 className="font-medium mb-2">{t("requirements")}</h4>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                        Experiencia mínima de 5 años en proyectos similares
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                        Certificación ISO 9001 vigente
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                        Capacidad técnica y financiera comprobada
                      </li>
                      <li className="flex items-start gap-2">
                        <AlertCircle className="h-4 w-4 text-warning mt-0.5 flex-shrink-0" />
                        Garantía de propuesta del 2% del valor estimado
                      </li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="documents">
            <Card>
              <CardHeader>
                <CardTitle>{t("documents")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mb-4 flex items-center justify-between">
                  <div className="relative flex-1 max-w-md">
                    <input
                      type="text"
                      placeholder="Buscar documentos..."
                      className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                    />
                  </div>
                  <Button className="bg-primary">
                    <Plus className="mr-2 h-4 w-4" />
                    Agregar nuevo documento
                  </Button>
                </div>

                <div className="grid gap-4 lg:grid-cols-3">
                  <div className="lg:col-span-2">
                    <div className="rounded-lg border">
                      <table className="w-full">
                        <thead className="border-b bg-muted/50">
                          <tr>
                            <th className="p-3 text-left text-sm font-medium">Documentos</th>
                            <th className="p-3 text-left text-sm font-medium">Actualización</th>
                            <th className="p-3 text-left text-sm font-medium">Acciones</th>
                            <th className="p-3 text-left text-sm font-medium">Estatus</th>
                          </tr>
                        </thead>
                        <tbody>
                          {[
                            {
                              name: "Propuesta Técnica",
                              type: "Technical Proposal",
                              date: "15/11/2025",
                              status: "pending",
                            },
                            {
                              name: "Propuesta Económica",
                              type: "Financial Proposal",
                              date: "15/11/2025",
                              status: "pending",
                            },
                            {
                              name: "Documentación Legal",
                              type: "Legal Documentation",
                              date: "14/11/2025",
                              status: "approved",
                            },
                            {
                              name: "Certificados ISO",
                              type: "Certifications",
                              date: "14/11/2025",
                              status: "approved",
                            },
                          ].map((doc, index) => (
                            <tr key={index} className="border-b hover:bg-muted/30">
                              <td className="p-3">
                                <div>
                                  <p className="font-medium text-sm">{doc.name}</p>
                                  <p className="text-xs text-muted-foreground">{doc.type}</p>
                                </div>
                              </td>
                              <td className="p-3 text-sm">{doc.date}</td>
                              <td className="p-3">
                                <div className="flex gap-1">
                                  <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <FileText className="h-4 w-4" />
                                  </Button>
                                  <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <Download className="h-4 w-4" />
                                  </Button>
                                </div>
                              </td>
                              <td className="p-3">
                                <Badge
                                  className={
                                    doc.status === "pending"
                                      ? "bg-yellow-100 text-yellow-800"
                                      : "bg-green-100 text-green-800"
                                  }
                                >
                                  {doc.status === "pending" ? "Pending" : "Approved"}
                                </Badge>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="lg:col-span-1">
                    <div className="rounded-lg border bg-card p-4 sticky top-6">
                      <h3 className="mb-4 font-semibold text-sm">Previsualización</h3>
                      <div className="flex min-h-[500px] items-center justify-center rounded-lg border-2 border-dashed bg-muted/20 p-6">
                        <div className="text-center">
                          <FileText className="mx-auto mb-3 h-16 w-16 text-muted-foreground" />
                          <p className="text-sm font-medium text-foreground mb-1">Vista previa del documento</p>
                          <p className="text-xs text-muted-foreground">Selecciona un documento para ver su contenido</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="timeline">
            <Card>
              <CardHeader>
                <CardTitle>{t("timeline")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { date: "2025-11-15", title: "Publicación de licitación", status: "completed" },
                    { date: "2025-11-25", title: "Visita técnica programada", status: "upcoming" },
                    { date: "2025-12-05", title: "Fecha límite para consultas", status: "upcoming" },
                    { date: "2025-12-15", title: "Fecha de presentación", status: "upcoming" },
                  ].map((event, index) => (
                    <div key={index} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-3 h-3 rounded-full ${event.status === "completed" ? "bg-success" : "bg-muted"}`}
                        />
                        {index < 3 && <div className="w-0.5 h-12 bg-border" />}
                      </div>
                      <div className="flex-1 pb-4">
                        <p className="text-sm text-muted-foreground">{event.date}</p>
                        <p className="font-medium">{event.title}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="team">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  {t("team")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { name: "María González", role: "Project Manager", email: "maria.g@company.com" },
                    { name: "Juan Pérez", role: "Technical Lead", email: "juan.p@company.com" },
                    { name: "Ana Martínez", role: "Legal Advisor", email: "ana.m@company.com" },
                  ].map((member, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-accent/50 transition-colors"
                    >
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-sm font-medium text-primary">
                          {member.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </span>
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-sm">{member.name}</p>
                        <p className="text-xs text-muted-foreground">{member.role}</p>
                      </div>
                      <p className="text-xs text-muted-foreground">{member.email}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
