import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, FileText, Scale, Shield, Clock, AlertTriangle, DollarSign } from "lucide-react"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface TenderDetailsEnhancedProps {
  tender: {
    // Campos básicos
    title?: string
    entity?: string
    reference?: string
    description?: string
    amount?: number
    currency?: string
    deadline?: string
    status?: string
    
    // Tipo de licitación
    tenderType?: string
    tenderObject?: string
    
    // Cronograma - Fechas clave
    publicationDate?: string
    clarificationMeetingDate?: string
    proposalSubmissionDate?: string
    awardDate?: string
    contractSigningDate?: string
    
    // Especificaciones Técnicas
    technicalSpecifications?: string[]
    specializedEquipment?: string[]
    technicalRequirements?: string[]
    
    // Condiciones
    duration?: string
    volume?: string
    maintenance?: string
    repositioningPolicies?: string
    executionDeadline?: string
    deliveryDeadline?: string
    
    // Requisitos
    requiredDocumentation?: string[]
    previousExperience?: string
    requestedGuarantees?: string[]
    participationRequirements?: string[]
    legalRequirements?: string[]
    financialRequirements?: string[]
    guaranteeAmount?: number
    guaranteeType?: string
    requirements?: string | string[]
    
    // Evaluación
    technicalCriteria?: string[]
    economicCriteria?: string[]
    criteriaWeighting?: Array<{
      criterion: string
      weight: number
      description?: string
    }>
    evaluationCriteria?: Array<string | {
      criterion: string
      weight?: number
      description?: string
    }>
    
    // Precio y Costos
    basePrice?: number
    costBreakdown?: Array<{
      concept: string
      amount: number
      description?: string
    }>
    paymentConditions?: string
    
    // Normativas y Obligaciones
    regulationsToComply?: string[]
    insuranceObligations?: string[]
  }
}

