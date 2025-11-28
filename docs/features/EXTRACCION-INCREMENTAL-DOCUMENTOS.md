# Extracción Incremental de Campos al Subir Documentos

## Resumen

Se implementó la **extracción incremental automática** de campos faltantes cuando se suben documentos adicionales a una licitación existente. El sistema detecta qué campos están vacíos y los extrae automáticamente del nuevo PDF.

## Problema Resuelto

### Antes
- Usuario sube PDF inicial → Se extraen 45+ campos
- Algunos campos quedan vacíos (información no estaba en ese PDF)
- Usuario sube documento adicional → Solo se guarda el archivo
- **Campos faltantes permanecen vacíos**

### Ahora
- Usuario sube PDF inicial → Se extraen 45+ campos
- Algunos campos quedan vacíos
- Usuario sube documento adicional (PDF) → **Se extraen automáticamente los campos faltantes**
- **Licitación se completa progresivamente**

## Flujo de Trabajo

```
Usuario sube documento adicional (PDF)
    ↓
Sistema guarda el archivo
    ↓
Sistema detecta que es PDF
    ↓
Sistema identifica campos vacíos (ej: 15 campos faltantes)
    ↓
Sistema extrae texto con Google Vision OCR
    ↓
Sistema usa GPT-4o-mini para extraer SOLO los campos faltantes
    ↓
Sistema actualiza la licitación con los nuevos datos
    ↓
Usuario ve notificación: "5 campos actualizados automáticamente"
    ↓
Usuario puede ver los campos en "Detalles Completos"
```

## Implementación

### 1. Nuevo Endpoint: `/api/tenders/extract-missing`

**Archivo:** `app/api/tenders/extract-missing/route.ts`

**Funcionalidad:**
- Recibe: PDF + ID de licitación
- Obtiene la licitación actual de la BD
- Identifica campos vacíos
- Extrae texto del PDF con Google Vision
- Usa GPT-4o-mini para extraer SOLO los campos faltantes
- Actualiza la licitación con los nuevos datos

**Funciones Clave:**

#### `identifyMissingFields(tender: Tender): string[]`
Identifica qué campos están vacíos en la licitación:
```typescript
const missing: string[] = []

// Ejemplo de verificación
if (!tender.tenderType) missing.push("tenderType")
if (!tender.basePrice) missing.push("basePrice")
if (!tender.technicalSpecifications || tender.technicalSpecifications.length === 0) {
  missing.push("technicalSpecifications")
}

return missing // ["tenderType", "basePrice", "technicalSpecifications"]
```

#### `extractMissingFieldsWithAI(text, missingFields, currentTender)`
Extrae solo los campos faltantes usando IA:
```typescript
// Prompt enfocado solo en campos faltantes
const prompt = `
Analiza este documento y extrae SOLO estos campos:
- tenderType
- basePrice
- technicalSpecifications

INFORMACIÓN ACTUAL:
- Título: ${currentTender.title}
- Entidad: ${currentTender.entity}

TEXTO: ${text}

Responde con JSON...
`

// GPT-4o-mini extrae solo lo solicitado
const result = await generateText({
  model: openai("gpt-4o-mini"),
  prompt,
  temperature: 0.1,
})
```

### 2. API de Documentos Actualizado

**Archivo:** `app/api/tenders/[id]/documents/route.ts`

**Cambios en POST:**
```typescript
// Después de guardar el documento
if (file.type === "application/pdf") {
  // Llamar al endpoint de extracción incremental
  const extractResponse = await fetch('/api/tenders/extract-missing', {
    method: "POST",
    body: formDataWithTenderId,
  })
  
  if (extractResponse.ok) {
    const result = await extractResponse.json()
    
    if (result.fieldsUpdated > 0) {
      // Informar al usuario
      return {
        success: true,
        document,
        fieldsUpdated: result.fieldsUpdated,
        extractedData: result.data
      }
    }
  }
}
```

### 3. Página de Detalles Actualizada

**Archivo:** `app/tenders/[id]/page.tsx`

**Cambios en handleFileUpload:**
```typescript
if (data.success) {
  let description = "Documento subido correctamente"
  
  // Si se extrajeron campos
  if (data.fieldsUpdated && data.fieldsUpdated > 0) {
    description = `Documento subido y ${data.fieldsUpdated} campo(s) actualizado(s) automáticamente con IA`
  }
  
  toast({ title: "Éxito", description })
  fetchTender() // Recargar para mostrar campos actualizados
}
```

## Ejemplo de Uso

### Escenario 1: Licitación Incompleta

**Paso 1: Creación Inicial**
```
Usuario crea licitación con PDF de convocatoria
↓
Se extraen: título, entidad, fechas, requisitos básicos
Faltan: precio base, desglose de costos, normativas
```

**Paso 2: Documento Adicional**
```
Usuario sube "Anexo Técnico y Financiero.pdf"
↓
Sistema detecta 8 campos faltantes
↓
Sistema extrae del nuevo PDF:
  - basePrice: 5000000
  - costBreakdown: [...]
  - technicalSpecifications: [...]
  - regulationsToComply: [...]
↓
Sistema actualiza 4 campos
↓
Usuario ve: "4 campos actualizados automáticamente"
```

