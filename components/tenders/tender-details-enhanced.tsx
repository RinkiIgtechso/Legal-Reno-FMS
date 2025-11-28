import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, FileText, Scale, Shield, Clock, AlertTriangle } from "lucide-react"
import { Separator } from "@/components/ui/separator"

interface TenderDetailsEnhancedProps {
  tender: {
    tenderType?: string
    tenderObject?: string
    publicationDate?: string
    clarificationMeetingDate?: string
    proposalSubmissionDate?: string
    awardDate?: string
    participationRequirements?: string[]
    evaluationCriteria?: Array<{
      criterion: string
      weight?: number
      description?: string
    }>
    executionDeadline?: string
    deliveryDeadline?: string
    technicalRequirements?: string[]
    legalRequirements?: string[]
    financialRequirements?: string[]
    guaranteeAmount?: number
    guaranteeType?: string
    currency?: string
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
      {/* Tipo de Licitación */}
      {tender.tenderType && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Scale className="h-5 w-5" />
              Tipo de Licitación
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant="outline" className="text-sm">
              {getTenderTypeLabel(tender.tenderType)}
            </Badge>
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
              {tender.evaluationCriteria.map((criterion, index) => (
                <div key={index} className="space-y-1">
                  <div className="flex justify-between items-start">
                    <span className="text-sm font-medium">{criterion.criterion}</span>
                    {criterion.weight && (
                      <Badge variant="secondary" className="ml-2">
                        {criterion.weight}%
                      </Badge>
                    )}
                  </div>
                  {criterion.description && (
                    <p className="text-sm text-muted-foreground">{criterion.description}</p>
                  )}
                  {index < (tender.evaluationCriteria?.length ?? 0) - 1 && <Separator className="mt-3" />}
                </div>
              ))}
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
    </div>
  )
}
