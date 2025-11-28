"use client"

import { useLanguage } from "@/lib/i18n/language-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Plus, Search, Play, Clock, CheckCircle, Bot } from "lucide-react"

export default function RPAsPage() {
  const { t } = useLanguage()

  const stats = [
    { label: "RPAs Activos", value: "12", icon: Bot, color: "text-primary" },
    { label: "Ejecuciones Hoy", value: "45", icon: Play, color: "text-success" },
    { label: "Tiempo Ahorrado", value: "120h", icon: Clock, color: "text-info" },
    { label: "Tasa de Éxito", value: "98%", icon: CheckCircle, color: "text-success" },
  ]

  const rpas = [
    {
      id: 1,
      name: "Revisión Automática de Contratos",
      description: "Analiza contratos y detecta cláusulas de riesgo automáticamente",
      status: "active",
      lastRun: "2025-11-25 10:30",
      executions: 156,
      successRate: 99,
    },
    {
      id: 2,
      name: "Extracción de Datos de Licitaciones",
      description: "Extrae información clave de documentos de licitación",
      status: "active",
      lastRun: "2025-11-25 09:15",
      executions: 89,
      successRate: 97,
    },
    {
      id: 3,
      name: "Verificación de Cumplimiento PLD",
      description: "Verifica automáticamente el cumplimiento de requisitos PLD/KYC",
      status: "active",
      lastRun: "2025-11-25 08:00",
      executions: 234,
      successRate: 98,
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">{t("legalRpas")}</h1>
          <p className="text-muted-foreground mt-1">Automatiza procesos legales repetitivos</p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Nuevo RPA
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <Card key={index}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="text-2xl font-bold mt-1">{stat.value}</p>
                  </div>
                  <Icon className={`h-8 w-8 ${stat.color}`} />
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Buscar RPAs..." className="pl-9" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>RPAs Configurados</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {rpas.map((rpa) => (
              <div
                key={rpa.id}
                className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-accent/50 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <Bot className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold text-lg">{rpa.name}</h3>
                    <Badge variant={rpa.status === "active" ? "default" : "secondary"}>
                      {rpa.status === "active" ? "Activo" : "Inactivo"}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{rpa.description}</p>
                  <div className="flex items-center gap-6 text-sm text-muted-foreground">
                    <span>Última ejecución: {rpa.lastRun}</span>
                    <span>Ejecuciones: {rpa.executions}</span>
                    <span className="flex items-center gap-1">
                      <CheckCircle className="h-4 w-4 text-success" />
                      Tasa de éxito: {rpa.successRate}%
                    </span>
                  </div>
                </div>
                <div className="ml-4 flex items-center gap-2">
                  <Button size="sm" variant="outline">
                    <Play className="h-4 w-4 mr-1" />
                    Ejecutar
                  </Button>
                  <Button size="sm" variant="outline">
                    Configurar
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
