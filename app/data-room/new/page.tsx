"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useLanguage } from "@/lib/i18n/language-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { ArrowLeft, X, Users, Shield } from "lucide-react"
import Link from "next/link"

export default function NewDataRoomPage() {
  const router = useRouter()
  const { t } = useLanguage()
  const { toast } = useToast()

  const [formData, setFormData] = useState({
    name: "",
    type: "",
    description: "",
    status: "open",
  })

  const [participants, setParticipants] = useState<Array<{ email: string; role: string; permissions: string[] }>>([])
  const [newParticipant, setNewParticipant] = useState({ email: "", role: "viewer", permissions: [] as string[] })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name || !formData.type) {
      toast({
        title: "Error",
        description: "Por favor completa los campos requeridos",
        variant: "destructive",
      })
      return
    }

    // Aquí se enviaría la información al backend
    toast({
      title: "Sala de Datos Creada",
      description: `La sala "${formData.name}" ha sido creada exitosamente`,
    })

    router.push("/data-room")
  }

  const addParticipant = () => {
    if (!newParticipant.email) {
      toast({
        title: "Error",
        description: "El email es requerido",
        variant: "destructive",
      })
      return
    }

    setParticipants([...participants, { ...newParticipant }])
    setNewParticipant({ email: "", role: "viewer", permissions: [] })
  }

  const removeParticipant = (index: number) => {
    setParticipants(participants.filter((_, i) => i !== index))
  }

  const togglePermission = (permission: string) => {
    setNewParticipant((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(permission)
        ? prev.permissions.filter((p) => p !== permission)
        : [...prev.permissions, permission],
    }))
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/data-room">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-foreground">{t("newRoom")}</h1>
          <p className="text-muted-foreground">Crea un nuevo espacio seguro para compartir documentos</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Información Básica</CardTitle>
            <CardDescription>Configura los detalles principales de la sala de datos</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nombre de la Sala *</Label>
              <Input
                id="name"
                placeholder="Ej: Due Diligence - Proyecto Alpha"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Tipo de Sala *</Label>
              <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona el tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="clientRoom">Sala de Cliente</SelectItem>
                  <SelectItem value="auditRoom">Sala de Auditoría</SelectItem>
                  <SelectItem value="projectRoom">Sala de Proyecto</SelectItem>
                  <SelectItem value="dueDiggenceRoom">Due Diligence</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descripción</Label>
              <Textarea
                id="description"
                placeholder="Describe el propósito de esta sala de datos"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={4}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Estado</Label>
              <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="open">Abierta</SelectItem>
                  <SelectItem value="closed">Cerrada</SelectItem>
                  <SelectItem value="archived">Archivada</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Participantes
            </CardTitle>
            <CardDescription>Agrega usuarios y define sus permisos de acceso</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="participantEmail">Email del Participante</Label>
                <Input
                  id="participantEmail"
                  type="email"
                  placeholder="usuario@ejemplo.com"
                  value={newParticipant.email}
                  onChange={(e) => setNewParticipant({ ...newParticipant, email: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="participantRole">Rol</Label>
                <Select
                  value={newParticipant.role}
                  onValueChange={(value) => setNewParticipant({ ...newParticipant, role: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Administrador</SelectItem>
                    <SelectItem value="editor">Editor</SelectItem>
                    <SelectItem value="viewer">Visualizador</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Permisos
              </Label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {["view", "download", "upload", "delete", "share", "comment"].map((permission) => (
                  <label key={permission} className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newParticipant.permissions.includes(permission)}
                      onChange={() => togglePermission(permission)}
                      className="rounded border-gray-300"
                    />
                    {permission.charAt(0).toUpperCase() + permission.slice(1)}
                  </label>
                ))}
              </div>
            </div>

            <Button type="button" onClick={addParticipant} variant="outline" className="w-full bg-transparent">
              Agregar Participante
            </Button>

            {participants.length > 0 && (
              <div className="space-y-2">
                <Label>Participantes Agregados</Label>
                <div className="space-y-2">
                  {participants.map((participant, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div className="space-y-1">
                        <p className="font-medium">{participant.email}</p>
                        <p className="text-sm text-muted-foreground">
                          {participant.role} • {participant.permissions.join(", ") || "Sin permisos"}
                        </p>
                      </div>
                      <Button type="button" variant="ghost" size="icon" onClick={() => removeParticipant(index)}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={() => router.push("/data-room")}>
            Cancelar
          </Button>
          <Button type="submit" className="bg-primary hover:bg-primary/90">
            Crear Sala de Datos
          </Button>
        </div>
      </form>
    </div>
  )
}
