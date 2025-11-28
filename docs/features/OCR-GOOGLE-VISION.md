# OCR con Google Cloud Vision API

## 🎯 Objetivo

Implementar extracción de texto robusta y precisa de PDFs escaneados usando Google Cloud Vision API, eliminando la necesidad de procesamiento local con Tesseract.

## ✅ Implementación Completada

### Cambios Realizados

1. **Nueva utilidad**: `lib/google-vision.ts`
   - Función `extractTextWithGoogleVision()` para PDFs
   - Función `extractTextFromImage()` para imágenes
   - Verificación de configuración
   - Manejo de errores robusto

2. **Actualización de endpoints**:
   - `app/api/tenders/extract/route.ts` - Licitaciones
   - `app/api/contracts/extract/route.ts` - Contratos

3. **Documentación**:
   - Guía completa de configuración
   - Información de costos
   - Solución de problemas

## 🔄 Flujo de Extracción

### Proceso Mejorado

```
1. Recibir PDF
   ↓
2. Intentar extracción directa con pdf-parse
   ↓
3. ¿Texto suficiente? (> 100 caracteres)
   ├─ SÍ → Usar texto extraído
   └─ NO → Continuar con OCR
       ↓
4. ¿Google Vision configurado?
   ├─ SÍ → Usar Google Cloud Vision API
   │        ↓
   │        Enviar PDF completo a Vision API
   │        ↓
   │        Recibir texto + confianza
   │        ↓
   │        Usar texto de Vision
   └─ NO → Usar nombre de archivo como fallback
       ↓
5. Analizar texto con OpenAI GPT-4o-mini
   ↓
6. Retornar datos extraídos
```

## 🆚 Comparación: Tesseract vs Google Vision

### Tesseract.js (Anterior)

❌ **Desventajas**:
- Requiere procesamiento local (CPU intensivo)
- Necesita convertir PDF a imágenes (pdf-poppler)
- Menor precisión en documentos complejos
- Más lento (varios segundos por página)
- Requiere instalación de dependencias nativas
- Problemas con diferentes formatos de PDF
- Manejo manual de archivos temporales

✅ **Ventajas**:
- Gratuito
- No requiere conexión a internet
- Sin límites de uso

### Google Cloud Vision (Actual)

✅ **Ventajas**:
- Procesamiento en la nube (sin carga local)
- Mayor precisión (90-95% típicamente)
- Más rápido (1-2 segundos por documento)
- Maneja PDFs directamente (sin conversión)
- Soporta múltiples idiomas automáticamente
- Detecta orientación y corrige automáticamente
- API simple y confiable
- Mantenimiento por Google

❌ **Desventajas**:
- Requiere configuración de Google Cloud
- Costo después de 1,000 páginas/mes
- Requiere conexión a internet

## 💰 Análisis de Costos

### Escenarios de Uso

#### Uso Bajo (< 1,000 páginas/mes)
- **Costo**: $0 (nivel gratuito)
- **Ejemplo**: 100 licitaciones de 10 páginas
- **Recomendación**: ✅ Ideal para Google Vision

#### Uso Medio (1,000 - 10,000 páginas/mes)
- **Costo**: ~$13.50/mes
- **Ejemplo**: 1,000 licitaciones de 10 páginas
- **Recomendación**: ✅ Muy rentable considerando la precisión

#### Uso Alto (10,000 - 100,000 páginas/mes)
- **Costo**: ~$148.50/mes
- **Ejemplo**: 10,000 licitaciones de 10 páginas
- **Recomendación**: ✅ Aún rentable vs alternativas

#### Uso Muy Alto (> 100,000 páginas/mes)
- **Costo**: > $150/mes
- **Recomendación**: ⚠️ Considerar optimizaciones o alternativas

### ROI (Retorno de Inversión)

**Tiempo ahorrado por documento**:
- Extracción manual: ~10 minutos
- Con OCR: ~5 segundos

**Valor del tiempo**:
- 100 documentos/mes = 16.6 horas ahorradas
- A $50/hora = $833 de valor
- Costo de Vision: $0-13.50
- **ROI: 6,200%+**

## 🔧 Configuración

### Variables de Entorno Requeridas

```bash
# Google Cloud Vision
GOOGLE_CLOUD_PROJECT_ID=your-project-id
GOOGLE_CLOUD_CLIENT_EMAIL=service-account@project.iam.gserviceaccount.com
GOOGLE_CLOUD_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

### Instalación de Dependencia

```bash
npm install @google-cloud/vision
```

### Verificación

```typescript
import { isGoogleVisionConfigured } from "@/lib/google-vision"

