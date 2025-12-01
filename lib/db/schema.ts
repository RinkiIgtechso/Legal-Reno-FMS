import { ObjectId } from "mongodb"

// User Schema
export interface User {
  _id: ObjectId
  name: string
  email: string
  password: string
  role: "admin" | "user" | "viewer"
  image?: string
  createdAt: Date
  updatedAt: Date
}

// Contract Schema
export interface Contract {
  _id: ObjectId
  userId: ObjectId
  name: string
  client: string
  type: "services" | "nda" | "lease" | "purchase" | "partnership"
  description: string
  amount: number
  currency: "USD" | "EUR" | "MXN"
  startDate: Date
  endDate: Date
  status: "draft" | "active" | "expired" | "terminated"
  riskLevel: "low" | "medium" | "high"
  riskNotes?: string
  state?: string // Estado de México donde se ejecuta el contrato (ej: "CDMX", "JAL", "NL")
  fileUrl?: string
  clauses?: {
    name: string
    description: string
    riskLevel: "low" | "medium" | "high"
    order: number
  }[]
  documents?: {
    name: string
    type: string
    url: string
    uploadedAt: Date
    uploadedBy: string
    status: "pending" | "approved" | "rejected"
  }[]
  history?: {
    event: string
    description?: string
    user: string
    timestamp: Date
  }[]
  createdAt: Date
  updatedAt: Date
}

// Tender Schema
export interface Tender {
  _id: ObjectId
  userId: ObjectId
  title: string
  entity: string
  reference: string
  description: string
  amount: number
  currency: "USD" | "EUR" | "MXN"
  deadline: Date
  status: "open" | "in-progress" | "submitted" | "awarded" | "rejected"
  state?: string // Estado de México donde se publica la licitación (ej: "CDMX", "JAL", "NL")
  
  // Campos mejorados de extracción
  tenderType?: "publica" | "invitacion_restringida" | "adjudicacion_directa" | "otro"
  tenderObject?: string // Descripción detallada del objeto de la licitación
  
  // Cronograma - Fechas clave
  publicationDate?: Date
  clarificationMeetingDate?: Date
  proposalSubmissionDate?: Date
  awardDate?: Date
  contractSigningDate?: Date // Fecha de firma de contratos
  
  // Especificaciones Técnicas
  technicalSpecifications?: string[] // Características técnicas
  specializedEquipment?: string[] // Equipo especializado requerido
  technicalRequirements?: string[] // Requisitos técnicos generales
  
  // Condiciones
  duration?: string // Duración del contrato
  volume?: string // Volumen de productos/servicios
  maintenance?: string // Condiciones de mantenimiento
  repositioningPolicies?: string // Políticas de reposición
  deliveryDeadline?: string // Plazos de entrega
  executionDeadline?: string // Plazo de ejecución
  
  // Requisitos
  requiredDocumentation?: string[] // Documentación requerida
  previousExperience?: string // Experiencia previa requerida
  requestedGuarantees?: string[] // Garantías solicitadas
  participationRequirements?: string[] // Requisitos de participación
  legalRequirements?: string[] // Requisitos legales
  financialRequirements?: string[] // Requisitos financieros
  guaranteeAmount?: number // Monto de garantía
  guaranteeType?: string // Tipo de garantía
  
  // Evaluación
  technicalCriteria?: string[] // Criterios técnicos
  economicCriteria?: string[] // Criterios económicos
  criteriaWeighting?: {
    criterion: string
    weight: number
    description?: string
  }[] // Ponderación de criterios
  evaluationCriteria?: {
    criterion: string
    weight?: number
    description?: string
  }[] // Criterios de evaluación generales
  
  // Precio y Costos
  basePrice?: number // Precio base
  costBreakdown?: {
    concept: string
    amount: number
    description?: string
  }[] // Desglose de costos
  paymentConditions?: string // Condiciones de pago
  
  // Normativas y Obligaciones
  regulationsToComply?: string[] // Normativas a cumplir
  insuranceObligations?: string[] // Obligaciones de seguros
  
