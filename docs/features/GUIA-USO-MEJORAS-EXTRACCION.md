# Guía de Uso - Mejoras de Extracción de Licitaciones

## 🎯 Resumen

Se han implementado mejoras empresariales al sistema de extracción de licitaciones que incluyen:

1. ✅ **Detección de Completitud Inteligente** - Sabe cuándo detener la extracción
2. ✅ **Trazabilidad de Fuentes** - Rastrea de dónde vino cada dato
3. ✅ **Procesamiento Batch** - Procesa múltiples licitaciones automáticamente
4. ✅ **Prompts Mejorados** - Mayor precisión en la extracción
5. ✅ **Extracción Incremental** - Agrega documentos sin reprocesar todo
6. ✅ **UI de Administración** - Interfaz visual para gestión batch
7. ✅ **Componentes de Visualización** - Muestra fuentes en la UI

## 🚀 Cómo Usar

### 1. Extracción Simple (Un Documento)

**Desde la UI:**
1. Ir a "Nueva Licitación" (`/tenders/new`)
2. Subir un PDF
3. El sistema extrae automáticamente
4. Ver resultados con trazabilidad

**Desde API:**
```typescript
const formData = new FormData()
formData.append('file', pdfFile)

const response = await fetch('/api/tenders/extract', {
  method: 'POST',
  body: formData
})

const result = await response.json()
console.log('Datos:', result.data)
console.log('Completitud:', result.completeness)
console.log('Fuentes:', result.sources)
```

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "title": "Licitación XYZ",
    "entity": "Gobierno de Jalisco",
    ...
  },
  "completeness": {
    "percentage": 85,
    "filledFields": 17,
    "totalFields": 20,
    "isComplete": false
  },
  "sources": {
    "title": {
      "document": "Convocatoria.pdf",
      "page": 1,
      "extractedAt": "2024-11-28T10:30:00Z",
      "confidence": 0.95
    },
    ...
  }
}
```

### 2. Extracción Incremental (Agregar Documentos)

**Caso de Uso:** Ya tienes una licitación, quieres agregar más documentos para completar campos faltantes.

**Desde API:**
```typescript
const response = await fetch('/api/tenders/extract-missing', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    tenderId: "673f1234567890abcdef1234",
    documentUrl: "https://storage.com/anexo-tecnico.pdf",
    mode: "missing-fields" // o "full-reprocess"
  })
})

const result = await response.json()
console.log('Campos actualizados:', result.fieldsUpdated)
console.log('Completitud nueva:', result.completeness)
```

**Beneficios:**
- ✅ No reprocesa campos ya llenos
- ✅ Preserva datos ingresados manualmente
- ✅ Actualiza solo lo necesario
- ✅ Más rápido y económico

### 3. Procesamiento Batch (Múltiples Licitaciones)

**Desde UI de Administración:**
1. Ir a `/admin/batch-processing`
2. Seleccionar modo:
   - **Auto-detectar**: Procesa pendientes/incompletas (recomendado)
   - **Solo campos faltantes**: Licitaciones con < 90% completitud
   - **Reprocesar completo**: Todas las licitaciones
3. Configurar concurrencia (1-10)
4. Opcionalmente, ingresar IDs específicos
5. Clic en "Iniciar Procesamiento"
6. Ver progreso y resultados en tiempo real

**Desde API:**
```typescript
const response = await fetch('/api/tenders/batch-process', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    mode: "auto-detect",
    maxConcurrent: 5,
    tenderIds: [] // opcional, vacío = auto-detectar
  })
})

const result = await response.json()
console.log('Procesadas:', result.summary.totalProcessed)
console.log('Fallidas:', result.summary.totalFailed)
console.log('Completitud promedio:', result.summary.averageCompleteness)
```

**Respuesta:**
```json
{
  "success": true,
  "processed": 45,
  "failed": 2,
  "results": [
    {
      "tenderId": "673f...",
      "status": "success",
      "fieldsUpdated": 8,
      "completeness": 92
    },
    ...
  ],
  "summary": {
    "totalProcessed": 45,
    "totalFailed": 2,
    "totalSkipped": 3,
    "averageCompleteness": 87,
    "processingTime": 120000
  }
}
```

### 4. Visualizar Fuentes en la UI

**Componente FieldSourceInfo:**
```tsx
import { FieldSourceInfo } from "@/components/tenders/field-source-info"

// En tu componente de detalles
<FieldSourceInfo
  fieldName="presupuesto"
  source={tender.extractionMetadata?.fieldSources?.budget}
  value={tender.budget}
