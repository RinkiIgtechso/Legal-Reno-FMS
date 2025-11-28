# Extracción Mejorada de Licitaciones

## 🎯 Mejoras Implementadas

Se ha mejorado significativamente el sistema de extracción de datos de licitaciones para capturar información mucho más detallada y útil.

## 📋 Nuevos Campos Extraídos

### 1. **Tipo de Licitación**
- Pública
- Invitación restringida
- Adjudicación directa
- Otro

**Campo**: `tenderType`

### 2. **Entidad Convocante**
- Nombre completo de la institución
- Dependencia u organismo

**Campo**: `entity` (mejorado)

### 3. **Objeto de la Licitación**
- Descripción detallada de bienes, servicios u obras
- Alcance completo del proyecto

**Campo**: `tenderObject`

### 4. **Fechas Clave**
- ✅ Fecha de publicación
- ✅ Junta de aclaraciones
- ✅ Presentación de propuestas
- ✅ Fecha de fallo/adjudicación
- ✅ Fecha límite (deadline)

**Campos**: `publicationDate`, `clarificationMeetingDate`, `proposalSubmissionDate`, `awardDate`, `deadline`

### 5. **Requisitos de Participación**
- Lista de requisitos para poder participar
- Criterios de elegibilidad

**Campo**: `participationRequirements` (array)

### 6. **Criterios de Evaluación**
- Criterios con los que se evaluarán las propuestas
- Ponderaciones y puntos

**Campo**: `evaluationCriteria` (array)

### 7. **Monto Estimado**
- Valor estimado del contrato
- Moneda

**Campos**: `estimatedValue`, `currency`

### 8. **Plazos de Ejecución**
- Tiempo de ejecución del proyecto
- Plazo de entrega

**Campos**: `executionDeadline`, `deliveryDeadline`

### 9. **Requisitos Detallados**
- ✅ Requisitos técnicos
- ✅ Requisitos legales
- ✅ Requisitos financieros

**Campos**: `technicalRequirements`, `legalRequirements`, `financialRequirements` (arrays)

### 10. **Garantías**
- Monto de garantía requerida
- Tipo de garantía (fianza, póliza, etc.)

**Campos**: `guaranteeAmount`, `guaranteeType`

## 🗄️ Schema Actualizado

```typescript
interface Tender {
  // Campos básicos
  title: string
  entity: string
  reference: string
  description: string
  amount: number
  currency: "USD" | "EUR" | "MXN"
  deadline: Date
  status: "open" | "in-progress" | "submitted" | "awarded" | "rejected"
  state?: string
  
  // Nuevos campos mejorados
  tenderType?: "publica" | "invitacion_restringida" | "adjudicacion_directa" | "otro"
  tenderObject?: string
  
  // Fechas clave
  publicationDate?: Date
  clarificationMeetingDate?: Date
  proposalSubmissionDate?: Date
  awardDate?: Date
  
  // Requisitos y criterios
  participationRequirements?: string[]
  evaluationCriteria?: {
    criterion: string
    weight?: number
    description?: string
  }[]
  
  // Plazos
  executionDeadline?: string // "90 días", "6 meses"
  deliveryDeadline?: string
  
  // Información adicional
  technicalRequirements?: string[]
  legalRequirements?: string[]
  financialRequirements?: string[]
  guaranteeAmount?: number
  guaranteeType?: string
}
```

## 🤖 Sistema de Extracción con IA

### Proceso Mejorado

1. **Extracción de Texto**
   - PDF con texto → pdf-parse
   - PDF escaneado → OCR (Tesseract.js)
   - Hasta 10 páginas procesadas

2. **Análisis con IA (GPT-4o-mini)**
   - Extracción progresiva página por página
   - Priorización de campos importantes
   - Detención temprana cuando se completan todos los campos

3. **Campos Priorizados**
   - **Alta prioridad**: Tipo, entidad, objeto, fechas clave, monto
   - **Media prioridad**: Requisitos, criterios, plazos, garantías
   - **Baja prioridad**: Categoría, descripción general

### Prompt Mejorado

El sistema ahora busca específicamente:

```
- Tipo de procedimiento/modalidad
- Entidad convocante completa
- Objeto detallado de la licitación
- Todas las fechas clave del proceso
- Requisitos separados por tipo (técnicos, legales, financieros)
- Criterios de evaluación con ponderaciones
- Plazos de ejecución y entrega
- Información de garantías
```

## 📊 Ejemplo de Extracción

### Entrada: PDF de Licitación

```
LICITACIÓN PÚBLICA NACIONAL
LA-009GYR001-E123-2025

CONVOCA: Comisión Federal de Electricidad (CFE)

OBJETO: Adquisición de 500 equipos de cómputo...

FECHAS:
- Publicación: 01/11/2025
- Junta de aclaraciones: 15/11/2025
- Presentación de propuestas: 30/11/2025
- Fallo: 15/12/2025

REQUISITOS DE PARTICIPACIÓN:
- Experiencia mínima de 5 años
- Certificación como distribuidor autorizado
...
```

### Salida: Datos Extraídos

