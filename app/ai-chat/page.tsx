"use client"

import { useLanguage } from "@/lib/i18n/language-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Send, Bot, User, Loader2, Volume2, VolumeX, Sparkles, FileText, Scale, AlertTriangle, CheckCircle2, Plus, MessageSquare, Trash2 } from "lucide-react"
import { useState, useRef, useEffect } from "react"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { AWSLogo } from "@/components/icons/aws-logo"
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

interface Message {
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

interface Conversation {
  _id: string
  title: string
  messages: Message[]
  createdAt: Date
  updatedAt: Date
}

const quickActions = [
  { icon: FileText, label: "Analizar contrato", prompt: "Analiza este contrato y dame un resumen de los puntos clave y posibles riesgos" },
  { icon: Scale, label: "Revisar legalidad", prompt: "¿Cuáles son los aspectos legales que debo considerar en este documento?" },
  { icon: AlertTriangle, label: "Identificar riesgos", prompt: "Identifica los principales riesgos legales en este documento" },
  { icon: CheckCircle2, label: "Verificar cumplimiento", prompt: "Verifica el cumplimiento normativo de este documento" },
]

export default function AIChatPage() {
  const { t } = useLanguage()
  const { toast } = useToast()
  const messagesEndRef = useRef<HTMLDivElement>(null)
  
  // Estados
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [inputMessage, setInputMessage] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState<number | null>(null)
  const [isLoadingConversations, setIsLoadingConversations] = useState(true)
  const [isLoadingMessages, setIsLoadingMessages] = useState(false)
  const [conversationToDelete, setConversationToDelete] = useState<string | null>(null)
  const [showSidebar, setShowSidebar] = useState(true)
  const [isCreatingConversation, setIsCreatingConversation] = useState(false)

  // Cargar conversaciones al montar (solo una vez)
  useEffect(() => {
    let mounted = true
    
    const init = async () => {
      if (mounted) {
        await loadConversations()
      }
    }
    
    init()
    
    return () => {
      mounted = false
    }
  }, [])

  // Auto-scroll al último mensaje
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  // Cargar conversaciones del usuario
  const loadConversations = async () => {
    try {
      setIsLoadingConversations(true)
      const response = await fetch("/api/ai/conversations")
      const data = await response.json()
      
      if (data.success) {
        setConversations(data.conversations)
        
        // Si hay conversaciones, cargar la primera
        if (data.conversations.length > 0) {
          await loadConversation(data.conversations[0]._id)
        } else {
          // Si no hay conversaciones, crear una nueva
          await createNewConversation()
        }
      }
    } catch (error) {
      console.error("Error loading conversations:", error)
      // Si hay error, crear una conversación por defecto
      await createNewConversation()
    } finally {
      setIsLoadingConversations(false)
    }
  }

  // Cargar una conversación específica
  const loadConversation = async (id: string) => {
    // No recargar si ya es la conversación actual
    if (currentConversation?._id === id) return
    
    try {
      setIsLoadingMessages(true)
      // Limpiar estado mientras carga
      setInputMessage("")
      setIsLoading(false)
      
      const response = await fetch(`/api/ai/conversations/${id}`)
      const data = await response.json()
      
      if (data.success) {
        setCurrentConversation(data.conversation)
        setMessages(data.conversation.messages || [])
        
        // Scroll al final después de cargar
        setTimeout(() => {
          messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
        }, 100)
        
        toast({
          title: "Conversación cargada",
          description: `${data.conversation.messages.length} mensajes cargados`,
        })
      }
    } catch (error) {
      console.error("Error loading conversation:", error)
      toast({
        title: "Error",
        description: "No se pudo cargar la conversación",
        variant: "destructive"
      })
    } finally {
      setIsLoadingMessages(false)
    }
  }

  // Crear nueva conversación
  const createNewConversation = async () => {
    // Prevenir múltiples creaciones simultáneas
    if (isCreatingConversation) {
      console.log("Ya se está creando una conversación, ignorando...")
      return
    }
    
    try {
      setIsCreatingConversation(true)
      
      const response = await fetch("/api/ai/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Nueva conversación" })
      })
      
      const data = await response.json()
      
