"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface TenderFormExtendedProps {
  formData: any
  onFieldChange: (field: string, value: string) => void
}

export function TenderFormExtended({ formData, onFieldChange }: TenderFormExtendedProps) {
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
              <Label htmlFor="name">Nombre de la Licitación</Label>
              <Input
                id="name"
                placeholder="Nombre de la licitación"
                value={formData.name}
                onChange={(e) => onFieldChange("name", e.target.value)}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="entity">Entidad Convocante</Label>
                <Input
                  id="entity"
                  placeholder="Nombre de la entidad"
                  value={formData.entity}
                  onChange={(e) => onFieldChange("entity", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Categoría</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => onFieldChange("category", value)}
                >
                  <SelectTrigger id="category">
                    <SelectValue placeholder="Seleccione categoría" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="infrastructure">Infraestructura</SelectItem>
                    <SelectItem value="services">Servicios</SelectItem>
                    <SelectItem value="technology">Tecnología</SelectItem>
                    <SelectItem value="consulting">Consultoría</SelectItem>
                    <SelectItem value="supplies">Suministros</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="tenderType">Tipo de Licitación</Label>
                <Select
                  value={formData.tenderType}
                  onValueChange={(value) => onFieldChange("tenderType", value)}
                >
                  <SelectTrigger id="tenderType">
                    <SelectValue placeholder="Seleccione tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="publica">Licitación Pública</SelectItem>
                    <SelectItem value="invitacion_restringida">Invitación Restringida</SelectItem>
                    <SelectItem value="adjudicacion_directa">Adjudicación Directa</SelectItem>
                    <SelectItem value="otro">Otro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="priority">Prioridad *</Label>
                <Select value={formData.priority} onValueChange={(value) => onFieldChange("priority", value)}>
                  <SelectTrigger id="priority">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">Alta</SelectItem>
                    <SelectItem value="medium">Media</SelectItem>
                    <SelectItem value="low">Baja</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descripción</Label>
              <Textarea
                id="description"
                placeholder="Descripción de la licitación"
                rows={4}
                value={formData.description}
                onChange={(e) => onFieldChange("description", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tenderObject">Objeto de la Licitación</Label>
              <Textarea
                id="tenderObject"
                placeholder="Descripción detallada del objeto"
                rows={3}
                value={formData.tenderObject}
                onChange={(e) => onFieldChange("tenderObject", e.target.value)}
              />
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Pestaña Cronograma */}
      <TabsContent value="schedule" className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Fechas Clave</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="publicationDate">Fecha de Publicación</Label>
                <Input
                  id="publicationDate"
                  type="date"
                  value={formData.publicationDate}
                  onChange={(e) => onFieldChange("publicationDate", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="clarificationMeetingDate">Junta de Aclaraciones</Label>
                <Input
                  id="clarificationMeetingDate"
                  type="date"
                  value={formData.clarificationMeetingDate}
                  onChange={(e) => onFieldChange("clarificationMeetingDate", e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="proposalSubmissionDate">Presentación de Propuestas</Label>
                <Input
                  id="proposalSubmissionDate"
                  type="date"
                  value={formData.proposalSubmissionDate}
                  onChange={(e) => onFieldChange("proposalSubmissionDate", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="awardDate">Fecha de Fallo</Label>
                <Input
                  id="awardDate"
                  type="date"
                  value={formData.awardDate}
                  onChange={(e) => onFieldChange("awardDate", e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="contractSigningDate">Firma de Contratos</Label>
                <Input
                  id="contractSigningDate"
                  type="date"
                  value={formData.contractSigningDate}
                  onChange={(e) => onFieldChange("contractSigningDate", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="deadline">Fecha Límite *</Label>
                <Input
                  id="deadline"
                  type="date"
                  value={formData.deadline}
                  onChange={(e) => onFieldChange("deadline", e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Plazos y Condiciones</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="duration">Duración del Contrato</Label>
                <Input
                  id="duration"
                  placeholder="Ej: 12 meses, 2 años"
                  value={formData.duration}
                  onChange={(e) => onFieldChange("duration", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="executionDeadline">Plazo de Ejecución</Label>
                <Input
                  id="executionDeadline"
                  placeholder="Ej: 90 días"
                  value={formData.executionDeadline}
                  onChange={(e) => onFieldChange("executionDeadline", e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="deliveryDeadline">Plazo de Entrega</Label>
                <Input
                  id="deliveryDeadline"
                  placeholder="Ej: 60 días"
                  value={formData.deliveryDeadline}
                  onChange={(e) => onFieldChange("deliveryDeadline", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="volume">Volumen</Label>
                <Input
                  id="volume"
                  placeholder="Cantidad de productos/servicios"
                  value={formData.volume}
                  onChange={(e) => onFieldChange("volume", e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="maintenance">Mantenimiento</Label>
              <Textarea
                id="maintenance"
                placeholder="Condiciones de mantenimiento"
                rows={2}
                value={formData.maintenance}
                onChange={(e) => onFieldChange("maintenance", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="repositioningPolicies">Políticas de Reposición</Label>
              <Textarea
                id="repositioningPolicies"
                placeholder="Políticas de reposición y devoluciones"
                rows={2}
                value={formData.repositioningPolicies}
                onChange={(e) => onFieldChange("repositioningPolicies", e.target.value)}
              />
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
              <Label htmlFor="technicalSpecifications">Características Técnicas</Label>
              <Textarea
                id="technicalSpecifications"
                placeholder="Una especificación por línea"
                rows={5}
                value={formData.technicalSpecifications}
                onChange={(e) => onFieldChange("technicalSpecifications", e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Ingrese cada especificación en una línea separada</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="specializedEquipment">Equipo Especializado</Label>
              <Textarea
                id="specializedEquipment"
                placeholder="Un equipo por línea"
                rows={4}
                value={formData.specializedEquipment}
                onChange={(e) => onFieldChange("specializedEquipment", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="technicalRequirements">Requisitos Técnicos</Label>
              <Textarea
                id="technicalRequirements"
                placeholder="Un requisito por línea"
                rows={4}
                value={formData.technicalRequirements}
                onChange={(e) => onFieldChange("technicalRequirements", e.target.value)}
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
              <Label htmlFor="participationRequirements">Requisitos de Participación</Label>
              <Textarea
                id="participationRequirements"
                placeholder="Un requisito por línea"
                rows={4}
                value={formData.participationRequirements}
                onChange={(e) => onFieldChange("participationRequirements", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="requiredDocumentation">Documentación Requerida</Label>
              <Textarea
                id="requiredDocumentation"
                placeholder="Un documento por línea"
                rows={4}
                value={formData.requiredDocumentation}
                onChange={(e) => onFieldChange("requiredDocumentation", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="previousExperience">Experiencia Previa Requerida</Label>
              <Textarea
                id="previousExperience"
                placeholder="Descripción de la experiencia requerida"
                rows={3}
                value={formData.previousExperience}
                onChange={(e) => onFieldChange("previousExperience", e.target.value)}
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
              <Label htmlFor="legalRequirements">Requisitos Legales</Label>
              <Textarea
                id="legalRequirements"
                placeholder="Un requisito por línea"
                rows={4}
                value={formData.legalRequirements}
                onChange={(e) => onFieldChange("legalRequirements", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="financialRequirements">Requisitos Financieros</Label>
              <Textarea
                id="financialRequirements"
                placeholder="Un requisito por línea"
                rows={4}
                value={formData.financialRequirements}
                onChange={(e) => onFieldChange("financialRequirements", e.target.value)}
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
                <Label htmlFor="guaranteeAmount">Monto de Garantía</Label>
                <Input
                  id="guaranteeAmount"
                  type="number"
                  placeholder="0.00"
                  step="0.01"
                  value={formData.guaranteeAmount}
                  onChange={(e) => onFieldChange("guaranteeAmount", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="guaranteeType">Tipo de Garantía</Label>
                <Input
                  id="guaranteeType"
                  placeholder="Ej: Fianza de seriedad"
                  value={formData.guaranteeType}
                  onChange={(e) => onFieldChange("guaranteeType", e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="requestedGuarantees">Garantías Solicitadas</Label>
              <Textarea
                id="requestedGuarantees"
                placeholder="Una garantía por línea"
                rows={3}
                value={formData.requestedGuarantees}
                onChange={(e) => onFieldChange("requestedGuarantees", e.target.value)}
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
              <Label htmlFor="regulationsToComply">Normativas a Cumplir</Label>
              <Textarea
                id="regulationsToComply"
                placeholder="Una normativa por línea"
                rows={4}
                value={formData.regulationsToComply}
                onChange={(e) => onFieldChange("regulationsToComply", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="insuranceObligations">Obligaciones de Seguros</Label>
              <Textarea
                id="insuranceObligations"
                placeholder="Una obligación por línea"
                rows={3}
                value={formData.insuranceObligations}
                onChange={(e) => onFieldChange("insuranceObligations", e.target.value)}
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
              <Label htmlFor="technicalCriteria">Criterios Técnicos</Label>
              <Textarea
                id="technicalCriteria"
                placeholder="Un criterio por línea"
                rows={4}
                value={formData.technicalCriteria}
                onChange={(e) => onFieldChange("technicalCriteria", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="economicCriteria">Criterios Económicos</Label>
              <Textarea
                id="economicCriteria"
                placeholder="Un criterio por línea"
                rows={4}
                value={formData.economicCriteria}
                onChange={(e) => onFieldChange("economicCriteria", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="criteriaWeighting">Ponderación de Criterios (JSON)</Label>
              <Textarea
                id="criteriaWeighting"
                placeholder='[{"criterion": "Precio", "weight": 50, "description": "..."}]'
                rows={6}
                value={formData.criteriaWeighting}
                onChange={(e) => onFieldChange("criteriaWeighting", e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Formato JSON con criterion, weight y description opcional</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="evaluationCriteria">Criterios Generales</Label>
              <Textarea
                id="evaluationCriteria"
                placeholder="Un criterio por línea"
                rows={3}
                value={formData.evaluationCriteria}
                onChange={(e) => onFieldChange("evaluationCriteria", e.target.value)}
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
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="currency">Moneda *</Label>
                <Select value={formData.currency} onValueChange={(value) => onFieldChange("currency", value)}>
                  <SelectTrigger id="currency">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USD">USD</SelectItem>
                    <SelectItem value="EUR">EUR</SelectItem>
                    <SelectItem value="MXN">MXN</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="basePrice">Precio Base</Label>
                <Input
                  id="basePrice"
                  type="number"
                  placeholder="0.00"
                  step="0.01"
                  value={formData.basePrice}
                  onChange={(e) => onFieldChange("basePrice", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="estimatedValue">Valor Estimado *</Label>
                <Input
                  id="estimatedValue"
                  type="number"
                  placeholder="0.00"
                  step="0.01"
                  value={formData.estimatedValue}
                  onChange={(e) => onFieldChange("estimatedValue", e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="costBreakdown">Desglose de Costos (JSON)</Label>
              <Textarea
                id="costBreakdown"
                placeholder='[{"concept": "Equipos", "amount": 3500000, "description": "..."}]'
                rows={6}
                value={formData.costBreakdown}
                onChange={(e) => onFieldChange("costBreakdown", e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Formato JSON con concept, amount y description opcional</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="paymentConditions">Condiciones de Pago</Label>
              <Textarea
                id="paymentConditions"
                placeholder="Descripción de las condiciones de pago"
                rows={3}
                value={formData.paymentConditions}
                onChange={(e) => onFieldChange("paymentConditions", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="requirements">Requisitos Generales</Label>
              <Textarea
                id="requirements"
                placeholder="Requisitos adicionales"
                rows={3}
                value={formData.requirements}
                onChange={(e) => onFieldChange("requirements", e.target.value)}
              />
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  )
}
