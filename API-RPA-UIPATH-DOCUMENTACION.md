Pu# 🤖 API para UiPath RPA - Documentación Completa

## 📋 Descripción General

APIs REST seguras para que UiPath RPA pueda insertar licitaciones automáticamente en el sistema LegalHub.

## 🔐 Autenticación

### API Keys

Todas las solicitudes deben incluir una API Key en el header:

```http
X-API-Key: lh_your_api_key_here
```

O alternativamente:

```http
Authorization: Bearer lh_your_api_key_here
```

### Generar API Key

1. Agregar a `.env`:
```bash
RPA_API_KEYS=lh_abc123...,lh_def456...
```

2. Generar nueva key:
```bash
node -e "console.log('lh_' + require('crypto').randomBytes(32).toString('hex'))"
```

### Seguridad

- ✅ **API Keys** - Autenticación por token
- ✅ **Rate Limiting** - 100 req/min por key
- ✅ **Permisos** - Control granular de acceso
- ✅ **Validación** - Verificación de datos
- ✅ **Duplicados** - Detección automática

## 📡 Endpoints Disponibles

### 1. Crear Licitación Individual

**Endpoint:** `POST /api/rpa/tenders`

**Headers:**
```http
Content-Type: application/json
X-API-Key: lh_your_api_key_here
```

**Body:**
```json
{
  "title": "Licitación de Servicios de TI",
  "entity": "Gobierno del Estado de Jalisco",
  "reference": "LIC-2025-001",
  "description": "Servicios de desarrollo de software",
  "amount": 1500000,
  "currency": "MXN",
  "deadline": "2025-12-31T23:59:59Z",
  "status": "open",
  "state": "JAL",
  "requirements": [
    "Experiencia mínima 5 años",
    "Certificación ISO 9001"
  ]
}
```

**Campos:**

| Campo | Tipo | Requerido | Descripción |
|-------|------|-----------|-------------|
| title | string | ✅ Sí | Título de la licitación |
| entity | string | ✅ Sí | Entidad convocante |
| reference | string | ❌ No | Referencia única (se genera si no se proporciona) |
| description | string | ❌ No | Descripción detallada |
| amount | number | ✅ Sí | Monto de la licitación |
| currency | string | ❌ No | Moneda (USD, EUR, MXN). Default: MXN |
| deadline | string | ✅ Sí | Fecha límite (ISO 8601) |
| status | string | ❌ No | Estado (open, in-progress, submitted). Default: open |
| state | string | ❌ No | Estado de México (CDMX, JAL, NL, etc.) |
| requirements | array | ❌ No | Lista de requisitos |

**Response Exitoso (201):**
```json
{
  "success": true,
  "message": "Licitación creada exitosamente",
  "tender": {
    "id": "507f1f77bcf86cd799439011",
    "reference": "LIC-2025-001",
    "title": "Licitación de Servicios de TI",
    "entity": "Gobierno del Estado de Jalisco",
    "amount": 1500000,
    "deadline": "2025-12-31T23:59:59.000Z"
  }
}
```

**Response Error (400):**
```json
{
  "error": "Campos requeridos faltantes",
  "missingFields": ["title", "amount"]
}
```

**Response Duplicado (409):**
```json
{
  "error": "Licitación duplicada",
  "message": "Ya existe una licitación con esta referencia",
  "existingId": "507f1f77bcf86cd799439011"
}
```

### 2. Obtener Licitaciones

**Endpoint:** `GET /api/rpa/tenders`

**Headers:**
```http
X-API-Key: lh_your_api_key_here
```

**Query Parameters:**

| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| reference | string | Filtrar por referencia |
| status | string | Filtrar por estado |
| limit | number | Límite de resultados (max 100) |

**Ejemplos:**
```http
GET /api/rpa/tenders?limit=10
GET /api/rpa/tenders?reference=LIC-2025-001
GET /api/rpa/tenders?status=open&limit=50
```

**Response (200):**
```json
{
  "success": true,
  "count": 2,
  "tenders": [
    {
      "id": "507f1f77bcf86cd799439011",
      "reference": "LIC-2025-001",
      "title": "Licitación de Servicios de TI",
      "entity": "Gobierno del Estado de Jalisco",
      "amount": 1500000,
      "currency": "MXN",
      "deadline": "2025-12-31T23:59:59.000Z",
      "status": "open",
      "state": "JAL",
      "createdAt": "2025-11-27T10:00:00.000Z"
    }
  ]
}
```

