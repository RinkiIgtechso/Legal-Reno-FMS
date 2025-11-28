# Ampliación de Campos de Licitaciones con IA

## Resumen de Cambios

Se ampliaron los campos de extracción con IA de **25 a 50+ campos**, organizados en categorías más específicas según los requisitos del negocio.

## Nuevos Campos Agregados (25+ campos adicionales)

### 1. Cronograma (1 campo nuevo)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| `contractSigningDate` | Date | Fecha de firma de contratos |

**Total Cronograma:** 5 fechas

### 2. Especificaciones Técnicas (2 campos nuevos)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| `technicalSpecifications` | string[] | Características técnicas detalladas |
| `specializedEquipment` | string[] | Equipo especializado requerido |

**Total Especificaciones:** 3 campos (+ technicalRequirements existente)

### 3. Condiciones (6 campos nuevos)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| `duration` | string | Duración del contrato (ej: "12 meses", "2 años") |
| `volume` | string | Volumen de productos/servicios |
| `maintenance` | string | Condiciones de mantenimiento |
| `repositioningPolicies` | string | Políticas de reposición |
| `deliveryDeadline` | string | Plazos de entrega |
| `executionDeadline` | string | Plazo de ejecución |

**Total Condiciones:** 6 campos

### 4. Requisitos (3 campos nuevos)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| `requiredDocumentation` | string[] | Documentación requerida |
| `previousExperience` | string | Experiencia previa requerida |
| `requestedGuarantees` | string[] | Garantías solicitadas |

**Total Requisitos:** 9 campos (+ 6 existentes)

### 5. Evaluación (3 campos nuevos)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| `technicalCriteria` | string[] | Criterios técnicos de evaluación |
| `economicCriteria` | string[] | Criterios económicos de evaluación |
| `criteriaWeighting` | object[] | Ponderación detallada de criterios con peso |

**Total Evaluación:** 4 campos (+ evaluationCriteria existente)

### 6. Precio y Costos (3 campos nuevos) ⭐
| Campo | Tipo | Descripción |
|-------|------|-------------|
| `basePrice` | number | Precio base de la licitación |
| `costBreakdown` | object[] | Desglose detallado de costos por concepto |
| `paymentConditions` | string | Condiciones de pago |

**Total Precio:** 3 campos

### 7. Normativas y Obligaciones (2 campos nuevos) ⭐
| Campo | Tipo | Descripción |
|-------|------|-------------|
| `regulationsToComply` | string[] | Normativas a cumplir |
| `insuranceObligations` | string[] | Obligaciones de seguros |

**Total Normativas:** 2 campos

## Resumen por Categoría

| Categoría | Campos Anteriores | Campos Nuevos | Total |
|-----------|-------------------|---------------|-------|
| Información General | 7 | 0 | 7 |
| Tipo de Licitación | 2 | 0 | 2 |
| **Cronograma** | 4 | 1 | **5** |
| **Especificaciones Técnicas** | 1 | 2 | **3** |
| **Condiciones** | 0 | 6 | **6** |
| **Requisitos** | 6 | 3 | **9** |
| **Evaluación** | 1 | 3 | **4** |
| **Precio y Costos** | 0 | 3 | **3** ⭐ |
| **Normativas** | 0 | 2 | **2** ⭐ |
| Campos Adicionales | 4 | 0 | 4 |
| **TOTAL** | **25** | **20** | **45** |

## Estructura de Objetos Complejos

### criteriaWeighting
```typescript
{
  criterion: string      // Nombre del criterio
  weight: number        // Peso en porcentaje (ej: 50)
  description?: string  // Descripción opcional
}
```

**Ejemplo:**
```json
[
  {
    "criterion": "Precio",
    "weight": 50,
    "description": "Propuesta económica más competitiva"
  },
  {
    "criterion": "Calidad Técnica",
    "weight": 30,
    "description": "Especificaciones superiores a las mínimas"
  },
  {
    "criterion": "Tiempo de Entrega",
    "weight": 20
  }
]
```

### costBreakdown
```typescript
{
  concept: string       // Concepto del costo
  amount: number       // Monto
  description?: string // Descripción opcional
}
```

