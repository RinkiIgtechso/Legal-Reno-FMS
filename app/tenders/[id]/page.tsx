"use client"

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
  Plus,
  Loader2,
  Trash2,
  Eye,
  Upload,
  X,
} from "lucide-react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import { useEffect, useState, useRef } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { TenderFormReadonly } from "@/components/tenders/tender-form-readonly"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface TenderDocument {
  name: string
  type: string
  url: string
  uploadedAt: string
  uploadedBy: string
  status: "pending" | "approved" | "rejected"
}

interface TeamMember {
  userId: string
  name: string
  email: string
  role: string
  addedAt: string
  addedBy: string
}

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
  requirements?: string[]
  documents?: TenderDocument[]
  team?: TeamMember[]
  createdAt: string
  updatedAt: string
  
  // Nuevos campos mejorados
  tenderType?: string
  tenderObject?: string
  publicationDate?: string
  clarificationMeetingDate?: string
  proposalSubmissionDate?: string
  awardDate?: string
  participationRequirements?: string[]
  evaluationCriteria?: Array<{
    criterion: string
    weight?: number
    description?: string
  }>
  executionDeadline?: string
  deliveryDeadline?: string
  technicalRequirements?: string[]
  legalRequirements?: string[]
  financialRequirements?: string[]
  guaranteeAmount?: number
  guaranteeType?: string
}

export default function TenderDetailsPage() {
  const { t } = useLanguage()
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const [tender, setTender] = useState<Tender | null>(null)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [selectedDocument, setSelectedDocument] = useState<TenderDocument | null>(null)
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false)
  const [documentType, setDocumentType] = useState("technical")
  const [activeTab, setActiveTab] = useState("overview")
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Estados para el equipo
  const [isAddMemberDialogOpen, setIsAddMemberDialogOpen] = useState(false)
  const [isRemoveMemberDialogOpen, setIsRemoveMemberDialogOpen] = useState(false)
  const [memberToRemove, setMemberToRemove] = useState<TeamMember | null>(null)
  const [availableUsers, setAvailableUsers] = useState<any[]>([])
  const [selectedUserId, setSelectedUserId] = useState("")
  const [memberRole, setMemberRole] = useState("")
  const [loadingUsers, setLoadingUsers] = useState(false)
  const [removingMember, setRemovingMember] = useState(false)

  useEffect(() => {
    if (params.id) {
      fetchTender()
    }
  }, [params.id])

  const fetchTender = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/tenders/${params.id}`)
      const data = await response.json()

      if (data.success) {
        setTender(data.tender)
      } else {
        toast({
          title: "Error",
          description: data.error || "Error al cargar licitación",
          variant: "destructive",
        })
        router.push("/tenders")
      }
    } catch (error) {
      console.error("Fetch error:", error)
      toast({
        title: "Error",
        description: "Error al conectar con el servidor",
        variant: "destructive",
      })
      router.push("/tenders")
    } finally {
      setLoading(false)
    }
  }

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      setUploading(true)
      const formData = new FormData()
      formData.append("file", file)
      formData.append("type", documentType)

      const response = await fetch(`/api/tenders/${params.id}/documents`, {
        method: "POST",
        body: formData,
      })

      const data = await response.json()

      if (data.success) {
        // Mensaje base
        let description = "Documento subido correctamente"
        
        // Si se extrajeron campos adicionales
        if (data.fieldsUpdated && data.fieldsUpdated > 0) {
          description = `Documento subido y ${data.fieldsUpdated} campo(s) actualizado(s) automáticamente con IA`
        }
        
        toast({
          title: "Éxito",
          description,
        })
        setIsUploadDialogOpen(false)
        fetchTender() // Recargar datos para mostrar campos actualizados
      } else {
        toast({
          title: "Error",
          description: data.error || "Error al subir documento",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Upload error:", error)
      toast({
        title: "Error",
        description: "Error al subir documento",
        variant: "destructive",
      })
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const handleDeleteDocument = async (documentUrl: string) => {
    if (!confirm("¿Estás seguro de eliminar este documento?")) return

    try {
      const response = await fetch(
        `/api/tenders/${params.id}/documents?tenderId=${params.id}&documentUrl=${encodeURIComponent(documentUrl)}`,
        {
          method: "DELETE",
        }
      )

      const data = await response.json()

      if (data.success) {
        toast({
          title: "Éxito",
          description: "Documento eliminado correctamente",
        })
        fetchTender()
        setSelectedDocument(null)
      } else {
        toast({
          title: "Error",
          description: data.error || "Error al eliminar documento",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Delete error:", error)
      toast({
        title: "Error",
        description: "Error al eliminar documento",
        variant: "destructive",
      })
    }
  }

  const handleUpdateDocumentStatus = async (
    documentUrl: string,
    status: "pending" | "approved" | "rejected"
  ) => {
    try {
      const response = await fetch(`/api/tenders/${params.id}/documents`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          tenderId: params.id,
          documentUrl,
          status,
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: "Éxito",
          description: "Estado actualizado correctamente",
        })
        fetchTender()
      } else {
        toast({
          title: "Error",
          description: data.error || "Error al actualizar estado",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Update error:", error)
      toast({
        title: "Error",
        description: "Error al actualizar estado",
        variant: "destructive",
      })
    }
  }

  const handleDownload = () => {
    if (!tender) return

    const tenderInfo = `