### 3. Subir Documentos a Licitación

**Endpoint:** `POST /api/rpa/tenders/{id}/documents`

**Headers:**
```http
Content-Type: multipart/form-data
X-API-Key: lh_your_api_key_here
```

**Form Data:**

| Campo | Tipo | Requerido | Descripción |
|-------|------|-----------|-------------|
| files | File[] | ✅ Sí | Archivos a subir (máximo 10) |
| type | string | ❌ No | Tipo de documento (general, bases, anexo, etc.) |
| name | string | ❌ No | Nombre del documento (usa nombre del archivo si no se proporciona) |
| uploadedBy | string | ❌ No | Nombre de quien sube (default: "RPA System") |

**Tipos de archivo permitidos:**
- PDF (`.pdf`)
- Word (`.doc`, `.docx`)
- Excel (`.xls`, `.xlsx`)
- Imágenes (`.jpg`, `.jpeg`, `.png`)

**Límites:**
- Máximo 10 archivos por request
- Máximo 50MB por archivo
- Rate limit: 50 uploads por minuto

**Response Exitoso (201):**
```json
{
  "success": true,
  "message": "3 documento(s) subido(s) exitosamente",
  "uploaded": 3,
  "failed": 0,
  "documents": [
    {
      "name": "Bases_Licitacion.pdf",
      "type": "bases",
      "url": "/uploads/tenders/507f1f77bcf86cd799439011/1732704000000_Bases_Licitacion.pdf",
      "size": 2048576
    },
    {
      "name": "Anexo_Tecnico.pdf",
      "type": "anexo",
      "url": "/uploads/tenders/507f1f77bcf86cd799439011/1732704001000_Anexo_Tecnico.pdf",
      "size": 1024000
    }
  ]
}
```

**Response con Errores Parciales (201):**
```json
{
  "success": true,
  "message": "2 documento(s) subido(s) exitosamente",
  "uploaded": 2,
  "failed": 1,
  "documents": [...],
  "errors": [
    {
      "file": "archivo_grande.pdf",
      "error": "Archivo excede 50MB"
    }
  ]
}
```

### 4. Obtener Documentos de Licitación

**Endpoint:** `GET /api/rpa/tenders/{id}/documents`

**Headers:**
```http
X-API-Key: lh_your_api_key_here
```

**Response (200):**
```json
{
  "success": true,
  "tenderId": "507f1f77bcf86cd799439011",
  "count": 3,
  "documents": [
    {
      "name": "Bases_Licitacion.pdf",
      "type": "bases",
      "url": "/uploads/tenders/507f1f77bcf86cd799439011/1732704000000_Bases_Licitacion.pdf",
      "uploadedAt": "2025-11-27T10:00:00.000Z",
      "uploadedBy": "RPA System",
      "status": "pending",
      "size": 2048576,
      "mimeType": "application/pdf"
    }
  ]
}
```

### 5. Crear Licitaciones en Batch

**Endpoint:** `POST /api/rpa/tenders/batch`

**Headers:**
```http
Content-Type: application/json
X-API-Key: lh_your_api_key_here
```

**Body:**
```json
{
  "tenders": [
    {
      "title": "Licitación 1",
      "entity": "Gobierno de Jalisco",
      "reference": "LIC-2025-001",
      "amount": 1000000,
      "deadline": "2025-12-31T23:59:59Z"
    },
    {
      "title": "Licitación 2",
      "entity": "Gobierno de Nuevo León",
      "reference": "LIC-2025-002",
      "amount": 2000000,
      "deadline": "2025-12-31T23:59:59Z"
    }
  ]
}
```

**Límites:**
- Máximo 100 licitaciones por batch
- Rate limit: 10 batch requests por minuto

**Response (201):**
```json
{
  "success": true,
  "summary": {
    "total": 2,
    "created": 2,
    "failed": 0,
    "duplicates": 0
  },
  "results": {
    "success": [
      {
        "index": 0,
        "id": "507f1f77bcf86cd799439011",
        "reference": "LIC-2025-001",
        "title": "Licitación 1"
      },
      {
        "index": 1,
        "id": "507f1f77bcf86cd799439012",
        "reference": "LIC-2025-002",
        "title": "Licitación 2"
      }
    ],
    "failed": [],
    "duplicates": []
  }
}
```

