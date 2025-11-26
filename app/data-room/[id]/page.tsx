"use client"

import { useParams, useRouter } from "next/navigation"
import { useLanguage } from "@/lib/i18n/language-context"
import { mockDataRooms, mockDocuments } from "@/lib/mock-data"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ChevronLeft, Users, FileText, Upload, Eye, Download } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function DataRoomDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { t } = useLanguage()
  const { toast } = useToast()
  const roomId = params?.id as string

  const room = mockDataRooms.find((r) => r.id === roomId)

  if (!room) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Sala no encontrada</p>
      </div>
    )
  }

  const roomDocuments = mockDocuments.slice(0, 5)

  const mockParticipants = [
    { id: "1", name: "María González", email: "maria@company.com", role: "Admin", access: "Full" },
    { id: "2", name: "Juan Pérez", email: "juan@company.com", role: "Editor", access: "Edit" },
    { id: "3", name: "Carlos Rodríguez", email: "carlos@company.com", role: "Viewer", access: "View Only" },
  ]

  const mockActivity = [
    { id: "1", user: "María González", action: "Subió documento", item: "Contrato.pdf", date: "2024-11-25 10:30" },
    { id: "2", user: "Juan Pérez", action: "Modificó permisos", item: "Carlos Rodríguez", date: "2024-11-24 15:45" },
    { id: "3", user: "Carlos Rodríguez", action: "Descargó documento", item: "Informe.xlsx", date: "2024-11-24 09:20" },
  ]

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "outline"> = {
      open: "default",
      closed: "secondary",
      archived: "outline",
    }
    return (
      <Badge variant={variants[status] || "outline"} className="capitalize">
        {t(status)}
      </Badge>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => router.push("/data-room")} className="mb-4">
          <ChevronLeft className="mr-2 h-4 w-4" />
          {t("backToDataRooms")}
        </Button>

        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">{room.name}</h1>
            <div className="flex items-center gap-2">
              {getStatusBadge(room.status)}
              <Badge variant="outline">{t(room.type)}</Badge>
            </div>
            <p className="text-muted-foreground mt-2">{room.description}</p>
          </div>
          <Button
            onClick={() =>
              toast({
                title: t("uploadDocument"),
                description: "Funcionalidad en desarrollo",
              })
            }
          >
            <Upload className="mr-2 h-4 w-4" />
            {t("uploadDocument")}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t("documents")}</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{room.documentsCount}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t("participants")}</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{room.participantsCount}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t("createdDate")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{room.createdDate}</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="documents" className="space-y-4">
          <TabsList>
            <TabsTrigger value="documents">{t("documents")}</TabsTrigger>
            <TabsTrigger value="participants">{t("participants")}</TabsTrigger>
            <TabsTrigger value="activity">{t("activity")}</TabsTrigger>
          </TabsList>

          <TabsContent value="documents" className="space-y-4">
            <Card>
              <CardContent className="pt-6">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("name")}</TableHead>
                      <TableHead>{t("type")}</TableHead>
                      <TableHead>{t("updateDate")}</TableHead>
                      <TableHead className="text-right">{t("actions")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {roomDocuments.map((doc) => (
                      <TableRow key={doc.id}>
                        <TableCell className="font-medium">{doc.name}</TableCell>
                        <TableCell>{doc.type}</TableCell>
                        <TableCell>{doc.updateDate}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="icon">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon">
                              <Download className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="participants" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{t("participants")}</CardTitle>
                  <Button
                    onClick={() =>
                      toast({
                        title: t("addParticipant"),
                        description: "Funcionalidad en desarrollo",
                      })
                    }
                  >
                    <Users className="mr-2 h-4 w-4" />
                    {t("addParticipant")}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("name")}</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Rol</TableHead>
                      <TableHead>Acceso</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockParticipants.map((participant) => (
                      <TableRow key={participant.id}>
                        <TableCell className="font-medium">{participant.name}</TableCell>
                        <TableCell>{participant.email}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{participant.role}</Badge>
                        </TableCell>
                        <TableCell>{participant.access}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="activity" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>{t("recentActivity")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockActivity.map((item) => (
                    <div key={item.id} className="flex items-start justify-between border-b pb-4">
                      <div>
                        <p className="font-medium">{item.user}</p>
                        <p className="text-sm text-muted-foreground">
                          {item.action}: <span className="font-medium">{item.item}</span>
                        </p>
                      </div>
                      <p className="text-sm text-muted-foreground">{item.date}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
