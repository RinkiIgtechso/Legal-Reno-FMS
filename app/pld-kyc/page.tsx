"use client"

import { useState } from "react"
import { useLanguage } from "@/lib/i18n/language-context"
import { getTranslation } from "@/lib/i18n/translations"
import { mockKycClients } from "@/lib/mock-data"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Search, AlertCircle, CheckCircle, Eye, FileText } from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"

export default function PldKycPage() {
  const { language } = useLanguage()
  const { toast } = useToast()
  const router = useRouter()
  const t = (key: string) => getTranslation(language, key)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  const handleNewClient = () => {
    router.push("/pld-kyc/new")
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

  const getRiskColor = (score: number) => {
    if (score < 30) return "text-green-600"
    if (score < 60) return "text-yellow-600"
    return "text-red-600"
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

  const stats = [
    {
      title: t("totalClients"),
      value: mockKycClients.length,
      icon: FileText,
      color: "bg-blue-500",
    },
    {
      title: t("highRiskClients"),
      value: mockKycClients.filter((c) => c.riskScore >= 60).length,
      icon: AlertCircle,
      color: "bg-red-500",
    },
    {
      title: t("pendingReviews"),
      value: mockKycClients.filter((c) => c.status === "underReview" || c.status === "requiresAction").length,
      icon: AlertCircle,
      color: "bg-yellow-500",
    },
    {
      title: t("complianceRate"),
      value: `${Math.round((mockKycClients.filter((c) => c.status === "approved").length / mockKycClients.length) * 100)}%`,
      icon: CheckCircle,
      color: "bg-green-500",
    },
  ]

  const filteredClients = mockKycClients.filter((client) => {
    const matchesSearch =
      client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.country.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "all" || client.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <div className="p-6">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{t("pldKyc")}</h1>
            <p className="text-muted-foreground">Gestiona el cumplimiento y evaluación de clientes</p>
          </div>
          <Button onClick={handleNewClient} className="bg-primary">
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Cliente
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon
            return (
              <Card key={stat.title}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                      <p className="text-3xl font-bold">{stat.value}</p>
                    </div>
                    <div className={`flex h-12 w-12 items-center justify-center rounded-full ${stat.color}`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <CardTitle>Clientes</CardTitle>
              <div className="flex gap-2">
                <div className="relative flex-1 md:w-64">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder={t("search")}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8"
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder={t("status")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    <SelectItem value="approved">{t("approved")}</SelectItem>
                    <SelectItem value="underReview">{t("underReview")}</SelectItem>
                    <SelectItem value="requiresAction">{t("requiresAction")}</SelectItem>
                    <SelectItem value="suspended">{t("suspended")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="pb-3 text-left text-sm font-medium text-muted-foreground">{t("clientName")}</th>
                    <th className="pb-3 text-left text-sm font-medium text-muted-foreground">{t("clientType")}</th>
                    <th className="pb-3 text-left text-sm font-medium text-muted-foreground">{t("country")}</th>
                    <th className="pb-3 text-left text-sm font-medium text-muted-foreground">{t("riskScore")}</th>
                    <th className="pb-3 text-left text-sm font-medium text-muted-foreground">{t("lastReview")}</th>
                    <th className="pb-3 text-left text-sm font-medium text-muted-foreground">{t("status")}</th>
                    <th className="pb-3 text-left text-sm font-medium text-muted-foreground">{t("actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredClients.map((client) => (
                    <tr key={client.id} className="border-b">
                      <td className="py-4">
                        <div className="flex items-center gap-2">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                            <span className="text-sm font-medium text-primary">{client.name.charAt(0)}</span>
                          </div>
                          <span className="font-medium">{client.name}</span>
                        </div>
                      </td>
                      <td className="py-4">
                        <Badge variant="outline">{t(client.type)}</Badge>
                      </td>
                      <td className="py-4 text-sm">{client.country}</td>
                      <td className="py-4">
                        <div className="flex items-center gap-2">
                          <span className={`text-lg font-bold ${getRiskColor(client.riskScore)}`}>
                            {client.riskScore}
                          </span>
                          <Badge className={getRiskLevelColor(client.riskLevel)}>{t(client.riskLevel)}</Badge>
                        </div>
                      </td>
                      <td className="py-4 text-sm">{client.lastReview}</td>
                      <td className="py-4">
                        <Badge className={getStatusColor(client.status)}>{t(client.status)}</Badge>
                      </td>
                      <td className="py-4">
                        <Link href={`/pld-kyc/${client.id}`}>
                          <Button variant="ghost" size="icon">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