## 🔒 Códigos de Estado HTTP

| Código | Significado |
|--------|-------------|
| 200 | OK - Solicitud exitosa |
| 201 | Created - Recurso creado |
| 400 | Bad Request - Datos inválidos |
| 401 | Unauthorized - API Key inválida |
| 403 | Forbidden - Sin permisos |
| 409 | Conflict - Recurso duplicado |
| 429 | Too Many Requests - Rate limit excedido |
| 500 | Internal Server Error - Error del servidor |

## 🚦 Rate Limiting

### Límites por Endpoint

| Endpoint | Límite | Ventana |
|----------|--------|---------|
| POST /api/rpa/tenders | 100 req | 1 minuto |
| GET /api/rpa/tenders | 100 req | 1 minuto |
| POST /api/rpa/tenders/{id}/documents | 50 req | 1 minuto |
| GET /api/rpa/tenders/{id}/documents | 100 req | 1 minuto |
| POST /api/rpa/tenders/batch | 10 req | 1 minuto |

### Headers de Rate Limit

```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 2025-11-27T10:01:00.000Z
```

## 🔄 Flujo Completo: Crear Licitación + Subir Documentos

### Ejemplo End-to-End

```vb
' ============================================
' PASO 1: Crear Licitación
' ============================================
Dim tenderData As New Dictionary(Of String, Object) From {
    {"title", "Licitación de Servicios de TI 2025"},
    {"entity", "Gobierno del Estado de Jalisco"},
    {"reference", "LIC-JAL-2025-001"},
    {"amount", 1500000},
    {"currency", "MXN"},
    {"deadline", "2025-12-31T23:59:59Z"},
    {"status", "open"}
}

Dim jsonBody As String = JsonConvert.SerializeObject(tenderData)
Dim client As New HttpClient()
client.DefaultRequestHeaders.Add("X-API-Key", apiKey)

' Crear licitación
Dim content As New StringContent(jsonBody, Encoding.UTF8, "application/json")
Dim response = Await client.PostAsync(apiUrl + "/tenders", content)

If response.StatusCode <> HttpStatusCode.Created Then
    Throw New Exception("Error al crear licitación: " + response.StatusCode.ToString())
End If

' Obtener ID de la licitación creada
Dim result = Await response.Content.ReadAsStringAsync()
Dim createdTender = JsonConvert.DeserializeObject(Of Dictionary(Of String, Object))(result)
Dim tenderId As String = createdTender("tender")("id").ToString()

Log.Information("Licitación creada con ID: " + tenderId)

' ============================================
' PASO 2: Descargar documentos del portal
' ============================================
Dim downloadedFiles As New List(Of String)

' Descargar bases de licitación
Dim basesUrl = "https://portal-licitaciones.gob.mx/bases/LIC-JAL-2025-001.pdf"
Dim basesPath = "C:\Temp\Bases_LIC-JAL-2025-001.pdf"
DownloadFile(basesUrl, basesPath)
downloadedFiles.Add(basesPath)

' Descargar anexo técnico
Dim anexoUrl = "https://portal-licitaciones.gob.mx/anexos/LIC-JAL-2025-001_anexo.pdf"
Dim anexoPath = "C:\Temp\Anexo_LIC-JAL-2025-001.pdf"
DownloadFile(anexoUrl, anexoPath)
downloadedFiles.Add(anexoPath)

Log.Information("Documentos descargados: " + downloadedFiles.Count.ToString())

' ============================================
' PASO 3: Subir documentos a la licitación
' ============================================
Dim formData As New MultipartFormDataContent()

' Agregar cada archivo
For Each filePath In downloadedFiles
    Dim fileStream = File.OpenRead(filePath)
    Dim fileName = Path.GetFileName(filePath)
    Dim fileContent As New StreamContent(fileStream)
    fileContent.Headers.ContentType = New MediaTypeHeaderValue("application/pdf")
    formData.Add(fileContent, "files", fileName)
Next

' Agregar metadata
formData.Add(New StringContent("bases"), "type")
formData.Add(New StringContent("UiPath RPA Bot"), "uploadedBy")

' Subir documentos
Dim uploadUrl = apiUrl + "/tenders/" + tenderId + "/documents"
Dim uploadResponse = Await client.PostAsync(uploadUrl, formData)

If uploadResponse.StatusCode = HttpStatusCode.Created Then
    Dim uploadResult = Await uploadResponse.Content.ReadAsStringAsync()
    Dim uploadData = JsonConvert.DeserializeObject(Of Dictionary(Of String, Object))(uploadResult)
    Log.Information("Documentos subidos: " + uploadData("uploaded").ToString())
Else
    Log.Error("Error al subir documentos: " + uploadResponse.StatusCode.ToString())
End If

' ============================================
' PASO 4: Limpiar archivos temporales
' ============================================
For Each filePath In downloadedFiles
    If File.Exists(filePath) Then
        File.Delete(filePath)
    End If
Next

Log.Information("Proceso completado exitosamente")
```

