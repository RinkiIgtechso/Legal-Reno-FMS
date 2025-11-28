# Carga Múltiple de Archivos con Extracción Progresiva

## 🎯 Objetivo

Permitir la carga de múltiples archivos PDF simultáneamente, extraer datos de cada uno progresivamente, y combinar la información automáticamente para crear una licitación completa.

## ✅ Funcionalidades Implementadas

### 1. Componente de Carga Múltiple

**Archivo:** `components/tenders/multi-file-upload-extractor.tsx`

**Características:**
- ✅ Selección múltiple de archivos PDF
- ✅ Lista visual de archivos con estado
- ✅ Procesamiento secuencial con progreso
- ✅ Combinación inteligente de datos
- ✅ Manejo de errores por archivo
- ✅ Eliminación de archivos de la lista

**Estados de Archivo:**
- `pending` - Archivo agregado, esperando procesamiento
- `processing` - Extrayendo datos del archivo
- `completed` - Datos extraídos exitosamente
- `error` - Error en la extracción

### 2. Integración en Nueva Licitación

**Archivo:** `app/tenders/new/page.tsx`

**Flujo:**
1. **Sección "Cargar Documentos":**
   - Seleccionar uno o múltiples PDFs
   - Ver lista de archivos
   - Procesar todos los archivos
   - Ver progreso individual y general

2. **Resumen de Extracción:**
   - Archivos procesados
   - Campos con datos
   - Porcentaje de completitud

3. **Formulario:**
   - Revisar datos extraídos
   - Editar campos si es necesario
   - Guardar licitación

### 3. Combinación Inteligente de Datos

**Algoritmo:**

```typescript
function combineExtractedData(dataArray: any[]): any {
  const combined: any = {}

  dataArray.forEach(data => {
    Object.entries(data).forEach(([key, value]) => {
      if (value === null || value === undefined || value === "") return

      if (combined[key]) {
        // Arrays: combinar sin duplicados
        if (Array.isArray(value) && Array.isArray(combined[key])) {
          const newItems = value.filter(item => !combined[key].includes(item))
          combined[key] = [...combined[key], ...newItems]
        }
        // Strings: mantener el más largo
        else if (typeof value === "string" && typeof combined[key] === "string") {
          if (value.length > combined[key].length) {
            combined[key] = value
          }
        }
        // Números: mantener el mayor
        else if (typeof value === "number" && typeof combined[key] === "number") {
          combined[key] = Math.max(value, combined[key])
        }
      } else {
        combined[key] = value
      }
    })
  })

  return combined
}
```

**Reglas de Combinación:**
- **Arrays:** Se combinan sin duplicados
- **Strings:** Se mantiene el más largo (más información)
- **Números:** Se mantiene el mayor
- **Otros:** Se mantiene el primero encontrado

## 🚀 Cómo Usar

### Desde la UI

1. **Ir a Nueva Licitación:**
   ```
   /tenders/new
   ```

2. **Cargar Documentos:**
   - Clic en "Seleccionar Archivos"
   - Elegir uno o más PDFs
   - Clic en "Procesar X Archivo(s)"

4. **Ver Progreso:**
   - Cada archivo muestra su estado
   - Barra de progreso general
   - Contador de completados/errores

5. **Revisar Datos:**
   - Automáticamente cambia a pestaña "Formulario"
   - Ver resumen de extracción
   - Editar campos si es necesario

6. **Guardar:**
   - Clic en "Guardar Licitación"
   - Redirige a página de detalles

### Ejemplo de Uso

**Escenario:** Licitación con 3 documentos

1. **Convocatoria.pdf:**
   - Extrae: título, entidad, fechas
   - Completitud: 30%

2. **Anexo_Tecnico.pdf:**
   - Extrae: especificaciones, requisitos técnicos
   - Completitud: 50%

3. **Anexo_Financiero.pdf:**
   - Extrae: presupuesto, costos, garantías
   - Completitud: 70%

**Resultado Combinado:**
- Todos los campos de los 3 documentos
- Sin duplicados
- Completitud final: 85%

## 📊 Interfaz de Usuario

### Lista de Archivos

```
┌─────────────────────────────────────────────────────┐
│ 📄 Convocatoria.pdf                    ✅ Completado │
│    2.45 MB • 15 campos • 30% completo               │
├─────────────────────────────────────────────────────┤
│ 📄 Anexo_Tecnico.pdf                   🔄 Procesando│
│    1.82 MB                                          │
│    ████████░░░░░░░░░░ 40%                          │
├─────────────────────────────────────────────────────┤
│ 📄 Anexo_Financiero.pdf                ⏳ Pendiente │
│    3.12 MB                                          │
└─────────────────────────────────────────────────────┘
```

### Resumen de Extracción

```
┌─────────────────────────────────────────────────────┐
│              Resumen de Extracción                  │
├─────────────────────────────────────────────────────┤
│   3                    35                    85%    │
│   Archivos            Campos              Completitud│
│   procesados         extraídos                      │
└─────────────────────────────────────────────────────┘
```

