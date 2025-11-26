"use client"

import { useState } from "react"
import { useLanguage } from "@/lib/i18n/language-context"
import { useTheme } from "@/lib/theme-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { signatureProviders, type SignatureProviderConfig } from "@/lib/signature-providers"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CheckCircle2 } from "lucide-react"

export default function SettingsPage() {
  const { t, language, setLanguage } = useLanguage()
  const { theme, setTheme } = useTheme()
  const { toast } = useToast()

  const [providerConfigs, setProviderConfigs] = useState<{ [key: string]: SignatureProviderConfig }>({
    docusign: { provider: "docusign", enabled: false },
    adobesign: { provider: "adobesign", enabled: false },
    hellosign: { provider: "hellosign", enabled: false },
    signaturit: { provider: "signaturit", enabled: false },
    internal: { provider: "internal", enabled: true },
  })

  const handleSaveSettings = () => {
    toast({
      title: "Configuración guardada",
      description: "Tus cambios se han guardado exitosamente",
    })
  }

  const updateProviderConfig = (providerId: string, field: string, value: any) => {
    setProviderConfigs((prev) => ({
      ...prev,
      [providerId]: {
        ...prev[providerId],
        [field]: value,
      },
    }))
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground">{t("settings")}</h1>
        <p className="text-muted-foreground mt-1">Gestiona las preferencias de tu aplicación</p>
      </div>

      <Tabs defaultValue="general" className="max-w-4xl">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="appearance">Apariencia</TabsTrigger>
          <TabsTrigger value="signatures">Firmas Digitales</TabsTrigger>
          <TabsTrigger value="notifications">Notificaciones</TabsTrigger>
          <TabsTrigger value="security">Seguridad</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6 mt-6">
          {/* Language Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Idioma y Región</CardTitle>
              <CardDescription>Configura el idioma y formatos de visualización</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="language">Idioma de la aplicación</Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger id="language">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="es">Español</SelectItem>
                    <SelectItem value="en">English</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="timezone">Zona horaria</Label>
                <Select defaultValue="america-mexico">
                  <SelectTrigger id="timezone">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="america-mexico">América/Ciudad de México (GMT-6)</SelectItem>
                    <SelectItem value="america-ny">América/Nueva York (GMT-5)</SelectItem>
                    <SelectItem value="europe-madrid">Europa/Madrid (GMT+1)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Profile Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Perfil de usuario</CardTitle>
              <CardDescription>Información de tu cuenta</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nombre completo</Label>
                <Input id="name" defaultValue="Usuario Demo" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Correo electrónico</Label>
                <Input id="email" type="email" defaultValue="usuario@legalhub.com" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="company">Empresa</Label>
                <Input id="company" defaultValue="LegalHub Inc." />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Appearance Settings */}
        <TabsContent value="appearance" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Tema de Color</CardTitle>
              <CardDescription>Personaliza el esquema de colores de la interfaz</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                {/* Tema Verde */}
                <button
                  onClick={() => setTheme("green")}
                  className={`relative flex flex-col items-center gap-3 rounded-lg border-2 p-4 transition-all hover:border-primary ${
                    theme === "green" ? "border-primary bg-primary/5" : "border-border"
                  }`}
                >
                  {theme === "green" && <CheckCircle2 className="absolute top-2 right-2 h-5 w-5 text-primary" />}
                  <div className="flex gap-2">
                    <div className="h-12 w-12 rounded-lg" style={{ backgroundColor: "oklch(0.52 0.15 150)" }} />
                    <div className="h-12 w-12 rounded-lg" style={{ backgroundColor: "oklch(0.68 0.18 145)" }} />
                  </div>
                  <span className="font-medium">Verde</span>
                </button>

                {/* Tema Azul */}
                <button
                  onClick={() => setTheme("blue")}
                  className={`relative flex flex-col items-center gap-3 rounded-lg border-2 p-4 transition-all hover:border-primary ${
                    theme === "blue" ? "border-primary bg-primary/5" : "border-border"
                  }`}
                >
                  {theme === "blue" && <CheckCircle2 className="absolute top-2 right-2 h-5 w-5 text-primary" />}
                  <div className="flex gap-2">
                    <div className="h-12 w-12 rounded-lg" style={{ backgroundColor: "oklch(0.5 0.18 240)" }} />
                    <div className="h-12 w-12 rounded-lg" style={{ backgroundColor: "oklch(0.65 0.2 250)" }} />
                  </div>
                  <span className="font-medium">Azul</span>
                </button>

                {/* Tema Rojo */}
                <button
                  onClick={() => setTheme("red")}
                  className={`relative flex flex-col items-center gap-3 rounded-lg border-2 p-4 transition-all hover:border-primary ${
                    theme === "red" ? "border-primary bg-primary/5" : "border-border"
                  }`}
                >
                  {theme === "red" && <CheckCircle2 className="absolute top-2 right-2 h-5 w-5 text-primary" />}
                  <div className="flex gap-2">
                    <div className="h-12 w-12 rounded-lg" style={{ backgroundColor: "oklch(0.55 0.22 25)" }} />
                    <div className="h-12 w-12 rounded-lg" style={{ backgroundColor: "oklch(0.65 0.24 20)" }} />
                  </div>
                  <span className="font-medium">Rojo</span>
                </button>

                {/* Tema Amarillo */}
                <button
                  onClick={() => setTheme("yellow")}
                  className={`relative flex flex-col items-center gap-3 rounded-lg border-2 p-4 transition-all hover:border-primary ${
                    theme === "yellow" ? "border-primary bg-primary/5" : "border-border"
                  }`}
                >
                  {theme === "yellow" && <CheckCircle2 className="absolute top-2 right-2 h-5 w-5 text-primary" />}
                  <div className="flex gap-2">
                    <div className="h-12 w-12 rounded-lg" style={{ backgroundColor: "oklch(0.7 0.15 90)" }} />
                    <div className="h-12 w-12 rounded-lg" style={{ backgroundColor: "oklch(0.8 0.18 95)" }} />
                  </div>
                  <span className="font-medium">Amarillo</span>
                </button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="signatures" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Proveedores de Firma Digital</CardTitle>
              <CardDescription>Configura las integraciones con servicios de firma electrónica externos</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {signatureProviders
                .filter((p) => p.id !== "internal")
                .map((provider) => (
                  <div key={provider.id} className="space-y-4 rounded-lg border p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{provider.logo.startsWith("http") ? "📄" : provider.logo}</span>
                        <div>
                          <h3 className="font-semibold">{provider.name}</h3>
                          <p className="text-sm text-muted-foreground">{provider.description}</p>
                        </div>
                      </div>
                      <Switch
                        checked={providerConfigs[provider.id]?.enabled || false}
                        onCheckedChange={(checked) => updateProviderConfig(provider.id, "enabled", checked)}
                      />
                    </div>

                    {providerConfigs[provider.id]?.enabled && (
                      <div className="space-y-3 border-t pt-4">
                        {provider.requiresClientId && (
                          <div className="space-y-2">
                            <Label htmlFor={`${provider.id}-client-id`}>Client ID</Label>
                            <Input
                              id={`${provider.id}-client-id`}
                              placeholder="Ingresa tu Client ID"
                              value={providerConfigs[provider.id]?.clientId || ""}
                              onChange={(e) => updateProviderConfig(provider.id, "clientId", e.target.value)}
                            />
                          </div>
                        )}

                        {provider.requiresSecret && (
                          <div className="space-y-2">
                            <Label htmlFor={`${provider.id}-secret`}>Client Secret</Label>
                            <Input
                              id={`${provider.id}-secret`}
                              type="password"
                              placeholder="Ingresa tu Client Secret"
                              value={providerConfigs[provider.id]?.clientSecret || ""}
                              onChange={(e) => updateProviderConfig(provider.id, "clientSecret", e.target.value)}
                            />
                          </div>
                        )}

                        {provider.requiresApiKey && (
                          <div className="space-y-2">
                            <Label htmlFor={`${provider.id}-api-key`}>API Key</Label>
                            <Input
                              id={`${provider.id}-api-key`}
                              type="password"
                              placeholder="Ingresa tu API Key"
                              value={providerConfigs[provider.id]?.apiKey || ""}
                              onChange={(e) => updateProviderConfig(provider.id, "apiKey", e.target.value)}
                            />
                          </div>
                        )}

                        {provider.id === "docusign" && (
                          <div className="space-y-2">
                            <Label htmlFor="docusign-account-id">Account ID</Label>
                            <Input
                              id="docusign-account-id"
                              placeholder="Ingresa tu Account ID"
                              value={providerConfigs.docusign?.accountId || ""}
                              onChange={(e) => updateProviderConfig("docusign", "accountId", e.target.value)}
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6 mt-6">
          {/* Notification Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Notificaciones</CardTitle>
              <CardDescription>Gestiona cómo recibes actualizaciones</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Notificaciones de correo</Label>
                  <p className="text-sm text-muted-foreground">Recibe actualizaciones por email</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Alertas de vencimiento</Label>
                  <p className="text-sm text-muted-foreground">Notificaciones cuando un contrato está por vencer</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Recordatorios de firma</Label>
                  <p className="text-sm text-muted-foreground">Recordatorios de documentos pendientes de firma</p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6 mt-6">
          {/* Security Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Seguridad</CardTitle>
              <CardDescription>Administra tu contraseña y autenticación</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Autenticación de dos factores</Label>
                  <p className="text-sm text-muted-foreground">Añade una capa extra de seguridad</p>
                </div>
                <Switch />
              </div>
              <div>
                <Button variant="outline">Cambiar contraseña</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Save Button */}
      <div className="flex justify-end mt-6 max-w-4xl">
        <Button onClick={handleSaveSettings} size="lg">
          Guardar cambios
        </Button>
      </div>
    </div>
  )
}