**Paso 3: Verificación**
```
Usuario va a "Detalles Completos"
↓
Ve los nuevos campos completados:
  - Precio Base: $5,000,000 MXN
  - Desglose de Costos: [tabla completa]
  - Especificaciones Técnicas: [lista completa]
  - Normativas a Cumplir: [lista completa]
```

### Escenario 2: Múltiples Documentos

```
PDF 1: Convocatoria.pdf
  → Extrae: 20 campos
  → Faltan: 25 campos

PDF 2: Bases Técnicas.pdf
  → Extrae: 10 campos faltantes
  → Faltan: 15 campos

PDF 3: Anexo Financiero.pdf
  → Extrae: 8 campos faltantes
  → Faltan: 7 campos

PDF 4: Normativas.pdf
  → Extrae: 5 campos faltantes
  → Faltan: 2 campos

Resultado: 43/45 campos completados (95.5%)
```

## Ventajas

### 1. Completitud Progresiva
- Licitación se completa con cada documento
- No se pierde información de documentos adicionales
- Mejor calidad de datos

### 2. Ahorro de Tiempo
- Usuario no necesita editar manualmente
- Extracción automática en segundo plano
- Notificación inmediata de campos actualizados

### 3. Inteligencia Contextual
- IA conoce el contexto de la licitación
- Extrae solo lo que falta
- Evita duplicados y conflictos

### 4. Transparencia
- Usuario sabe cuántos campos se actualizaron
- Puede revisar los cambios en "Detalles Completos"
- Puede editar si es necesario

## Optimizaciones

### 1. Detección Inteligente
Solo procesa PDFs:
```typescript
if (file.type === "application/pdf") {
  // Extraer campos faltantes
}
```

### 2. Extracción Enfocada
Solo extrae campos que faltan:
```typescript
// En lugar de extraer 45 campos
// Solo extrae los 10 que faltan
const missingFields = identifyMissingFields(tender)
// ["basePrice", "costBreakdown", ...]
```

### 3. Prompt Optimizado
Prompt más corto y enfocado:
```typescript
// Antes: Prompt con 45 campos (largo)
// Ahora: Prompt con 10 campos faltantes (corto)
// Resultado: Más rápido y preciso
```

### 4. Manejo de Errores
No crítico - no falla la subida:
```typescript
try {
  // Intentar extraer campos
} catch (error) {
  console.error("Error no crítico:", error)
  // Continuar con la subida del documento
}
```

## Logs y Debugging

### Consola del Servidor
```
🔍 EXTRACCIÓN INCREMENTAL DE CAMPOS FALTANTES
============================================================
📋 Campos faltantes detectados: 8
   basePrice, costBreakdown, technicalSpecifications, ...
🔍 Extrayendo texto con Google Vision API...
✅ Texto extraído: 12543 caracteres
📤 Enviando prompt a GPT-4o-mini para 8 campos
📥 Respuesta recibida
✅ Datos extraídos: basePrice, costBreakdown, technicalSpecifications, regulationsToComply
📊 Campos a actualizar: 4
   basePrice, costBreakdown, technicalSpecifications, regulationsToComply
✅ Licitación actualizada con campos faltantes
```

### Notificación al Usuario
```
✅ Éxito
Documento subido y 4 campo(s) actualizado(s) automáticamente con IA
```

## Configuración Requerida

### Variables de Entorno
```env
GOOGLE_VISION_API_KEY=tu_api_key_aqui
OPENAI_API_KEY=tu_api_key_aqui
```

### Sin Configuración
Si faltan las API keys:
- Documento se sube normalmente
- No se extraen campos adicionales
- Usuario recibe advertencia

## Costos Estimados

### Por Documento Adicional
- **Google Vision**: ~$0.0015 por página
- **OpenAI GPT-4o-mini**: ~$0.0001 por extracción
- **Total**: ~$0.002 por documento

### Ejemplo Mensual
- 100 licitaciones
- 3 documentos adicionales por licitación
- 300 extracciones × $0.002 = **$0.60/mes**

## Limitaciones

### 1. Solo PDFs
- Solo procesa archivos PDF
- Otros formatos se suben sin extracción

### 2. Campos Existentes
- No sobrescribe campos ya completados
- Solo llena campos vacíos

### 3. Calidad del PDF
- Depende de la calidad del OCR
- PDFs escaneados pueden tener errores

### 4. Contexto Limitado
- Usa primeras 8000 caracteres del PDF
- Documentos muy largos pueden perder información

## Próximos Pasos Sugeridos

- [ ] Agregar opción para forzar re-extracción
- [ ] Implementar historial de cambios por documento
- [ ] Agregar preview de campos antes de actualizar
- [ ] Implementar extracción de imágenes y tablas
- [ ] Agregar soporte para otros formatos (Word, Excel)
- [ ] Implementar validación de conflictos

## Referencias

- [Campos Ampliados](./LICITACIONES-CAMPOS-AMPLIADOS.md)
- [OCR Google Vision](./OCR-GOOGLE-VISION.md)
- [API de Extracción](../../app/api/tenders/extract-missing/route.ts)
- [API de Documentos](../../app/api/tenders/[id]/documents/route.ts)

---

**Fecha de Implementación:** 28 de noviembre de 2025
**Estado:** ✅ COMPLETADO
**Beneficio:** Completitud progresiva automática de licitaciones