## 🤖 Integración con UiPath

### 1. Configuración Inicial

**Variables en UiPath:**
```
API_BASE_URL = "https://tu-dominio.com/api/rpa"
API_KEY = "lh_your_api_key_here"
```

### 2. Actividad HTTP Request

**Crear Licitación Individual:**

```vb
' Configurar HTTP Request
Method: POST
Endpoint: API_BASE_URL + "/tenders"
Headers: 
  - Content-Type: application/json
  - X-API-Key: API_KEY
Body: 
{
  "title": title_variable,
  "entity": entity_variable,
  "amount": amount_variable,
  "deadline": deadline_variable
}
```

### 3. Ejemplo de Workflow UiPath

```
┌─────────────────────────────────────────┐
│ 1. Extraer datos de portal web         │
│    - Título                             │
│    - Entidad                            │
│    - Monto                              │
│    - Fecha límite                       │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│ 2. Validar datos extraídos              │
│    - Verificar campos requeridos        │
│    - Formatear fechas                   │
│    - Convertir montos                   │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│ 3. Construir JSON                       │
│    - Crear objeto con datos             │
│    - Serializar a JSON                  │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│ 4. HTTP Request POST                    │
│    - Endpoint: /api/rpa/tenders         │
│    - Headers: API Key                   │
│    - Body: JSON                         │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│ 5. Procesar respuesta                   │
│    - Si 201: Éxito                      │
│    - Si 409: Duplicado (skip)           │
│    - Si 400: Log error                  │
│    - Si 429: Esperar y reintentar       │
└─────────────────────────────────────────┘
```

### 4. Subir Documentos desde UiPath

**Workflow:**
```
┌─────────────────────────────────────────┐
│ 1. Crear licitación                     │
│    - POST /api/rpa/tenders              │
│    - Guardar ID retornado               │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│ 2. Descargar documentos del portal      │
│    - Bases de licitación                │
│    - Anexos técnicos                    │
│    - Otros documentos                   │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│ 3. Preparar FormData                    │
│    - Agregar archivos                   │
│    - Agregar metadata                   │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│ 4. POST /api/rpa/tenders/{id}/documents │
│    - Content-Type: multipart/form-data  │
│    - Headers: API Key                   │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│ 5. Verificar respuesta                  │
│    - Documentos subidos exitosamente    │
│    - Manejar errores si los hay         │
└─────────────────────────────────────────┘
```

**Código VB.NET:**
```vb
' Después de crear la licitación
Dim tenderId As String = createdTender("tender")("id").ToString()

' Preparar archivos para subir
Dim filesToUpload As New List(Of String) From {
    "C:\Downloads\Bases_Licitacion.pdf",
    "C:\Downloads\Anexo_Tecnico.pdf",
    "C:\Downloads\Formato_Propuesta.xlsx"
}

' Crear MultipartFormDataContent
Dim formData As New MultipartFormDataContent()

' Agregar archivos
For Each filePath In filesToUpload
    Dim fileStream = File.OpenRead(filePath)
    Dim fileName = Path.GetFileName(filePath)
    Dim fileContent As New StreamContent(fileStream)
    fileContent.Headers.ContentType = New MediaTypeHeaderValue("application/octet-stream")
    formData.Add(fileContent, "files", fileName)
Next

' Agregar metadata
formData.Add(New StringContent("bases"), "type")
formData.Add(New StringContent("RPA Bot"), "uploadedBy")

' Configurar HTTP Request
Dim client As New HttpClient()
client.DefaultRequestHeaders.Add("X-API-Key", apiKey)

' Enviar solicitud
Dim uploadUrl = apiUrl + "/tenders/" + tenderId + "/documents"
Dim response = Await client.PostAsync(uploadUrl, formData)

' Procesar respuesta
If response.StatusCode = HttpStatusCode.Created Then
    Dim result = Await response.Content.ReadAsStringAsync()
    Dim uploadResult = JsonConvert.DeserializeObject(Of Dictionary(Of String, Object))(result)
    Log.Information("Documentos subidos: " + uploadResult("uploaded").ToString())
Else
    Log.Error("Error al subir documentos: " + response.StatusCode.ToString())
End If
```

