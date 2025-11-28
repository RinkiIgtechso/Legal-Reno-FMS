# Campos Extraídos de Licitaciones con IA

## Resumen
Este documento lista todos los campos que se extraen automáticamente de los PDFs de licitaciones usando IA (GPT-4o-mini) y Google Cloud Vision OCR.

## Ubicación de la Extracción
- **API Route**: `app/api/tenders/extract/route.ts`
- **Componente de Visualización**: `components/tenders/tender-details-enhanced.tsx`
- **Página de Detalles**: `app/tenders/[id]/page.tsx` (pestaña "Detalles Completos")

## Campos Extraídos (25 campos totales)

### 1. Información General (7 campos)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| `name` | string | Título oficial completo de la licitación |
| `entity` | string | Nombre completo de la entidad convocante |
| `reference` | string | Número de referencia de la licitación |
| `category` | string | Categoría (infrastructure, services, technology, consulting, supplies) |
| `description` | string | Descripción detallada del objeto |
| `estimatedValue` | number | Valor estimado (número sin símbolos) |
| `currency` | string | Moneda (por defecto MXN) |

### 2. Tipo de Licitación (2 campos)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| `tenderType` | string | Tipo de procedimiento (publica, invitacion_restringida, adjudicacion_directa, otro) |
| `tenderObject` | string | Descripción completa y detallada del objeto de la licitación |

### 3. Fechas Clave (6 campos)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| `publicationDate` | Date | Fecha de publicación (formato YYYY-MM-DD) |
| `clarificationMeetingDate` | Date | Fecha de junta de aclaraciones |
| `proposalSubmissionDate` | Date | Fecha de presentación de propuestas |
| `deadline` | Date | Fecha límite final |
| `awardDate` | Date | Fecha de fallo o adjudicación |
| `deliveryDate` | Date | Fecha de entrega |

### 4. Requisitos (6 campos - Arrays)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| `participationRequirements` | string[] | Requisitos de participación |
| `evaluationCriteria` | string[] o object[] | Criterios de evaluación (puede incluir ponderación) |
| `technicalRequirements` | string[] | Requisitos técnicos |
| `legalRequirements` | string[] | Requisitos legales |
| `financialRequirements` | string[] | Requisitos financieros |
| `requirements` | string | Otros requisitos generales (texto libre) |

### 5. Plazos y Garantías (4 campos)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| `executionDeadline` | string | Plazo de ejecución (ej: "90 días", "6 meses") |
| `deliveryDeadline` | string | Plazo de entrega |
| `guaranteeAmount` | number | Monto de garantía (número sin símbolos) |
| `guaranteeType` | string | Tipo de garantía requerida |

## Visualización en la Interfaz

### Pestaña "Detalles Completos"
La pestaña muestra todos los campos extraídos organizados en tarjetas:

1. **Información General**
   - Título, Entidad, Referencia, Tipo, Valor, Estado

2. **Descripción**
   - Descripción completa del objeto

3. **Objeto de la Licitación**
   - Descripción detallada del objeto (si difiere de la descripción general)

4. **Fechas Clave**
   - Publicación, Junta de Aclaraciones, Presentación de Propuestas, Fallo

5. **Plazos**
   - Plazo de Ejecución, Plazo de Entrega

6. **Garantías**
   - Monto y Tipo de Garantía

7. **Requisitos Generales**
   - Texto libre con requisitos adicionales

8. **Requisitos de Participación**
   - Lista de requisitos para participar

9. **Criterios de Evaluación**
   - Criterios con ponderación (si está disponible)

10. **Requisitos Técnicos**
    - Lista de especificaciones técnicas

11. **Requisitos Legales**
    - Lista de documentación legal requerida

12. **Requisitos Financieros**
    - Lista de requisitos de solvencia económica

## Proceso de Extracción

### 1. OCR con Google Cloud Vision
- Extrae texto de PDFs escaneados o nativos
- Maneja documentos multipágina
- Endpoint: `/v1/files:annotate`

### 2. Análisis con IA (GPT-4o-mini)
- **Extracción Progresiva**: Procesa el documento página por página
- **Optimización**: Se detiene cuando todos los campos están completos
- **Máximo**: 15 páginas procesadas
- **Temperatura**: 0.1 (respuestas precisas)

### 3. Priorización de Campos
El sistema prioriza la extracción en este orden:

**Prioridad Alta:**
- name, entity, tenderType, tenderObject, estimatedValue
- publicationDate, proposalSubmissionDate, deadline, awardDate

**Prioridad Media:**
- participationRequirements, evaluationCriteria
- technicalRequirements, legalRequirements, financialRequirements
- executionDeadline, guaranteeAmount, guaranteeType

**Prioridad Baja:**
- category, description, deliveryDate, priority, requirements

## Configuración Requerida

### Variables de Entorno
```env
GOOGLE_VISION_API_KEY=tu_api_key_aqui
OPENAI_API_KEY=tu_api_key_aqui
```

### Costos Estimados
- **Google Vision**: ~$1.50 por 1000 páginas
- **OpenAI GPT-4o-mini**: ~$0.15 por 1M tokens de entrada, ~$0.60 por 1M tokens de salida

## Mejoras Futuras
- [ ] Extracción de tablas de precios
- [ ] Identificación automática de anexos
- [ ] Extracción de contactos y responsables
- [ ] Detección de conflictos de interés
- [ ] Análisis de riesgos automático

## Referencias
- [Documentación OCR Google Vision](./docs/setup/GOOGLE-CLOUD-VISION-SETUP.md)
- [Documentación Visualización Completa](./LICITACIONES-VISUALIZACION-COMPLETA.md)
- [Documentación Extracción Mejorada](./LICITACIONES-EXTRACCION-MEJORADA.md)
