"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, FileText, Scale, Shield, Clock, DollarSign } from "lucide-react"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface TenderDetailsTabbedProps {
  tender: any
}

export function TenderDetailsTabbed({ tender }: TenderDetailsTabbedProps) {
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
    <Tabs defaultValue="basic" className="space-y-6">
      <TabsList className="grid w-full grid-cols-6">
        <TabsTrigger value="basic">Básico</TabsTrigger>
        <TabsTrigger value="schedule">Cronograma</TabsTrigger>
        <TabsTrigger value="specs">Especificaciones</TabsTrigger>
        <TabsTrigger value="requirements">Requisitos</TabsTrigger>
        <TabsTrigger value="evaluation">Evaluación</TabsTrigger>
        <TabsTrigger value="financial">Financiero</TabsTrigger>
      </TabsList>

      {/* Pestaña Básico */}
      <TabsContent value="basic" className="space-y-6">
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
      </TabsContent>

      {/* Pestaña Cronograma */}
      <TabsContent value="schedule" className="space-y-6">
        {(tender.publicationDate || tender.clarificationMeetingDate || tender.proposalSubmissionDate || tender.awardDate || tender.contractSigningDate || tender.deadline) && (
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
              {tender.contractSigningDate && (
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Firma de Contratos:</span>
                  <span className="text-sm text-muted-foreground">{formatDate(tender.contractSigningDate)}</span>
                </div>
              )}
              {tender.deadline && (
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Fecha Límite:</span>
                  <span className="text-sm text-muted-foreground">{formatDate(tender.deadline)}</span>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {(tender.duration || tender.volume || tender.maintenance || tender.repositioningPolicies || tender.executionDeadline || tender.deliveryDeadline) && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Plazos y Condiciones
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {tender.duration && (
                <div>
                  <span className="text-sm font-medium">Duración del Contrato:</span>
                  <p className="text-sm text-muted-foreground mt-1">{tender.duration}</p>
                </div>
              )}
              {tender.executionDeadline && (
                <div>
                  <span className="text-sm font-medium">Plazo de Ejecución:</span>
                  <Badge variant="secondary" className="ml-2">{tender.executionDeadline}</Badge>
                </div>
              )}
              {tender.deliveryDeadline && (
                <div>
                  <span className="text-sm font-medium">Plazo de Entrega:</span>
                  <Badge variant="secondary" className="ml-2">{tender.deliveryDeadline}</Badge>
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
      </TabsContent>

      {/* Pestaña Especificaciones */}
      <TabsContent value="specs" className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Especificaciones Técnicas
            </CardTitle>
          </CardHeader>
          <CardContent>
            {tender.technicalSpecifications && tender.technicalSpecifications.length > 0 ? (
              <ul className="space-y-2">
                {tender.technicalSpecifications.map((spec: string, index: number) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span className="text-sm text-muted-foreground">{spec}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground italic">No hay especificaciones técnicas registradas</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Equipo Especializado
            </CardTitle>
          </CardHeader>
          <CardContent>
            {tender.specializedEquipment && tender.specializedEquipment.length > 0 ? (
              <ul className="space-y-2">
                {tender.specializedEquipment.map((equipment: string, index: number) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span className="text-sm text-muted-foreground">{equipment}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground italic">No hay equipo especializado registrado</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Requisitos Técnicos
            </CardTitle>
          </CardHeader>
          <CardContent>
            {tender.technicalRequirements && tender.technicalRequirements.length > 0 ? (
              <ul className="space-y-2">
                {tender.technicalRequirements.map((req: string, index: number) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span className="text-sm text-muted-foreground">{req}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground italic">No hay requisitos técnicos registrados</p>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      {/* Pestaña Requisitos */}
      <TabsContent value="requirements" className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Requisitos de Participación
            </CardTitle>
          </CardHeader>
          <CardContent>
            {tender.participationRequirements && tender.participationRequirements.length > 0 ? (
              <ul className="space-y-2">
                {tender.participationRequirements.map((req: string, index: number) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span className="text-sm text-muted-foreground">{req}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground italic">No hay requisitos de participación registrados</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Documentación Requerida
            </CardTitle>
          </CardHeader>
          <CardContent>
            {tender.requiredDocumentation && tender.requiredDocumentation.length > 0 ? (
              <ul className="space-y-2">
                {tender.requiredDocumentation.map((doc: string, index: number) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span className="text-sm text-muted-foreground">{doc}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground italic">No hay documentación requerida registrada</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Experiencia Previa Requerida
            </CardTitle>
          </CardHeader>
          <CardContent>
            {tender.previousExperience ? (
              <p className="text-sm text-muted-foreground leading-relaxed">
                {tender.previousExperience}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground italic">No hay experiencia previa especificada</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Scale className="h-5 w-5" />
              Requisitos Legales
            </CardTitle>
          </CardHeader>
          <CardContent>
            {tender.legalRequirements && tender.legalRequirements.length > 0 ? (
              <ul className="space-y-2">
                {tender.legalRequirements.map((req: string, index: number) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span className="text-sm text-muted-foreground">{req}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground italic">No hay requisitos legales registrados</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Requisitos Financieros
            </CardTitle>
          </CardHeader>
          <CardContent>
            {tender.financialRequirements && tender.financialRequirements.length > 0 ? (
              <ul className="space-y-2">
                {tender.financialRequirements.map((req: string, index: number) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span className="text-sm text-muted-foreground">{req}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground italic">No hay requisitos financieros registrados</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Garantías
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {tender.guaranteeAmount || tender.guaranteeType || (tender.requestedGuarantees && tender.requestedGuarantees.length > 0) ? (
              <>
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
                {tender.requestedGuarantees && tender.requestedGuarantees.length > 0 && (
                  <div>
                    <span className="text-sm font-medium">Garantías Solicitadas:</span>
                    <ul className="space-y-2 mt-2">
                      {tender.requestedGuarantees.map((guarantee: string, index: number) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="text-primary mt-1">•</span>
                          <span className="text-sm text-muted-foreground">{guarantee}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            ) : (
              <p className="text-sm text-muted-foreground italic">No hay garantías registradas</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Scale className="h-5 w-5" />
              Normativas y Obligaciones
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {(tender.regulationsToComply && tender.regulationsToComply.length > 0) || (tender.insuranceObligations && tender.insuranceObligations.length > 0) ? (
              <>
                {tender.regulationsToComply && tender.regulationsToComply.length > 0 ? (
                  <div>
                    <span className="text-sm font-medium">Normativas a Cumplir:</span>
                    <ul className="space-y-2 mt-2">
                      {tender.regulationsToComply.map((regulation: string, index: number) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="text-primary mt-1">•</span>
                          <span className="text-sm text-muted-foreground">{regulation}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <div>
                    <span className="text-sm font-medium">Normativas a Cumplir:</span>
                    <p className="text-sm text-muted-foreground italic mt-2">No hay normativas registradas</p>
                  </div>
                )}
                {tender.insuranceObligations && tender.insuranceObligations.length > 0 ? (
                  <div>
                    <span className="text-sm font-medium">Obligaciones de Seguros:</span>
                    <ul className="space-y-2 mt-2">
                      {tender.insuranceObligations.map((obligation: string, index: number) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="text-primary mt-1">•</span>
                          <span className="text-sm text-muted-foreground">{obligation}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <div>
                    <span className="text-sm font-medium">Obligaciones de Seguros:</span>
                    <p className="text-sm text-muted-foreground italic mt-2">No hay obligaciones de seguros registradas</p>
                  </div>
                )}
              </>
            ) : (
              <p className="text-sm text-muted-foreground italic">No hay normativas ni obligaciones registradas</p>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      {/* Pestaña Evaluación */}
      <TabsContent value="evaluation" className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Scale className="h-5 w-5" />
              Criterios Técnicos
            </CardTitle>
          </CardHeader>
          <CardContent>
            {tender.technicalCriteria && tender.technicalCriteria.length > 0 ? (
              <ul className="space-y-2">
                {tender.technicalCriteria.map((criterion: string, index: number) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span className="text-sm text-muted-foreground">{criterion}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground italic">No hay criterios técnicos registrados</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Scale className="h-5 w-5" />
              Criterios Económicos
            </CardTitle>
          </CardHeader>
          <CardContent>
            {tender.economicCriteria && tender.economicCriteria.length > 0 ? (
              <ul className="space-y-2">
                {tender.economicCriteria.map((criterion: string, index: number) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span className="text-sm text-muted-foreground">{criterion}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground italic">No hay criterios económicos registrados</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Scale className="h-5 w-5" />
              Ponderación de Criterios
            </CardTitle>
          </CardHeader>
          <CardContent>
            {tender.criteriaWeighting && tender.criteriaWeighting.length > 0 ? (
              <div className="space-y-4">
                {tender.criteriaWeighting.map((item: any, index: number) => (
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
            ) : (
              <p className="text-sm text-muted-foreground italic">No hay ponderación de criterios registrada</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Scale className="h-5 w-5" />
              Criterios de Evaluación Generales
            </CardTitle>
          </CardHeader>
          <CardContent>
            {tender.evaluationCriteria && tender.evaluationCriteria.length > 0 ? (
              <ul className="space-y-2">
                {tender.evaluationCriteria.map((criterion: any, index: number) => {
                  const isString = typeof criterion === 'string'
                  const criterionText = isString ? criterion : criterion.criterion
                  const weight = !isString && criterion.weight ? criterion.weight : null
                  
                  return (
                    <li key={index} className="flex items-start gap-2 justify-between">
                      <div className="flex items-start gap-2">
                        <span className="text-primary mt-1">•</span>
                        <span className="text-sm text-muted-foreground">{criterionText}</span>
                      </div>
                      {weight && (
                        <Badge variant="secondary">{weight}%</Badge>
                      )}
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground italic">No hay criterios de evaluación generales registrados</p>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      {/* Pestaña Financiero */}
      <TabsContent value="financial" className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Precio Base
            </CardTitle>
          </CardHeader>
          <CardContent>
            {(tender.basePrice !== undefined && tender.basePrice !== null) ? (
              <p className="text-2xl font-bold font-mono">
                ${tender.basePrice.toLocaleString()} {tender.currency || 'MXN'}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground italic">No hay precio base registrado</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Desglose de Costos
            </CardTitle>
          </CardHeader>
          <CardContent>
            {tender.costBreakdown && tender.costBreakdown.length > 0 ? (
              <div className="space-y-4">
                {tender.costBreakdown.map((item: any, index: number) => (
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
            ) : (
              <p className="text-sm text-muted-foreground italic">No hay desglose de costos registrado</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Condiciones de Pago
            </CardTitle>
          </CardHeader>
          <CardContent>
            {tender.paymentConditions ? (
              <p className="text-sm text-muted-foreground leading-relaxed">
                {tender.paymentConditions}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground italic">No hay condiciones de pago registradas</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Requisitos Generales
            </CardTitle>
          </CardHeader>
          <CardContent>
            {tender.requirements ? (
              Array.isArray(tender.requirements) ? (
                <ul className="space-y-2">
                  {tender.requirements.map((req: string, index: number) => (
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
              )
            ) : (
              <p className="text-sm text-muted-foreground italic">No hay requisitos generales registrados</p>
            )}
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  )
}
