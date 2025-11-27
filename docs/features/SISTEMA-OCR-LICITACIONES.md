# Sistema OCR para Licitaciones

## 🎯 Objetivo

Extraer texto de PDFs de licitaciones que son escaneos (imágenes) usando tecnología OCR (Reconocimiento Óptico de Caracteres).

## 🔧 Tecnologías Implementadas

### 1. Tesseract.js
- **Qué es**: Motor OCR de código abierto
- **Idioma**: Configurado para español ("spa")
- **Uso**: Reconoce texto en imágenes

### 2. PDF.js (pdfjs-dist)
- **Qué es**: Librería de Mozilla para renderizar PDFs
- **Uso**: Convierte páginas PDF a imágenes

### 3. Canvas (node-canvas)
- **Qué es**: Implementación de Canvas API para Node.js
- **Uso**: Renderiza páginas PDF como imágenes

## 📋 Flujo de Procesamiento

### Paso 1: Detección Automática
```
PDF recibido
    ↓
Intenta extraer texto con pdf-parse
    ↓
¿Texto extraído < 100 caracteres?
    ↓ SÍ (es un escaneo)
Usa OCR
    ↓ NO (tiene texto)
Usa texto extraído
```

### Paso 2: Procesamiento OCR
```
1. Cargar PDF con PDF.js
2. Para cada página (máximo 3):
   a. Renderizar página en Canvas
   b. Convertir Canvas a imagen PNG
   c. Aplicar Tesseract OCR
   d. Extraer texto
3. Combinar texto de todas las páginas
4. Enviar a OpenAI para análisis
```

### Paso 3: Extracción con IA
```
Texto extraído (OCR o directo)
    ↓
OpenAI GPT-4o-mini analiza
    ↓
Extrae campos estructurados:
- Nombre de licitación
- Entidad convocante
- Valor estimado
- Fecha límite
- Requisitos
- etc.
```

## 🚀 Endpoint API

### POST /api/tenders/extract

**Request:**
```typescript
FormData {
  file: File (PDF)
}
```

**Response:**
```typescript
{
  success: true,
  data: {
    name: string,
    entity: string,
    category: string,
    description: string,
    estimatedValue: number,
    currency: string,
    deadline: string,
    deliveryDate: string,
    priority: string,
    requirements: string
  },
  usedOCR: boolean,  // Indica si se usó OCR
  textLength: number
}
```

## ⚙️ Configuración

### Dependencias Instaladas
```bash
npm install tesseract.js pdfjs-dist canvas
```

### Variables de Entorno
```env
OPENAI_API_KEY=sk-...  # Para análisis con IA
```

## 📊 Características

### Ventajas
✅ **Automático**: Detecta si el PDF es escaneo
✅ **Multiidioma**: Configurado para español
✅ **Robusto**: Maneja errores y continúa
✅ **Limitado**: Procesa máximo 3 páginas (optimización)
✅ **Inteligente**: Usa IA para estructurar datos

### Limitaciones
⚠️ **Velocidad**: OCR es más lento que extracción directa
⚠️ **Precisión**: Depende de calidad del escaneo
⚠️ **Recursos**: Consume más CPU y memoria
⚠️ **Páginas**: Limitado a 3 páginas por documento

## 🔍 Casos de Uso

### Caso 1: PDF con Texto (Digital)
```
Usuario sube PDF digital
    ↓
pdf-parse extrae texto directamente
    ↓
Rápido (< 2 segundos)
    ↓
OpenAI analiza y estructura
```

### Caso 2: PDF Escaneado (Imagen)
```
Usuario sube PDF escaneado
    ↓
pdf-parse no encuentra texto
    ↓
Sistema detecta y usa OCR
    ↓
Más lento (10-30 segundos)
    ↓
OpenAI analiza y estructura
```

### Caso 3: PDF Mixto
```
Usuario sube PDF con texto e imágenes
    ↓
pdf-parse extrae algo de texto
    ↓
Si texto < 100 caracteres → OCR
    ↓
OpenAI analiza y estructura
```

## 📝 Ejemplo de Uso

### En el Frontend (app/tenders/new/page.tsx)
```typescript
const handleFileUpload = async (e) => {
  const file = e.target.files?.[0]
  
  const formData = new FormData()
  formData.append("file", file)

  const response = await fetch("/api/tenders/extract", {
    method: "POST",
    body: formData,
  })

  const result = await response.json()
  
  if (result.usedOCR) {
    console.log("Se usó OCR para extraer el texto")
  }
  
  // Llenar formulario con datos extraídos
  setFormData(result.data)
}
```

## 🎨 Indicadores Visuales

El sistema muestra al usuario:
- ⏳ "Extrayendo información con IA..." (durante procesamiento)
- ✅ "Información extraída" (cuando termina)
- 📄 Nombre del archivo procesado
- ⚠️ Advertencias si falta configuración

## 🔧 Optimizaciones Implementadas

1. **Límite de Páginas**: Solo procesa 3 páginas
2. **Detección Inteligente**: Solo usa OCR si es necesario
3. **Escala Optimizada**: Renderiza a 2x para mejor calidad
4. **Manejo de Errores**: Continúa si una página falla
5. **Logging**: Muestra progreso en consola

## 📈 Rendimiento Esperado

### PDF Digital (sin OCR)
- Tiempo: 1-3 segundos
- Precisión: 95-100%
- Recursos: Bajo

### PDF Escaneado (con OCR)
- Tiempo: 10-30 segundos
- Precisión: 70-90% (depende de calidad)
- Recursos: Alto

## 🚨 Manejo de Errores

### Error 1: No se puede extraer texto
```typescript
if (!pdfText || pdfText.trim().length === 0) {
  return { error: "No se pudo extraer texto del PDF" }
}
```

### Error 2: OCR falla
```typescript
catch (ocrError) {
  throw new Error(`Error en OCR: ${ocrError.message}`)
}
```

### Error 3: IA no disponible
```typescript
if (!hasOpenAIKey) {
  return {
    data: basicExtraction,
    warning: "Configure OPENAI_API_KEY"
  }
}
```

## 🎯 Mejoras Futuras (Opcionales)

- [ ] Soporte para más idiomas (inglés, francés)
- [ ] Procesamiento de más páginas
- [ ] Cache de resultados OCR
- [ ] Preprocesamiento de imágenes (mejora calidad)
- [ ] Detección de tablas y estructuras
- [ ] Extracción de imágenes y logos
- [ ] Comparación de versiones de documentos

## 📚 Referencias

- [Tesseract.js](https://tesseract.projectnaptha.com/)
- [PDF.js](https://mozilla.github.io/pdf.js/)
- [Node Canvas](https://github.com/Automattic/node-canvas)

## ✅ Estado

**Implementado y Funcional** ✅

El sistema OCR está completamente integrado y listo para procesar PDFs de licitaciones, tanto digitales como escaneados.
