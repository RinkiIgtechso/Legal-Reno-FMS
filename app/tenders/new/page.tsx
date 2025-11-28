"use client"

import type React from "react"

import { useLanguage } from "@/lib/i18n/language-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Save, Upload, FileText, Loader2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { useToast } from "@/hooks/use-toast"
import { TenderFormExtended } from "@/components/tenders/tender-form-extended"
import { MultiFileUploadExtractor } from "@/components/tenders/multi-file-upload-extractor"

interface TenderFormData {
  // Básicos
  name: string
  entity: string
  category: string
  description: string
  currency: string
  estimatedValue: string
  deadline: string
  deliveryDate: string
  priority: string
  requirements: string
  
  // Tipo de licitación
  tenderType: string
  tenderObject: string
  
  // Cronograma
  publicationDate: string
  clarificationMeetingDate: string
  proposalSubmissionDate: string
  awardDate: string
  contractSigningDate: string
  
  // Especificaciones Técnicas
  technicalSpecifications: string
  specializedEquipment: string
  technicalRequirements: string
  
  // Condiciones
  duration: string
  volume: string
  maintenance: string
  repositioningPolicies: string
  executionDeadline: string
  deliveryDeadline: string
  
  // Requisitos
  requiredDocumentation: string
  previousExperience: string
  requestedGuarantees: string
  participationRequirements: string
  legalRequirements: string
  financialRequirements: string
  guaranteeAmount: string
  guaranteeType: string
  
  // Evaluación
  technicalCriteria: string
  economicCriteria: string
  criteriaWeighting: string
  evaluationCriteria: string
  
  // Precio y Costos
  basePrice: string
  costBreakdown: string
  paymentConditions: string
  
  // Normativas
  regulationsToComply: string
  insuranceObligations: string
}

