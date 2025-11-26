"use client"

import { useLanguage } from "@/lib/i18n/language-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Search, Eye, Edit, FileText } from "lucide-react"
import { mockContracts } from "@/lib/mock-data"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"

export default function ContractsPage() {
  const { t } = useLanguage()
  const { toast } = useToast()

  const handleNewContract = () => {
    toast({
      title: "Nuevo Contrato",
      description: "Funcionalidad en desarrollo - próximamente podrás crear nuevos contratos",
    })
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">{t("contracts")}</h1>
          <p className="text-muted-foreground mt-1">Gestiona y visualiza todos tus contratos</p>
        </div>
        <Link href="/contracts/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            {t("newContract")}
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="grid gap-4 md:grid-cols-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder={t("search")} className="pl-9" />
            </div>
            <Select>
              <SelectTrigger>
                <SelectValue placeholder={t("status")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="active">{t("active")}</SelectItem>
                <SelectItem value="draft">{t("draft")}</SelectItem>
                <SelectItem value="expired">{t("expired")}</SelectItem>
              </SelectContent>
            </Select>
            <Select>
              <SelectTrigger>
                <SelectValue placeholder="Nivel de Riesgo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="low">{t("low")}</SelectItem>
                <SelectItem value="medium">{t("medium")}</SelectItem>
                <SelectItem value="high">{t("high")}</SelectItem>
              </SelectContent>
            </Select>
            <Select>
              <SelectTrigger>
                <SelectValue placeholder={t("type")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="services">Servicios</SelectItem>
                <SelectItem value="nda">NDA</SelectItem>
                <SelectItem value="lease">Arrendamiento</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Contracts Table */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Contratos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-3 font-medium text-sm text-muted-foreground">{t("name")}</th>
                  <th className="text-left p-3 font-medium text-sm text-muted-foreground">{t("client")}</th>
                  <th className="text-left p-3 font-medium text-sm text-muted-foreground">{t("type")}</th>
                  <th className="text-left p-3 font-medium text-sm text-muted-foreground">{t("amount")}</th>
                  <th className="text-left p-3 font-medium text-sm text-muted-foreground">Vencimiento</th>
                  <th className="text-left p-3 font-medium text-sm text-muted-foreground">{t("status")}</th>
                  <th className="text-left p-3 font-medium text-sm text-muted-foreground">Riesgo</th>
                  <th className="text-left p-3 font-medium text-sm text-muted-foreground">{t("actions")}</th>
                </tr>
              </thead>
              <tbody>
                {mockContracts.map((contract) => (
                  <tr key={contract.id} className="border-b border-border hover:bg-accent/50 transition-colors">
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-primary" />
                        <span className="font-medium">{contract.name}</span>
                      </div>
                    </td>
                    <td className="p-3 text-sm">{contract.client}</td>
                    <td className="p-3 text-sm">{contract.type}</td>
                    <td className="p-3 text-sm">
                      {contract.currency} {contract.amount.toLocaleString()}
                    </td>
                    <td className="p-3 text-sm">{contract.endDate}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          contract.status === "active"
                            ? "bg-success/10 text-success"
                            : contract.status === "renewalDue"
                              ? "bg-warning/10 text-warning"
                              : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {t(contract.status)}
                      </span>
                    </td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          contract.riskLevel === "low"
                            ? "bg-success/10 text-success"
                            : contract.riskLevel === "medium"
                              ? "bg-warning/10 text-warning"
                              : "bg-destructive/10 text-destructive"
                        }`}
                      >
                        {t(contract.riskLevel)}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <Link href={`/contracts/${contract.id}`}>
                          <Button size="sm" variant="ghost">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button size="sm" variant="ghost">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