/>
```

**Muestra:**
- 💰 $1,500,000 [ℹ️] [IA]
- Al hacer clic en [ℹ️]:
  - Documento: Anexo_Financiero.pdf
  - Página: 3
  - Extraído: 28/11/2024
  - Confianza: 95%

**Componente SourceStatistics:**
```tsx
import { SourceStatistics } from "@/components/tenders/field-source-info"

<SourceStatistics sources={tender.extractionMetadata?.fieldSources || {}} />
```

**Muestra:**
- 18 Campos Extraídos
- 3 Documentos Usados
- 92% Confianza Promedio
- Breakdown por documento

## 📊 Entender la Completitud

### Clasificación de Campos

**Críticos (7 campos):**
- name, tenderType, amount, currency, deadline, basePrice, state

**Importantes (10 campos):**
- description, tenderObject, publicationDate, proposalSubmissionDate, awardDate, participationRequirements, evaluationCriteria, technicalRequirements, legalRequirements, financialRequirements

**Opcionales (25 campos):**
- Resto de campos

### Algoritmo de Completitud

```
Completitud = (Campos Llenos / Total Campos) * 100

¿Completo? = 
  - Todos los críticos llenos AND
  - Al menos 80% de importantes llenos AND
  - Completitud general >= 90%
```

### Cuándo Detener Extracción

El sistema detiene automáticamente cuando:
- ✅ Todos los campos críticos están llenos
- ✅ Al menos 80% de importantes están llenos
- ✅ Completitud >= 90%

**Beneficio:** Ahorra costos de API, no procesa páginas innecesarias.

## 🔍 Trazabilidad y Auditoría

### ¿Por qué es Importante?

1. **Auditoría**: Saber de dónde vino cada dato
2. **Confianza**: Verificar fuentes de información crítica
3. **Debugging**: Identificar documentos problemáticos
4. **Cumplimiento**: Requisitos normativos

### Estructura de Metadata

```typescript
tender.extractionMetadata = {
  totalFields: 42,
  filledFields: 35,
  completenessPercentage: 83,
  lastExtractionAt: "2024-11-28T10:30:00Z",
  documentsProcessed: [
    "Convocatoria.pdf",
    "Anexo_Tecnico.pdf",
    "Anexo_Financiero.pdf"
  ],
  fieldSources: {
    title: {
      document: "Convocatoria.pdf",
      page: 1,
      extractedAt: "2024-11-28T10:30:00Z",
      confidence: 0.95
    },
    budget: {
      document: "Anexo_Financiero.pdf",
      page: 3,
      extractedAt: "2024-11-28T10:32:00Z",
      confidence: 0.92
    },
    ...
  }
}
```

## 🎯 Casos de Uso Comunes

### Caso 1: Nueva Licitación con Múltiples Documentos

```typescript
// 1. Subir convocatoria principal
const response1 = await fetch('/api/tenders/extract', {
  method: 'POST',
  body: formDataConvocatoria
})
const { data: tender } = await response1.json()

// 2. Guardar licitación
const saveResponse = await fetch('/api/tenders', {
  method: 'POST',
  body: JSON.stringify(tender)
})
const { id: tenderId } = await saveResponse.json()

// 3. Agregar anexo técnico
await fetch('/api/tenders/extract-missing', {
  method: 'POST',
  body: JSON.stringify({
    tenderId,
    documentUrl: anexoTecnicoUrl,
    mode: "missing-fields"
  })
})

// 4. Agregar anexo financiero
await fetch('/api/tenders/extract-missing', {
  method: 'POST',
  body: JSON.stringify({
    tenderId,
    documentUrl: anexoFinancieroUrl,
    mode: "missing-fields"
  })
})
```

### Caso 2: Reprocesar Licitaciones Antiguas

```typescript
// Opción A: Todas las licitaciones
await fetch('/api/tenders/batch-process', {
  method: 'POST',
  body: JSON.stringify({
    mode: "full-reprocess",
    maxConcurrent: 3
  })
})

// Opción B: Solo incompletas
await fetch('/api/tenders/batch-process', {
  method: 'POST',
  body: JSON.stringify({
    mode: "missing-fields",
    maxConcurrent: 5
  })
})

// Opción C: IDs específicos
await fetch('/api/tenders/batch-process', {
  method: 'POST',
  body: JSON.stringify({
    mode: "auto-detect",
    maxConcurrent: 5,
    tenderIds: ["id1", "id2", "id3"]
  })
})
```

### Caso 3: Monitoreo de Calidad

```typescript
// Obtener licitación con metadata
const tender = await fetch(`/api/tenders/${id}`).then(r => r.json())

// Verificar completitud
if (tender.extractionMetadata.completenessPercentage < 80) {
  console.warn('Licitación incompleta')
  
  // Ver qué falta
  const completeness = calculateCompleteness(tender)
  console.log('Críticos faltantes:', completeness.critical)
  console.log('Importantes faltantes:', completeness.important)
}

