"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ArrowLeft, BookOpen, Calendar, Eye, User, Download, Share2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface KnowledgeArticleClientProps {
  id: string
}

export default function KnowledgeArticleClient({ id }: KnowledgeArticleClientProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [article, setArticle] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Simular carga de artículo desde API/base de datos
    const loadArticle = async () => {
      setLoading(true)

      // Datos de ejemplo - en producción vendría de la API
      const articles: Record<string, any> = {
        "1": {
          id: 1,
          title: "Guía de Redacción de Contratos Comerciales",
          category: "Contratos",
          tags: ["comercial", "redacción", "plantilla"],
          author: "Legal Team",
          date: "2025-11-20",
          views: 1234,
          content: `
# Guía de Redacción de Contratos Comerciales

## Introducción
Los contratos comerciales son instrumentos jurídicos fundamentales en las relaciones empresariales. Esta guía proporciona las mejores prácticas para la redacción efectiva de contratos.

## Elementos Esenciales

### 1. Identificación de las Partes
- Nombre completo o razón social
- Domicilio legal
- Representante legal y sus facultades
- RFC o identificación fiscal

### 2. Objeto del Contrato
Debe ser claro, específico y alcanzable. Incluir:
- Descripción detallada de bienes o servicios
- Cantidades y especificaciones técnicas
- Plazos de entrega o ejecución

### 3. Precio y Forma de Pago
- Monto total del contrato
- Moneda de pago
- Calendario de pagos
- Condiciones de pago (adelantos, parcialidades)

### 4. Vigencia
- Fecha de inicio
- Fecha de término
- Condiciones de renovación automática o prórroga

## Cláusulas Importantes

### Confidencialidad
Es fundamental proteger la información sensible compartida entre las partes.

### Responsabilidad
Definir claramente las obligaciones y responsabilidades de cada parte.

### Terminación Anticipada
Establecer las causales y procedimientos para dar por terminado el contrato antes de su vencimiento.

### Penalizaciones
Definir las consecuencias del incumplimiento de obligaciones.

## Mejores Prácticas

1. **Claridad**: Usar lenguaje preciso y evitar ambigüedades
2. **Completitud**: Cubrir todos los aspectos relevantes de la relación
3. **Equilibrio**: Buscar un balance justo entre las partes
4. **Legalidad**: Asegurar el cumplimiento de la normativa aplicable

## Checklist de Revisión

- [ ] Identificación completa de las partes
- [ ] Objeto claramente definido
- [ ] Precio y condiciones de pago especificados
- [ ] Vigencia establecida
- [ ] Cláusulas de confidencialidad
- [ ] Causales de terminación
- [ ] Jurisdicción y ley aplicable
- [ ] Firmas y fechas

## Conclusión
Un contrato bien redactado protege los intereses de ambas partes y minimiza futuros conflictos. Se recomienda siempre contar con asesoría legal especializada.
          `,
        },
        "2": {
          id: 2,
          title: "Proceso de Licitación Pública en México",
          category: "Licitaciones",
          tags: ["licitación", "gobierno", "proceso"],
          author: "Legal Team",
          date: "2025-11-18",
          views: 856,
          content: `
# Proceso de Licitación Pública en México

## Marco Legal
El proceso de licitación pública en México se rige por la Ley de Adquisiciones, Arrendamientos y Servicios del Sector Público.

## Tipos de Licitación

### 1. Licitación Pública Internacional
Abierta a proveedores nacionales e internacionales.

### 2. Licitación Pública Nacional
Restringida a proveedores nacionales.

### 3. Invitación a Cuando Menos Tres Personas
Procedimiento simplificado para montos menores.

## Etapas del Proceso

### Fase 1: Planeación
- Elaboración del programa anual de adquisiciones
- Determinación de necesidades
- Integración de expediente técnico

### Fase 2: Convocatoria
- Publicación en CompraNet
- Especificaciones técnicas
- Bases de licitación

### Fase 3: Junta de Aclaraciones
- Resolución de dudas de los participantes
- Modificación a las bases (si procede)

### Fase 4: Presentación de Propuestas
- Propuesta técnica
- Propuesta económica
- Documentación legal

### Fase 5: Fallo
- Evaluación de propuestas
- Dictamen técnico
- Emisión del fallo

### Fase 6: Firma del Contrato
- Garantía de cumplimiento
- Firma de contrato
- Entrega de anticipos (si aplica)

## Requisitos de Participación

1. **Documentación Legal**
   - Acta constitutiva
   - Poder notarial del representante
   - RFC
   - Constancia de situación fiscal

2. **Propuesta Técnica**
   - Descripción de bienes/servicios
   - Especificaciones técnicas
   - Plan de trabajo

3. **Propuesta Económica**
   - Desglose de precios unitarios
   - Monto total
   - Condiciones comerciales

## Criterios de Evaluación

### Puntos y Porcentajes
- Precio: 50-60%
- Calidad técnica: 20-30%
- Experiencia: 10-20%
- Tiempo de entrega: 5-10%

## Causales de Descalificación

- Incumplimiento de requisitos legales
- Propuestas técnicas deficientes
- Precios no competitivos
- Documentación apócrifa

## Recursos Legales

### Inconformidad
Se puede presentar ante la SFP dentro de los 6 días hábiles siguientes al fallo.

### Conciliación
Procedimiento alterno de resolución de controversias.

## Mejores Prácticas

1. Revisar detalladamente las bases de licitación
2. Asistir a la junta de aclaraciones
3. Cumplir con todos los requisitos formales
4. Presentar propuestas competitivas y realistas
5. Mantener actualizada la documentación legal

## Conclusión
Participar en licitaciones públicas requiere preparación, cumplimiento normativo y propuestas sólidas.
          `,
        },
        "3": {
          id: 3,
          title: "Cumplimiento PLD/KYC: Mejores Prácticas",
          category: "Cumplimiento",
          tags: ["PLD", "KYC", "cumplimiento"],
          author: "Compliance Team",
          date: "2025-11-15",
          views: 2341,
          content: `
# Cumplimiento PLD/KYC: Mejores Prácticas

## Introducción
Las políticas de Prevención de Lavado de Dinero (PLD) y Conoce a Tu Cliente (KYC) son fundamentales para prevenir actividades ilícitas.

## Marco Normativo

### Legislación Aplicable
- Ley Federal para la Prevención e Identificación de Operaciones con Recursos de Procedencia Ilícita
- Disposiciones de la CNBV
- Recomendaciones del GAFI

## Proceso KYC

### 1. Identificación del Cliente

#### Personas Físicas
- Identificación oficial vigente
- CURP
- RFC
- Comprobante de domicilio

#### Personas Morales
- Acta constitutiva
- Poder del representante legal
- Identificación de beneficiarios finales
- RFC
- Comprobante de domicilio fiscal

### 2. Debida Diligencia

#### Nivel Básico
Para clientes de bajo riesgo:
- Verificación de identidad
- Confirmación de domicilio
- Actividad económica

#### Nivel Reforzado
Para clientes de alto riesgo:
- Verificación exhaustiva de información
- Origen de los recursos
- Estructura corporativa completa
- Beneficiarios finales

### 3. Monitoreo Continuo
- Actualización periódica de información
- Monitoreo de transacciones
- Detección de operaciones inusuales

## Evaluación de Riesgo

### Factores de Riesgo Alto

1. **Geográficos**
   - Países con regímenes débiles de PLD
   - Jurisdicciones no cooperantes
   - Zonas de conflicto

2. **Actividad Económica**
   - Joyería y metales preciosos
   - Bienes raíces
   - Casinos y juegos de azar
   - Comercio de arte

3. **Perfil del Cliente**
   - Personas Políticamente Expuestas (PEP)
   - Estructuras corporativas complejas
   - Operaciones con múltiples intermediarios

### Señales de Alerta

- Transacciones inconsistentes con el perfil económico
- Negativa a proporcionar información
- Cambios frecuentes en la estructura accionaria
- Uso de testaferros o prestanombres
- Transacciones en efectivo inusuales

## Obligaciones de Reporte

### Avisos a la UIF

1. **Operaciones Relevantes**
   - Montos superiores a los umbrales establecidos
   - Reporte mensual

2. **Operaciones Inusuales**
   - Transacciones que no tienen justificación económica
   - Reporte inmediato

3. **Operaciones Internas Preocupantes**
   - Detectadas por el sistema de monitoreo
   - Evaluación interna

## Sistema de Cumplimiento

### Componentes Esenciales

1. **Oficial de Cumplimiento**
   - Designación formal
   - Facultades suficientes
   - Reporte directo al órgano de gobierno

2. **Políticas y Procedimientos**
   - Manual de PLD
   - Procedimientos de identificación
   - Protocolos de reporte

3. **Capacitación**
   - Programa anual
   - Personal involucrado
   - Actualización normativa

4. **Auditoría**
   - Revisión independiente
   - Evaluación de efectividad
   - Plan de mejora continua

## Tecnología y Herramientas

### Sistemas Recomendados
- Software de screening (listas negras)
- Sistemas de monitoreo transaccional
- Bases de datos de PEPs
- Herramientas de análisis de riesgo

## Sanciones por Incumplimiento

### Administrativas
- Multas económicas
- Suspensión de actividades
- Revocación de licencias

### Penales
- Responsabilidad penal de directivos
- Prisión por delitos de lavado de dinero

## Mejores Prácticas

1. **Enfoque Basado en Riesgo**
   - Asignar recursos según el nivel de riesgo
   - Revisión periódica de la metodología

2. **Cultura de Cumplimiento**
   - Compromiso desde la alta dirección
   - Capacitación constante
   - Comunicación efectiva

3. **Documentación Robusta**
   - Expedientes completos
   - Trazabilidad de decisiones
   - Conservación adecuada

4. **Actualización Continua**
   - Monitoreo de cambios normativos
   - Adaptación de procedimientos
   - Mejora de sistemas

## Conclusión
El cumplimiento efectivo de PLD/KYC protege a la organización, previene delitos financieros y fortalece la integridad del sistema financiero.
          `,
        },
      }

      // Simular delay de red
      await new Promise((resolve) => setTimeout(resolve, 500))

      const foundArticle = articles[id]
      if (foundArticle) {
        setArticle(foundArticle)
      } else {
        toast({
          title: "Artículo no encontrado",
          description: "El artículo que buscas no existe",
          variant: "destructive",
        })
        router.push("/knowledge")
      }

      setLoading(false)
    }

    loadArticle()
  }, [id, router, toast])

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href)
    toast({
      title: "Enlace copiado",
      description: "El enlace del artículo se copió al portapapeles",
    })
  }

  const handleDownload = () => {
    toast({
      title: "Descargando",
      description: "El artículo se está descargando como PDF",
    })
  }

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">Cargando artículo...</p>
        </div>
      </div>
    )
  }

  if (!article) {
    return null
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <Button variant="ghost" onClick={() => router.back()} className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Volver
        </Button>

        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-3">
              <Badge variant="secondary">{article.category}</Badge>
              {article.tags.map((tag: string) => (
                <Badge key={tag} variant="outline">
                  {tag}
                </Badge>
              ))}
            </div>
            <h1 className="text-4xl font-bold text-foreground mb-4">{article.title}</h1>
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <span>{article.author}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>{article.date}</span>
              </div>
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4" />
                <span>{article.views} vistas</span>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleShare}>
              <Share2 className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={handleDownload}>
              <Download className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <Separator className="mb-6" />

      <Card>
        <CardContent className="p-8">
          <div className="prose prose-slate dark:prose-invert max-w-none">
            {article.content.split("\n").map((line: string, index: number) => {
              if (line.startsWith("# ")) {
                return (
                  <h1 key={index} className="text-3xl font-bold mt-8 mb-4">
                    {line.replace("# ", "")}
                  </h1>
                )
              }
              if (line.startsWith("## ")) {
                return (
                  <h2 key={index} className="text-2xl font-semibold mt-6 mb-3">
                    {line.replace("## ", "")}
                  </h2>
                )
              }
              if (line.startsWith("### ")) {
                return (
                  <h3 key={index} className="text-xl font-semibold mt-4 mb-2">
                    {line.replace("### ", "")}
                  </h3>
                )
              }
              if (line.startsWith("#### ")) {
                return (
                  <h4 key={index} className="text-lg font-semibold mt-3 mb-2">
                    {line.replace("#### ", "")}
                  </h4>
                )
              }
              if (line.startsWith("- ")) {
                return (
                  <li key={index} className="ml-6 mb-1">
                    {line.replace("- ", "")}
                  </li>
                )
              }
              if (line.startsWith("- [ ] ")) {
                return (
                  <li key={index} className="ml-6 mb-1 list-none">
                    <input type="checkbox" className="mr-2" disabled />
                    {line.replace("- [ ] ", "")}
                  </li>
                )
              }
              if (line.trim() === "") {
                return <br key={index} />
              }
              if (line.startsWith("**") && line.endsWith("**")) {
                return (
                  <p key={index} className="font-semibold mb-2">
                    {line.replace(/\*\*/g, "")}
                  </p>
                )
              }
              return (
                <p key={index} className="mb-3 leading-relaxed">
                  {line}
                </p>
              )
            })}
          </div>
        </CardContent>
      </Card>

      <div className="mt-6 flex justify-center gap-4">
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Volver a Base de Conocimiento
        </Button>
      </div>
    </div>
  )
}