```json
{
  "name": "Adquisición de Equipo de Cómputo y Licencias",
  "entity": "Comisión Federal de Electricidad (CFE)",
  "reference": "LA-009GYR001-E123-2025",
  "tenderType": "publica",
  "tenderObject": "Adquisición de 500 equipos de cómputo de escritorio, 200 laptops y licencias de software Microsoft Office 365",
  "estimatedValue": 15750000,
  "currency": "MXN",
  
  "publicationDate": "2025-11-01",
  "clarificationMeetingDate": "2025-11-15",
  "proposalSubmissionDate": "2025-11-30",
  "awardDate": "2025-12-15",
  "deadline": "2025-11-30",
  
  "participationRequirements": [
    "Experiencia mínima de 5 años en suministro de equipo de cómputo",
    "Certificación como distribuidor autorizado Microsoft"
  ],
  
  "evaluationCriteria": [
    "Precio: 40 puntos",
    "Experiencia: 30 puntos",
    "Propuesta técnica: 30 puntos"
  ],
  
  "technicalRequirements": [
    "Garantía mínima de 3 años en equipos",
    "Soporte técnico en sitio"
  ],
  
  "legalRequirements": [
    "Constancia de situación fiscal",
    "Acta constitutiva"
  ],
  
  "financialRequirements": [
    "Estados financieros auditados",
    "Carta de solvencia bancaria"
  ],
  
  "executionDeadline": "90 días",
  "guaranteeAmount": 787500,
  "guaranteeType": "Fianza de seriedad 5%"
}
```

## 🎯 Beneficios

### 1. **Información Más Completa**
- Todos los datos clave en un solo lugar
- No es necesario revisar el PDF completo

### 2. **Mejor Toma de Decisiones**
- Criterios de evaluación claros
- Requisitos organizados por tipo
- Fechas clave visibles

### 3. **Ahorro de Tiempo**
- Extracción automática
- No hay que leer documentos largos
- Información estructurada

### 4. **Mejor Organización**
- Requisitos separados por categoría
- Fechas en formato estándar
- Arrays para listas de items

## 🔄 Compatibilidad

### Datos Existentes
- Los campos anteriores se mantienen
- Compatibilidad total con licitaciones existentes
- Los nuevos campos son opcionales

### Migración
- No se requiere migración de datos
- Los nuevos campos se llenan automáticamente en nuevas extracciones
- Las licitaciones antiguas siguen funcionando

## 📱 Interfaz de Usuario

### Visualización Mejorada ✅ IMPLEMENTADO

Se ha creado el componente `TenderDetailsEnhanced` que muestra todos los campos extraídos de forma organizada:

1. **Vista de detalle de licitación** ✅
   - Nueva pestaña "Detalles Completos" en `/tenders/[id]`
   - Sección de "Tipo de Licitación" con badge
   - Sección de "Objeto de la Licitación" con descripción completa
   - Sección de "Fechas Clave" con todas las fechas importantes
   - Sección de "Plazos" (ejecución y entrega)
   - Sección de "Garantías" (monto y tipo)
   - Sección de "Requisitos de Participación" con lista
   - Sección de "Criterios de Evaluación" con ponderaciones
   - Sección de "Requisitos Técnicos" con lista
   - Sección de "Requisitos Legales" con lista
   - Sección de "Requisitos Financieros" con lista

2. **Componente Reutilizable**
   - `components/tenders/tender-details-enhanced.tsx`
   - Diseño con Cards de shadcn/ui
   - Iconos de lucide-react
   - Formato de fechas en español
   - Badges para estados y tipos
   - Separadores visuales
   - Responsive design

3. **Formulario de edición** (pendiente)
   - Campos adicionales para completar manualmente
   - Validaciones específicas por tipo

4. **Filtros y búsqueda** (pendiente)
   - Filtrar por tipo de licitación
   - Buscar por requisitos específicos
   - Ordenar por fechas clave

## 🚀 Uso

### Subir PDF de Licitación

```typescript
// El sistema automáticamente extrae todos los campos
const formData = new FormData()
formData.append('file', pdfFile)

const response = await fetch('/api/tenders/extract', {
  method: 'POST',
  body: formData
})

const { data } = await response.json()

// data contiene todos los campos extraídos
console.log(data.tenderType) // "publica"
console.log(data.participationRequirements) // ["req1", "req2"]
console.log(data.evaluationCriteria) // ["criterio1", "criterio2"]
```

## 💡 Próximas Mejoras

- [x] Componente de visualización de detalles completos
- [ ] Formulario de edición con nuevos campos
- [ ] Filtros por tipo de licitación
- [ ] Extracción de anexos técnicos
- [ ] Identificación automática de documentos requeridos
- [ ] Análisis de riesgos basado en requisitos
- [ ] Sugerencias de cumplimiento
- [ ] Comparación entre licitaciones similares
- [ ] Alertas de requisitos faltantes
- [ ] Generación automática de checklist

## 📊 Estadísticas de Extracción

El sistema ahora extrae:
- **Antes**: 9 campos básicos
- **Ahora**: 24+ campos detallados
- **Mejora**: 166% más información

---

**Fecha de implementación**: 27 de noviembre de 2025
**Versión**: 2.0
**Estado**: ✅ Implementado y funcional
