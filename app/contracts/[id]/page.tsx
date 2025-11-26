"use client"

import { Sidebar } from "@/components/layout/sidebar"
import { Topbar } from "@/components/layout/topbar"
import { useLanguage } from "@/lib/i18n/language-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, FileText, AlertCircle, Clock, Shield, Plus, Download } from "lucide-react"
import Link from "next/link"

export default function ContractDetailPage() {
  const { t } = useLanguage()

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <Topbar />
      <main className="ml-64 mt-16 p-6">
        <Link href="/contracts">
          <Button variant="ghost" className="mb-4 gap-2">
            <ArrowLeft className="h-4 w-4" />
            Volver a Contratos
          </Button>
        </Link>

        {/* Header */}
        <div className="mb-6">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Contrato de Servicios TI</h1>
              <p className="text-muted-foreground mt-1">TechCorp SA</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge className="bg-success text-success-foreground">{t("active")}</Badge>
              <Badge className="bg-warning text-warning-foreground">{t("medium")}</Badge>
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
                  <p className="text-xs text-muted-foreground">Monto</p>
                  <p className="text-lg font-bold">USD 150,000</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Clock className="h-8 w-8 text-info" />
                <div>
                  <p className="text-xs text-muted-foreground">Vigencia</p>
                  <p className="text-lg font-bold">2024-2025</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Shield className="h-8 w-8 text-warning" />
                <div>
                  <p className="text-xs text-muted-foreground">Riesgo</p>
                  <p className="text-lg font-bold">{t("medium")}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <AlertCircle className="h-8 w-8 text-destructive" />
                <div>
                  <p className="text-xs text-muted-foreground">Alertas</p>
                  <p className="text-lg font-bold">2</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="summary" className="space-y-6">
          <TabsList>
            <TabsTrigger value="summary">Resumen</TabsTrigger>
            <TabsTrigger value="clauses">Cláusulas</TabsTrigger>
            <TabsTrigger value="documents">{t("documents")}</TabsTrigger>
            <TabsTrigger value="alerts">{t("alerts")}</TabsTrigger>
            <TabsTrigger value="history">{t("history")}</TabsTrigger>
          </TabsList>

          <TabsContent value="summary">
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Información General</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Tipo de Contrato</p>
                      <p className="font-medium">Servicios</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Jurisdicción</p>
                      <p className="font-medium">México</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Ley Aplicable</p>
                      <p className="font-medium">Código Civil Federal</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Firma</p>
                      <p className="font-medium">15 Enero 2024</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Partes del Contrato</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="font-medium">Proveedor</p>
                    <p className="text-sm text-muted-foreground">TechCorp SA</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="font-medium">Cliente</p>
                    <p className="text-sm text-muted-foreground">LegalHub Inc</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle>SLA y Penalizaciones</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <p>
                      <strong>Tiempo de Respuesta:</strong> 24 horas para incidentes críticos
                    </p>
                    <p>
                      <strong>Disponibilidad:</strong> 99.9% uptime mensual
                    </p>
                    <p>
                      <strong>Penalización:</strong> 5% del monto mensual por incumplimiento
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="clauses">
            <Card>
              <CardHeader>
                <CardTitle>Cláusulas del Contrato</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { name: "Confidencialidad", risk: "low" },
                    { name: "No Competencia", risk: "medium" },
                    { name: "Responsabilidad", risk: "high" },
                    { name: "Fuerza Mayor", risk: "low" },
                    { name: "Terminación", risk: "medium" },
                  ].map((clause, index) => (
                    <div key={index} className="flex items-center justify-between p-4 rounded-lg border border-border">
                      <div>
                        <p className="font-medium">{clause.name}</p>
                        <p className="text-sm text-muted-foreground">Cláusula {index + 1}</p>
                      </div>
                      <Badge
                        className={
                          clause.risk === "low"
                            ? "bg-success/10 text-success"
                            : clause.risk === "medium"
                              ? "bg-warning/10 text-warning"
                              : "bg-destructive/10 text-destructive"
                        }
                      >
                        {t(clause.risk)}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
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
                              name: "Carga De Contrato",
                              type: "Contract Upload",
                              date: "29/10/2025",
                              status: "pending",
                            },
                            {
                              name: "Especificación Técnica",
                              type: "Technical Specification",
                              date: "28/10/2025",
                              status: "approved",
                            },
                            {
                              name: "Anexo Financiero",
                              type: "Financial Annex",
                              date: "27/10/2025",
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

          <TabsContent value="alerts">
            <Card>
              <CardHeader>
                <CardTitle>{t("alerts")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex gap-3 p-4 rounded-lg bg-warning/10 border border-warning/20">
                    <AlertCircle className="h-5 w-5 text-warning flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-sm">Renovación Próxima</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        El contrato vence en 60 días - 1 Febrero 2025
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-3 p-4 rounded-lg bg-info/10 border border-info/20">
                    <AlertCircle className="h-5 w-5 text-info flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-sm">Revisión de SLA</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Revisión trimestral programada para 15 Diciembre 2024
                      </p>
                    </div>
                  </div>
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
                <div className="space-y-4">
                  {[
                    {
                      date: "15 Enero 2024",
                      event: "Contrato firmado",
                      user: "RENO FMS",
                    },
                    {
                      date: "10 Enero 2024",
                      event: "Enviado para firma",
                      user: "Legal Team",
                    },
                    {
                      date: "5 Enero 2024",
                      event: "Revisión completada",
                      user: "Legal Team",
                    },
                    {
                      date: "1 Enero 2024",
                      event: "Contrato creado",
                      user: "RENO FMS",
                    },
                  ].map((item, index) => (
                    <div key={index} className="flex gap-4">
                      <div className="w-2 bg-primary rounded-full flex-shrink-0" />
                      <div className="flex-1 pb-4">
                        <p className="font-medium">{item.event}</p>
                        <p className="text-sm text-muted-foreground">
                          {item.date} • {item.user}
                        </p>
                      </div>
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
