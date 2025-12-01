"use client"

import { useLanguage } from "@/lib/i18n/language-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Search, Filter, Eye, Calendar, DollarSign, Building2, TrendingUp, Loader2, Edit, Trash2 } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/hooks/use-auth"
import { Pagination } from "@/components/ui/pagination"

interface Tender {
  _id: string
  title: string
  entity: string
  reference: string
  description: string
  amount: number
  currency: string
  deadline: string
  status: string
}

export default function TendersPage() {
  const { t } = useLanguage()
  const { toast } = useToast()
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  
  const [tenders, setTenders] = useState<Tender[]>([])
  const [loading, setLoading] = useState(true)
  const [searchInput, setSearchInput] = useState("")
  const [filters, setFilters] = useState({
    search: "",
    status: "all",
    priority: "all",
  })
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      fetchTenders()
    }
  }, [authLoading, isAuthenticated, filters])

  const fetchTenders = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      
      if (filters.status !== "all") params.append("status", filters.status)
      if (filters.search) params.append("search", filters.search)

      const response = await fetch(`/api/tenders?${params.toString()}`)
      const data = await response.json()

      if (data.success) {
        setTenders(data.tenders)
      } else {
        toast({
          title: "Error",
          description: data.error || "Error al cargar licitaciones",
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
    if (!confirm("¿Estás seguro de eliminar esta licitación?")) return

    try {
      const response = await fetch(`/api/tenders/${id}`, {
        method: "DELETE",
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: "Éxito",
          description: "Licitación eliminada correctamente",
        })
        fetchTenders()
      } else {
        toast({
          title: "Error",
          description: data.error || "Error al eliminar licitación",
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
  const totalPages = Math.ceil(tenders.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedTenders = tenders.slice(startIndex, endIndex)

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [filters])

  const stats = [
    { label: t("activeTenders"), value: tenders.filter(t => t.status === "open").length.toString(), icon: TrendingUp, color: "text-primary" },
    { label: t("totalValue"), value: `$${(tenders.reduce((sum, t) => sum + t.amount, 0) / 1000000).toFixed(1)}M`, icon: DollarSign, color: "text-success" },
    { label: t("averageCompetitors"), value: "4.2", icon: Building2, color: "text-info" },
    { label: t("winRate"), value: "68%", icon: TrendingUp, color: "text-warning" },
  ]

  if (authLoading || loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">{t("tenders")}</h1>
            <p className="text-muted-foreground mt-1">{t("manageTenders")}</p>
          </div>
          <Link href="/tenders/new">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              {t("newTender")}
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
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

      {/* Filters */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            {t("filters")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="md:col-span-2 space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Buscar</label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder={t("searchTenders")} 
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
                <SelectItem value="all">{t("all")}</SelectItem>
                <SelectItem value="open">Abierta</SelectItem>
                <SelectItem value="in-progress">En Progreso</SelectItem>
                <SelectItem value="submitted">{t("submitted")}</SelectItem>
                <SelectItem value="awarded">{t("awarded")}</SelectItem>
              </SelectContent>
            </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Prioridad</label>
              <Select value={filters.priority} onValueChange={(value) => setFilters({ ...filters, priority: value })}>
                <SelectTrigger>
                <SelectValue placeholder={t("priority")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("all")}</SelectItem>
                <SelectItem value="high">{t("high")}</SelectItem>
                <SelectItem value="medium">{t("medium")}</SelectItem>
                <SelectItem value="low">{t("low")}</SelectItem>
              </SelectContent>
            </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tenders List */}
      <Card>
        <CardHeader>
          <CardTitle>{t("allTenders")}</CardTitle>
        </CardHeader>
        <CardContent>
          {tenders.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Building2 className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium mb-2">No hay licitaciones</p>
              <p className="text-sm mb-4">Crea tu primera licitación para comenzar</p>
              <Link href="/tenders/new">
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  {t("newTender")}
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {paginatedTenders.map((tender) => (
                <div
                  key={tender._id}
                  className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-accent/50 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-semibold text-lg">{tender.title}</h3>
                        <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Building2 className="h-4 w-4" />
                            {tender.entity}
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {t("deadline")}: {new Date(tender.deadline).toLocaleDateString("es-MX")}
                          </div>
                          <div className="flex items-center gap-1">
                            <DollarSign className="h-4 w-4" />
                            {tender.currency} {tender.amount.toLocaleString()}
                          </div>
                        </div>
                      </div>
                      <Badge
                        variant={
                          tender.status === "open"
                            ? "default"
                            : tender.status === "submitted"
                              ? "secondary"
                              : "outline"
                        }
                      >
                        {tender.status === "open" ? "Abierta" : tender.status === "in-progress" ? "En Progreso" : t(tender.status)}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">{tender.description}</p>
                  </div>
                  <div className="ml-4 flex items-center gap-2">
                    <Link href={`/tenders/${tender._id}`}>
                      <Button size="sm" variant="outline">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Link href={`/tenders/${tender._id}/edit`}>
                      <Button size="sm" variant="outline">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="text-destructive hover:text-destructive"
                      onClick={() => handleDelete(tender._id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
          {tenders.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={tenders.length}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
            />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