if (isGoogleVisionConfigured()) {
  console.log("✅ Google Vision está configurado")
} else {
  console.log("❌ Google Vision no está configurado")
}
```

## 📊 Características de Google Vision

### Capacidades

1. **OCR de Documentos**
   - Extracción de texto de PDFs
   - Detección de estructura de documento
   - Reconocimiento de tablas
   - Detección de idioma automática

2. **Procesamiento de Imágenes**
   - Corrección de orientación
   - Mejora de contraste
   - Eliminación de ruido
   - Detección de bordes

3. **Idiomas Soportados**
   - Español ✅
   - Inglés ✅
   - +50 idiomas más

4. **Formatos Soportados**
   - PDF (hasta 5 páginas por request)
   - PNG, JPEG, GIF, BMP
   - TIFF, WebP

### Limitaciones

- **Tamaño máximo**: 20 MB por archivo
- **Páginas por request**: 5 páginas (PDFs)
- **Rate limit**: 1,800 requests/minuto
- **Timeout**: 60 segundos por request

## 🚀 Uso en el Sistema

### Extracción de Licitaciones

```typescript
// Automático en /api/tenders/extract
POST /api/tenders/extract
Content-Type: multipart/form-data

file: [PDF escaneado]

// Respuesta
{
  "success": true,
  "data": {
    "name": "Licitación extraída...",
    "entity": "Entidad convocante...",
    // ... más campos
  },
  "usedOCR": true,
  "textLength": 15234,
  "pagesProcessed": 10
}
```

### Extracción de Contratos

```typescript
// Automático en /api/contracts/extract
POST /api/contracts/extract
Content-Type: multipart/form-data

file: [PDF escaneado]

// Respuesta
{
  "success": true,
  "data": {
    "name": "Contrato extraído...",
    "client": "Cliente...",
    // ... más campos
  },
  "usedOCR": true,
  "fileUrl": "/documents/contract.pdf"
}
```

## 📈 Métricas y Monitoreo

### Logs Detallados

El sistema proporciona logs completos del proceso:

```
============================================================
🔍 INICIANDO EXTRACCIÓN CON GOOGLE CLOUD VISION
============================================================
📊 Tamaño del PDF: 245.67 KB
📊 Proyecto: legalreno-ocr

✅ Cliente de Vision API inicializado
✅ PDF convertido a base64

📄 Enviando PDF a Google Cloud Vision...
────────────────────────────────────────────────────────────
✅ Respuesta recibida de Google Cloud Vision

============================================================
📊 RESULTADO DE GOOGLE CLOUD VISION
============================================================
✅ Caracteres extraídos: 15234
✅ Palabras aproximadas: 2456
✅ Confianza promedio: 94.56%
✅ Páginas procesadas: 10

📝 Muestra del texto extraído:
────────────────────────────────────────────────────────────
LICITACIÓN PÚBLICA NACIONAL
LA-009GYR001-E123-2025
...
────────────────────────────────────────────────────────────
============================================================
```

### Información Retornada

```typescript
{
  usedOCR: boolean,           // Si se usó OCR
  textLength: number,         // Caracteres extraídos
  pagesProcessed: number,     // Páginas procesadas
  extractionMethod: string    // "progressive-extraction"
}
```

## 🔄 Fallback Strategy

El sistema tiene múltiples niveles de fallback:

1. **pdf-parse** (extracción directa)
2. **Google Cloud Vision** (si configurado)
3. **Nombre de archivo** (último recurso)

Esto asegura que siempre se pueda crear un registro, incluso si la extracción falla.

## 🐛 Manejo de Errores

### Errores Comunes

1. **"Google Cloud Vision no está configurado"**
   - Solución: Configurar variables de entorno

2. **"Permission denied"**
   - Solución: Verificar permisos de service account

3. **"Quota exceeded"**
   - Solución: Esperar al siguiente mes o aumentar cuota

4. **"Invalid PDF"**
   - Solución: Verificar que el archivo sea un PDF válido

### Logs de Error

```typescript
❌ ERROR CON GOOGLE CLOUD VISION
❌ Tipo: Error
❌ Mensaje: Permission denied
❌ Stack: ...
```

## 📚 Recursos

- [Documentación de Google Vision](https://cloud.google.com/vision/docs)
- [Guía de configuración](./GOOGLE-CLOUD-VISION-SETUP.md)
- [Precios de Vision API](https://cloud.google.com/vision/pricing)

## 🎯 Próximas Mejoras

- [ ] Caché de resultados de OCR
- [ ] Procesamiento por lotes (batch)
- [ ] Detección de tablas y estructura
- [ ] Extracción de metadatos del PDF
- [ ] Comparación de calidad OCR vs extracción directa
- [ ] Dashboard de uso y costos
- [ ] Alertas de cuota

---

**Fecha de implementación**: 28 de noviembre de 2025
**Versión**: 1.0
**Estado**: ✅ Implementado y funcional
