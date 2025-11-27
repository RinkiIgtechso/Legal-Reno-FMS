# Chat IA con Historial de Conversaciones

## 📋 Descripción

Sistema de chat con IA que guarda el historial de conversaciones estilo WhatsApp, permitiendo a los usuarios mantener múltiples conversaciones organizadas y acceder a ellas en cualquier momento.

## ✨ Características Implementadas

### 1. **Historial Persistente**
- Conversaciones guardadas en MongoDB
- Cada usuario tiene sus propias conversaciones
- Mensajes almacenados con timestamps
- Actualización automática al enviar mensajes

### 2. **Sidebar de Conversaciones**
- Lista de todas las conversaciones del usuario
- Ordenadas por fecha de actualización (más reciente primero)
- Muestra título y número de mensajes
- Diseño responsive (colapsable en móvil)

### 3. **Gestión de Conversaciones**
- ✅ Crear nueva conversación
- ✅ Cargar conversación existente
- ✅ Eliminar conversación (con confirmación)
- ✅ Título automático basado en primer mensaje
- ✅ Contador de mensajes por conversación

### 4. **Interfaz Mejorada**
- Diseño estilo WhatsApp/Telegram
- Sidebar con scroll independiente
- Conversación activa destacada
- Botón de eliminar visible al hover
- Animaciones suaves

### 5. **Experiencia de Usuario**
- Auto-scroll al último mensaje
- Indicador de carga mientras piensa
- Text-to-speech en mensajes del asistente
- Acciones rápidas para comenzar
- Timestamps en cada mensaje

## 🗄️ Estructura de Datos

### Schema: AIConversation

```typescript
interface AIConversation {
  _id: ObjectId
  userId: ObjectId
  title: string
  messages: {
    role: "user" | "assistant"
    content: string
    timestamp: Date
  }[]
  createdAt: Date
  updatedAt: Date
}
```

## 🔌 APIs Implementadas

### GET /api/ai/conversations
Obtiene todas las conversaciones del usuario autenticado.

**Response:**
```json
{
  "success": true,
  "conversations": [
    {
      "_id": "...",
      "userId": "...",
      "title": "Análisis de contrato...",
      "messages": [...],
      "createdAt": "2025-11-27T...",
      "updatedAt": "2025-11-27T..."
    }
  ]
}
```

### POST /api/ai/conversations
Crea una nueva conversación.

**Request:**
```json
{
  "title": "Nueva conversación"
}
```

**Response:**
```json
{
  "success": true,
  "conversation": {
    "_id": "...",
    "title": "Nueva conversación",
    "messages": [],
    ...
  }
}
```

### GET /api/ai/conversations/[id]
Obtiene una conversación específica.

**Response:**
```json
{
  "success": true,
  "conversation": {
    "_id": "...",
    "messages": [
      {
        "role": "user",
        "content": "...",
        "timestamp": "2025-11-27T..."
      }
    ],
    ...
  }
}
```

### PUT /api/ai/conversations/[id]
Actualiza una conversación (agregar mensajes o cambiar título).

**Request:**
```json
{
  "messages": [...],
  "title": "Nuevo título"
}
```

### DELETE /api/ai/conversations/[id]
Elimina una conversación.

**Response:**
```json
{
  "success": true,
  "message": "Conversación eliminada"
}
```

## 💻 Componentes

### Sidebar de Conversaciones
```tsx
<div className="w-80 border-r bg-card/30">
  {/* Header con botón "Nueva Conversación" */}
  {/* Lista scrolleable de conversaciones */}
  {/* Cada item muestra título, contador y botón eliminar */}
</div>
```

### Área Principal del Chat
```tsx
<div className="flex-1 flex flex-col">
  {/* Header con título de conversación */}
  {/* Área de mensajes con scroll */}
  {/* Input para nuevo mensaje */}
</div>
```

## 🎨 Diseño

### Colores y Estilos
- **Conversación activa**: `bg-primary/10 border border-primary/20`
- **Hover**: `hover:bg-accent`
- **Mensajes usuario**: `bg-primary text-primary-foreground`
- **Mensajes asistente**: `bg-card border border-border`

### Animaciones
- Fade-in al cargar mensajes
- Slide-in desde abajo
- Transiciones suaves en hover
- Loader animado mientras piensa

## 🔄 Flujo de Uso

### 1. Inicio
```
Usuario accede → Cargar conversaciones → 
Si hay conversaciones → Cargar la más reciente
Si no hay → Crear nueva automáticamente
```

### 2. Enviar Mensaje
```
Usuario escribe → Click "Enviar" →
Agregar mensaje usuario → Llamar API IA →
Recibir respuesta → Agregar mensaje asistente →
Guardar conversación en BD → Actualizar UI
```

