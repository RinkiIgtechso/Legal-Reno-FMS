# Formulario de Licitaciones Ampliado

## Resumen

Se amplió el formulario de creación de licitaciones (`/tenders/new`) para incluir **todos los 45+ campos** extraídos por IA, organizados en **6 pestañas** para mejor usabilidad.

## Cambios Implementados

### 1. Nuevo Componente: `TenderFormExtended`

**Ubicación:** `components/tenders/tender-form-extended.tsx`

Componente reutilizable que organiza todos los campos en pestañas:

1. **Básico** - Información general
2. **Cronograma** - Fechas y plazos
3. **Especificaciones** - Requisitos técnicos
4. **Requisitos** - Documentación y garantías
5. **Evaluación** - Criterios de evaluación
6. **Financiero** - Precios y costos

### 2. Página Actualizada: `/tenders/new`

**Archivo:** `app/tenders/new/page.tsx`

- ✅ Interfaz `TenderFormData` ampliada con 45+ campos
- ✅ Estado inicial con todos los campos
- ✅ Extracción automática mapea todos los campos
- ✅ Función `handleSubmit` envía todos los campos al API
- ✅ Helpers para parsear arrays y JSON

## Estructura de Pestañas

### Pestaña 1: Básico

**Campos:**
- Nombre de la Licitación *
- Entidad Convocante *
- Categoría *
- Tipo de Licitación
- Prioridad *
- Descripción
- Objeto de la Licitación

### Pestaña 2: Cronograma

**Sección: Fechas Clave**
- Fecha de Publicación
- Junta de Aclaraciones
- Presentación de Propuestas
- Fecha de Fallo
- Firma de Contratos
- Fecha Límite *

**Sección: Plazos y Condiciones**
- Duración del Contrato
- Plazo de Ejecución
- Plazo de Entrega
- Volumen
- Mantenimiento
- Políticas de Reposición

### Pestaña 3: Especificaciones

**Campos:**
- Características Técnicas (textarea, una por línea)
- Equipo Especializado (textarea, uno por línea)
- Requisitos Técnicos (textarea, uno por línea)

### Pestaña 4: Requisitos

**Sección: Requisitos de Participación**
- Requisitos de Participación (textarea)
- Documentación Requerida (textarea)
- Experiencia Previa Requerida (textarea)

**Sección: Requisitos Legales y Financieros**
- Requisitos Legales (textarea)
- Requisitos Financieros (textarea)

**Sección: Garantías**
- Monto de Garantía (number)
- Tipo de Garantía (text)
- Garantías Solicitadas (textarea)

**Sección: Normativas y Obligaciones**
- Normativas a Cumplir (textarea)
- Obligaciones de Seguros (textarea)

### Pestaña 5: Evaluación

**Campos:**
- Criterios Técnicos (textarea)
- Criterios Económicos (textarea)
- Ponderación de Criterios (textarea JSON)
- Criterios Generales (textarea)

**Formato JSON para Ponderación:**
```json
[
  {
    "criterion": "Precio",
    "weight": 50,
    "description": "Propuesta económica más competitiva"
  },
  {
    "criterion": "Calidad Técnica",
    "weight": 30
  }
]
```

### Pestaña 6: Financiero

**Campos:**
- Moneda * (select: USD, EUR, MXN)
- Precio Base (number)
- Valor Estimado * (number)
- Desglose de Costos (textarea JSON)
- Condiciones de Pago (textarea)
- Requisitos Generales (textarea)

**Formato JSON para Desglose:**
```json
[
  {
    "concept": "Equipos médicos",
    "amount": 3500000,
    "description": "50 ventiladores y 30 monitores"
  },
  {
    "concept": "Instalación",
    "amount": 500000
  }
]
```

## Flujo de Trabajo

### 1. Carga de PDF (Opcional)
```
Usuario sube PDF → Google Vision OCR → GPT-4o-mini extrae datos → 
Formulario se llena automáticamente con 45+ campos
```

