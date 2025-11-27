# 🔍 Guía de Logs de Debugging - Extracción Progresiva

## 📋 Logs Implementados en Licitaciones

El sistema de extracción de licitaciones ahora incluye logs detallados para facilitar el debugging y monitoreo del proceso.

## 🎯 Estructura de Logs

### 1. Inicio del Proceso

```
============================================================
🚀 INICIANDO EXTRACCIÓN PROGRESIVA
============================================================
📄 Total de páginas de texto: 8
📄 Caracteres por página: 2000
📄 Máximo de páginas a procesar: 15
🤖 Modelo: GPT-4o
============================================================
```

**Información:**
- Total de páginas divididas del texto
- Tamaño de cada página
- Límite máximo de páginas
- Modelo de IA utilizado

### 2. Procesamiento de Cada Página

```
🔍 Procesando página 1/8...
📋 Campos faltantes (9): name, entity, category, description, estimatedValue, deadline, deliveryDate, priority, requirements
📝 Texto de la página (2000 caracteres):
   "LICITACIÓN PÚBLICA NACIONAL
    CONVOCATORIA No. LPN-001-2025
    La Secretaría de..."
```

**Información:**
- Número de página actual
- Lista de campos que aún faltan
- Preview del texto que se va a analizar

### 3. Prompt Enviado a GPT-4o

```
📤 ENVIANDO PROMPT A GPT-4o
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Longitud del prompt: 1523 caracteres
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Eres un experto en análisis de licitaciones. Analiza el siguiente fragmento y extrae SOLO los campos solicitados.

TEXTO:
LICITACIÓN PÚBLICA NACIONAL...

CAMPOS YA ENCONTRADOS (NO extraer de nuevo):
{
  "name": null,
  "entity": null,
  ...
}

EXTRAE SOLO ESTOS CAMPOS FALTANTES y responde con JSON válido (sin markdown):
{
  "name": "título completo de la licitación",
  "entity": "entidad convocante completa",
  ...
}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

**Información:**
- Longitud del prompt (para calcular tokens)
- Prompt completo enviado al modelo
- Campos ya encontrados (contexto)
- Campos solicitados en esta iteración

### 4. Respuesta del Modelo

```
📥 Respuesta recibida del modelo:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
{
  "name": "Adquisición de Equipo Médico para Hospital General",
  "entity": "Secretaría de Salud del Estado de México",
  "category": "supplies",
  "description": null,
  "estimatedValue": null,
  "deadline": null,
  "deliveryDate": null,
  "priority": null,
  "requirements": ""
}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

**Información:**
- Respuesta cruda del modelo
- Puede incluir markdown que será limpiado

### 5. Limpieza de Respuesta

```
🔧 Limpiando respuesta...
   ✓ Removido markdown json
```

**Información:**
- Indica si se removió markdown
- Tipos: `json`, genérico, o ninguno

### 6. JSON Limpio

```
📋 JSON limpio a parsear:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
{
  "name": "Adquisición de Equipo Médico para Hospital General",
  "entity": "Secretaría de Salud del Estado de México",
  "category": "supplies"
}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

**Información:**
- JSON después de limpiar markdown
- Listo para parsear

### 7. JSON Parseado

```
✅ JSON parseado exitosamente:
{
  "name": "Adquisición de Equipo Médico para Hospital General",
  "entity": "Secretaría de Salud del Estado de México",
  "category": "supplies"
}
```

**Información:**
- Confirmación de parseo exitoso
- Datos extraídos en esta página

### 8. Campos Encontrados

```
✅ Página 1 procesada. Campos encontrados: name, entity, category
📊 Datos acumulados hasta ahora:
{
  "name": "Adquisición de Equipo Médico para Hospital General",
  "entity": "Secretaría de Salud del Estado de México",
  "category": "supplies",
  "description": null,
  "estimatedValue": null,
  "currency": "MXN",
  "deadline": null,
  "deliveryDate": null,
  "priority": null,
  "requirements": ""
}
```

**Información:**
- Lista de campos encontrados en esta página
- Estado completo de datos acumulados

### 9. Detención Temprana (si aplica)

```
============================================================
✅ EXTRACCIÓN COMPLETADA
============================================================
✅ Todos los campos completados en página 4
📊 Total de páginas procesadas: 4/8
💰 Ahorro estimado: 50%
============================================================
```

**Información:**
- Página donde se completaron todos los campos
- Total de páginas procesadas vs disponibles
- Ahorro estimado de costos

### 10. Aplicación de Defaults

```
============================================================
🔧 APLICANDO VALORES POR DEFECTO
============================================================
✓ Valores por defecto aplicados
```

**Información:**
- Si se aplicaron valores por defecto
- Para campos que quedaron vacíos

### 11. Resultado Final

```
============================================================
📊 RESULTADO FINAL
============================================================
{
  "name": "Adquisición de Equipo Médico para Hospital General",
  "entity": "Secretaría de Salud del Estado de México",
  "category": "supplies",
  "description": "Adquisición de equipo médico especializado...",
  "estimatedValue": 5000000,
  "currency": "MXN",
  "deadline": "2025-12-15",
  "deliveryDate": "2026-01-30",
  "priority": "high",
  "requirements": "Experiencia mínima de 5 años\nCapacidad financiera..."
}
============================================================
✅ Páginas procesadas: 4
✅ Método: progressive-extraction
============================================================
```

**Información:**
- Datos finales extraídos
- Total de páginas procesadas
- Método de extracción utilizado

## 🐛 Logs de Error

### Error de Parseo

```
❌ Error procesando página 2:
   Tipo: SyntaxError
   Mensaje: Unexpected token } in JSON at position 145
   Stack: SyntaxError: Unexpected token } in JSON...