### 5. Código de Ejemplo UiPath (VB.NET)

```vb
' Crear objeto de licitación
Dim tenderData As New Dictionary(Of String, Object) From {
    {"title", scrapedTitle},
    {"entity", scrapedEntity},
    {"reference", scrapedReference},
    {"amount", CDbl(scrapedAmount)},
    {"deadline", scrapedDeadline.ToString("yyyy-MM-ddTHH:mm:ssZ")},
    {"status", "open"}
}

' Serializar a JSON
Dim jsonBody As String = JsonConvert.SerializeObject(tenderData)

' Configurar HTTP Request
Dim request As New HttpClient()
request.DefaultRequestHeaders.Add("X-API-Key", apiKey)

' Enviar solicitud
Dim content As New StringContent(jsonBody, Encoding.UTF8, "application/json")
Dim response = Await request.PostAsync(apiUrl + "/tenders", content)

' Procesar respuesta
If response.StatusCode = HttpStatusCode.Created Then
    Dim result = Await response.Content.ReadAsStringAsync()
    Dim tender = JsonConvert.DeserializeObject(Of Dictionary(Of String, Object))(result)
    Log.Information("Licitación creada: " + tender("tender")("id").ToString())
ElseIf response.StatusCode = HttpStatusCode.Conflict Then
    Log.Warning("Licitación duplicada, omitiendo...")
Else
    Log.Error("Error al crear licitación: " + response.StatusCode.ToString())
End If
```

### 5. Manejo de Errores en UiPath

```vb
Try
    ' Intentar crear licitación
    CreateTender(tenderData)
Catch ex As HttpRequestException When ex.StatusCode = 429
    ' Rate limit excedido - esperar 60 segundos
    Log.Warning("Rate limit excedido, esperando...")
    System.Threading.Thread.Sleep(60000)
    ' Reintentar
    CreateTender(tenderData)
Catch ex As HttpRequestException When ex.StatusCode = 409
    ' Duplicado - continuar con siguiente
    Log.Information("Licitación duplicada, omitiendo...")
    Continue For
Catch ex As Exception
    ' Otro error - registrar y continuar
    Log.Error("Error: " + ex.Message)
    Continue For
End Try
```

## 📊 Batch Processing en UiPath

### Estrategia Recomendada

```vb
' Acumular licitaciones en lista
Dim tendersBatch As New List(Of Dictionary(Of String, Object))

For Each item In scrapedItems
    tendersBatch.Add(CreateTenderObject(item))
    
    ' Enviar batch cada 50 items
    If tendersBatch.Count >= 50 Then
        SendBatch(tendersBatch)
        tendersBatch.Clear()
        System.Threading.Thread.Sleep(6000) ' Esperar 6 segundos entre batches
    End If
Next

' Enviar items restantes
If tendersBatch.Count > 0 Then
    SendBatch(tendersBatch)
End If
```

## 🔍 Detección de Estados

El sistema detecta automáticamente el estado de México desde el campo `entity`:

**Ejemplos:**
- "Gobierno del Estado de Jalisco" → `JAL`
- "Ayuntamiento de Guadalajara" → `JAL`
- "Secretaría de Educación de Nuevo León" → `NL`
- "Instituto de Salud de la Ciudad de México" → `CDMX`

**Estados soportados:**
```
CDMX, JAL, NL, MEX, PUE, GTO, VER, QRO, CHIH, COAH,
TAMPS, SIN, BCN, YUC, SON, CHIS, OAX, TAB, CAMP, QROO,
AGS, BCS, COL, DGO, GRO, HGO, MICH, MOR, NAY, SLP, TLAX, ZAC
```

## 🧪 Testing

### cURL Examples

**Crear licitación:**
```bash
curl -X POST https://tu-dominio.com/api/rpa/tenders \
  -H "Content-Type: application/json" \
  -H "X-API-Key: lh_your_api_key_here" \
  -d '{
    "title": "Test Licitación",
    "entity": "Gobierno de Jalisco",
    "amount": 1000000,
    "deadline": "2025-12-31T23:59:59Z"
  }'
```

