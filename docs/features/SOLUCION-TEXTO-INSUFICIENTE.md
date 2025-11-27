# 🔧 Solución: Manejo de Texto Insuficiente en PDFs

## 🐛 Problema Detectado

Al subir el PDF `380-BASES 32065001-010-2025 (1).pdf`, el sistema solo extrajo 47 caracteres:

```
Licitación: 380-BASES 32065001-010-2025 (1).pdf
```

Esto causó que GPT-4o rechazara el prompt con:
```
I'm sorry, I can't assist with that.
```

## 🔍 Causa Raíz

1. **PDF no se pudo extraer correctamente** - pdf-parse falló
2. **OCR no se activó automáticamente** - Solo se usó el nombre del archivo
3. **Texto insuficiente enviado a la API** - 47 caracteres no son suficientes
4. **Modelo rechazó el prompt** - GPT-4o no puede trabajar con tan poca información

## ✅ Soluciones Implementadas

### 1. Detección de Texto Insuficiente

```typescript
// Si el texto es muy corto (< 100 caracteres), probablemente solo sea el nombre del archivo
// Intentar OCR si aún no se ha usado
if (pdfText.trim().length < 100 && !usedOCR) {
  console.log("⚠️ Texto muy corto detectado, forzando OCR...")
  usedOCR = true
  try {
    const ocrText = await extractTextWithOCR(buffer)
    if (ocrText && ocrText.trim().length > pdfText.trim().length) {
      pdfText = ocrText
      console.log(`✅ OCR forzado completado: ${pdfText.length} caracteres extraídos`)
    }
  } catch (ocrError) {
    console.error("❌ Error con OCR forzado:", ocrError)
  }
}
```

**Beneficio:** Intenta OCR automáticamente cuando el texto es insuficiente.

### 2. Retorno de Datos Básicos

```typescript
// Si después de todo el texto sigue siendo muy corto, retornar datos básicos
if (pdfText.trim().length < 100) {
  console.log("⚠️ Texto insuficiente para análisis con IA")
  const fileName = file.name.replace(".pdf", "")
  
  return NextResponse.json({
    success: true,
    data: {
      name: fileName,
      entity: "",
      category: null,
      description: "",
      estimatedValue: null,
      currency: "MXN",
      deadline: null,
      deliveryDate: null,
      priority: "medium",
      requirements: "",
    },
    usedOCR,
    textLength: pdfText.length,
    warning: "Texto insuficiente en el PDF. No se pudo realizar extracción automática.",
  })
}
```

**Beneficio:** Evita enviar prompts inválidos a la API y retorna datos básicos.

### 3. Prompt Simplificado para Texto Corto

```typescript
// Si el texto es muy corto, usar un prompt simplificado
if (pageText.trim().length < 200) {
  return `Analiza este texto breve de una licitación y extrae la información disponible.

TEXTO:
${pageText}

Responde SOLO con un JSON válido (sin texto adicional, sin markdown):
{
  ${fieldsToExtract}
}

IMPORTANTE:
- Si NO hay información suficiente para un campo, usa null (números) o "" (texto)
- NO inventes información
- Extrae solo lo que está explícitamente en el texto`
}
```

**Beneficio:** Prompt más directo y claro para textos cortos.

### 4. Detección de Rechazo del Modelo

```typescript
// Si el modelo rechaza el prompt, detener el proceso
if (pageError instanceof Error && pageError.message.includes("I'm sorry")) {
  console.error(`\n⚠️ El modelo rechazó el prompt. Posibles causas:`)
  console.error(`   - Texto insuficiente o inválido`)
  console.error(`   - Contenido que viola políticas de OpenAI`)
  console.error(`   - Formato de prompt incorrecto`)
  console.error(`\n🛑 Deteniendo extracción y retornando datos básicos`)
  break
}
```

**Beneficio:** Detecta cuando el modelo rechaza y detiene el proceso gracefully.

## 🔄 Flujo Mejorado

### Antes

```
1. Intentar pdf-parse
2. Si falla → usar nombre del archivo (47 caracteres)
3. Enviar a GPT-4o
4. GPT-4o rechaza → Error
```

### Ahora