export default function NewTenderPage() {
  const { t } = useLanguage()
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [extracting, setExtracting] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [processedFiles, setProcessedFiles] = useState<any[]>([])
  const [hasExtractedData, setHasExtractedData] = useState(false)
  const [formData, setFormData] = useState<TenderFormData>({
    // Básicos
    name: "",
    entity: "",
    category: "",
    description: "",
    currency: "MXN",
    estimatedValue: "",
    deadline: "",
    deliveryDate: "",
    priority: "medium",
    requirements: "",
    
    // Tipo de licitación
    tenderType: "",
    tenderObject: "",
    
    // Cronograma
    publicationDate: "",
    clarificationMeetingDate: "",
    proposalSubmissionDate: "",
    awardDate: "",
    contractSigningDate: "",
    
    // Especificaciones Técnicas
    technicalSpecifications: "",
    specializedEquipment: "",
    technicalRequirements: "",
    
    // Condiciones
    duration: "",
    volume: "",
    maintenance: "",
    repositioningPolicies: "",
    executionDeadline: "",
    deliveryDeadline: "",
    
    // Requisitos
    requiredDocumentation: "",
    previousExperience: "",
    requestedGuarantees: "",
    participationRequirements: "",
    legalRequirements: "",
    financialRequirements: "",
    guaranteeAmount: "",
    guaranteeType: "",
    
    // Evaluación
    technicalCriteria: "",
    economicCriteria: "",
    criteriaWeighting: "",
    evaluationCriteria: "",
    
    // Precio y Costos
    basePrice: "",
    costBreakdown: "",
    paymentConditions: "",
    
    // Normativas
    regulationsToComply: "",
    insuranceObligations: "",
  })

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.type !== "application/pdf") {
      toast({
        title: "Archivo no válido",
        description: "Por favor sube un archivo PDF",
        variant: "destructive",
      })
      return
    }

    setUploadedFile(file)
    setExtracting(true)

    try {
      const formDataUpload = new FormData()
      formDataUpload.append("file", file)

      const response = await fetch("/api/tenders/extract", {
        method: "POST",
        body: formDataUpload,
      })

      const result = await response.json()

      if (result.success && result.data) {
        const data = result.data
        setFormData((prev) => ({
          ...prev,
          // Básicos
          name: data.name || prev.name,
          entity: data.entity || prev.entity,
          category: data.category || prev.category,
          description: data.description || prev.description,
          estimatedValue: data.estimatedValue?.toString() || prev.estimatedValue,
          currency: data.currency || prev.currency,
          deadline: data.deadline || prev.deadline,
          deliveryDate: data.deliveryDate || prev.deliveryDate,
          priority: data.priority || prev.priority,
          requirements: Array.isArray(data.requirements) ? data.requirements.join('\n') : (data.requirements || prev.requirements),
          
          // Tipo de licitación
          tenderType: data.tenderType || prev.tenderType,
          tenderObject: data.tenderObject || prev.tenderObject,
          
          // Cronograma
          publicationDate: data.publicationDate || prev.publicationDate,
          clarificationMeetingDate: data.clarificationMeetingDate || prev.clarificationMeetingDate,
          proposalSubmissionDate: data.proposalSubmissionDate || prev.proposalSubmissionDate,
          awardDate: data.awardDate || prev.awardDate,
          contractSigningDate: data.contractSigningDate || prev.contractSigningDate,
          
          // Especificaciones Técnicas
          technicalSpecifications: Array.isArray(data.technicalSpecifications) ? data.technicalSpecifications.join('\n') : prev.technicalSpecifications,
          specializedEquipment: Array.isArray(data.specializedEquipment) ? data.specializedEquipment.join('\n') : prev.specializedEquipment,
          technicalRequirements: Array.isArray(data.technicalRequirements) ? data.technicalRequirements.join('\n') : prev.technicalRequirements,
          
          // Condiciones
          duration: data.duration || prev.duration,
          volume: data.volume || prev.volume,
          maintenance: data.maintenance || prev.maintenance,
          repositioningPolicies: data.repositioningPolicies || prev.repositioningPolicies,
          executionDeadline: data.executionDeadline || prev.executionDeadline,
          deliveryDeadline: data.deliveryDeadline || prev.deliveryDeadline,
          
          // Requisitos
          requiredDocumentation: Array.isArray(data.requiredDocumentation) ? data.requiredDocumentation.join('\n') : prev.requiredDocumentation,
          previousExperience: data.previousExperience || prev.previousExperience,
          requestedGuarantees: Array.isArray(data.requestedGuarantees) ? data.requestedGuarantees.join('\n') : prev.requestedGuarantees,
          participationRequirements: Array.isArray(data.participationRequirements) ? data.participationRequirements.join('\n') : prev.participationRequirements,
          legalRequirements: Array.isArray(data.legalRequirements) ? data.legalRequirements.join('\n') : prev.legalRequirements,
          financialRequirements: Array.isArray(data.financialRequirements) ? data.financialRequirements.join('\n') : prev.financialRequirements,
          guaranteeAmount: data.guaranteeAmount?.toString() || prev.guaranteeAmount,
          guaranteeType: data.guaranteeType || prev.guaranteeType,
          
          // Evaluación
          technicalCriteria: Array.isArray(data.technicalCriteria) ? data.technicalCriteria.join('\n') : prev.technicalCriteria,
          economicCriteria: Array.isArray(data.economicCriteria) ? data.economicCriteria.join('\n') : prev.economicCriteria,
          criteriaWeighting: Array.isArray(data.criteriaWeighting) ? JSON.stringify(data.criteriaWeighting, null, 2) : prev.criteriaWeighting,
          evaluationCriteria: Array.isArray(data.evaluationCriteria) ? data.evaluationCriteria.join('\n') : prev.evaluationCriteria,
          
          // Precio y Costos
          basePrice: data.basePrice?.toString() || prev.basePrice,
          costBreakdown: Array.isArray(data.costBreakdown) ? JSON.stringify(data.costBreakdown, null, 2) : prev.costBreakdown,
          paymentConditions: data.paymentConditions || prev.paymentConditions,
          
          // Normativas
          regulationsToComply: Array.isArray(data.regulationsToComply) ? data.regulationsToComply.join('\n') : prev.regulationsToComply,
          insuranceObligations: Array.isArray(data.insuranceObligations) ? data.insuranceObligations.join('\n') : prev.insuranceObligations,
        }))

        toast({
          title: "Información extraída",
          description: "Los datos de la licitación han sido extraídos automáticamente",
        })
      } else {
        throw new Error(result.error || "Error al extraer información")
      }
    } catch (error) {
      console.error("[v0] Error extracting tender:", error)
      toast({
        title: "Error",
        description: "No se pudo extraer la información del documento",
        variant: "destructive",
      })
    } finally {
      setExtracting(false)
    }
  }

  const handleFieldChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleMultiFileDataExtracted = (combinedData: any, files: any[]) => {
    console.log("📥 Datos extraídos recibidos:", combinedData)
    console.log("📁 Archivos procesados:", files)
    
    setProcessedFiles(files)
    setHasExtractedData(true)
    
    // Helper para convertir arrays a strings
    const arrayToString = (value: any, fallback: string = ""): string => {
      if (Array.isArray(value) && value.length > 0) {
        return value.join('\n')
      }
      if (typeof value === 'string' && value.trim()) {
        return value
      }
      return fallback
    }
    
    // Helper para valores simples
    const getValue = (value: any, fallback: string = ""): string => {
      if (value !== null && value !== undefined && value !== "") {
        return String(value)
      }
      return fallback
    }
    
    // Convertir datos combinados al formato del formulario
    const newFormData = {
      ...formData,
      // Básicos
      name: getValue(combinedData.name, formData.name),
      entity: getValue(combinedData.entity, formData.entity),
      category: getValue(combinedData.category, formData.category),
      description: getValue(combinedData.description, formData.description),
      estimatedValue: getValue(combinedData.estimatedValue, formData.estimatedValue),
      currency: getValue(combinedData.currency, formData.currency),
      deadline: getValue(combinedData.deadline, formData.deadline),
      deliveryDate: getValue(combinedData.deliveryDate, formData.deliveryDate),
      priority: getValue(combinedData.priority, formData.priority),
      requirements: arrayToString(combinedData.requirements, formData.requirements),
      
      // Tipo de licitación
      tenderType: getValue(combinedData.tenderType, formData.tenderType),
      tenderObject: getValue(combinedData.tenderObject, formData.tenderObject),
      
      // Cronograma
      publicationDate: getValue(combinedData.publicationDate, formData.publicationDate),
      clarificationMeetingDate: getValue(combinedData.clarificationMeetingDate, formData.clarificationMeetingDate),
      proposalSubmissionDate: getValue(combinedData.proposalSubmissionDate, formData.proposalSubmissionDate),
      awardDate: getValue(combinedData.awardDate, formData.awardDate),
      contractSigningDate: getValue(combinedData.contractSigningDate, formData.contractSigningDate),
      
      // Especificaciones Técnicas
      technicalSpecifications: arrayToString(combinedData.technicalSpecifications, formData.technicalSpecifications),
      specializedEquipment: arrayToString(combinedData.specializedEquipment, formData.specializedEquipment),
      technicalRequirements: arrayToString(combinedData.technicalRequirements, formData.technicalRequirements),
      
      // Condiciones
      duration: getValue(combinedData.duration, formData.duration),
      volume: getValue(combinedData.volume, formData.volume),
      maintenance: getValue(combinedData.maintenance, formData.maintenance),
      repositioningPolicies: getValue(combinedData.repositioningPolicies, formData.repositioningPolicies),
      executionDeadline: getValue(combinedData.executionDeadline, formData.executionDeadline),
      deliveryDeadline: getValue(combinedData.deliveryDeadline, formData.deliveryDeadline),
      
      // Requisitos
      requiredDocumentation: arrayToString(combinedData.requiredDocumentation, formData.requiredDocumentation),
      previousExperience: getValue(combinedData.previousExperience, formData.previousExperience),
      requestedGuarantees: arrayToString(combinedData.requestedGuarantees, formData.requestedGuarantees),
      participationRequirements: arrayToString(combinedData.participationRequirements, formData.participationRequirements),
      legalRequirements: arrayToString(combinedData.legalRequirements, formData.legalRequirements),
      financialRequirements: arrayToString(combinedData.financialRequirements, formData.financialRequirements),
      guaranteeAmount: getValue(combinedData.guaranteeAmount, formData.guaranteeAmount),
      guaranteeType: getValue(combinedData.guaranteeType, formData.guaranteeType),
      
      // Evaluación
      technicalCriteria: arrayToString(combinedData.technicalCriteria, formData.technicalCriteria),
      economicCriteria: arrayToString(combinedData.economicCriteria, formData.economicCriteria),
      criteriaWeighting: Array.isArray(combinedData.criteriaWeighting) && combinedData.criteriaWeighting.length > 0 
        ? JSON.stringify(combinedData.criteriaWeighting, null, 2) 
        : formData.criteriaWeighting,
      evaluationCriteria: arrayToString(combinedData.evaluationCriteria, formData.evaluationCriteria),
      
      // Precio y Costos
      basePrice: getValue(combinedData.basePrice, formData.basePrice),
      costBreakdown: Array.isArray(combinedData.costBreakdown) && combinedData.costBreakdown.length > 0
        ? JSON.stringify(combinedData.costBreakdown, null, 2)
        : formData.costBreakdown,
      paymentConditions: getValue(combinedData.paymentConditions, formData.paymentConditions),
      
      // Normativas
      regulationsToComply: arrayToString(combinedData.regulationsToComply, formData.regulationsToComply),
      insuranceObligations: arrayToString(combinedData.insuranceObligations, formData.insuranceObligations),
    }

    console.log("📝 Nuevo formData:", newFormData)
    setFormData(newFormData)

    toast({
      title: "Datos extraídos",
      description: `Información combinada de ${files.filter(f => f.status === "completed").length} archivo(s)`,
    })
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Helper para parsear arrays
      const parseArray = (value: string) => value ? value.split("\n").filter(r => r.trim()) : []
      
      // Helper para parsear JSON
      const parseJSON = (value: string) => {
        if (!value || !value.trim()) return []
        try {
          return JSON.parse(value)
        } catch {
          return []
        }
      }

      // Preparar documentos de los archivos procesados
      const documents = processedFiles
        .filter(f => f.status === "completed")
        .map(f => ({
          name: f.file.name,
          url: `temp/${f.file.name}`, // URL temporal, se actualizará después de subir
          type: f.file.type,
          size: f.file.size,
          uploadedAt: new Date().toISOString()
        }))

      console.log("📄 Documentos a guardar:", documents)

      const response = await fetch("/api/tenders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          // Básicos
          title: formData.name,
          entity: formData.entity,
          description: formData.description,
          amount: parseFloat(formData.estimatedValue) || 0,
          currency: formData.currency,
          deadline: formData.deadline,
          status: "open",
          requirements: parseArray(formData.requirements),
          
          // Documentos
          documents: documents.length > 0 ? documents : undefined,
          
          // Tipo de licitación
          tenderType: formData.tenderType || undefined,
          tenderObject: formData.tenderObject || undefined,
          
          // Cronograma
          publicationDate: formData.publicationDate || undefined,
          clarificationMeetingDate: formData.clarificationMeetingDate || undefined,
          proposalSubmissionDate: formData.proposalSubmissionDate || undefined,
          awardDate: formData.awardDate || undefined,
          contractSigningDate: formData.contractSigningDate || undefined,
          
          // Especificaciones Técnicas
          technicalSpecifications: parseArray(formData.technicalSpecifications),
          specializedEquipment: parseArray(formData.specializedEquipment),
          technicalRequirements: parseArray(formData.technicalRequirements),
          
          // Condiciones
          duration: formData.duration || undefined,
          volume: formData.volume || undefined,
          maintenance: formData.maintenance || undefined,
          repositioningPolicies: formData.repositioningPolicies || undefined,
          executionDeadline: formData.executionDeadline || undefined,
          deliveryDeadline: formData.deliveryDeadline || undefined,
          
          // Requisitos
          requiredDocumentation: parseArray(formData.requiredDocumentation),
          previousExperience: formData.previousExperience || undefined,
          requestedGuarantees: parseArray(formData.requestedGuarantees),
          participationRequirements: parseArray(formData.participationRequirements),
          legalRequirements: parseArray(formData.legalRequirements),
          financialRequirements: parseArray(formData.financialRequirements),
          guaranteeAmount: parseFloat(formData.guaranteeAmount) || undefined,
          guaranteeType: formData.guaranteeType || undefined,
          
          // Evaluación
          technicalCriteria: parseArray(formData.technicalCriteria),
          economicCriteria: parseArray(formData.economicCriteria),
          criteriaWeighting: parseJSON(formData.criteriaWeighting),
          evaluationCriteria: parseArray(formData.evaluationCriteria),
          
          // Precio y Costos
          basePrice: parseFloat(formData.basePrice) || undefined,
          costBreakdown: parseJSON(formData.costBreakdown),
          paymentConditions: formData.paymentConditions || undefined,
          
          // Normativas
          regulationsToComply: parseArray(formData.regulationsToComply),
          insuranceObligations: parseArray(formData.insuranceObligations),
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: "Licitación creada",
          description: "La licitación ha sido creada exitosamente",
        })
        router.push("/tenders")
      } else {
        throw new Error(data.error || "Error al crear licitación")
      }
    } catch (error: any) {
      console.error("Error creating tender:", error)
      toast({
        title: "Error",
        description: error.message || "No se pudo crear la licitación",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Link href="/tenders">
          <Button variant="ghost" className="gap-2 mb-4">
            <ArrowLeft className="h-4 w-4" />
            Volver a Licitaciones
          </Button>
        </Link>
        <h1 className="text-3xl font-bold text-foreground">Nueva Licitación</h1>
        <p className="text-muted-foreground mt-1">Complete la información para crear una nueva licitación</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Cargar Documentos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-medium text-blue-900 mb-2">
                💡 Extracción con IA
              </h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Puedes cargar uno o múltiples archivos PDF</li>
                <li>• La IA extraerá datos automáticamente de cada documento</li>
                <li>• Los datos se combinarán para mayor completitud</li>
                <li>• Revisa y edita la información antes de guardar</li>
              </ul>
            </div>

            <MultiFileUploadExtractor
              onDataExtracted={handleMultiFileDataExtracted}
              onFilesChange={setProcessedFiles}
            />
          </div>
        </CardContent>
      </Card>

      {hasExtractedData && processedFiles.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Resumen de Extracción</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-blue-600">
                  {processedFiles.filter(f => f.status === "completed").length}
                </div>
                <div className="text-sm text-muted-foreground">
                  Archivos procesados
                </div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {Object.keys(formData).filter(k => formData[k as keyof TenderFormData]).length}
                </div>
                <div className="text-sm text-muted-foreground">
                  Campos con datos
                </div>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-600">
                  {Math.round(
                    (Object.keys(formData).filter(k => formData[k as keyof TenderFormData]).length / 
                    Object.keys(formData).length) * 100
                  )}%
                </div>
                <div className="text-sm text-muted-foreground">
                  Completitud
                </div>
              </div>
            </div>

            <div className="border-t pt-4">
              <h4 className="font-medium mb-2">Documentos que se guardarán:</h4>
              <div className="space-y-2">
                {processedFiles
                  .filter(f => f.status === "completed")
                  .map((file, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm">
                      <FileText className="h-4 w-4 text-blue-500" />
                      <span className="flex-1">{file.file.name}</span>
                      <span className="text-muted-foreground">
                        {(file.file.size / 1024 / 1024).toFixed(2)} MB
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid gap-6 lg:grid-cols-4">
          <div className="lg:col-span-3">
            <TenderFormExtended formData={formData} onFieldChange={handleFieldChange} />
          </div>

          <div className="space-y-6">
            <Card>
              <CardContent className="pt-6 space-y-3">
                <Button type="submit" className="w-full gap-2" disabled={loading || extracting}>
                  <Save className="h-4 w-4" />
                  {loading ? "Guardando..." : "Guardar Licitación"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full bg-transparent"
                  onClick={() => router.push("/tenders")}
                  disabled={loading || extracting}
                >
                  Cancelar
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  )
}
