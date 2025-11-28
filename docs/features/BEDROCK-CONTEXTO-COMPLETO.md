# Bedrock - Contexto Completo de Licitaciones

## Problema Identificado

Bedrock no tenía acceso a los detalles completos de las licitaciones porque:

1. **Contexto limitado**: Solo se enviaban campos básicos (título, entidad, estado)
2. **Cantidad limitada**: Solo las 5 licitaciones más recientes
3. **Sin búsqueda inteligente**: No buscaba licitaciones relevantes al mensaje del usuario

## Solución Implementada

### 1. Contexto Detallado Completo

Ahora se envían **TODOS** los campos disponibles de las licitaciones:

#### Información Básica
- Título, entidad, referencia, estado
- Monto y moneda
- Estado de México
- Tipo de licitación
- Objeto de la licitación

#### Fechas Importantes
- Fecha de publicación
- Fecha límite de entrega
- Fecha de entrega de propuestas
- Junta de aclaraciones
- Fecha de fallo
- Fecha de firma de contrato

#### Especificaciones Técnicas
- Especificaciones técnicas detalladas
- Equipo especializado requerido
- Requisitos técnicos generales

#### Condiciones
- Duración del contrato
- Volumen de productos/servicios
- Plazo de entrega
- Plazo de ejecución

#### Requisitos
- Requisitos generales
- Documentación requerida
- Requisitos de participación
- Requisitos legales
- Requisitos financieros
- Experiencia previa requerida

#### Garantías
- Monto de garantía
- Tipo de garantía
- Garantías solicitadas

#### Evaluación
- Criterios de evaluación con ponderación
- Criterios técnicos
- Criterios económicos

#### Precio y Costos
- Precio base
- Condiciones de pago
- Desglose de costos

#### Normativas
- Normativas a cumplir
- Obligaciones de seguros

### 2. Búsqueda Inteligente

El sistema ahora:

1. **Analiza el mensaje del usuario** para extraer palabras clave
2. **Busca licitaciones relevantes** que coincidan con:
   - Título
   - Descripción
   - Entidad
   - Referencia
3. **Retorna hasta 10 licitaciones** relevantes (en lugar de solo 5 recientes)
4. **Si no encuentra coincidencias**, retorna las 5 más recientes

### 3. Prompt Mejorado

El prompt del sistema ahora:

- Indica explícitamente qué información está disponible
- Instruye a Bedrock para usar datos específicos (números, fechas, montos)
- Solicita análisis completos basados en datos reales
- Pide identificar riesgos y oportunidades

## Ejemplo de Contexto Enviado

```
INFORMACIÓN DEL SISTEMA:
- Total de contratos: 15
- Total de licitaciones: 23

LICITACIONES DISPONIBLES (10 encontradas - Información Completa):
Título: Adquisición de Equipo Médico
  Entidad: IMSS
  Referencia: LA-012345678-N123-2024
  Estado: open
  Descripción: Adquisición de equipo médico especializado...
  Monto: MXN $5,000,000
  Estado (México): CDMX
  Tipo: publica
  Publicación: 15/11/2024
  Fecha límite: 15/12/2024
  Entrega propuestas: 10/12/2024
  Junta aclaraciones: 25/11/2024
  Especificaciones técnicas: Equipo de rayos X, Ultrasonido, Monitor de signos vitales
  Requisitos técnicos: Certificación ISO 13485, Registro COFEPRIS
  Documentación requerida: RFC, Constancia situación fiscal, Comprobante domicilio
  Requisitos participación: Experiencia mínima 3 años, Capital contable mínimo
  Requisitos legales: Registro ante IMSS, Cumplimiento NOM-241-SSA1
  Monto garantía: $250,000
  Tipo garantía: Fianza
  Criterios evaluación: Precio (40%), Calidad técnica (30%), Experiencia (20%), Tiempo entrega (10%)
  Precio base: $5,000,000
  Condiciones pago: 50% anticipo, 50% contra entrega
  Plazo entrega: 60 días naturales
  Normativas: NOM-241-SSA1, Ley de Adquisiciones
```

## Verificación

Para verificar que Bedrock tiene acceso completo:

1. **Pregunta específica**: "¿Cuál es el monto de garantía de la licitación de equipo médico?"
   - ✅ Debe responder con el monto exacto
   
2. **Análisis de fechas**: "¿Cuándo es la junta de aclaraciones?"
   - ✅ Debe dar la fecha específica

3. **Requisitos técnicos**: "¿Qué certificaciones se requieren?"
   - ✅ Debe listar las certificaciones específicas

4. **Criterios de evaluación**: "¿Cómo se evaluará mi propuesta?"
   - ✅ Debe detallar los criterios con sus ponderaciones

## Beneficios

1. **Respuestas más precisas**: Bedrock puede dar información exacta con números y fechas
2. **Análisis completos**: Puede evaluar todos los aspectos de una licitación
3. **Identificación de riesgos**: Puede detectar problemas basándose en requisitos reales
4. **Recomendaciones específicas**: Puede sugerir acciones basadas en fechas límite y requisitos

## Archivos Modificados

- `app/api/ai/chat/route.ts`: Contexto completo y búsqueda inteligente
- `docs/features/BEDROCK-CONTEXTO-COMPLETO.md`: Esta documentación

## Próximos Pasos

Si aún no ves información completa:

1. **Verifica la extracción**: Asegúrate de que los documentos se están procesando correctamente
2. **Revisa los datos**: Usa el script `test-bedrock-context.ts` para ver qué campos tienen datos
3. **Mejora la extracción**: Si faltan campos, mejora los prompts de extracción en `lib/tender-extraction-prompts.ts`
