# ✅ Sistema de Notificaciones Implementado

## 🔔 Descripción General

Se ha implementado un sistema completo de notificaciones en tiempo real que alerta a los usuarios sobre eventos importantes relacionados con licitaciones y contratos.

## 📋 Características Implementadas

### 1. Tipos de Notificaciones

- **tender_deadline** - Licitación próxima a vencer (3 días antes)
- **tender_created** - Nueva licitación creada
- **contract_created** - Nuevo contrato creado
- **contract_expiring** - Contrato próximo a expirar (30 días antes)
- **team_added** - Miembro agregado a equipo de licitación
- **document_uploaded** - Documento subido a licitación/contrato

### 2. Base de Datos

#### Schema de Notificaciones
```typescript
interface Notification {
  _id: ObjectId
  userId: ObjectId
  type: "tender_deadline" | "tender_created" | "contract_created" | "contract_expiring" | "team_added" | "document_uploaded"
  title: string
  message: string
  relatedId?: ObjectId // ID de la licitación o contrato relacionado
  relatedType?: "tender" | "contract"
  read: boolean
  createdAt: Date
}
```

### 3. Archivos Creados

#### Backend
- `lib/notifications.ts` - Servicio de notificaciones
- `app/api/notifications/route.ts` - API para listar y marcar todas como leídas
- `app/api/notifications/[id]/route.ts` - API para marcar/eliminar notificación individual
- `app/api/notifications/unread-count/route.ts` - API para obtener contador de no leídas
- `app/api/cron/check-deadlines/route.ts` - Endpoint para verificaciones periódicas

#### Frontend
- `components/notifications-dropdown.tsx` - Componente dropdown de notificaciones
- `components/layout/topbar.tsx` - Actualizado con dropdown de notificaciones

#### Configuración
- `vercel.json` - Configuración de cron jobs para Vercel
- `lib/db/schema.ts` - Actualizado con schema de notificaciones

## 🔧 Funcionalidades del Sistema

### Creación Automática de Notificaciones

#### Al Crear Licitación
```typescript
// En app/api/tenders/route.ts
await createNotification({
  userId: session.user.id,
  type: "tender_created",
  title: "Nueva licitación creada",
  message: `Se ha creado la licitación "${title}" con fecha límite ${deadline}`,
  relatedId: tenderId,
  relatedType: "tender",
})
```

#### Al Crear Contrato
```typescript
// En app/api/contracts/route.ts
await createNotification({
  userId: session.user.id,
  type: "contract_created",
  title: "Nuevo contrato creado",
  message: `Se ha creado el contrato "${name}" con ${client}`,
  relatedId: contractId,
  relatedType: "contract",
})
```

### Verificaciones Periódicas

#### Licitaciones Próximas a Vencer
```typescript
// Ejecuta diariamente a las 9:00 AM
await notifyUpcomingDeadlines()
// Notifica sobre licitaciones que vencen en los próximos 3 días
```

#### Contratos Próximos a Expirar
```typescript
// Ejecuta diariamente a las 9:00 AM
await notifyExpiringContracts()
// Notifica sobre contratos que expiran en los próximos 30 días
```

## 🎨 Interfaz de Usuario

### Dropdown de Notificaciones

```
┌─────────────────────────────────────────────────────────┐
│ 🔔 Notificaciones              [✓ Marcar todas]        │
├─────────────────────────────────────────────────────────┤
│ ⏰ Licitación próxima a vencer: Proyecto ABC      🗑️   │
│    La licitación vence en 2 días                       │
│    Hace 1h                                    ●        │
├─────────────────────────────────────────────────────────┤
│ 📋 Nueva licitación creada: Proyecto XYZ         🗑️   │
│    Se ha creado una nueva licitación                   │
│    Hace 3h                                             │
├─────────────────────────────────────────────────────────┤
│ 📄 Nuevo contrato creado: Servicios IT           🗑️   │
│    Contrato con Cliente ABC                            │
│    Hace 1d                                             │
└─────────────────────────────────────────────────────────┘
```

### Características del Dropdown

- **Badge con contador** - Muestra número de notificaciones no leídas
- **Indicador visual** - Punto azul en notificaciones no leídas
- **Formato de tiempo** - "Hace 1h", "Hace 2d", etc.
- **Iconos por tipo** - Cada tipo de notificación tiene su emoji
- **Navegación directa** - Click en notificación navega al recurso
- **Acciones rápidas** - Marcar todas como leídas, eliminar individual
- **Scroll infinito** - Hasta 50 notificaciones más recientes

## 📡 APIs Disponibles

### GET /api/notifications
Obtiene todas las notificaciones del usuario (últimas 50)