```
1. Intentar pdf-parse
2. Si falla → usar nombre del archivo
3. ✅ Detectar texto < 100 caracteres
4. ✅ Forzar OCR automáticamente
5. Si OCR exitoso → usar texto OCR
6. Si texto sigue < 100 → retornar datos básicos (sin llamar API)
7. Si texto >= 100 → procesar con extracción progresiva
8. Si modelo rechaza → detener y retornar datos básicos
```

## 📊 Logs Mejorados

### Caso 1: OCR Forzado Exitoso

```
📄 PDF-Parse: 47 caracteres extraídos
⚠️ Texto muy corto detectado, forzando OCR...
Convirtiendo PDF a imágenes...
✅ PDF convertido a imágenes
📄 Procesando 10 páginas con OCR (límite: 10)...
✅ OCR forzado completado: 15420 caracteres extraídos

============================================================
🚀 INICIANDO EXTRACCIÓN PROGRESIVA
============================================================
📄 Total de páginas de texto: 8
...
```

### Caso 2: Texto Insuficiente (Sin OCR)

```
📄 PDF-Parse: 47 caracteres extraídos
⚠️ Texto muy corto detectado, forzando OCR...
❌ Error con OCR forzado: No se pudo convertir PDF a imágenes
⚠️ Texto insuficiente para análisis con IA

Respuesta:
{
  "success": true,
  "data": {
    "name": "380-BASES 32065001-010-2025 (1)",
    "entity": "",
    "category": null,
    ...
  },
  "warning": "Texto insuficiente en el PDF. No se pudo realizar extracción automática."
}
```

### Caso 3: Modelo Rechaza Prompt

```
📤 ENVIANDO PROMPT A GPT-4o
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Longitud del prompt: 1523 caracteres
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📥 Respuesta recibida del modelo:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
I'm sorry, I can't assist with that.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

❌ Error procesando página 1:
   Tipo: SyntaxError
   Mensaje: Unexpected token 'I', "I'm sorry,"... is not valid JSON

⚠️ El modelo rechazó el prompt. Posibles causas:
   - Texto insuficiente o inválido
   - Contenido que viola políticas de OpenAI
   - Formato de prompt incorrecto

🛑 Deteniendo extracción y retornando datos básicos
```

## 🎯 Recomendaciones

### Para el Usuario

1. **Verificar calidad del PDF**
   - Asegurarse de que el PDF no esté corrupto
   - Verificar que el PDF tenga texto (no solo imágenes)
   - Si es un escaneo, asegurarse de que la calidad sea buena

2. **Usar PDFs con texto nativo**
   - PDFs generados digitalmente funcionan mejor
   - Evitar escaneos de baja calidad

3. **Revisar el warning**
   - Si aparece "Texto insuficiente", el PDF necesita ser revisado
   - Completar los campos manualmente

### Para el Desarrollador

1. **Monitorear logs**
   - Revisar cuántos PDFs requieren OCR forzado
   - Identificar patrones de PDFs problemáticos

2. **Ajustar umbrales**
   - Actualmente: 100 caracteres para forzar OCR
   - Puede ajustarse según necesidades

3. **Mejorar OCR**
   - Considerar usar servicios de OCR más robustos
   - Implementar pre-procesamiento de imágenes

## ✅ Resultado

El sistema ahora:

1. ✅ **Detecta texto insuficiente** automáticamente
2. ✅ **Fuerza OCR** cuando es necesario
3. ✅ **Retorna datos básicos** si no puede extraer
4. ✅ **Maneja rechazos del modelo** gracefully
5. ✅ **Proporciona warnings claros** al usuario
6. ✅ **No desperdicia llamadas a la API** con texto insuficiente

## 🔗 Archivos Modificados

- ✅ `app/api/tenders/extract/route.ts` - Manejo de texto insuficiente (Licitaciones)
- ✅ `app/api/contracts/extract/route.ts` - Manejo de texto insuficiente (Contratos)
- ✅ `SOLUCION-TEXTO-INSUFICIENTE.md` - Esta documentación

## 🧪 Pruebas Sugeridas

1. **PDF con texto nativo** - Debe extraer correctamente
2. **PDF escaneado de buena calidad** - Debe usar OCR y extraer
3. **PDF escaneado de mala calidad** - Debe retornar warning
4. **PDF corrupto** - Debe retornar warning
5. **PDF con solo imágenes** - Debe intentar OCR y retornar warning si falla