  requirements?: string[]
  documents?: {
    name: string
    type: string
    url: string
    uploadedAt: Date
    uploadedBy: string
    status: "pending" | "approved" | "rejected"
  }[]
  team?: {
    userId: ObjectId
    name: string
    email: string
    role: string
    addedAt: Date
    addedBy: string
  }[]
  
  // Estados de procesamiento
  processingStatus?: "pending" | "processing" | "processed" | "error"
  processingProgress?: number // 0-100
  lastProcessedAt?: Date
  processingError?: string
  
  // Metadata de extracción
  extractionMetadata?: {
    totalFields: number
    filledFields: number
    completenessPercentage: number
    lastExtractionAt: Date
    documentsProcessed: string[]
  }
  
  createdAt: Date
  updatedAt: Date
}

// KYC Schema
export interface KYC {
  _id: ObjectId
  userId: ObjectId
  clientName: string
  clientType: "individual" | "company"
  rfc?: string
  address?: string
  phone?: string
  email?: string
  status: "pending" | "in-review" | "approved" | "rejected"
  riskLevel: "low" | "medium" | "high"
  riskScore?: number // Puntuación de riesgo (0-100)
  documents?: string[]
  notes?: string
  reviewedBy?: ObjectId
  reviewedAt?: Date
  createdAt: Date
  updatedAt: Date
}

// Signature Schema
export interface Signature {
  _id: ObjectId
  userId: ObjectId
  documentName: string
  documentUrl: string
  provider: "docusign" | "adobesign" | "hellosign"
  status: "draft" | "sent" | "signed" | "declined" | "expired"
  signers: {
    name: string
    email: string
    status: "pending" | "signed" | "declined"
    signedAt?: Date
  }[]
  expiresAt?: Date
  createdAt: Date
  updatedAt: Date
}

// Data Room Schema
export interface DataRoom {
  _id: ObjectId
  userId: ObjectId
  name: string
  description?: string
  status: "active" | "archived"
  files: {
    name: string
    url: string
    size: number
    type: string
    uploadedAt: Date
  }[]
  sharedWith: {
    email: string
    permissions: "view" | "download" | "edit"
    sharedAt: Date
  }[]
  createdAt: Date
  updatedAt: Date
}

// Knowledge Base Schema
export interface Knowledge {
  _id: ObjectId
  userId: ObjectId
  title: string
  content: string
  category: "Contratos" | "Licitaciones" | "Cumplimiento" | "General"
  source: "contract" | "article" | "kyc" | "manual"
  tags?: string[]
  embedding?: number[]
  metadata?: Record<string, any>
  createdAt: Date
  updatedAt: Date
}

// Session Schema (for NextAuth)
export interface Session {
  _id: ObjectId
  sessionToken: string
  userId: ObjectId
  expires: Date
}

// Account Schema (for NextAuth OAuth)
export interface Account {
  _id: ObjectId
  userId: ObjectId
  type: string
  provider: string
  providerAccountId: string
  refresh_token?: string
  access_token?: string
  expires_at?: number
  token_type?: string
  scope?: string
  id_token?: string
  session_state?: string
}

// Verification Token Schema (for NextAuth)
export interface VerificationToken {
  _id: ObjectId
  identifier: string
  token: string
  expires: Date
}

// Notification Schema
export interface Notification {
  _id: ObjectId
  userId: ObjectId
  type: "tender_deadline" | "tender_created" | "contract_created" | "contract_expiring" | "team_added" | "document_uploaded"
  title: string
  message: string
  relatedId?: ObjectId // ID de la licitación o contrato relacionado
  relatedType?: "tender" | "contract"
  read: boolean
  createdAt: Date
}

// AI Conversation Schema
export interface AIConversation {
  _id: ObjectId
  userId: ObjectId
  title: string
  messages: {
    role: "user" | "assistant"
    content: string
    timestamp: Date
  }[]
  createdAt: Date
  updatedAt: Date
}