**Response:**
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "userId": "507f1f77bcf86cd799439012",
    "type": "tender_deadline",
    "title": "Licitación próxima a vencer",
    "message": "La licitación vence en 2 días",
    "relatedId": "507f1f77bcf86cd799439013",
    "relatedType": "tender",
    "read": false,
    "createdAt": "2025-11-27T10:00:00Z"
  }
]
```

### PUT /api/notifications
Marca todas las notificaciones como leídas

**Response:**
```json
{
  "success": true
}
```

### GET /api/notifications/unread-count
Obtiene el contador de notificaciones no leídas

**Response:**
```json
{
  "count": 5
}
```

### PUT /api/notifications/[id]
Marca una notificación específica como leída

**Response:**
```json
{
  "success": true
}
```

### DELETE /api/notifications/[id]
Elimina una notificación específica

**Response:**
```json
{
  "success": true
}
```

### GET /api/cron/check-deadlines
Ejecuta verificaciones periódicas (requiere autorización)

**Headers:**
```
Authorization: Bearer your-secret-key
```

**Response:**
```json
{
  "success": true,
  "tendersNotified": 3,
  "contractsNotified": 2,
  "timestamp": "2025-11-27T09:00:00Z"
}
```

## ⚙️ Configuración

### Variables de Entorno

Agregar a `.env`:
```bash
# Secret para proteger el endpoint de cron
CRON_SECRET=your-secret-key-here
```

### Cron Job en Vercel

El archivo `vercel.json` configura un cron job que ejecuta diariamente:

```json
{
  "crons": [
    {
      "path": "/api/cron/check-deadlines",
      "schedule": "0 9 * * *"
    }
  ]
}
```

**Schedule:** Todos los días a las 9:00 AM UTC

### Cron Job Alternativo

Si no usas Vercel, puedes configurar un servicio externo como:

#### 1. cron-job.org
```
URL: https://tu-dominio.com/api/cron/check-deadlines
Schedule: 0 9 * * *
Headers: Authorization: Bearer your-secret-key
```

#### 2. GitHub Actions
```yaml
name: Check Deadlines
on:
  schedule:
    - cron: '0 9 * * *'
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - name: Call API
        run: |
          curl -X GET https://tu-dominio.com/api/cron/check-deadlines \
            -H "Authorization: Bearer ${{ secrets.CRON_SECRET }}"
```

#### 3. Node-cron (servidor propio)
```typescript
import cron from 'node-cron'

// Ejecutar todos los días a las 9:00 AM
cron.schedule('0 9 * * *', async () => {
  await fetch('http://localhost:3000/api/cron/check-deadlines', {
    headers: {
      'Authorization': `Bearer ${process.env.CRON_SECRET}`
    }
  })
})
```

## 🔄 Flujo de Notificaciones

### 1. Creación de Licitación
```
Usuario crea licitación
    ↓
API POST /api/tenders
    ↓
Guarda en DB
    ↓
createNotification()
    ↓
Notificación guardada
    ↓
Usuario ve badge actualizado
```

### 2. Verificación de Deadlines
```
Cron ejecuta a las 9:00 AM
    ↓
GET /api/cron/check-deadlines
    ↓
notifyUpcomingDeadlines()
    ↓
Busca licitaciones que vencen en 3 días
    ↓
Crea notificación para cada una
    ↓
Notifica también a miembros del equipo
    ↓
Usuarios ven notificaciones al iniciar sesión
```

### 3. Interacción del Usuario
```
Usuario ve badge con contador
    ↓
Click en icono de campana
    ↓
Se abre dropdown con notificaciones
    ↓
Usuario hace click en notificación
    ↓
Se marca como leída (PUT /api/notifications/[id])
    ↓
Navega a la licitación/contrato
    ↓
