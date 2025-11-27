# Sistema de Edición de Contratos

## ✅ Implementación Completa

### Funcionalidad
La página de edición de contratos permite modificar todos los campos de un contrato existente.

### Características

#### 1. Carga Automática de Datos
- Al abrir la página, carga automáticamente los datos del contrato
- Muestra un loader mientras carga
- Redirige si el contrato no existe o no tienes permisos

#### 2. Formulario Completo
Permite editar:
- **Información Básica**
  - Nombre del contrato
  - Cliente
  - Tipo de contrato
  - Estado (borrador, activo, vencido, terminado)
  - Descripción

- **Información Financiera**
  - Monto
  - Moneda (USD, EUR, MXN)

- **Vigencia**
  - Fecha de inicio
  - Fecha de vencimiento

- **Evaluación de Riesgo**
  - Nivel de riesgo (bajo, medio, alto)
  - Notas de riesgo

#### 3. Validación
- Campos requeridos marcados con *
- Validación de tipos de datos
- Validación de fechas

#### 4. Seguridad
- Verifica autenticación del usuario
- Verifica permisos (solo el dueño o admin puede editar)
- Actualiza timestamp automáticamente

### Rutas

#### Página de Edición
```
/contracts/[id]/edit
```

#### API Endpoint
```
PUT /api/contracts/[id]
```

### Acceso a la Edición

Puedes acceder desde:

1. **Página de detalles del contrato**
   - Botón "Editar Contrato" en la parte superior

2. **Lista de contratos**
   - Botón de edición (ícono de lápiz) en cada fila

### Flujo de Trabajo

```
Usuario hace clic en Editar
  ↓
Carga datos del contrato
  ↓
Usuario modifica campos
  ↓
Usuario guarda cambios
  ↓
API actualiza en base de datos
  ↓
Redirige a página de detalles
```

### Archivos Creados/Modificados

1. **`app/contracts/[id]/edit/page.tsx`** (NUEVO)
   - Página completa de edición
   - Formulario con todos los campos
   - Carga y guardado de datos

2. **`app/api/contracts/[id]/route.ts`** (YA EXISTÍA)
   - Método PUT para actualizar
   - Validación de permisos
   - Actualización en MongoDB

### Ejemplo de Uso

```typescript
// Actualizar contrato
const response = await fetch(`/api/contracts/${id}`, {
  method: "PUT",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    name: "Nuevo nombre",
    amount: 100000,
    status: "active",
    // ... otros campos
  }),
})
```

### Validaciones Implementadas

✅ Usuario autenticado
✅ Usuario tiene permisos (dueño o admin)
✅ Contrato existe
✅ Campos requeridos completos
✅ Tipos de datos correctos
✅ Fechas válidas

### Mejoras Futuras (Opcional)

- Edición de cláusulas
- Agregar/eliminar documentos
- Historial de cambios detallado
- Comparación de versiones
- Aprobación de cambios por múltiples usuarios
- Notificaciones de cambios