**Obtener licitaciones:**
```bash
curl -X GET "https://tu-dominio.com/api/rpa/tenders?limit=10" \
  -H "X-API-Key: lh_your_api_key_here"
```

**Subir documentos:**
```bash
curl -X POST https://tu-dominio.com/api/rpa/tenders/507f1f77bcf86cd799439011/documents \
  -H "X-API-Key: lh_your_api_key_here" \
  -F "files=@/path/to/bases.pdf" \
  -F "files=@/path/to/anexo.pdf" \
  -F "type=bases" \
  -F "uploadedBy=RPA Bot"
```

**Obtener documentos:**
```bash
curl -X GET https://tu-dominio.com/api/rpa/tenders/507f1f77bcf86cd799439011/documents \
  -H "X-API-Key: lh_your_api_key_here"
```

**Batch:**
```bash
curl -X POST https://tu-dominio.com/api/rpa/tenders/batch \
  -H "Content-Type: application/json" \
  -H "X-API-Key: lh_your_api_key_here" \
  -d '{
    "tenders": [
      {
        "title": "Licitación 1",
        "entity": "Gobierno de Jalisco",
        "amount": 1000000,
        "deadline": "2025-12-31T23:59:59Z"
      }
    ]
  }'
```

### Postman Collection

Importar esta colección en Postman:

```json
{
  "info": {
    "name": "LegalHub RPA API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Create Tender",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          },
          {
            "key": "X-API-Key",
            "value": "{{API_KEY}}"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"title\": \"Test Licitación\",\n  \"entity\": \"Gobierno de Jalisco\",\n  \"amount\": 1000000,\n  \"deadline\": \"2025-12-31T23:59:59Z\"\n}"
        },
        "url": {
          "raw": "{{BASE_URL}}/api/rpa/tenders",
          "host": ["{{BASE_URL}}"],
          "path": ["api", "rpa", "tenders"]
        }
      }
    }
  ]
}
```

## 🛡️ Mejores Prácticas

### 1. Seguridad

- ✅ Nunca hardcodear API Keys en el código
- ✅ Usar variables de entorno o UiPath Orchestrator Assets
- ✅ Rotar API Keys periódicamente
- ✅ Monitorear uso de API Keys
- ✅ Usar HTTPS en producción

### 2. Performance

- ✅ Usar batch para múltiples licitaciones
- ✅ Implementar retry logic con backoff exponencial
- ✅ Respetar rate limits
- ✅ Cachear respuestas cuando sea posible
- ✅ Procesar en paralelo cuando sea posible

### 3. Confiabilidad

- ✅ Validar datos antes de enviar
- ✅ Manejar todos los códigos de error
- ✅ Implementar logging detallado
- ✅ Guardar datos localmente antes de enviar
- ✅ Implementar mecanismo de recuperación

### 4. Monitoreo

- ✅ Registrar todas las solicitudes
- ✅ Monitorear tasa de éxito/fallo
- ✅ Alertar sobre rate limits
- ✅ Trackear duplicados
- ✅ Generar reportes diarios

## 📝 Notas Importantes

1. **API Keys**: Mantener seguras y nunca compartir públicamente
2. **Rate Limits**: Respetar límites para evitar bloqueos
3. **Duplicados**: El sistema detecta automáticamente por `reference`
4. **Fechas**: Usar formato ISO 8601 (YYYY-MM-DDTHH:mm:ssZ)
5. **Montos**: Enviar como números, no strings
6. **Estados**: Opcional pero recomendado para visualización en mapa

## 🆘 Soporte

Para problemas o preguntas:
- Revisar logs del servidor
- Verificar formato de datos
- Confirmar API Key válida
- Revisar rate limits
- Contactar al equipo de desarrollo

## 🔄 Changelog

### v1.1.0 (2025-11-27)
- ✅ Endpoint para subir documentos
- ✅ Soporte para múltiples archivos
- ✅ Validación de tipos de archivo
- ✅ Límite de tamaño por archivo (50MB)
- ✅ Endpoint para consultar documentos

### v1.0.0 (2025-11-27)
- ✅ Endpoint de creación individual
- ✅ Endpoint de consulta
- ✅ Endpoint de batch
- ✅ Autenticación por API Key
- ✅ Rate limiting
- ✅ Detección de duplicados
- ✅ Detección automática de estados
