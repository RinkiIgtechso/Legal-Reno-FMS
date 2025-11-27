# Cambios para Implementar Equipo en Licitaciones

## Estados a agregar después de `const fileInputRef = useRef<HTMLInputElement>(null)`:

```typescript
// Estados para el equipo
const [teamMembers, setTeamMembers] = useState<TeamMember[]>([])
const [isAddMemberDialogOpen, setIsAddMemberDialogOpen] = useState(false)
const [availableUsers, setAvailableUsers] = useState<any[]>([])
const [selectedUserId, setSelectedUserId] = useState("")
const [memberRole, setMemberRole] = useState("")
const [loadingUsers, setLoadingUsers] = useState(false)
```

## Funciones a agregar antes de `if (loading)`:

```typescript
// Cargar usuarios disponibles
const fetchAvailableUsers = async () => {
  try {
    setLoadingUsers(true)
    const response = await fetch("/api/users")
    const data = await response.json()

    if (data.success) {
      // Filtrar usuarios que no están en el equipo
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

// Agregar miembro al equipo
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

// Eliminar miembro del equipo
const handleRemoveMember = async (userId: string) => {
  if (!confirm("¿Estás seguro de eliminar este miembro del equipo?")) return

  try {
    const response = await fetch(
      `/api/tenders/${params.id}/team?tenderId=${params.id}&userId=${userId}`,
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
  }
}

// Actualizar rol de miembro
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
```

## Actualizar useEffect para cargar equipo:

Agregar después de `fetchTender()` en el useEffect:
```typescript
if (tender?.team) {
  setTeamMembers(tender.team)
}
```

## Reemplazar el TabsContent de team con:

```typescript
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
              className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-accent/50 transition-colors"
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
                  onClick={() => handleRemoveMember(member.userId)}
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
```

## Imports adicionales necesarios:

Ya están todos los imports necesarios en el archivo.

## Resumen de cambios:

1. ✅ Agregar interfaz `TeamMember`
2. ✅ Agregar estados para el equipo
3. ✅ Agregar funciones para gestionar equipo
4. ✅ Reemplazar TabsContent de team con versión funcional
5. ✅ Agregar diálogo para agregar miembros
6. ✅ Agregar funcionalidad para eliminar miembros
7. ✅ Agregar funcionalidad para actualizar roles
