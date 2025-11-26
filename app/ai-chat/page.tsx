"use client"

import { useLanguage } from "@/lib/i18n/language-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Send, Bot, User } from "lucide-react"
import { useState } from "react"

export default function AIChatPage() {
  const { t } = useLanguage()
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: "assistant" as const,
      content: "Hola, soy tu asistente legal con IA. ¿En qué puedo ayudarte hoy?",
      timestamp: "10:00 AM",
    },
  ])
  const [inputMessage, setInputMessage] = useState("")

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return

    const newMessage = {
      id: messages.length + 1,
      role: "user" as const,
      content: inputMessage,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    }

    setMessages([...messages, newMessage])
    setInputMessage("")

    // Simulate AI response
    setTimeout(() => {
      const aiResponse = {
        id: messages.length + 2,
        role: "assistant" as const,
        content: "Esta es una respuesta simulada. La funcionalidad completa de IA estará disponible próximamente.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      }
      setMessages((prev) => [...prev, aiResponse])
    }, 1000)
  }

  return (
    <div className="p-6 h-[calc(100vh-4rem)]">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground">{t("aiChat")}</h1>
        <p className="text-muted-foreground mt-1">Asistente legal inteligente con IA</p>
      </div>

      <Card className="h-[calc(100%-8rem)] flex flex-col">
        <CardContent className="p-6 flex-1 overflow-y-auto">
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${message.role === "user" ? "flex-row-reverse" : "flex-row"}`}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                    message.role === "assistant" ? "bg-primary text-primary-foreground" : "bg-accent"
                  }`}
                >
                  {message.role === "assistant" ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
                </div>
                <div className={`flex flex-col ${message.role === "user" ? "items-end" : "items-start"} max-w-[80%]`}>
                  <div
                    className={`rounded-lg px-4 py-2 ${
                      message.role === "user" ? "bg-primary text-primary-foreground" : "bg-accent"
                    }`}
                  >
                    <p className="text-sm">{message.content}</p>
                  </div>
                  <span className="text-xs text-muted-foreground mt-1">{message.timestamp}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>

        <div className="border-t border-border p-4">
          <div className="flex gap-2">
            <Input
              placeholder="Escribe tu consulta legal..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault()
                  handleSendMessage()
                }
              }}
              className="flex-1"
            />
            <Button onClick={handleSendMessage} className="gap-2">
              <Send className="h-4 w-4" />
              Enviar
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