// Verificar confianza de fuentes
const stats = getSourceStatistics(tender.extractionMetadata.fieldSources)
if (stats.averageConfidence < 0.85) {
  console.warn('Baja confianza en extracción')
}
```

## 🛠️ Configuración y Ajustes

### Ajustar Prioridades de Campos

Editar `lib/tender-completeness.ts`:

```typescript
export const FIELD_PRIORITIES = {
  critical: [
    'name',
    'tenderType',
    'amount',
    // Agregar/quitar campos según necesidad
  ],
  important: [
    'description',
    'tenderObject',
    // Agregar/quitar campos según necesidad
  ]
}
```

### Ajustar Umbral de Completitud

```typescript
// En lib/tender-completeness.ts
const isComplete = 
  critical.length === 0 &&
  important.length <= Math.ceil(FIELD_PRIORITIES.important.length * 0.2) && // 80%
  percentage >= 90 // Cambiar este valor
```

### Ajustar Concurrencia Batch

En la UI o API, cambiar `maxConcurrent`:
- **1-3**: Servidores pequeños
- **5**: Recomendado (default)
- **10**: Servidores potentes

## 📈 Métricas y Monitoreo

### Logs del Sistema

Todos los procesos generan logs detallados en consola:

```
🔍 SISTEMA DE EXTRACCIÓN PROGRESIVA MEJORADO V2.0
============================================================
📄 Archivo: Convocatoria_2024.pdf
📊 Tamaño: 2.45 MB
🎯 Modo: Extracción progresiva con trazabilidad
============================================================

📄 Procesando página 1/15...
✅ Campos encontrados en página 1: title, entity, state
   📍 title: Convocatoria_2024.pdf (pág. 1)
   📍 entity: Convocatoria_2024.pdf (pág. 1)

📊 Completitud actual: 15% (3/20 campos)
⏭️ Continuando extracción...

✅ EXTRACCIÓN PROGRESIVA COMPLETADA
============================================================
📄 Total de páginas procesadas: 8
📊 Campos extraídos: 18/20
📈 Completitud final: 90%
🎯 Estado: COMPLETO
============================================================
```

### Métricas Clave

- **Completitud promedio**: Objetivo > 85%
- **Confianza promedio**: Objetivo > 0.90
- **Tiempo de procesamiento**: < 60s por licitación
- **Tasa de éxito**: > 95%

## 🐛 Troubleshooting

### Problema: Completitud Baja

**Síntomas:** Licitaciones con < 70% completitud

**Soluciones:**
1. Verificar calidad de PDFs (no escaneados)
2. Agregar más documentos (anexos)
3. Revisar prompts en `lib/tender-extraction-prompts.ts`
4. Completar manualmente campos críticos

### Problema: Baja Confianza

**Síntomas:** Confianza promedio < 0.85

**Soluciones:**
1. Mejorar calidad de documentos
2. Usar OCR para PDFs escaneados
3. Ajustar prompts con más ejemplos
4. Revisar manualmente campos con baja confianza

### Problema: Procesamiento Batch Lento

**Síntomas:** > 2 minutos por licitación

**Soluciones:**
1. Reducir concurrencia
2. Verificar conexión a APIs
3. Optimizar tamaño de documentos
4. Procesar en horarios de baja demanda

## 📚 Archivos Relacionados

### Core
- `lib/tender-completeness.ts` - Sistema de completitud
- `lib/tender-extraction-prompts.ts` - Prompts mejorados
- `lib/tender-source-tracking.ts` - Trazabilidad

### APIs
- `app/api/tenders/extract/route.ts` - Extracción simple
- `app/api/tenders/extract-missing/route.ts` - Extracción incremental
- `app/api/tenders/batch-process/route.ts` - Procesamiento batch

### UI
- `app/admin/batch-processing/page.tsx` - UI administración
- `components/tenders/field-source-info.tsx` - Componentes visualización

### Docs
- `docs/features/MEJORAS-IMPLEMENTADAS-COMPLETAS.md` - Documentación técnica
- `docs/features/GUIA-USO-MEJORAS-EXTRACCION.md` - Esta guía

## 🎓 Conclusión

El sistema de extracción mejorado proporciona:

✅ **Eficiencia**: Detiene cuando es suficiente, ahorra costos
✅ **Trazabilidad**: Sabe de dónde vino cada dato
✅ **Escalabilidad**: Procesa cientos de licitaciones
✅ **Calidad**: Mayor precisión con prompts mejorados
✅ **Usabilidad**: UI intuitiva para administración

**¿Preguntas?** Consulta la documentación técnica completa en `MEJORAS-IMPLEMENTADAS-COMPLETAS.md`
