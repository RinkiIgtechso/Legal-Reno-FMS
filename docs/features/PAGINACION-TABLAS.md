# Paginación en Tablas - Implementado ✅

## Resumen

Se ha agregado paginación a las tablas principales de la aplicación para mejorar el rendimiento y la experiencia del usuario.

## Componente Reutilizable

**Ubicación:** `components/ui/pagination.tsx`

### Características:
- Navegación primera/última página
- Navegación página anterior/siguiente
- Muestra "X a Y de Z resultados"
- Botones deshabilitados cuando no aplican
- Diseño responsive

### Uso:
```typescript
<Pagination
  currentPage={currentPage}
  totalPages={totalPages}
  totalItems={filteredItems.length}
  itemsPerPage={itemsPerPage}
  onPageChange={setCurrentPage}
/>
```

## Tablas con Paginación Implementada

### 1. ✅ PLD-KYC (`app/pld-kyc/page.tsx`)
- **Items por página:** 10
- **Características:**
  - Paginación con filtros (búsqueda y estado)
  - Reset automático a página 1 al cambiar filtros
  - Muestra total de resultados

### 2. ✅ Licitaciones (`app/tenders/page.tsx`)
- **Items por página:** 10
- **Características:**
  - Paginación con filtros
  - Reset automático a página 1 al cambiar filtros
  - Compatible con búsqueda y filtros de estado

### 3. ✅ Contratos (`app/contracts/page.tsx`)
- **Items por página:** 10
- **Características:**
  - Paginación con filtros (búsqueda, estado, tipo, nivel de riesgo)
  - Reset automático a página 1 al cambiar filtros
  - Muestra total de resultados

## Patrón de Implementación

Para agregar paginación a cualquier tabla, sigue estos pasos:

### 1. Agregar Estados
```typescript
const [currentPage, setCurrentPage] = useState(1)
const itemsPerPage = 10
```

### 2. Importar Componente
```typescript
import { Pagination } from "@/components/ui/pagination"
```

### 3. Calcular Paginación
```typescript
// Después de filtrar los datos
const totalPages = Math.ceil(filteredItems.length / itemsPerPage)
const startIndex = (currentPage - 1) * itemsPerPage
const endIndex = startIndex + itemsPerPage
const paginatedItems = filteredItems.slice(startIndex, endIndex)
```

### 4. Reset al Cambiar Filtros
```typescript
useEffect(() => {
  setCurrentPage(1)
}, [searchQuery, statusFilter]) // Agregar todas las dependencias de filtros
```

### 5. Usar Datos Paginados
```typescript
// En lugar de:
{filteredItems.map((item) => ...)}

// Usar:
{paginatedItems.map((item) => ...)}
```

### 6. Agregar Componente de Paginación
```typescript
{filteredItems.length > 0 && (
  <Pagination
    currentPage={currentPage}
    totalPages={totalPages}
    totalItems={filteredItems.length}
    itemsPerPage={itemsPerPage}
    onPageChange={setCurrentPage}
  />
)}
```

## Tablas Pendientes de Paginación

Para completar la implementación en todas las tablas, aplica el mismo patrón a:

### 4. Usuarios (`app/users/page.tsx`)
- Agregar estados de paginación
- Calcular paginatedUsers
- Agregar componente Pagination

### 5. Firmas Digitales (`app/signatures/page.tsx`)
- Agregar estados de paginación
- Calcular paginatedSignatures
- Agregar componente Pagination

### 6. Data Room (`app/data-room/page.tsx`)
- Si tiene tabla, agregar paginación

### 7. Knowledge Base (`app/knowledge/page.tsx`)
- Si tiene tabla, agregar paginación

## Beneficios

✅ **Rendimiento:** Solo se renderizan 10 items a la vez
✅ **UX:** Navegación clara y fácil
✅ **Escalabilidad:** Funciona con cualquier cantidad de datos
✅ **Consistencia:** Mismo componente en toda la app
✅ **Responsive:** Se adapta a diferentes tamaños de pantalla

## Personalización

### Cambiar Items por Página
```typescript
const itemsPerPage = 20 // Cambiar de 10 a 20
```

### Personalizar Texto
Edita `components/ui/pagination.tsx`:
```typescript
<div className="text-sm text-muted-foreground">
  Showing {startItem} to {endItem} of {totalItems} results
</div>
```

### Agregar Selector de Items por Página
```typescript
<Select value={itemsPerPage.toString()} onValueChange={(v) => setItemsPerPage(Number(v))}>
  <SelectItem value="10">10 por página</SelectItem>
  <SelectItem value="20">20 por página</SelectItem>
  <SelectItem value="50">50 por página</SelectItem>
</Select>
```

## Ejemplo Completo

```typescript
"use client"

import { useState, useEffect } from "react"
import { Pagination } from "@/components/ui/pagination"

export default function MyTablePage() {
  const [items, setItems] = useState([])
  const [searchQuery, setSearchQuery] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  // Filtrar
  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Paginar
  const totalPages = Math.ceil(filteredItems.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedItems = filteredItems.slice(startIndex, startIndex + itemsPerPage)

  // Reset al filtrar
  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery])

  return (
    <div>
      <input
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="Buscar..."
      />
      
      <table>
        <tbody>
          {paginatedItems.map(item => (
            <tr key={item.id}>
              <td>{item.name}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {filteredItems.length > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filteredItems.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      )}
    </div>
  )
}
```

## Notas

- La paginación es del lado del cliente (client-side)
- Para grandes volúmenes de datos (>1000 items), considera paginación del servidor
- El componente es totalmente reutilizable
- Compatible con filtros y búsquedas

¡La paginación está lista para usar en todas las tablas! 🎉