LICITACIÓN: ${tender.title}
Referencia: ${tender.reference}
Estado: ${tender.status}
Entidad: ${tender.entity}
Fecha Límite: ${new Date(tender.deadline).toLocaleDateString("es-MX")}
Valor Estimado: ${tender.currency} ${tender.amount.toLocaleString()}

DESCRIPCIÓN:
${tender.description}

REQUISITOS:
${tender.requirements?.map(r => `- ${r}`).join("\n") || "No especificados"}
    `.trim()

    const blob = new Blob([tenderInfo], { type: "text/plain" })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `licitacion-${tender.reference}.txt`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)

    toast({
      title: t("download"),
      description: `Descargando información de ${tender.title}`,
    })
  }

  const getDocumentTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      technical: "Propuesta Técnica",
      financial: "Propuesta Económica",
      legal: "Documentación Legal",
      certification: "Certificaciones",
      general: "General",
    }
    return types[type] || type
  }

  // Funciones para gestionar el equipo
  const fetchAvailableUsers = async () => {
    try {
      setLoadingUsers(true)
      const response = await fetch("/api/users")
      const data = await response.json()

      if (data.success) {
        const currentTeamUserIds = tender?.team?.map(m => m.userId) || []
        const available = data.users.filter(
          (u: any) => !currentTeamUserIds.includes(u._id)
        )
        setAvailableUsers(available)
      }
    } catch (error) {
      console.error("Error fetching users:", error)
    } finally {
      setLoadingUsers(false)
    }
  }

  const handleAddMember = async () => {
    if (!selectedUserId || !memberRole) {
      toast({
        title: "Error",
        description: "Selecciona un usuario y un rol",
        variant: "destructive",
      })
      return
    }

    try {
      const response = await fetch(`/api/tenders/${params.id}/team`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: selectedUserId,
          role: memberRole,
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: "Éxito",
          description: "Miembro agregado al equipo",
        })
        setIsAddMemberDialogOpen(false)
        setSelectedUserId("")
        setMemberRole("")
        fetchTender()
      } else {
        toast({
          title: "Error",
          description: data.error || "Error al agregar miembro",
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

  const openRemoveMemberDialog = (member: TeamMember) => {
    setMemberToRemove(member)
    setIsRemoveMemberDialogOpen(true)
  }

  const handleRemoveMember = async () => {
    if (!memberToRemove) return

    try {
      setRemovingMember(true)
      const response = await fetch(
        `/api/tenders/${params.id}/team?tenderId=${params.id}&userId=${memberToRemove.userId}`,
        {
          method: "DELETE",
        }
      )

      const data = await response.json()

      if (data.success) {
        toast({
          title: "Éxito",
          description: "Miembro eliminado del equipo",
        })
        setIsRemoveMemberDialogOpen(false)
        setMemberToRemove(null)
        fetchTender()
      } else {
        toast({
          title: "Error",
          description: data.error || "Error al eliminar miembro",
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
      setRemovingMember(false)
    }
  }

  const handleUpdateMemberRole = async (userId: string, newRole: string) => {
    try {
      const response = await fetch(`/api/tenders/${params.id}/team`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenderId: params.id,
          userId,
          role: newRole,
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: "Éxito",
          description: "Rol actualizado",
        })
        fetchTender()
      } else {
        toast({
          title: "Error",
          description: data.error || "Error al actualizar rol",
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

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!tender) {
    return null
  }

  return (
    <div className="space-y-6">
      <div>
        <Link href="/tenders">
          <Button variant="ghost" className="mb-4 gap-2">
            <ArrowLeft className="h-4 w-4" />
            {t("backToTenders")}
          </Button>
        </Link>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold text-foreground">{tender.title}</h1>
              <Badge
                variant={
                  tender.status === "open"
                    ? "default"
                    : tender.status === "submitted"
                      ? "secondary"
                      : "outline"
                }
              >
                {tender.status === "open" ? "Abierta" : t(tender.status)}
              </Badge>
            </div>
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4" />
                {tender.entity}
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                {t("deadline")}: {new Date(tender.deadline).toLocaleDateString("es-MX")}
              </div>
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                {tender.currency} {tender.amount.toLocaleString()}
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Link href={`/tenders/${tender._id}/edit`}>
              <Button variant="outline">
                <Edit className="h-4 w-4 mr-2" />
                {t("edit")}
              </Button>
            </Link>
            <Button variant="outline" onClick={handleDownload}>
              <Download className="h-4 w-4 mr-2" />
              {t("download")}
            </Button>
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">{t("overview")}</TabsTrigger>
          <TabsTrigger value="details">Detalles Completos</TabsTrigger>
          <TabsTrigger value="documents">
            {t("documents")}
            {tender.documents && tender.documents.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {tender.documents.length}
              </Badge>
            )}
          </TabsTrigger>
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
                  <p className="font-medium">{tender.reference}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t("status")}</p>
                  <p className="font-medium capitalize">{tender.status === "open" ? "Abierta" : t(tender.status)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t("estimatedValue")}</p>
                  <p className="font-medium">{tender.currency} {tender.amount.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t("deadline")}</p>
                  <p className="font-medium">{new Date(tender.deadline).toLocaleDateString("es-MX", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle className="text-base">{t("description")}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground leading-relaxed">{tender.description}</p>
                {tender.requirements && tender.requirements.length > 0 && (
                  <div className="mt-4 p-4 bg-accent/50 rounded-lg">
                    <h4 className="font-medium mb-2">{t("requirements")}</h4>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      {tender.requirements.map((req, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                          {req}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="details">
          <TenderFormReadonly tender={tender} />
        </TabsContent>

        <TabsContent value="documents">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{t("documents")}</CardTitle>
                <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-primary">
                      <Plus className="mr-2 h-4 w-4" />
                      Agregar documento
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Subir nuevo documento</DialogTitle>
                      <DialogDescription>
                        Selecciona el tipo de documento y el archivo a subir
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Tipo de documento</label>
                        <Select value={documentType} onValueChange={setDocumentType}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="technical">Propuesta Técnica</SelectItem>
                            <SelectItem value="financial">Propuesta Económica</SelectItem>
                            <SelectItem value="legal">Documentación Legal</SelectItem>
                            <SelectItem value="certification">Certificaciones</SelectItem>
                            <SelectItem value="general">General</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Archivo</label>
                        <input
                          ref={fileInputRef}
                          type="file"
                          onChange={handleFileUpload}
                          disabled={uploading}
                          className="w-full"
                          accept=".pdf,.doc,.docx,.xls,.xlsx,.zip"
                        />
                      </div>
                      {uploading && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Subiendo documento...
                        </div>
                      )}
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 lg:grid-cols-3">
                <div className="lg:col-span-2">
                  {!tender.documents || tender.documents.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center border rounded-lg">
                      <FileText className="h-12 w-12 text-muted-foreground mb-3" />
                      <p className="text-sm font-medium mb-1">No hay documentos</p>
                      <p className="text-xs text-muted-foreground mb-4">
                        Sube tu primer documento para comenzar
                      </p>
                      <Button
                        variant="outline"
                        onClick={() => setIsUploadDialogOpen(true)}
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        Subir documento
                      </Button>
                    </div>
                  ) : (
                    <div className="rounded-lg border">
                      <table className="w-full">
                        <thead className="border-b bg-muted/50">
                          <tr>
                            <th className="p-3 text-left text-sm font-medium">Documento</th>
                            <th className="p-3 text-left text-sm font-medium">Fecha</th>
                            <th className="p-3 text-left text-sm font-medium">Acciones</th>
                            <th className="p-3 text-left text-sm font-medium">Estado</th>
                          </tr>
                        </thead>
                        <tbody>
                          {tender.documents.map((doc, index) => (
                            <tr
                              key={index}
                              className={`border-b hover:bg-muted/30 cursor-pointer ${
                                selectedDocument?.url === doc.url ? "bg-muted/50" : ""
                              }`}
                              onClick={() => setSelectedDocument(doc)}
                            >
                              <td className="p-3">
                                <div>
                                  <p className="font-medium text-sm">{doc.name}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {getDocumentTypeLabel(doc.type)}
                                  </p>
                                </div>
                              </td>
                              <td className="p-3 text-sm">
                                {new Date(doc.uploadedAt).toLocaleDateString("es-MX")}
                              </td>
                              <td className="p-3">
                                <div className="flex gap-1">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      window.open(doc.url, "_blank")
                                    }}
                                  >
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      const link = document.createElement("a")
                                      link.href = doc.url
                                      link.download = doc.name
                                      link.click()
                                    }}
                                  >
                                    <Download className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-destructive"
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      handleDeleteDocument(doc.url)
                                    }}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </td>
                              <td className="p-3">
                                <Select
                                  value={doc.status}
                                  onValueChange={(value) =>
                                    handleUpdateDocumentStatus(
                                      doc.url,
                                      value as "pending" | "approved" | "rejected"
                                    )
                                  }
                                >
                                  <SelectTrigger className="w-32">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="pending">Pendiente</SelectItem>
                                    <SelectItem value="approved">Aprobado</SelectItem>
                                    <SelectItem value="rejected">Rechazado</SelectItem>
                                  </SelectContent>
                                </Select>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-1">
                  <div className="rounded-lg border bg-card p-4 sticky top-6">
                    <h3 className="mb-4 font-semibold text-sm">Previsualización</h3>
                    {selectedDocument ? (
                      <div className="space-y-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p className="font-medium text-sm mb-1">{selectedDocument.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {getDocumentTypeLabel(selectedDocument.type)}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => setSelectedDocument(null)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="space-y-2 text-xs">
                          <div>
                            <p className="text-muted-foreground">Subido por:</p>
                            <p className="font-medium">{selectedDocument.uploadedBy}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Fecha:</p>
                            <p className="font-medium">
                              {new Date(selectedDocument.uploadedAt).toLocaleDateString("es-MX", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Estado:</p>
                            <Badge
                              variant={
                                selectedDocument.status === "approved"
                                  ? "default"
                                  : selectedDocument.status === "rejected"
                                    ? "destructive"
                                    : "secondary"
                              }
                              className="mt-1"
                            >
                              {selectedDocument.status === "pending"
                                ? "Pendiente"
                                : selectedDocument.status === "approved"
                                  ? "Aprobado"
                                  : "Rechazado"}
                            </Badge>
                          </div>
                        </div>
                        <div className="pt-4 border-t space-y-2">
                          <Button
                            className="w-full"
                            size="sm"
                            onClick={() => window.open(selectedDocument.url, "_blank")}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            Ver documento
                          </Button>
                          <Button
                            variant="outline"
                            className="w-full"
                            size="sm"
                            onClick={() => {
                              const link = document.createElement("a")
                              link.href = selectedDocument.url
                              link.download = selectedDocument.name
                              link.click()
                            }}
                          >
                            <Download className="h-4 w-4 mr-2" />
                            Descargar
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex min-h-[400px] items-center justify-center rounded-lg border-2 border-dashed bg-muted/20 p-6">
                        <div className="text-center">
                          <FileText className="mx-auto mb-3 h-16 w-16 text-muted-foreground" />
                          <p className="text-sm font-medium text-foreground mb-1">
                            Vista previa del documento
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Selecciona un documento para ver su información
                          </p>
                        </div>
                      </div>
                    )}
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
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  {t("team")}
                </CardTitle>
                <Dialog open={isAddMemberDialogOpen} onOpenChange={(open) => {
                  setIsAddMemberDialogOpen(open)
                  if (open) fetchAvailableUsers()
                }}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="mr-2 h-4 w-4" />
                      Agregar Miembro
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Agregar Miembro al Equipo</DialogTitle>
                      <DialogDescription>
                        Selecciona un usuario y asigna un rol
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Usuario</label>
                        {loadingUsers ? (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Cargando usuarios...
                          </div>
                        ) : (
                          <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecciona un usuario" />
                            </SelectTrigger>
                            <SelectContent>
                              {availableUsers.map((user) => (
                                <SelectItem key={user._id} value={user._id}>
                                  {user.name} ({user.email})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Rol en el Proyecto</label>
                        <Select value={memberRole} onValueChange={setMemberRole}>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona un rol" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Project Manager">Project Manager</SelectItem>
                            <SelectItem value="Technical Lead">Technical Lead</SelectItem>
                            <SelectItem value="Legal Advisor">Legal Advisor</SelectItem>
                            <SelectItem value="Financial Analyst">Financial Analyst</SelectItem>
                            <SelectItem value="Team Member">Team Member</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setIsAddMemberDialogOpen(false)}>
                        Cancelar
                      </Button>
                      <Button onClick={handleAddMember}>
                        Agregar
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {!tender?.team || tender.team.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center border rounded-lg">
                  <Users className="h-12 w-12 text-muted-foreground mb-3" />
                  <p className="text-sm font-medium mb-1">No hay miembros en el equipo</p>
                  <p className="text-xs text-muted-foreground mb-4">
                    Agrega miembros para colaborar en esta licitación
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsAddMemberDialogOpen(true)
                      fetchAvailableUsers()
                    }}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Agregar Primer Miembro
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {tender.team.map((member) => (
                    <div
                      key={member.userId}
                      className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/30 transition-colors"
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
                        <p className="text-xs text-muted-foreground">{member.email}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Select
                          value={member.role}
                          onValueChange={(value) => handleUpdateMemberRole(member.userId, value)}
                        >
                          <SelectTrigger className="w-40">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Project Manager">Project Manager</SelectItem>
                            <SelectItem value="Technical Lead">Technical Lead</SelectItem>
                            <SelectItem value="Legal Advisor">Legal Advisor</SelectItem>
                            <SelectItem value="Financial Analyst">Financial Analyst</SelectItem>
                            <SelectItem value="Team Member">Team Member</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() => openRemoveMemberDialog(member)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Alert Dialog para eliminar miembro */}
      <AlertDialog open={isRemoveMemberDialogOpen} onOpenChange={setIsRemoveMemberDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar miembro del equipo?</AlertDialogTitle>
            <AlertDialogDescription>
              {memberToRemove && (
                <>
                  Estás a punto de eliminar a <strong>{memberToRemove.name}</strong> ({memberToRemove.email}) del equipo.
                  <br /><br />
                  Esta acción no se puede deshacer. El miembro perderá acceso a esta licitación.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={removingMember}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault()
                handleRemoveMember()
              }}
              disabled={removingMember}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {removingMember ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Eliminando...
                </>
              ) : (
                "Eliminar Miembro"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