      if (data.success) {
        // Usar callback para agregar a la lista
        setConversations(prevConversations => [data.conversation, ...prevConversations])
        setCurrentConversation(data.conversation)
        setMessages([])
        
        toast({
          title: "Nueva conversación",
          description: "Conversación creada exitosamente"
        })
      }
    } catch (error) {
      console.error("Error creating conversation:", error)
      toast({
        title: "Error",
        description: "No se pudo crear la conversación",
        variant: "destructive"
      })
    } finally {
      setIsCreatingConversation(false)
    }
  }

  // Eliminar conversación
  const deleteConversation = async (id: string) => {
    try {
      const response = await fetch(`/api/ai/conversations/${id}`, {
        method: "DELETE"
      })
      
      if (response.ok) {
        // Usar callback para obtener el estado más reciente
        setConversations(prevConversations => {
          const remaining = prevConversations.filter(c => c._id !== id)
          
          // Si eliminamos la conversación activa
          if (currentConversation?._id === id) {
            if (remaining.length > 0) {
              // Cargar la primera conversación restante
              loadConversation(remaining[0]._id)
            } else {
              // Si no quedan conversaciones, limpiar estado
              setCurrentConversation(null)
              setMessages([])
              // Crear una nueva conversación de forma controlada
              if (!isCreatingConversation) {
                createNewConversation()
              }
            }
          }
          
          return remaining
        })
        
        toast({
          title: "Conversación eliminada",
          description: "La conversación ha sido eliminada"
        })
      }
    } catch (error) {
      console.error("Error deleting conversation:", error)
      toast({
        title: "Error",
        description: "No se pudo eliminar la conversación",
        variant: "destructive"
      })
    } finally {
      setConversationToDelete(null)
    }
  }

  // Guardar conversación
  const saveConversation = async (newMessages: Message[], autoTitle = false) => {
    if (!currentConversation) return

    try {
      let title = currentConversation.title
      
      // Generar título automático si es la primera interacción
      if (autoTitle && newMessages.length === 2 && currentConversation.title === "Nueva conversación") {
        const firstUserMessage = newMessages.find(m => m.role === "user")
        if (firstUserMessage) {
          title = firstUserMessage.content.substring(0, 50) + (firstUserMessage.content.length > 50 ? "..." : "")
        }
      }

      const response = await fetch(`/api/ai/conversations/${currentConversation._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages, title })
      })
      
      const data = await response.json()
      
      if (data.success) {
        setCurrentConversation(data.conversation)
        // Actualizar en la lista usando callback
        setConversations(prevConversations => 
          prevConversations.map(c => 
            c._id === data.conversation._id ? data.conversation : c
          )
        )
      }
    } catch (error) {
      console.error("Error saving conversation:", error)
    }
  }

  // Text-to-Speech usando Web Speech API
  const speakMessage = (text: string, messageId: number) => {
    if ('speechSynthesis' in window) {
      // Si ya está hablando este mensaje, detenerlo
      if (isSpeaking === messageId) {
        window.speechSynthesis.cancel()
        setIsSpeaking(null)
        return
      }
      
      // Cancelar cualquier speech en progreso
      window.speechSynthesis.cancel()
      
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = 'es-MX' // Español de México
      utterance.rate = 0.9 // Velocidad
      utterance.pitch = 1.0 // Tono
      
      utterance.onstart = () => setIsSpeaking(messageId)
      utterance.onend = () => setIsSpeaking(null)
      utterance.onerror = () => setIsSpeaking(null)
      
      window.speechSynthesis.speak(utterance)
    } else {
      toast({
        title: "No soportado",
        description: "Tu navegador no soporta text-to-speech",
        variant: "destructive"
      })
    }
  }

  const handleQuickAction = (prompt: string) => {
    setInputMessage(prompt)
  }

  const handleSendMessage = async (customMessage?: string) => {
    const messageToSend = customMessage || inputMessage
    if (!messageToSend.trim() || isLoading) return

    const userMessage: Message = {
      role: "user",
      content: messageToSend,
      timestamp: new Date(),
    }

    const newMessages = [...messages, userMessage]
    setMessages(newMessages)
    setInputMessage("")
    setIsLoading(true)

    try {
      // Llamar a la API de Bedrock
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [
            ...messages.map(m => ({ role: m.role, content: m.content })),
            { role: "user", content: messageToSend }
          ],
          includeContext: true
        }),
      })

      if (!response.ok) {
        throw new Error("Error al obtener respuesta de IA")
      }

      const data = await response.json()

      const aiResponse: Message = {
        role: "assistant",
        content: data.message,
        timestamp: new Date(),
      }

      const finalMessages = [...newMessages, aiResponse]
      setMessages(finalMessages)
      
      // Guardar conversación
      await saveConversation(finalMessages, newMessages.length === 1)
    } catch (error: any) {
      console.error("Error:", error)
      toast({
        title: "Error",
        description: error.message || "No se pudo obtener respuesta de la IA. Verifica que AWS Bedrock esté configurado.",
        variant: "destructive",
      })

      // Mensaje de error amigable
      const errorMessage: Message = {
        role: "assistant",
        content: "Lo siento, hubo un error al procesar tu solicitud. Por favor, verifica que AWS Bedrock esté configurado correctamente en las variables de entorno.",
        timestamp: new Date(),
      }
      const finalMessages = [...newMessages, errorMessage]
      setMessages(finalMessages)
      await saveConversation(finalMessages)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="h-[calc(100vh-4rem)] flex bg-gradient-to-br from-background via-background to-primary/5">
      {/* Sidebar de conversaciones */}
      <div className={`${showSidebar ? "w-80" : "w-0"} transition-all duration-300 border-r bg-card flex flex-col overflow-hidden`}>
        {showSidebar && (
          <>
            {/* Header del sidebar */}
            <div className="p-4 border-b bg-background/50">
              <Button
                onClick={createNewConversation}
                className="w-full gap-2"
                variant="default"
                disabled={isLoadingConversations || isCreatingConversation}
              >
                {isCreatingConversation ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creando...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    Nueva Conversación
                  </>
                )}
              </Button>
            </div>

            {/* Lista de conversaciones */}
            <ScrollArea className="flex-1 p-2">
              {isLoadingConversations ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : conversations.length === 0 ? (
                <div className="text-center py-8 px-4">
                  <MessageSquare className="h-12 w-12 mx-auto mb-3 text-muted-foreground/50" />
                  <p className="text-sm text-muted-foreground">
                    No hay conversaciones
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Crea una nueva para comenzar
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  {conversations.map((conv) => (
                    <div
                      key={conv._id}
                      className={`group relative flex items-start gap-2 p-3 rounded-lg cursor-pointer transition-all ${
                        currentConversation?._id === conv._id
                          ? "bg-primary/10 border border-primary/20 shadow-sm"
                          : "hover:bg-accent/50"
                      }`}
                      onClick={() => loadConversation(conv._id)}
                    >
                      <MessageSquare className="h-4 w-4 flex-shrink-0 text-muted-foreground mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium line-clamp-2 leading-tight">
                          {conv.title}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {conv.messages.length} mensaje{conv.messages.length !== 1 ? 's' : ''}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0 absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive/10"
                        onClick={(e) => {
                          e.stopPropagation()
                          setConversationToDelete(conv._id)
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5 text-destructive" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </>
        )}
      </div>

      {/* Área principal del chat */}
      <div className="flex-1 flex flex-col">
        {/* Header con gradiente */}
        <div className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="max-w-5xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSidebar(!showSidebar)}
                  title={showSidebar ? "Ocultar conversaciones" : "Mostrar conversaciones"}
                >
                  <MessageSquare className="h-5 w-5" />
                </Button>
              <div className="relative">
                <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full"></div>
                <div className="relative bg-gradient-to-br from-primary to-primary/60 p-2.5 rounded-xl shadow-lg">
                  <Sparkles className="h-5 w-5 text-primary-foreground" />
                </div>
              </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                    {currentConversation?.title || t("aiChat")}
                  </h1>
                  <p className="text-sm text-muted-foreground">Asistente Legal Inteligente</p>
                </div>
              </div>
              <Badge variant="secondary" className="gap-1.5 px-3 py-1">
                <Bot className="h-3.5 w-3.5" />
                IA Legal
              </Badge>
            </div>
          </div>
        </div>

        {/* Área de mensajes */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-5xl mx-auto px-6 py-6">
            {/* Acciones rápidas - solo mostrar si hay pocos mensajes */}
            {messages.length === 0 && (
              <div className="mb-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="text-center mb-6">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                    <Bot className="h-8 w-8 text-primary" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">¡Hola! 👋</h2>
                  <p className="text-muted-foreground">Soy tu asistente legal inteligente. ¿En qué puedo ayudarte hoy?</p>
                </div>
                <p className="text-sm text-muted-foreground mb-4 text-center">Acciones rápidas para comenzar:</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {quickActions.map((action, index) => (
                    <button
                      key={index}
                      onClick={() => handleQuickAction(action.prompt)}
                      className="group flex items-center gap-3 p-4 rounded-xl border border-border bg-card hover:bg-accent hover:border-primary/50 transition-all duration-200 hover:shadow-md hover:scale-[1.02]"
                    >
                      <div className="p-2 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                        <action.icon className="h-4 w-4" />
                      </div>
                      <span className="text-sm font-medium text-left">{action.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Mensajes */}
            <div className="space-y-6">
              {isLoadingMessages ? (
                <div className="flex items-center justify-center py-12">
                  <div className="text-center">
                    <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground">Cargando conversación...</p>
                  </div>
                </div>
              ) : messages.length === 0 ? null : (
                messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex gap-4 animate-in fade-in slide-in-from-bottom-2 duration-300 ${
                    message.role === "user" ? "flex-row-reverse" : "flex-row"
                  }`}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {/* Avatar */}
                  <div className="flex-shrink-0">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-sm ${
                        message.role === "assistant"
                          ? "bg-gradient-to-br from-primary to-primary/80 text-primary-foreground"
                          : "bg-gradient-to-br from-accent to-accent/80"
                      }`}
                    >
                      {message.role === "assistant" ? (
                        <Bot className="h-5 w-5" />
                      ) : (
                        <User className="h-5 w-5" />
                      )}
                    </div>
                  </div>

                  {/* Contenido del mensaje */}
                  <div className={`flex flex-col ${message.role === "user" ? "items-end" : "items-start"} flex-1 max-w-[85%]`}>
                    <div
                      className={`rounded-2xl px-5 py-3 shadow-sm ${
                        message.role === "user"
                          ? "bg-primary text-primary-foreground"
                          : "bg-card border border-border"
                      }`}
                    >
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                    </div>
                    
                    {/* Timestamp y acciones */}
                    <div className="flex items-center gap-2 mt-2 px-1">
                      <span className="text-xs text-muted-foreground">
                        {new Date(message.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                      {message.role === "assistant" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0 hover:bg-accent"
                          onClick={() => speakMessage(message.content, index)}
                        >
                          {isSpeaking === index ? (
                            <VolumeX className="h-3.5 w-3.5" />
                          ) : (
                            <Volume2 className="h-3.5 w-3.5" />
                          )}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
                ))
              )}

              {/* Indicador de carga */}
              {isLoading && (
                <div className="flex gap-4 animate-in fade-in slide-in-from-bottom-2">
                  <div className="flex-shrink-0">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/80 text-primary-foreground shadow-sm">
                      <Bot className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="flex items-center gap-2 bg-card border border-border rounded-2xl px-5 py-3 shadow-sm">
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                    <span className="text-sm text-muted-foreground">Analizando...</span>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>
          </div>
        </div>

        {/* Input area con diseño mejorado */}
        <div className="border-t bg-card/50 backdrop-blur-sm">
          <div className="max-w-5xl mx-auto px-6 py-4">
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <Input
                  placeholder="Escribe tu consulta legal aquí..."
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault()
                      handleSendMessage()
                    }
                  }}
                  disabled={isLoading || !currentConversation}
                  className="h-12 pr-12 rounded-xl border-border focus:border-primary shadow-sm"
                />
                {inputMessage && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <Badge variant="secondary" className="text-xs">
                      {inputMessage.length}
                    </Badge>
                  </div>
                )}
              </div>
              <Button
                onClick={() => handleSendMessage()}
                disabled={isLoading || !inputMessage.trim() || !currentConversation}
                size="lg"
                className="h-12 px-6 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="hidden sm:inline">Pensando</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    <span className="hidden sm:inline">Enviar</span>
                  </>
                )}
              </Button>
            </div>
            <div className="mt-3 flex items-center justify-center gap-2 opacity-60 hover:opacity-100 transition-opacity">
              <span className="text-xs text-muted-foreground">Powered by</span>
              <AWSLogo className="h-3.5 w-auto text-muted-foreground" />
            </div>
          </div>
        </div>
      </div>

      {/* Diálogo de confirmación para eliminar */}
      <AlertDialog open={!!conversationToDelete} onOpenChange={() => setConversationToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar conversación?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. La conversación y todos sus mensajes serán eliminados permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => conversationToDelete && deleteConversation(conversationToDelete)}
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
