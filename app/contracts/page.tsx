"use client"

import { useLanguage } from "@/lib/i18n/language-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Search, Eye, Edit, FileText, Loader2, Trash2 } from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import { useEffect, useState } from "react"
import { useAuth } from "@/hooks/use-auth"
import { Pagination } from "@/components/ui/pagination"

interface Contract {
  _id: string
  name: string
  client: string
  type: string
  amount: number
  currency: string
  startDate: string
  endDate: string
  status: string
  riskLevel: string
  description?: string
}

export default function ContractsPage() {
  const { t } = useLanguage()
  const { toast } = useToast()
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  
  const [contracts, setContracts] = useState<Contract[]>([])
  const [loading, setLoading] = useState(true)
  const [searchInput, setSearchInput] = useState("")
  const [filters, setFilters] = useState({
    search: "",
    status: "all",
    type: "all",
    riskLevel: "all",
  })
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  // Cargar contratos
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      fetchContracts()
    }
  }, [authLoading, isAuthenticated, filters])

  const fetchContracts = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      
      if (filters.status !== "all") params.append("status", filters.status)
      if (filters.type !== "all") params.append("type", filters.type)
      if (filters.riskLevel !== "all") params.append("riskLevel", filters.riskLevel)
      if (filters.search) params.append("search", filters.search)

      const response = await fetch(`/api/contracts?${params.toString()}`)
      const data = await response.json()

      if (data.success) {
        setContracts(data.contracts)
      } else {
        toast({
          title: "Error",
          description: data.error || "Error al cargar contratos",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Error al conectar con el servidor",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("¿Estás seguro de eliminar este contrato?")) return

    try {
      const response = await fetch(`/api/contracts/${id}`, {
        method: "DELETE",
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: "Éxito",
          description: "Contrato eliminado correctamente",
        })
        fetchContracts()
      } else {
        toast({
          title: "Error",
          description: data.error || "Error al eliminar contrato",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Error al conectar con el servidor",
        variant: "destructive",
      })
    }
  }

  // Paginación
  const totalPages = Math.ceil(contracts.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedContracts = contracts.slice(startIndex, endIndex)

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [filters])

  if (authLoading || loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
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
          <div className="grid gap-4 md:grid-cols-5">
            <div className="md:col-span-2 space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Buscar</label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder={t("search")} 
                    className="pl-9"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        setFilters({ ...filters, search: searchInput })
                      }
                    }}
                  />
                </div>
                <Button 
                  variant="secondary"
                  onClick={() => setFilters({ ...filters, search: searchInput })}
                >
                  <Search className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Estado</label>
              <Select value={filters.status} onValueChange={(value) => setFilters({ ...filters, status: value })}>
                <SelectTrigger>
                  <SelectValue placeholder={t("status")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="active">{t("active")}</SelectItem>
                  <SelectItem value="draft">{t("draft")}</SelectItem>
                  <SelectItem value="expired">{t("expired")}</SelectItem>
                  <SelectItem value="terminated">Terminado</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Nivel de Riesgo</label>
              <Select value={filters.riskLevel} onValueChange={(value) => setFilters({ ...filters, riskLevel: value })}>
                <SelectTrigger>
                  <SelectValue placeholder={t("riskLevel")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="low">{t("low")}</SelectItem>
                  <SelectItem value="medium">{t("medium")}</SelectItem>
                  <SelectItem value="high">{t("high")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Tipo</label>
              <Select value={filters.type} onValueChange={(value) => setFilters({ ...filters, type: value })}>
                <SelectTrigger>
                  <SelectValue placeholder={t("type")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="services">{t("services")}</SelectItem>
                  <SelectItem value="nda">{t("nda")}</SelectItem>
                  <SelectItem value="lease">{t("lease")}</SelectItem>
                  <SelectItem value="purchase">{t("purchase")}</SelectItem>
                  <SelectItem value="partnership">{t("partnership")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contracts Table */}
      <Card>
        <CardHeader>
          <CardTitle>{t("contracts")}</CardTitle>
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
                  <th className="text-left p-3 font-medium text-sm text-muted-foreground">{t("endDate")}</th>
                  <th className="text-left p-3 font-medium text-sm text-muted-foreground">{t("status")}</th>
                  <th className="text-left p-3 font-medium text-sm text-muted-foreground">{t("riskLevel")}</th>
                  <th className="text-left p-3 font-medium text-sm text-muted-foreground">{t("actions")}</th>
                </tr>
              </thead>
              <tbody>
                {contracts.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-muted-foreground">
                      No se encontraron contratos. Crea tu primer contrato.
                    </td>
                  </tr>
                ) : (
                  paginatedContracts.map((contract) => (
                    <tr key={contract._id} className="border-b border-border hover:bg-accent/50 transition-colors">
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-primary" />
                          <span className="font-medium">{contract.name}</span>
                        </div>
                      </td>
                      <td className="p-3 text-sm">{contract.client}</td>
                      <td className="p-3 text-sm capitalize">{t(contract.type)}</td>
                      <td className="p-3 text-sm">
                        {contract.currency} {contract.amount.toLocaleString()}
                      </td>
                      <td className="p-3 text-sm">
                        {new Date(contract.endDate).toLocaleDateString("es-MX")}
                      </td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${
                            contract.status === "active"
                              ? "bg-success/10 text-success"
                              : contract.status === "draft"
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
                          <Link href={`/contracts/${contract._id}`}>
                            <Button size="sm" variant="ghost" title={t("view")}>
                              <Eye className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Link href={`/contracts/${contract._id}/edit`}>
                            <Button size="sm" variant="ghost" title={t("edit")}>
                              <Edit className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            title={t("delete")}
                            onClick={() => handleDelete(contract._id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {contracts.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={contracts.length}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
            />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