Badge se actualiza
```

## 📊 Funciones del Servicio

### createNotification()
Crea una nueva notificación

```typescript
await createNotification({
  userId: "507f1f77bcf86cd799439012",
  type: "tender_deadline",
  title: "Licitación próxima a vencer",
  message: "La licitación vence en 2 días",
  relatedId: "507f1f77bcf86cd799439013",
  relatedType: "tender"
})
```

### getUserNotifications()
Obtiene notificaciones del usuario

```typescript
const notifications = await getUserNotifications(userId, 50)
```

### getUnreadCount()
Obtiene contador de no leídas

```typescript
const count = await getUnreadCount(userId)
```

### markAsRead()
Marca notificación como leída

```typescript
await markAsRead(notificationId)
```

### markAllAsRead()
Marca todas como leídas

```typescript
await markAllAsRead(userId)
```

### deleteNotification()
Elimina notificación

```typescript
await deleteNotification(notificationId)
```

### notifyUpcomingDeadlines()
Verifica y notifica licitaciones próximas a vencer

```typescript
const count = await notifyUpcomingDeadlines()
// Retorna número de licitaciones notificadas
```

### notifyExpiringContracts()
Verifica y notifica contratos próximos a expirar

```typescript
const count = await notifyExpiringContracts()
// Retorna número de contratos notificados
```

## 🎯 Casos de Uso

### Caso 1: Usuario Crea Licitación
```
1. Usuario completa formulario de nueva licitación
2. Sistema guarda licitación en DB
3. Sistema crea notificación automática
4. Usuario ve confirmación y notificación en dropdown
```

### Caso 2: Licitación Próxima a Vencer
```
1. Cron job ejecuta a las 9:00 AM
2. Sistema busca licitaciones que vencen en 3 días
3. Sistema crea notificación para el creador
4. Sistema crea notificación para cada miembro del equipo
5. Usuarios ven notificaciones al iniciar sesión
6. Usuario hace click y navega a la licitación
```

### Caso 3: Contrato Próximo a Expirar
```
1. Cron job ejecuta a las 9:00 AM
2. Sistema busca contratos que expiran en 30 días
3. Sistema crea notificación para el propietario
4. Usuario ve alerta en dropdown
5. Usuario puede renovar o terminar contrato
```

### Caso 4: Miembro Agregado a Equipo
```
1. Admin agrega miembro a equipo de licitación
2. Sistema crea notificación para el nuevo miembro
3. Miembro recibe notificación
4. Miembro hace click y ve detalles de la licitación
```

## 🔍 Características Avanzadas

### Actualización en Tiempo Real
- Contador se actualiza cada 30 segundos
- No requiere recargar página
- Usa polling simple (puede mejorarse con WebSockets)

### Formato de Tiempo Inteligente
```typescript
- Menos de 1 minuto: "Ahora"
- Menos de 1 hora: "Hace 15m"
- Menos de 24 horas: "Hace 5h"
- Menos de 7 días: "Hace 3d"
- Más de 7 días: "27/11/2025"
```

### Iconos por Tipo
```typescript
tender_deadline → ⏰
tender_created → 📋
contract_created → 📄
contract_expiring → ⚠️
team_added → 👥
document_uploaded → 📎
```

### Navegación Contextual
- Click en notificación de licitación → `/tenders/[id]`
- Click en notificación de contrato → `/contracts/[id]`
- Marca automáticamente como leída al navegar

## ✅ Estado Actual

El sistema de notificaciones está completamente funcional:

- ✅ **Creación automática** - Al crear licitaciones y contratos
- ✅ **Verificaciones periódicas** - Deadlines y expiraciones
- ✅ **Interfaz completa** - Dropdown con todas las funciones
- ✅ **APIs REST** - Endpoints para todas las operaciones
- ✅ **Cron jobs** - Configurado para Vercel
- ✅ **Navegación** - Links directos a recursos
- ✅ **Contador en tiempo real** - Badge actualizado
- ✅ **Gestión completa** - Marcar leídas, eliminar, etc.

## 🚀 Próximas Mejoras (Opcionales)

### 1. WebSockets para Tiempo Real
```typescript
// Reemplazar polling por WebSockets
import { io } from 'socket.io-client'

const socket = io()
socket.on('notification', (notification) => {
  setNotifications(prev => [notification, ...prev])
  setUnreadCount(prev => prev + 1)
})
```

### 2. Notificaciones Push
```typescript
// Agregar notificaciones del navegador
if ('Notification' in window) {
  Notification.requestPermission()
}
```

### 3. Preferencias de Notificaciones
```typescript
// Permitir al usuario configurar qué notificaciones recibir
interface NotificationPreferences {
  tender_deadline: boolean
  tender_created: boolean
  contract_created: boolean
  contract_expiring: boolean
  email_notifications: boolean
}
```

### 4. Notificaciones por Email
```typescript
// Enviar emails además de notificaciones in-app
import { sendEmail } from '@/lib/email'

await sendEmail({
  to: user.email,
  subject: notification.title,
  body: notification.message
})
```

### 5. Agrupación de Notificaciones
```typescript
// Agrupar notificaciones similares
"3 licitaciones próximas a vencer"
"5 nuevos documentos subidos"
```

## 📝 Notas Importantes

1. **Seguridad del Cron**: El endpoint `/api/cron/check-deadlines` está protegido con un token de autorización

2. **Performance**: Las consultas están optimizadas con índices en MongoDB:
   ```javascript
   db.notifications.createIndex({ userId: 1, createdAt: -1 })
   db.notifications.createIndex({ userId: 1, read: 1 })
   ```

3. **Límites**: Por defecto se muestran las últimas 50 notificaciones. Ajustar según necesidad.

4. **Timezone**: Los cron jobs usan UTC. Ajustar según tu zona horaria.

5. **Escalabilidad**: Para muchos usuarios, considerar usar un sistema de colas (Bull, BullMQ) para procesar notificaciones.

## 🎉 Resultado

El sistema de notificaciones está completamente implementado y funcional. Los usuarios ahora reciben alertas automáticas sobre:

- Licitaciones próximas a vencer
- Contratos próximos a expirar
- Nuevas licitaciones y contratos creados
- Cambios en equipos de trabajo
- Documentos subidos

Todo con una interfaz intuitiva y navegación directa a los recursos relacionados.
