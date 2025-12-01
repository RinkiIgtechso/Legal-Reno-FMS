"use client"

import { useState, useEffect } from "react"
import { useLanguage } from "@/lib/i18n/language-context"
import { getTranslation } from "@/lib/i18n/translations"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Search, AlertCircle, CheckCircle, Eye, FileText, Loader2, Edit, Trash2 } from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import { Pagination } from "@/components/ui/pagination"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface KycClient {
  _id: string
  clientName: string
  clientType: "individual" | "company"
  rfc?: string
  email?: string
  phone?: string
  status: "pending" | "in-review" | "approved" | "rejected"
  riskLevel: "low" | "medium" | "high"
  createdAt: string
  updatedAt: string
}

export default function PldKycPage() {
  const { language } = useLanguage()
  const { toast } = useToast()
  const router = useRouter()
  const t = (key: string) => getTranslation(language, key)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [clients, setClients] = useState<KycClient[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10
  const [clientToDelete, setClientToDelete] = useState<string | null>(null)

  useEffect(() => {
    loadClients()
  }, [])

  const loadClients = async () => {
    try {
      setIsLoading(true)
      const response = await fetch("/api/kyc")
      const data = await response.json()
      
      if (data.success) {
        setClients(data.clients)
      } else {
        toast({
          title: "Error",
          description: "No se pudieron cargar los clientes",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error loading clients:", error)
      toast({
        title: "Error",
        description: "Error al cargar los clientes",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleNewClient = () => {
    router.push("/pld-kyc/new")
  }

  const confirmDelete = async () => {
    if (!clientToDelete) return

    try {
      const response = await fetch(`/api/kyc/${clientToDelete}`, {
        method: "DELETE",
      })

      if (response.ok) {
        toast({
          title: "Cliente eliminado",
          description: "El cliente ha sido eliminado exitosamente",
        })
        loadClients()
      } else {
        const data = await response.json()
        toast({
          title: "Error",
          description: data.error || "No se pudo eliminar el cliente",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error deleting client:", error)
      toast({
        title: "Error",
        description: "Error al eliminar el cliente",
        variant: "destructive",
      })
    } finally {
      setClientToDelete(null)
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
      value: clients.length,
      icon: FileText,
      color: "bg-blue-500",
    },
    {
      title: "Clientes Alto Riesgo",
      value: clients.filter((c) => c.riskLevel === "high").length,
      icon: AlertCircle,
      color: "bg-red-500",
    },
    {
      title: "Revisiones Pendientes",
      value: clients.filter((c) => c.status === "in-review" || c.status === "pending").length,
      icon: AlertCircle,
      color: "bg-yellow-500",
    },
    {
      title: "Tasa de Cumplimiento",
      value: clients.length > 0 
        ? `${Math.round((clients.filter((c) => c.status === "approved").length / clients.length) * 100)}%`
        : "0%",
      icon: CheckCircle,
      color: "bg-green-500",
    },
  ]

  const filteredClients = clients.filter((client) => {
    const matchesSearch =
      client.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (client.email && client.email.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (client.rfc && client.rfc.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesStatus = statusFilter === "all" || client.status === statusFilter
    return matchesSearch && matchesStatus
  })

  // Paginación
  const totalPages = Math.ceil(filteredClients.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedClients = filteredClients.slice(startIndex, endIndex)

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, statusFilter])

  return (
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
                  <SelectValue placeholder="Estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="pending">Pendiente</SelectItem>
                  <SelectItem value="in-review">En Revisión</SelectItem>
                  <SelectItem value="approved">Aprobado</SelectItem>
                  <SelectItem value="rejected">Rechazado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : filteredClients.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
              <p className="text-muted-foreground">No hay clientes registrados</p>
              <Button onClick={handleNewClient} className="mt-4">
                <Plus className="mr-2 h-4 w-4" />
                Crear primer cliente
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Cliente</th>
                    <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Tipo</th>
                    <th className="pb-3 text-left text-sm font-medium text-muted-foreground">RFC</th>
                    <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Nivel de Riesgo</th>
                    <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Última Actualización</th>
                    <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Estado</th>
                    <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedClients.map((client) => (
                    <tr key={client._id} className="border-b hover:bg-accent/50 transition-colors">
                      <td className="py-4">
                        <div className="flex items-center gap-2">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                            <span className="text-sm font-medium text-primary">{client.clientName.charAt(0)}</span>
                          </div>
                          <div>
                            <p className="font-medium">{client.clientName}</p>
                            {client.email && (
                              <p className="text-xs text-muted-foreground">{client.email}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-4">
                        <Badge variant="outline">
                          {client.clientType === "individual" ? "Persona Física" : "Persona Moral"}
                        </Badge>
                      </td>
                      <td className="py-4 text-sm">{client.rfc || "N/A"}</td>
                      <td className="py-4">
                        <Badge className={getRiskLevelColor(client.riskLevel)}>
                          {client.riskLevel === "low" ? "Bajo" : client.riskLevel === "medium" ? "Medio" : "Alto"}
                        </Badge>
                      </td>
                      <td className="py-4 text-sm">
                        {new Date(client.updatedAt).toLocaleDateString("es-MX")}
                      </td>
                      <td className="py-4">
                        <Badge className={getStatusColor(client.status)}>
                          {client.status === "pending" ? "Pendiente" : 
                           client.status === "in-review" ? "En Revisión" :
                           client.status === "approved" ? "Aprobado" : "Rechazado"}
                        </Badge>
                      </td>
                      <td className="py-4">
                        <div className="flex items-center gap-2">
                          <Link href={`/pld-kyc/${client._id}`}>
                            <Button variant="ghost" size="icon" title="Ver detalles">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Link href={`/pld-kyc/${client._id}/edit`}>
                            <Button variant="ghost" size="icon" title="Editar">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setClientToDelete(client._id)}
                            className="text-destructive hover:text-destructive hover:bg-destructive/10"
                            title="Eliminar"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {filteredClients.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredClients.length}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
            />
          )}
        </CardContent>
      </Card>

      {/* Diálogo de confirmación de eliminación */}
      <AlertDialog open={!!clientToDelete} onOpenChange={() => setClientToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar cliente?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. El cliente y toda su información serán eliminados permanentemente del sistema.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