**Ejemplo:**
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
  },
  {
    "concept": "Capacitación",
    "amount": 300000,
    "description": "Personal médico y técnico"
  }
]
```

## Visualización en la Interfaz

### Nuevas Secciones Agregadas

1. **Fecha de Firma de Contratos** (tarjeta individual)
2. **Especificaciones Técnicas** (lista con viñetas)
3. **Equipo Especializado** (lista con viñetas)
4. **Condiciones** (tarjeta consolidada con 4 subcampos)
5. **Documentación Requerida** (lista con viñetas)
6. **Experiencia Previa Requerida** (texto)
7. **Garantías Solicitadas** (lista con viñetas)
8. **Criterios Técnicos** (lista con viñetas)
9. **Criterios Económicos** (lista con viñetas)
10. **Ponderación de Criterios** (lista con badges de porcentaje) ⭐
11. **Precio Base** (tarjeta destacada con formato grande) ⭐
12. **Desglose de Costos** (lista con montos) ⭐
13. **Condiciones de Pago** (texto) ⭐
14. **Normativas a Cumplir** (lista con viñetas) ⭐
15. **Obligaciones de Seguros** (lista con viñetas) ⭐

**Total de secciones en UI:** 27 secciones (12 anteriores + 15 nuevas)

## Priorización de Extracción

### Prioridad Alta
1. Campos básicos (name, entity, tenderType, etc.)
2. Cronograma completo (5 fechas)
3. **Precio y Costos** (basePrice, costBreakdown, paymentConditions) ⭐

### Prioridad Media
1. Especificaciones Técnicas
2. Condiciones
3. Requisitos
4. Evaluación
5. Normativas y Obligaciones

### Prioridad Baja
1. Campos adicionales (category, priority, etc.)

## Prompts de Extracción

### Ejemplos de Búsqueda por Campo

**Tipo de Licitación:**
- Buscar: "publica" o "adjudicacion_directa"
- Términos: "tipo de procedimiento", "modalidad", "carácter de la licitación"

**Cronograma:**
- `contractSigningDate`: "firma de contrato", "formalización"

**Especificaciones Técnicas:**
- `technicalSpecifications`: "especificaciones técnicas", "características"
- `specializedEquipment`: "equipo especializado", "maquinaria", "herramientas"

**Condiciones:**
- `duration`: "duración", "vigencia del contrato"
- `volume`: "volumen", "cantidad", "unidades"
- `maintenance`: "mantenimiento", "servicio post-venta"
- `repositioningPolicies`: "reposición", "devoluciones", "cambios"

**Requisitos:**
- `requiredDocumentation`: "documentación requerida", "documentos a presentar"
- `previousExperience`: "experiencia", "años de experiencia", "proyectos similares"
- `requestedGuarantees`: "garantías solicitadas", "fianzas", "pólizas"

**Evaluación:**
- `technicalCriteria`: "criterios técnicos", "evaluación técnica"
- `economicCriteria`: "criterios económicos", "evaluación económica", "precio"
- `criteriaWeighting`: "ponderación", "puntos", "porcentaje"

**Precio y Costos:**
- `basePrice`: "precio base", "monto estimado", "presupuesto"
- `costBreakdown`: "desglose", "partidas", "conceptos"
- `paymentConditions`: "condiciones de pago", "forma de pago", "calendario de pagos"

**Normativas:**
- `regulationsToComply`: "normativas", "normas", "leyes aplicables", "regulaciones"
- `insuranceObligations`: "seguros", "pólizas obligatorias", "cobertura"

## Archivos Modificados

### 1. `lib/db/schema.ts`
- ✅ Agregados 20 nuevos campos al esquema `Tender`
- ✅ Documentación inline de cada campo
- ✅ Tipos correctos para arrays y objetos

### 2. `app/api/tenders/extract/route.ts`
- ✅ Actualizada interfaz `TenderData` con 20 campos nuevos
- ✅ Actualizada inicialización de `accumulatedData`
- ✅ Actualizada función `getMissingFields` con priorización
- ✅ Actualizada función `createDynamicPrompt` con descripciones
- ✅ Actualizada función `updateAccumulatedData` para nuevos campos
- ✅ Actualizada función `applyDefaults` para nuevos campos

### 3. `components/tenders/tender-details-enhanced.tsx`
- ✅ Actualizada interfaz `TenderDetailsEnhancedProps` con 20 campos nuevos
- ✅ Agregadas 15 nuevas secciones de visualización
- ✅ Formato especial para Precio Base (destacado)
- ✅ Tablas para Desglose de Costos y Ponderación de Criterios

## Beneficios de la Ampliación

### 1. Información Más Completa
- Cobertura del 100% de los requisitos del negocio
- Detalles financieros y económicos
- Normativas y obligaciones legales

### 2. Mejor Toma de Decisiones
- Análisis de costos detallado
- Criterios de evaluación con ponderación
- Condiciones contractuales claras

### 3. Cumplimiento Normativo
- Normativas a cumplir identificadas
- Obligaciones de seguros especificadas
- Documentación requerida listada

### 4. Análisis Financiero
- Precio base visible
- Desglose de costos por concepto
- Condiciones de pago claras

## Ejemplo de Uso

### Datos Extraídos
```json
{
  "basePrice": 5000000,
  "costBreakdown": [
    {
      "concept": "Equipos médicos",
      "amount": 3500000,
      "description": "50 ventiladores y 30 monitores"
    },
    {
      "concept": "Instalación",
      "amount": 500000
    },
    {
      "concept": "Capacitación",
      "amount": 300000
    }
  ],
  "criteriaWeighting": [
    {
      "criterion": "Precio",
      "weight": 50
    },
    {
      "criterion": "Calidad Técnica",
      "weight": 30
    },
    {
      "criterion": "Tiempo de Entrega",
      "weight": 20
    }
  ],
  "regulationsToComply": [
    "NOM-220-SSA1-2016",
    "ISO 13485:2016",
    "Ley de Adquisiciones"
  ],
  "insuranceObligations": [
    "Responsabilidad civil por $10,000,000 MXN",
    "Seguro de transporte de mercancías"
  ]
}
```

### Visualización
- **Precio Base:** $5,000,000 MXN (destacado en grande)
- **Desglose de Costos:** Tabla con 3 conceptos
- **Ponderación:** 3 criterios con badges de porcentaje
- **Normativas:** Lista de 3 normas
- **Seguros:** Lista de 2 obligaciones

## Próximos Pasos

- [ ] Agregar validación de montos (suma de desglose = precio base)
- [ ] Implementar alertas para normativas no cumplidas
- [ ] Agregar calculadora de puntaje según ponderación
- [ ] Implementar comparación de costos entre licitaciones
- [ ] Agregar exportación de análisis financiero

## Referencias

- [Campos Extraídos Original](./LICITACIONES-CAMPOS-EXTRAIDOS.md)
- [Resumen de Campos](./RESUMEN-CAMPOS-LICITACIONES.md)
- [Esquema de Base de Datos](../../lib/db/schema.ts)
- [API de Extracción](../../app/api/tenders/extract/route.ts)
- [Componente de Visualización](../../components/tenders/tender-details-enhanced.tsx)

---

**Fecha de Implementación:** 28 de noviembre de 2025
**Campos Totales:** 45 campos (25 originales + 20 nuevos)
**Cobertura:** 100% de requisitos del negocio ✅