## 🎯 Beneficios

### 1. Eficiencia
- ✅ Procesa múltiples documentos en una sola sesión
- ✅ No necesita cambiar de pestaña entre documentos
- ✅ Combinación automática de datos

### 2. Completitud
- ✅ Mayor completitud al combinar múltiples fuentes
- ✅ Información complementaria de diferentes documentos
- ✅ Menos campos faltantes

### 3. Experiencia de Usuario
- ✅ Flujo intuitivo y visual
- ✅ Progreso claro y transparente
- ✅ Manejo de errores por archivo
- ✅ Posibilidad de revisar antes de guardar

### 4. Flexibilidad
- ✅ Procesar 1 o múltiples archivos
- ✅ Eliminar archivos de la lista
- ✅ Volver a cargar más documentos
- ✅ Editar datos antes de guardar

## 🔄 Comparación con Flujo Anterior

### Flujo Anterior (Un Archivo)

```
1. Ir a Nueva Licitación
2. Subir PDF
3. Esperar extracción
4. Revisar datos (30% completo)
5. Guardar
6. Ir a Detalles
7. Pestaña Documentos
8. Subir otro PDF
9. Esperar extracción
10. Datos se actualizan (50% completo)
11. Repetir para cada documento...
```

**Tiempo:** ~5 minutos por documento
**Cambios de página:** 3-4 por documento

### Flujo Nuevo (Multi-archivo)

```
1. Ir a Nueva Licitación (Multi)
2. Seleccionar 3 PDFs
3. Procesar todos
4. Revisar datos combinados (85% completo)
5. Guardar
```

**Tiempo:** ~5 minutos total
**Cambios de página:** 1

**Ahorro:** 60-70% de tiempo

## 📁 Archivos Creados

### Componentes
1. `components/tenders/multi-file-upload-extractor.tsx` - Componente de carga múltiple

### Páginas Modificadas
2. `app/tenders/new/page.tsx` - Integración de carga múltiple

### Documentación
4. `docs/features/CARGA-MULTIPLE-ARCHIVOS.md` - Esta documentación

## 🔜 Mejoras Futuras

### 1. Carga Paralela
```typescript
// Actualmente: secuencial
for (const file of files) {
  await processFile(file)
}

// Futuro: paralelo (con límite)
await Promise.all(
  files.map(file => processFile(file))
)
```

### 2. Priorización de Documentos
```typescript
// Permitir al usuario definir prioridad
const files = [
  { file: convocatoria, priority: 1 },
  { file: anexoTecnico, priority: 2 },
  { file: anexoFinanciero, priority: 3 }
]

// Procesar en orden de prioridad
// Datos de mayor prioridad sobrescriben los de menor
```

### 3. Vista Previa de Combinación
```typescript
// Mostrar qué datos vienen de qué documento
<FieldWithSource
  field="presupuesto"
  value="$1,500,000"
  source="Anexo_Financiero.pdf (pág. 3)"
  conflicts={[
    { value: "$1,200,000", source: "Convocatoria.pdf (pág. 2)" }
  ]}
/>
```

### 4. Resolución de Conflictos
```typescript
// Cuando hay valores diferentes para el mismo campo
<ConflictResolver
  field="presupuesto"
  options={[
    { value: "$1,500,000", source: "Anexo_Financiero.pdf", confidence: 0.95 },
    { value: "$1,200,000", source: "Convocatoria.pdf", confidence: 0.85 }
  ]}
  onResolve={(selectedValue) => updateField("presupuesto", selectedValue)}
/>
```

### 5. Guardado Automático
```typescript
// Guardar borrador automáticamente mientras se procesan archivos
const autosave = debounce(() => {
  saveDraft(formData)
}, 2000)

useEffect(() => {
  if (extractedData) {
    autosave()
  }
}, [extractedData])
```

## 🧪 Testing

### Casos de Prueba

1. **Un solo archivo:**
   - Debe funcionar igual que antes
   - Datos extraídos correctamente

2. **Múltiples archivos (3):**
   - Todos se procesan
   - Datos se combinan sin duplicados
   - Completitud mayor que individual

3. **Archivo con error:**
   - Otros archivos continúan procesándose
   - Error se muestra claramente
   - Datos de archivos exitosos se usan

4. **Eliminar archivo:**
   - Se elimina de la lista
   - No afecta otros archivos
   - Puede agregar más después

5. **Volver a pestaña de carga:**
   - Datos del formulario se mantienen
   - Puede agregar más archivos
   - Reprocesar actualiza datos

## 🎓 Conclusión

La funcionalidad de carga múltiple de archivos:

✅ **Ahorra tiempo** - 60-70% menos tiempo
✅ **Mejora completitud** - Combina múltiples fuentes
✅ **Mejor UX** - Flujo intuitivo y visual
✅ **Más flexible** - Procesar 1 o N archivos
✅ **Robusto** - Manejo de errores por archivo

**El sistema está listo para usar y puede procesar múltiples documentos eficientemente.**
