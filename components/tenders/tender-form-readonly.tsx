"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface TenderFormReadonlyProps {
  tender: any
}

export function TenderFormReadonly({ tender }: TenderFormReadonlyProps) {
  // Debug: ver qué datos tiene el tender
  console.log("📊 Tender data:", tender)
  console.log("📋 Technical Specifications:", tender.technicalSpecifications)
  console.log("📅 Publication Date:", tender.publicationDate)
  
  // Helper para convertir arrays a string
  const arrayToString = (value: any): string => {
    if (!value) return ""
    if (Array.isArray(value) && value.length > 0) {
      return value.join('\n')
    }
    if (typeof value === 'string' && value.trim()) {
      return value
    }
    return ""
  }

  // Helper para formatear JSON
  const formatJSON = (value: any): string => {
    if (!value) return ""
    if (Array.isArray(value) && value.length > 0) {
      return JSON.stringify(value, null, 2)
    }
    if (typeof value === 'object' && Object.keys(value).length > 0) {
      return JSON.stringify(value, null, 2)
    }
    return ""
  }
  
  // Helper para formatear fechas
  const formatDate = (value: any): string => {
    if (!value) return ""
    try {
      return new Date(value).toLocaleDateString('es-MX')
    } catch {
      return ""
    }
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
            <CardTitle>Información Básica</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Nombre de la Licitación</Label>
              <Input value={tender.title || ""} readOnly className="bg-muted" />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Entidad Convocante</Label>
                <Input value={tender.entity || ""} readOnly className="bg-muted" />
              </div>

              <div className="space-y-2">
                <Label>Categoría</Label>
                <Input value={tender.category || ""} readOnly className="bg-muted" />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Descripción</Label>
              <Textarea 
                value={tender.description || ""} 
                readOnly 
                className="bg-muted min-h-[100px]" 
              />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label>Monto Estimado</Label>
                <Input 
                  value={tender.amount?.toString() || ""} 
                  readOnly 
                  className="bg-muted" 
                />
              </div>

              <div className="space-y-2">
                <Label>Moneda</Label>
                <Input value={tender.currency || "MXN"} readOnly className="bg-muted" />
              </div>

              <div className="space-y-2">
                <Label>Prioridad</Label>
                <Input value={tender.priority || ""} readOnly className="bg-muted" />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Fecha Límite</Label>
                <Input 
                  value={formatDate(tender.deadline)} 
                  readOnly 
                  className="bg-muted" 
                />
              </div>

              <div className="space-y-2">
                <Label>Fecha de Entrega</Label>
                <Input 
                  value={formatDate(tender.deliveryDate)} 
                  readOnly 
                  className="bg-muted" 
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Requisitos Generales</Label>
              <Textarea 
                value={arrayToString(tender.requirements)} 
                readOnly 
                className="bg-muted min-h-[100px]" 
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tipo de Licitación</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Tipo</Label>
                <Input value={tender.tenderType || ""} readOnly className="bg-muted" />
              </div>

              <div className="space-y-2">
                <Label>Objeto</Label>
                <Input value={tender.tenderObject || ""} readOnly className="bg-muted" />
              </div>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Pestaña Cronograma */}
      <TabsContent value="schedule" className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Fechas Importantes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Fecha de Publicación</Label>
                <Input 
                  value={formatDate(tender.publicationDate)} 
                  readOnly 
                  className="bg-muted" 
                />
              </div>

              <div className="space-y-2">
                <Label>Junta de Aclaraciones</Label>
                <Input 
                  value={formatDate(tender.clarificationMeetingDate)} 
                  readOnly 
                  className="bg-muted" 
                />
              </div>

              <div className="space-y-2">
                <Label>Presentación de Propuestas</Label>
                <Input 
                  value={formatDate(tender.proposalSubmissionDate)} 
                  readOnly 
                  className="bg-muted" 
                />
              </div>

              <div className="space-y-2">
                <Label>Fecha de Fallo</Label>
                <Input 
                  value={formatDate(tender.awardDate)} 
                  readOnly 
                  className="bg-muted" 
                />
              </div>

              <div className="space-y-2">
                <Label>Firma de Contrato</Label>
                <Input 
                  value={formatDate(tender.contractSigningDate)} 
                  readOnly 
                  className="bg-muted" 
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Pestaña Especificaciones */}
      <TabsContent value="specs" className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Especificaciones Técnicas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Especificaciones Técnicas</Label>
              <Textarea 
                value={arrayToString(tender.technicalSpecifications)} 
                readOnly 
                className="bg-muted min-h-[150px]" 
              />
            </div>

            <div className="space-y-2">
              <Label>Equipo Especializado</Label>
              <Textarea 
                value={arrayToString(tender.specializedEquipment)} 
                readOnly 
                className="bg-muted min-h-[100px]" 
              />
            </div>

            <div className="space-y-2">
              <Label>Requisitos Técnicos</Label>
              <Textarea 
                value={arrayToString(tender.technicalRequirements)} 
                readOnly 
                className="bg-muted min-h-[100px]" 
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Condiciones</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Duración</Label>
                <Input value={tender.duration || ""} readOnly className="bg-muted" />
              </div>

              <div className="space-y-2">
                <Label>Volumen</Label>
                <Input value={tender.volume || ""} readOnly className="bg-muted" />
              </div>

              <div className="space-y-2">
                <Label>Plazo de Ejecución</Label>
                <Input value={tender.executionDeadline || ""} readOnly className="bg-muted" />
              </div>

              <div className="space-y-2">
                <Label>Plazo de Entrega</Label>
                <Input value={tender.deliveryDeadline || ""} readOnly className="bg-muted" />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Mantenimiento</Label>
              <Textarea 
                value={tender.maintenance || ""} 
                readOnly 
                className="bg-muted min-h-[80px]" 
              />
            </div>

            <div className="space-y-2">
              <Label>Políticas de Reposicionamiento</Label>
              <Textarea 
                value={tender.repositioningPolicies || ""} 
                readOnly 
                className="bg-muted min-h-[80px]" 
              />
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Pestaña Requisitos */}
      <TabsContent value="requirements" className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Requisitos de Participación</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Documentación Requerida</Label>
              <Textarea 
                value={arrayToString(tender.requiredDocumentation)} 
                readOnly 
                className="bg-muted min-h-[100px]" 
              />
            </div>

            <div className="space-y-2">
              <Label>Experiencia Previa</Label>
              <Textarea 
                value={tender.previousExperience || ""} 
                readOnly 
                className="bg-muted min-h-[80px]" 
              />
            </div>

            <div className="space-y-2">
              <Label>Requisitos de Participación</Label>
              <Textarea 
                value={arrayToString(tender.participationRequirements)} 
                readOnly 
                className="bg-muted min-h-[100px]" 
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Requisitos Legales y Financieros</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Requisitos Legales</Label>
              <Textarea 
                value={arrayToString(tender.legalRequirements)} 
                readOnly 
                className="bg-muted min-h-[100px]" 
              />
            </div>

            <div className="space-y-2">
              <Label>Requisitos Financieros</Label>
              <Textarea 
                value={arrayToString(tender.financialRequirements)} 
                readOnly 
                className="bg-muted min-h-[100px]" 
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Garantías</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Monto de Garantía</Label>
                <Input 
                  value={tender.guaranteeAmount?.toString() || ""} 
                  readOnly 
                  className="bg-muted" 
                />
              </div>

              <div className="space-y-2">
                <Label>Tipo de Garantía</Label>
                <Input value={tender.guaranteeType || ""} readOnly className="bg-muted" />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Garantías Solicitadas</Label>
              <Textarea 
                value={arrayToString(tender.requestedGuarantees)} 
                readOnly 
                className="bg-muted min-h-[100px]" 
              />
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Pestaña Evaluación */}
      <TabsContent value="evaluation" className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Criterios de Evaluación</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Criterios Técnicos</Label>
              <Textarea 
                value={arrayToString(tender.technicalCriteria)} 
                readOnly 
                className="bg-muted min-h-[100px]" 
              />
            </div>

            <div className="space-y-2">
              <Label>Criterios Económicos</Label>
              <Textarea 
                value={arrayToString(tender.economicCriteria)} 
                readOnly 
                className="bg-muted min-h-[100px]" 
              />
            </div>

            <div className="space-y-2">
              <Label>Criterios Generales</Label>
              <Textarea 
                value={arrayToString(tender.evaluationCriteria)} 
                readOnly 
                className="bg-muted min-h-[100px]" 
              />
            </div>

            <div className="space-y-2">
              <Label>Ponderación de Criterios (JSON)</Label>
              <Textarea 
                value={formatJSON(tender.criteriaWeighting)} 
                readOnly 
                className="bg-muted min-h-[150px] font-mono text-sm" 
              />
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Pestaña Financiero */}
      <TabsContent value="financial" className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Información Financiera</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Precio Base</Label>
              <Input 
                value={tender.basePrice?.toString() || ""} 
                readOnly 
                className="bg-muted" 
              />
            </div>

            <div className="space-y-2">
              <Label>Desglose de Costos (JSON)</Label>
              <Textarea 
                value={formatJSON(tender.costBreakdown)} 
                readOnly 
                className="bg-muted min-h-[150px] font-mono text-sm" 
              />
            </div>

            <div className="space-y-2">
              <Label>Condiciones de Pago</Label>
              <Textarea 
                value={tender.paymentConditions || ""} 
                readOnly 
                className="bg-muted min-h-[100px]" 
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Normativas y Obligaciones</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Normativas a Cumplir</Label>
              <Textarea 
                value={arrayToString(tender.regulationsToComply)} 
                readOnly 
                className="bg-muted min-h-[100px]" 
              />
            </div>

            <div className="space-y-2">
              <Label>Obligaciones de Seguro</Label>
              <Textarea 
                value={arrayToString(tender.insuranceObligations)} 
                readOnly 
                className="bg-muted min-h-[100px]" 
              />
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  )
}
