# Configuración de Google Cloud Vision API

## 🎯 Propósito

Google Cloud Vision API se utiliza para realizar OCR (Reconocimiento Óptico de Caracteres) en PDFs escaneados o imágenes, permitiendo extraer texto de documentos que no tienen texto seleccionable.

## 📋 Requisitos Previos

- Cuenta de Google Cloud Platform (GCP)
- Tarjeta de crédito para activar la cuenta (incluye $300 de crédito gratuito)
- Acceso a la consola de Google Cloud

## 🚀 Métodos de Configuración

Hay dos formas de configurar Google Cloud Vision:

1. **API Key** (Recomendado para desarrollo) - Más simple y rápido
2. **Service Account** (Recomendado para producción) - Más seguro

---

## 📝 Método 1: API Key (Recomendado para Desarrollo)

### Ventajas
- ✅ Configuración en 2 minutos
- ✅ Solo una variable de entorno
- ✅ Perfecto para desarrollo y pruebas

### Pasos

#### 1. Crear Proyecto en Google Cloud

1. Ve a [Google Cloud Console](https://console.cloud.google.com/)
2. Click en el selector de proyectos (arriba a la izquierda)
3. Click en "Nuevo Proyecto"
4. Ingresa un nombre para tu proyecto (ej: "legalreno-ocr")
5. Click en "Crear"

#### 2. Habilitar Cloud Vision API

1. En el menú de navegación, ve a "APIs y servicios" > "Biblioteca"
2. Busca "Cloud Vision API"
3. Click en "Cloud Vision API"
4. Click en "Habilitar"

#### 3. Crear API Key

1. En el menú de navegación, ve a "APIs y servicios" > "Credenciales"
2. Click en "Crear credenciales" > "Clave de API"
3. Se creará una API Key automáticamente
4. **Copia la API Key** (ej: `AIzaSyClLavg0WH3nbmIlxRitrRkCjGos1yYJxk`)
5. (Opcional) Click en "Restringir clave" para mayor seguridad:
   - Restricciones de API: Selecciona "Cloud Vision API"
   - Restricciones de aplicación: Selecciona "Direcciones IP" y agrega tu IP

#### 4. Configurar Variable de Entorno

Agrega esta variable a tu archivo `.env`:

```bash
# Google Cloud Vision (para OCR de PDFs escaneados)
GOOGLE_VISION_API_KEY=AIzaSyClLavg0WH3nbmIlxRitrRkCjGos1yYJxk
```

¡Listo! Ya puedes usar Google Cloud Vision.

---

## 🔒 Método 2: Service Account (Recomendado para Producción)

### Ventajas
- ✅ Más seguro
- ✅ Mejor control de permisos
- ✅ Recomendado para producción

### Pasos

### 1. Crear Proyecto en Google Cloud

1. Ve a [Google Cloud Console](https://console.cloud.google.com/)
2. Click en el selector de proyectos (arriba a la izquierda)
3. Click en "Nuevo Proyecto"
4. Ingresa un nombre para tu proyecto (ej: "legalreno-ocr")
5. Click en "Crear"

### 2. Habilitar Cloud Vision API

1. En el menú de navegación, ve a "APIs y servicios" > "Biblioteca"
2. Busca "Cloud Vision API"
3. Click en "Cloud Vision API"
4. Click en "Habilitar"

### 3. Crear Service Account

1. En el menú de navegación, ve a "IAM y administración" > "Cuentas de servicio"
2. Click en "Crear cuenta de servicio"
3. Ingresa los detalles:
   - **Nombre**: `vision-ocr-service`
   - **ID**: Se genera automáticamente
   - **Descripción**: "Service account para OCR con Vision API"
4. Click en "Crear y continuar"
5. Asigna el rol: **Cloud Vision API User** (o **Editor** para más permisos)
6. Click en "Continuar" y luego "Listo"

### 4. Crear y Descargar Clave JSON

1. En la lista de cuentas de servicio, encuentra la que acabas de crear
2. Click en los tres puntos (⋮) a la derecha
3. Selecciona "Administrar claves"
4. Click en "Agregar clave" > "Crear clave nueva"
5. Selecciona formato **JSON**
6. Click en "Crear"
7. Se descargará un archivo JSON con las credenciales

### 5. Extraer Información del JSON

El archivo JSON descargado contiene toda la información necesaria. Ábrelo y busca estos campos:

```json
{
  "type": "service_account",
  "project_id": "tu-proyecto-id",
  "private_key_id": "...",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n",
  "client_email": "vision-ocr-service@tu-proyecto.iam.gserviceaccount.com",
  "client_id": "...",
  "auth_uri": "...",
  "token_uri": "...",
  "auth_provider_x509_cert_url": "...",
  "client_x509_cert_url": "..."
}
```

### 6. Configurar Variables de Entorno

Agrega estas variables a tu archivo `.env`:

```bash
# Google Cloud Vision (para OCR de PDFs escaneados)
GOOGLE_CLOUD_PROJECT_ID=tu-proyecto-id
GOOGLE_CLOUD_CLIENT_EMAIL=vision-ocr-service@tu-proyecto.iam.gserviceaccount.com
GOOGLE_CLOUD_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nTu clave privada aquí\n-----END PRIVATE KEY-----\n"
```

**IMPORTANTE**: 
- La clave privada debe estar entre comillas dobles
- Mantén los `\n` en la clave privada (no los reemplaces con saltos de línea reales)
- No compartas estas credenciales en repositorios públicos

### 7. Instalar Dependencia

Instala el paquete de Google Cloud Vision:

```bash
npm install @google-cloud/vision
```

## 💰 Costos

### Precios de Cloud Vision API (OCR)

- **Primeras 1,000 unidades/mes**: GRATIS
- **1,001 - 5,000,000 unidades**: $1.50 por 1,000 unidades
- **5,000,001+ unidades**: $0.60 por 1,000 unidades

**Nota**: Una "unidad" = una página de documento o una imagen

### Ejemplo de Costos

- **100 PDFs de 10 páginas** = 1,000 páginas = GRATIS
- **1,000 PDFs de 10 páginas** = 10,000 páginas = ~$13.50/mes
- **10,000 PDFs de 10 páginas** = 100,000 páginas = ~$148.50/mes

### Crédito Gratuito

Google Cloud ofrece:
- **$300 de crédito gratuito** para nuevos usuarios (válido por 90 días)
- **Nivel gratuito permanente** de 1,000 unidades/mes

## ✅ Verificar Configuración

Para verificar que todo está configurado correctamente, puedes usar este script de prueba:

```typescript
// scripts/test-google-vision.ts
import { extractTextWithGoogleVision } from "@/lib/google-vision"
import { readFileSync } from "fs"

async function testVision() {
  try {
    const pdfBuffer = readFileSync("./test-document.pdf")
    const result = await extractTextWithGoogleVision(pdfBuffer)
    
    console.log("✅ Google Cloud Vision configurado correctamente")
    console.log(`📄 Texto extraído: ${result.text.length} caracteres`)
    console.log(`📊 Confianza: ${(result.confidence * 100).toFixed(2)}%`)
  } catch (error) {
    console.error("❌ Error:", error)
  }
}

testVision()
```

Ejecutar:
```bash
npx tsx scripts/test-google-vision.ts
```

## 🔒 Seguridad

### Mejores Prácticas

1. **Nunca** commits el archivo JSON de credenciales al repositorio
2. Agrega `*.json` al `.gitignore` si contiene credenciales
3. Usa variables de entorno para las credenciales
4. Rota las claves periódicamente (cada 90 días recomendado)
5. Usa diferentes service accounts para desarrollo y producción

### Restringir Permisos

Para mayor seguridad, puedes restringir la service account:

1. Ve a "IAM y administración" > "IAM"
2. Encuentra tu service account
3. Edita los permisos
4. Asigna solo el rol mínimo necesario: **Cloud Vision API User**

### Limitar Uso por IP (Opcional)

1. Ve a "APIs y servicios" > "Credenciales"
2. Click en tu service account
3. En "Restricciones de API", selecciona "Restringir clave"
4. Selecciona solo "Cloud Vision API"

## 🐛 Solución de Problemas

### Error: "Cloud Vision API has not been enabled"

**Solución**: Habilita la API en la consola de Google Cloud (Paso 2)

### Error: "Permission denied"

**Solución**: Verifica que la service account tenga el rol correcto (Cloud Vision API User)

### Error: "Invalid credentials"

**Solución**: 
- Verifica que las variables de entorno estén correctamente configuradas
- Asegúrate de que la clave privada tenga los `\n` correctos
- Verifica que el email de la service account sea correcto

### Error: "Quota exceeded"

**Solución**: 
- Verifica tu uso en la consola de Google Cloud
- Considera aumentar tu cuota o esperar al siguiente mes
- Revisa si hay un límite de rate (requests por segundo)

### El texto extraído está incompleto

**Solución**:
- Verifica la calidad del PDF escaneado
- Asegúrate de que el PDF no esté protegido o encriptado
- Prueba con un PDF de mejor calidad

## 📊 Monitoreo de Uso

### Ver Uso Actual

1. Ve a [Google Cloud Console](https://console.cloud.google.com/)
2. Selecciona tu proyecto
3. Ve a "APIs y servicios" > "Panel"
4. Click en "Cloud Vision API"
5. Ve a la pestaña "Cuotas y límites del sistema"

### Configurar Alertas de Presupuesto

1. Ve a "Facturación" > "Presupuestos y alertas"
2. Click en "Crear presupuesto"
3. Configura un límite mensual (ej: $50)
4. Configura alertas al 50%, 90% y 100%

## 🔄 Alternativas

Si Google Cloud Vision no es viable, considera:

1. **AWS Textract**: Similar a Vision API, de Amazon
2. **Azure Computer Vision**: Servicio de Microsoft
3. **Tesseract.js**: OCR local gratuito (menos preciso)
4. **OCR.space**: API gratuita con límites

## 📚 Recursos Adicionales

- [Documentación oficial de Cloud Vision](https://cloud.google.com/vision/docs)
- [Guía de precios](https://cloud.google.com/vision/pricing)
- [Ejemplos de código](https://github.com/googleapis/nodejs-vision)
- [Mejores prácticas de seguridad](https://cloud.google.com/iam/docs/best-practices-service-accounts)

---

**Fecha de creación**: 28 de noviembre de 2025
**Última actualización**: 28 de noviembre de 2025