export function TenderDetailsEnhanced({ tender }: TenderDetailsEnhancedProps) {
  const formatDate = (date?: string) => {
    if (!date) return "No especificada"
    return new Date(date).toLocaleDateString("es-MX", {
      year: "numeric",
      month: "long",
      day: "numeric"
    })
  }

  const getTenderTypeLabel = (type?: string) => {
    const types: Record<string, string> = {
      publica: "Licitación Pública",
      invitacion_restringida: "Invitación Restringida",
      adjudicacion_directa: "Adjudicación Directa",
      otro: "Otro"
    }
    return types[type || ""] || type || "No especificado"
  }

  return (
    <div className="space-y-6">
      {/* Información General */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Información General
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {tender.title && (
            <div>
              <span className="text-sm font-medium">Título:</span>
              <p className="text-sm text-muted-foreground mt-1">{tender.title}</p>
            </div>
          )}
          {tender.entity && (
            <div>
              <span className="text-sm font-medium">Entidad Convocante:</span>
              <p className="text-sm text-muted-foreground mt-1">{tender.entity}</p>
            </div>
          )}
          {tender.reference && (
            <div>
              <span className="text-sm font-medium">Referencia:</span>
              <p className="text-sm text-muted-foreground mt-1">{tender.reference}</p>
            </div>
          )}
          {tender.tenderType && (
            <div>
              <span className="text-sm font-medium">Tipo de Licitación:</span>
              <div className="mt-1">
                <Badge variant="outline" className="text-sm">
                  {getTenderTypeLabel(tender.tenderType)}
                </Badge>
              </div>
            </div>
          )}
          {tender.amount !== undefined && (
            <div>
              <span className="text-sm font-medium">Valor Estimado:</span>
              <p className="text-sm text-muted-foreground mt-1 font-mono">
                ${tender.amount.toLocaleString()} {tender.currency || 'MXN'}
              </p>
            </div>
          )}
          {tender.status && (
            <div>
              <span className="text-sm font-medium">Estado:</span>
              <div className="mt-1">
                <Badge variant={tender.status === 'open' ? 'default' : 'secondary'}>
                  {tender.status === 'open' ? 'Abierta' : tender.status}
                </Badge>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Descripción */}
      {tender.description && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Descripción
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {tender.description}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Objeto de la Licitación */}
      {tender.tenderObject && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Objeto de la Licitación
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {tender.tenderObject}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Fechas Clave */}
      {(tender.publicationDate || tender.clarificationMeetingDate || tender.proposalSubmissionDate || tender.awardDate) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Fechas Clave
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {tender.publicationDate && (
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Publicación:</span>
                <span className="text-sm text-muted-foreground">{formatDate(tender.publicationDate)}</span>
              </div>
            )}
            {tender.clarificationMeetingDate && (
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Junta de Aclaraciones:</span>
                <span className="text-sm text-muted-foreground">{formatDate(tender.clarificationMeetingDate)}</span>
              </div>
            )}
            {tender.proposalSubmissionDate && (
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Presentación de Propuestas:</span>
                <span className="text-sm text-muted-foreground">{formatDate(tender.proposalSubmissionDate)}</span>
              </div>
            )}
            {tender.awardDate && (
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Fecha de Fallo:</span>
                <span className="text-sm text-muted-foreground">{formatDate(tender.awardDate)}</span>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Plazos */}
      {(tender.executionDeadline || tender.deliveryDeadline) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Plazos
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {tender.executionDeadline && (
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Plazo de Ejecución:</span>
                <Badge variant="secondary">{tender.executionDeadline}</Badge>
              </div>
            )}
            {tender.deliveryDeadline && (
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Plazo de Entrega:</span>
                <Badge variant="secondary">{tender.deliveryDeadline}</Badge>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Garantías */}
      {(tender.guaranteeAmount || tender.guaranteeType) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Garantías
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {tender.guaranteeAmount && (
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Monto de Garantía:</span>
                <span className="text-sm font-mono">
                  ${tender.guaranteeAmount.toLocaleString()} {tender.currency || 'MXN'}
                </span>
              </div>
            )}
            {tender.guaranteeType && (
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Tipo de Garantía:</span>
                <Badge variant="outline">{tender.guaranteeType}</Badge>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Requisitos Generales */}
      {tender.requirements && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Requisitos Generales
            </CardTitle>
          </CardHeader>
          <CardContent>
            {Array.isArray(tender.requirements) ? (
              <ul className="space-y-2">
                {tender.requirements.map((req, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span className="text-sm text-muted-foreground">{req}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {tender.requirements}
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Requisitos de Participación */}
      {tender.participationRequirements && tender.participationRequirements.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Requisitos de Participación
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {tender.participationRequirements.map((req, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span className="text-sm text-muted-foreground">{req}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Criterios de Evaluación */}
      {tender.evaluationCriteria && tender.evaluationCriteria.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Scale className="h-5 w-5" />
              Criterios de Evaluación
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {tender.evaluationCriteria.map((criterion, index) => {
                // Manejar tanto strings como objetos
                const isString = typeof criterion === 'string'
                const criterionText = isString ? criterion : criterion.criterion
                const weight = !isString && criterion.weight ? criterion.weight : null
                const description = !isString && criterion.description ? criterion.description : null
                
                return (
                  <div key={index} className="space-y-1">
                    <div className="flex justify-between items-start">
                      <span className="text-sm font-medium">{criterionText}</span>
                      {weight && (
                        <Badge variant="secondary" className="ml-2">
                          {weight}%
                        </Badge>
                      )}
                    </div>
                    {description && (
                      <p className="text-sm text-muted-foreground">{description}</p>
                    )}
                    {index < (tender.evaluationCriteria?.length ?? 0) - 1 && <Separator className="mt-3" />}
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Requisitos Técnicos */}
      {tender.technicalRequirements && tender.technicalRequirements.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Requisitos Técnicos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {tender.technicalRequirements.map((req, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span className="text-sm text-muted-foreground">{req}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Requisitos Legales */}
      {tender.legalRequirements && tender.legalRequirements.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Scale className="h-5 w-5" />
              Requisitos Legales
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {tender.legalRequirements.map((req, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span className="text-sm text-muted-foreground">{req}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Requisitos Financieros */}
      {tender.financialRequirements && tender.financialRequirements.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Requisitos Financieros
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {tender.financialRequirements.map((req, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span className="text-sm text-muted-foreground">{req}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Fecha de Firma de Contratos */}
      {tender.contractSigningDate && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Firma de Contratos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {formatDate(tender.contractSigningDate)}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Especificaciones Técnicas */}
      {tender.technicalSpecifications && tender.technicalSpecifications.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Especificaciones Técnicas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {tender.technicalSpecifications.map((spec, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span className="text-sm text-muted-foreground">{spec}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Equipo Especializado */}
      {tender.specializedEquipment && tender.specializedEquipment.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Equipo Especializado
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {tender.specializedEquipment.map((equipment, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span className="text-sm text-muted-foreground">{equipment}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Condiciones */}
      {(tender.duration || tender.volume || tender.maintenance || tender.repositioningPolicies) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Condiciones
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {tender.duration && (
              <div>
                <span className="text-sm font-medium">Duración:</span>
                <p className="text-sm text-muted-foreground mt-1">{tender.duration}</p>
              </div>
            )}
            {tender.volume && (
              <div>
                <span className="text-sm font-medium">Volumen:</span>
                <p className="text-sm text-muted-foreground mt-1">{tender.volume}</p>
              </div>
            )}
            {tender.maintenance && (
              <div>
                <span className="text-sm font-medium">Mantenimiento:</span>
                <p className="text-sm text-muted-foreground mt-1">{tender.maintenance}</p>
              </div>
            )}
            {tender.repositioningPolicies && (
              <div>
                <span className="text-sm font-medium">Políticas de Reposición:</span>
                <p className="text-sm text-muted-foreground mt-1">{tender.repositioningPolicies}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Documentación Requerida */}
      {tender.requiredDocumentation && tender.requiredDocumentation.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Documentación Requerida
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {tender.requiredDocumentation.map((doc, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span className="text-sm text-muted-foreground">{doc}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Experiencia Previa */}
      {tender.previousExperience && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Experiencia Previa Requerida
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {tender.previousExperience}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Garantías Solicitadas */}
      {tender.requestedGuarantees && tender.requestedGuarantees.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Garantías Solicitadas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {tender.requestedGuarantees.map((guarantee, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span className="text-sm text-muted-foreground">{guarantee}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Criterios Técnicos */}
      {tender.technicalCriteria && tender.technicalCriteria.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Scale className="h-5 w-5" />
              Criterios Técnicos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {tender.technicalCriteria.map((criterion, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span className="text-sm text-muted-foreground">{criterion}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Criterios Económicos */}
      {tender.economicCriteria && tender.economicCriteria.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Scale className="h-5 w-5" />
              Criterios Económicos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {tender.economicCriteria.map((criterion, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span className="text-sm text-muted-foreground">{criterion}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Ponderación de Criterios */}
      {tender.criteriaWeighting && tender.criteriaWeighting.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Scale className="h-5 w-5" />
              Ponderación de Criterios
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {tender.criteriaWeighting.map((item, index) => (
                <div key={index} className="space-y-1">
                  <div className="flex justify-between items-start">
                    <span className="text-sm font-medium">{item.criterion}</span>
                    <Badge variant="secondary" className="ml-2">
                      {item.weight}%
                    </Badge>
                  </div>
                  {item.description && (
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                  )}
                  {index < (tender.criteriaWeighting?.length ?? 0) - 1 && <Separator className="mt-3" />}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Precio Base */}
      {tender.basePrice !== undefined && tender.basePrice !== null && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Precio Base
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold font-mono">
              ${tender.basePrice.toLocaleString()} {tender.currency || 'MXN'}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Desglose de Costos */}
      {tender.costBreakdown && tender.costBreakdown.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Desglose de Costos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {tender.costBreakdown.map((item, index) => (
                <div key={index} className="space-y-1">
                  <div className="flex justify-between items-start">
                    <span className="text-sm font-medium">{item.concept}</span>
                    <span className="text-sm font-mono font-bold">
                      ${item.amount.toLocaleString()} {tender.currency || 'MXN'}
                    </span>
                  </div>
                  {item.description && (
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                  )}
                  {index < (tender.costBreakdown?.length ?? 0) - 1 && <Separator className="mt-3" />}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Condiciones de Pago */}
      {tender.paymentConditions && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Condiciones de Pago
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {tender.paymentConditions}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Normativas a Cumplir */}
      {tender.regulationsToComply && tender.regulationsToComply.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Scale className="h-5 w-5" />
              Normativas a Cumplir
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {tender.regulationsToComply.map((regulation, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span className="text-sm text-muted-foreground">{regulation}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Obligaciones de Seguros */}
      {tender.insuranceObligations && tender.insuranceObligations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Obligaciones de Seguros
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {tender.insuranceObligations.map((obligation, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span className="text-sm text-muted-foreground">{obligation}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