```

**Información:**
- Tipo de error
- Mensaje descriptivo
- Stack trace completo

### Error de API

```
❌ Error procesando página 3:
   Tipo: Error
   Mensaje: Request timeout
   Stack: Error: Request timeout...
```

**Información:**
- Tipo de error
- Mensaje de la API
- Stack trace

## 📊 Análisis de Logs

### Calcular Tokens Aproximados

```bash
# Buscar longitud de prompts
grep "Longitud del prompt:" logs.txt

# Ejemplo de salida:
# Longitud del prompt: 1523 caracteres
# Longitud del prompt: 1245 caracteres
# Longitud del prompt: 987 caracteres

# Tokens aproximados = caracteres / 4
# Total tokens = (1523 + 1245 + 987) / 4 = 938 tokens
```

### Calcular Ahorro

```bash
# Buscar páginas procesadas
grep "Páginas procesadas:" logs.txt

# Ejemplo:
# Páginas procesadas: 4

# Ahorro = (1 - (4 * 2000) / 30000) * 100 = 73.3%
```

### Identificar Campos Problemáticos

```bash
# Buscar campos que nunca se encontraron
grep "Campos faltantes" logs.txt | tail -1

# Ejemplo:
# Campos faltantes (2): deliveryDate, requirements
```

## 🔧 Debugging Tips

### 1. Verificar Prompt

Si los campos no se extraen:
- Revisar el prompt enviado
- Verificar que los campos solicitados sean claros
- Ajustar las instrucciones si es necesario

### 2. Verificar Respuesta del Modelo

Si hay errores de parseo:
- Revisar la respuesta cruda del modelo
- Verificar si hay texto adicional antes/después del JSON
- Ajustar la limpieza de markdown

### 3. Verificar Acumulación

Si se pierden datos:
- Revisar "Datos acumulados hasta ahora"
- Verificar que no se sobrescriban campos
- Verificar la lógica de `updateAccumulatedData`

### 4. Verificar Detención

Si procesa demasiadas páginas:
- Revisar la lógica de `getMissingFields`
- Verificar que los campos se marquen como completos
- Ajustar la condición de detención

## 📝 Ejemplo Completo de Logs

```
============================================================
🚀 INICIANDO EXTRACCIÓN PROGRESIVA
============================================================
📄 Total de páginas de texto: 8
📄 Caracteres por página: 2000
📄 Máximo de páginas a procesar: 15
🤖 Modelo: GPT-4o
============================================================

🔍 Procesando página 1/8...
📋 Campos faltantes (9): name, entity, category, description, estimatedValue, deadline, deliveryDate, priority, requirements
📝 Texto de la página (2000 caracteres):
   "LICITACIÓN PÚBLICA NACIONAL..."

📤 ENVIANDO PROMPT A GPT-4o
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Longitud del prompt: 1523 caracteres
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
[Prompt completo...]
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📥 Respuesta recibida del modelo:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
{"name": "Adquisición de Equipo Médico", "entity": "Secretaría de Salud", "category": "supplies"}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🔧 Limpiando respuesta...

📋 JSON limpio a parsear:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
{"name": "Adquisición de Equipo Médico", "entity": "Secretaría de Salud", "category": "supplies"}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ JSON parseado exitosamente:
{
  "name": "Adquisición de Equipo Médico",
  "entity": "Secretaría de Salud",
  "category": "supplies"
}

✅ Página 1 procesada. Campos encontrados: name, entity, category
📊 Datos acumulados hasta ahora:
{
  "name": "Adquisición de Equipo Médico",
  "entity": "Secretaría de Salud",
  "category": "supplies",
  "description": null,
  ...
}

[... más páginas ...]

============================================================
✅ EXTRACCIÓN COMPLETADA
============================================================
✅ Todos los campos completados en página 4
📊 Total de páginas procesadas: 4/8
💰 Ahorro estimado: 50%
============================================================

============================================================
🔧 APLICANDO VALORES POR DEFECTO
============================================================
✓ No se requirieron valores por defecto

============================================================
📊 RESULTADO FINAL
============================================================
{
  "name": "Adquisición de Equipo Médico",
  "entity": "Secretaría de Salud",
  "category": "supplies",
  "description": "...",
  "estimatedValue": 5000000,
  "currency": "MXN",
  "deadline": "2025-12-15",
  "deliveryDate": "2026-01-30",
  "priority": "high",
  "requirements": "..."
}
============================================================
✅ Páginas procesadas: 4
✅ Método: progressive-extraction
============================================================
```

## 🎯 Uso de los Logs

### Durante Desarrollo
- Verificar que el prompt sea correcto
- Validar que el modelo responda en el formato esperado
- Identificar problemas de parseo
- Optimizar el tamaño de páginas

### Durante Testing
- Monitorear la tasa de completitud
- Calcular ahorro real de costos
- Identificar campos problemáticos
- Ajustar parámetros

### En Producción
- Monitorear errores
- Calcular métricas de rendimiento
- Identificar documentos problemáticos
- Optimizar costos

## 📈 Métricas Extraíbles

1. **Páginas promedio procesadas**
2. **Ahorro promedio de costos**
3. **Tasa de completitud de campos**
4. **Tasa de errores por página**
5. **Tiempo promedio de procesamiento**
6. **Tokens promedio consumidos**

Estos logs te permitirán debuggear y optimizar el sistema de extracción de manera efectiva.