### 2. Edición Manual
```
Usuario navega por pestañas → Edita/completa campos → 
Valida campos requeridos
```

### 3. Guardado
```
Usuario hace clic en "Guardar" → 
Datos se parsean (arrays, JSON) → 
Se envían al API → 
Licitación creada en BD
```

## Parseo de Datos

### Arrays (Textareas)
Los campos de tipo textarea se convierten en arrays:
```typescript
"Requisito 1\nRequisito 2\nRequisito 3"
↓
["Requisito 1", "Requisito 2", "Requisito 3"]
```

### JSON (Objetos Complejos)
Los campos JSON se parsean:
```typescript
'[{"criterion": "Precio", "weight": 50}]'
↓
[{criterion: "Precio", weight: 50}]
```

### Números
Los campos numéricos se convierten:
```typescript
"5000000" → 5000000
"" → undefined
```

## Validación

### Campos Requeridos
- Nombre de la Licitación
- Entidad Convocante
- Categoría
- Prioridad
- Moneda
- Valor Estimado
- Fecha Límite

### Campos Opcionales
Todos los demás campos son opcionales y se envían solo si tienen valor.

## Beneficios

### 1. Extracción Completa
- Todos los 45+ campos extraídos por IA son visibles
- Usuario puede revisar y editar cada campo
- No se pierde información extraída

### 2. Organización Clara
- 6 pestañas temáticas
- Campos agrupados lógicamente
- Fácil navegación

### 3. Flexibilidad
- Campos opcionales
- Soporte para arrays y JSON
- Validación solo en campos críticos

### 4. UX Mejorada
- No abruma al usuario con 45 campos a la vez
- Pestañas permiten enfocarse en una categoría
- Indicadores visuales de campos requeridos

## Archivos Modificados

### 1. `app/tenders/new/page.tsx`
- ✅ Interfaz `TenderFormData` con 45+ campos
- ✅ Estado inicial ampliado
- ✅ Función `handleFileUpload` mapea todos los campos
- ✅ Función `handleSubmit` envía todos los campos
- ✅ Helpers `parseArray` y `parseJSON`

**Líneas de código:** ~450

### 2. `components/tenders/tender-form-extended.tsx` (NUEVO)
- ✅ Componente con 6 pestañas
- ✅ Todos los 45+ campos organizados
- ✅ Validación HTML5
- ✅ Placeholders descriptivos

**Líneas de código:** ~700

## Ejemplo de Uso

### Crear Licitación Manualmente
1. Ir a `/tenders/new`
2. Navegar por las pestañas
3. Llenar campos requeridos
4. Completar campos opcionales según necesidad
5. Hacer clic en "Guardar Licitación"

### Crear Licitación con PDF
1. Ir a `/tenders/new`
2. Hacer clic en "Seleccionar Archivo PDF"
3. Esperar extracción automática (10-30 segundos)
4. Revisar campos extraídos en todas las pestañas
5. Editar/completar según necesidad
6. Hacer clic en "Guardar Licitación"

## Próximos Pasos Sugeridos

- [ ] Agregar validación de formato JSON en tiempo real
- [ ] Implementar autoguardado (draft)
- [ ] Agregar preview antes de guardar
- [ ] Implementar importación desde Excel/CSV
- [ ] Agregar plantillas predefinidas
- [ ] Implementar duplicación de licitaciones

## Referencias

- [Campos Ampliados](./LICITACIONES-CAMPOS-AMPLIADOS.md)
- [Resumen de Ampliación](./RESUMEN-AMPLIACION-CAMPOS.md)
- [Componente de Formulario](../../components/tenders/tender-form-extended.tsx)
- [Página de Creación](../../app/tenders/new/page.tsx)

---

**Fecha de Implementación:** 28 de noviembre de 2025
**Campos en Formulario:** 45+ campos
**Pestañas:** 6
**Estado:** ✅ COMPLETADO