### 3. Cambiar Conversación
```
Click en conversación → Cargar mensajes →
Actualizar UI → Listo para chatear
```

### 4. Nueva Conversación
```
Click "Nueva Conversación" → Crear en BD →
Agregar a lista → Seleccionar automáticamente →
Mostrar pantalla vacía con acciones rápidas
```

### 5. Eliminar Conversación
```
Click botón eliminar → Mostrar confirmación →
Confirmar → Eliminar de BD → Actualizar lista →
Si era la activa → Cargar otra o crear nueva
```

## 📱 Responsive Design

### Desktop (>1024px)
- Sidebar siempre visible (280px)
- Chat ocupa el resto del espacio
- Acciones rápidas en grid 2 columnas

### Tablet (768px - 1024px)
- Sidebar colapsable
- Botón toggle en header
- Grid adaptativo

### Mobile (<768px)
- Sidebar overlay
- Botón hamburguesa
- Acciones rápidas en 1 columna
- Texto "Enviar" oculto (solo icono)

## 🚀 Características Avanzadas

### Título Automático
Al enviar el primer mensaje, el título se genera automáticamente:
```typescript
if (messages.length === 2 && title === "Nueva conversación") {
  title = firstUserMessage.substring(0, 50) + "..."
}
```

### Text-to-Speech
Cada mensaje del asistente tiene un botón para escucharlo:
```typescript
const speakMessage = (text: string, messageId: number) => {
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'es-MX'
  window.speechSynthesis.speak(utterance)
}
```

### Acciones Rápidas
Botones predefinidos para consultas comunes:
- Analizar contrato
- Revisar legalidad
- Identificar riesgos
- Verificar cumplimiento

## 🔒 Seguridad

### Autenticación
- Todas las APIs requieren sesión activa
- Verificación de usuario en cada request
- Solo se pueden acceder a conversaciones propias

### Validaciones
- Usuario debe estar autenticado
- Conversación debe pertenecer al usuario
- Mensajes no pueden estar vacíos
- IDs deben ser ObjectId válidos

## 📊 Índices de Base de Datos

```javascript
// Recomendado para optimizar consultas
db.ai_conversations.createIndex({ userId: 1, updatedAt: -1 })
db.ai_conversations.createIndex({ userId: 1, createdAt: -1 })
```

## 🐛 Manejo de Errores

### Errores Comunes
1. **No hay conversación activa**: Se crea una automáticamente
2. **Error al cargar**: Toast con mensaje de error
3. **Error al guardar**: Se muestra pero no bloquea el chat
4. **Error de IA**: Mensaje de error amigable en el chat

### Recuperación
- Si falla cargar conversaciones → Crear nueva
- Si falla guardar → Continuar en memoria
- Si falla eliminar → Mostrar error, mantener en lista
- Si falla IA → Mostrar mensaje de error en chat

## 💡 Mejoras Futuras

### Funcionalidades Pendientes
- [ ] Buscar en conversaciones
- [ ] Filtrar por fecha
- [ ] Exportar conversación a PDF
- [ ] Compartir conversación
- [ ] Editar título manualmente
- [ ] Archivar conversaciones
- [ ] Favoritos/destacados
- [ ] Etiquetas/categorías
- [ ] Búsqueda semántica en mensajes
- [ ] Resumen automático de conversación larga

### Optimizaciones
- [ ] Paginación de conversaciones
- [ ] Lazy loading de mensajes antiguos
- [ ] Cache de conversaciones recientes
- [ ] Compresión de mensajes largos
- [ ] Índices de búsqueda full-text

## 📝 Ejemplo de Uso

```typescript
// Crear nueva conversación
const newConv = await fetch("/api/ai/conversations", {
  method: "POST",
  body: JSON.stringify({ title: "Mi consulta legal" })
})

// Enviar mensaje y guardar
const messages = [
  { role: "user", content: "Hola", timestamp: new Date() },
  { role: "assistant", content: "¿En qué puedo ayudarte?", timestamp: new Date() }
]

await fetch(`/api/ai/conversations/${convId}`, {
  method: "PUT",
  body: JSON.stringify({ messages })
})

// Eliminar conversación
await fetch(`/api/ai/conversations/${convId}`, {
  method: "DELETE"
})
```

## ✅ Testing

### Casos de Prueba
1. ✅ Crear primera conversación automáticamente
2. ✅ Enviar mensaje y guardar
3. ✅ Cambiar entre conversaciones
4. ✅ Eliminar conversación activa
5. ✅ Eliminar última conversación (crea nueva)
6. ✅ Título automático en primer mensaje
7. ✅ Text-to-speech funciona
8. ✅ Responsive en móvil

---

**Fecha de implementación**: 27 de noviembre de 2025
**Versión**: 1.0
**Estado**: ✅ Completado y funcional
