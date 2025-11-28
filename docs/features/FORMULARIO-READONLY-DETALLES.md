# Formulario Readonly para Detalles de Licitación

## 🎯 Objetivo

Mostrar los detalles completos de una licitación usando el mismo formato de pestañas e inputs que el formulario de creación, pero en modo readonly (solo lectura).

## ✅ Componente Creado

**Archivo:** `components/tenders/tender-form-readonly.tsx`

### Características:

- ✅ Misma estructura de pestañas que el formulario de creación
- ✅ Todos los campos en modo readonly
- ✅ Fondo gris (bg-muted) para indicar que no son editables
- ✅ Manejo de arrays y JSON
- ✅ Formateo de fechas
- ✅ 6 pestañas: Básico, Cronograma, Especificaciones, Requisitos, Evaluación, Financiero

## 🔧 Cómo Integrar

### 1. Importar el Componente

En `app/tenders/[id]/page.tsx`:

```typescript
import { TenderFormReadonly } from "@/components/tenders/tender-form-readonly"
```

### 2. Reemplazar la Pestaña "Detalles Completos"

Buscar la pestaña actual de detalles y reemplazarla:

**ANTES:**
```tsx
<TabsContent value="details">
  <TenderDetailsTabbed tender={tender} />
  {/* o cualquier otro componente actual */}
</TabsContent>
```

**DESPUÉS:**
```tsx
<TabsContent value="details">
  <TenderFormReadonly tender={tender} />
</TabsContent>
```

### 3. Ejemplo Completo

```tsx
export default function TenderDetailPage() {
  const [tender, setTender] = useState(null)
  
  // ... código de carga de datos ...

  return (
    <div className="container mx-auto p-6">
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Resumen</TabsTrigger>
          <TabsTrigger value="details">Detalles Completos</TabsTrigger>
          <TabsTrigger value="documents">Documentos</TabsTrigger>
          <TabsTrigger value="team">Equipo</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          {/* Resumen actual */}
        </TabsContent>

        <TabsContent value="details">
          {tender && <TenderFormReadonly tender={tender} />}
        </TabsContent>

        <TabsContent value="documents">
          {/* Documentos actuales */}
        </TabsContent>

        <TabsContent value="team">
          {/* Equipo actual */}
        </TabsContent>
      </Tabs>
    </div>
  )
}
```

## 📊 Estructura del Componente

### Pestañas Incluidas:

1. **Básico**
   - Nombre, Entidad, Categoría
   - Descripción
   - Monto, Moneda, Prioridad
   - Fechas límite
   - Requisitos generales
   - Tipo de licitación

2. **Cronograma**
   - Fecha de publicación
   - Junta de aclaraciones
   - Presentación de propuestas
   - Fecha de fallo
   - Firma de contrato

3. **Especificaciones**
   - Especificaciones técnicas
   - Equipo especializado
   - Requisitos técnicos
   - Condiciones (duración, volumen, plazos)
   - Mantenimiento
   - Políticas de reposicionamiento

4. **Requisitos**
   - Documentación requerida
   - Experiencia previa
   - Requisitos de participación
   - Requisitos legales
   - Requisitos financieros
   - Garantías

5. **Evaluación**
   - Criterios técnicos
   - Criterios económicos
   - Criterios generales
   - Ponderación (JSON)

6. **Financiero**
   - Precio base
   - Desglose de costos (JSON)
   - Condiciones de pago
   - Normativas a cumplir
   - Obligaciones de seguro

## 🎨 Características Visuales

### Inputs Readonly

```tsx
<Input 
  value={tender.title || ""} 
  readOnly 
  className="bg-muted" 
/>
```

- **bg-muted**: Fondo gris claro
- **readOnly**: No editable
- **value**: Siempre controlado

### Textareas

```tsx
<Textarea 
  value={arrayToString(tender.requirements)} 
  readOnly 
  className="bg-muted min-h-[100px]" 
/>
```

- Altura mínima definida
- Manejo de arrays con saltos de línea

### JSON Formateado

```tsx
<Textarea 
  value={formatJSON(tender.criteriaWeighting)} 
  readOnly 
  className="bg-muted min-h-[150px] font-mono text-sm" 
/>
```

- **font-mono**: Fuente monoespaciada
- **text-sm**: Texto más pequeño
- Formato JSON con indentación

## 🔄 Helpers Incluidos

### arrayToString

Convierte arrays a strings con saltos de línea:

```typescript
const arrayToString = (value: any): string => {
  if (Array.isArray(value) && value.length > 0) {
    return value.join('\n')
  }
  return value || ""
}
```

**Ejemplo:**
```typescript
// Input: ["Requisito 1", "Requisito 2", "Requisito 3"]
// Output: "Requisito 1\nRequisito 2\nRequisito 3"
```

### formatJSON

Formatea objetos/arrays como JSON:

```typescript
const formatJSON = (value: any): string => {
  if (Array.isArray(value) && value.length > 0) {
    return JSON.stringify(value, null, 2)
  }
  return ""
}
```

**Ejemplo:**
```typescript
// Input: [{criterion: "Técnico", weight: 60}]
// Output: 
// [
//   {
//     "criterion": "Técnico",
//     "weight": 60
//   }
// ]
```

## 📝 Ventajas de Este Enfoque

### 1. Consistencia Visual
- Misma estructura que el formulario de creación
- Usuario reconoce inmediatamente los campos
- Fácil comparación con el formulario de edición

### 2. Mejor UX
- Inputs familiares en lugar de texto plano
- Organización clara por pestañas
- Fácil navegación entre secciones

### 3. Mantenibilidad
- Un solo componente para detalles readonly
- Fácil de actualizar si cambian los campos
- Reutilizable en otros lugares

### 4. Accesibilidad
- Labels claros para cada campo
- Estructura semántica correcta
- Compatible con lectores de pantalla

## 🔜 Mejoras Futuras

### 1. Modo de Comparación

```tsx
<TenderFormReadonly 
  tender={tender}
  compareWith={previousVersion}
  showDifferences={true}
/>
```

### 2. Exportar a PDF

```tsx
<Button onClick={() => exportToPDF(tender)}>
  <Download className="h-4 w-4 mr-2" />
  Exportar Detalles
</Button>
```

### 3. Copiar Campos

```tsx
<Button 
  size="sm" 
  variant="ghost"
  onClick={() => copyToClipboard(tender.title)}
>
  <Copy className="h-4 w-4" />
</Button>
```

### 4. Historial de Cambios

```tsx
<TenderFormReadonly 
  tender={tender}
  showHistory={true}
  onFieldClick={(field) => showFieldHistory(field)}
/>
```

## 🎓 Conclusión

El componente `TenderFormReadonly` proporciona una forma consistente y familiar de mostrar los detalles completos de una licitación, manteniendo la misma estructura visual que el formulario de creación pero en modo solo lectura.

**Beneficios:**
- ✅ Consistencia visual
- ✅ Mejor experiencia de usuario
- ✅ Fácil mantenimiento
- ✅ Reutilizable

**Para integrar:** Solo importar y usar en la pestaña de detalles.
