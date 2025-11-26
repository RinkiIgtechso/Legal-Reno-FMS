import { MongoClient, ObjectId } from "mongodb"
import bcrypt from "bcryptjs"

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017"
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME || "legalreno"

async function seed() {
  console.log("🌱 Starting database seed...")

  const client = new MongoClient(MONGODB_URI)

  try {
    await client.connect()
    console.log("✅ Connected to MongoDB")

    const db = client.db(MONGODB_DB_NAME)

    // Clear existing data
    console.log("🗑️  Clearing existing data...")
    await db.collection("users").deleteMany({})
    await db.collection("contracts").deleteMany({})
    await db.collection("tenders").deleteMany({})
    await db.collection("kyc").deleteMany({})
    await db.collection("signatures").deleteMany({})
    await db.collection("datarooms").deleteMany({})
    await db.collection("knowledge").deleteMany({})

    // Create users
    console.log("👤 Creating users...")
    const hashedPassword = await bcrypt.hash("password123", 10)

    const adminUser = {
      _id: new ObjectId(),
      name: "Admin User",
      email: "admin@legalreno.com",
      password: hashedPassword,
      role: "admin" as const,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const regularUser = {
      _id: new ObjectId(),
      name: "Juan Pérez",
      email: "juan@legalreno.com",
      password: hashedPassword,
      role: "user" as const,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    await db.collection("users").insertMany([adminUser, regularUser])
    console.log("✅ Users created")

    // Create contracts
    console.log("📄 Creating contracts...")
    const contracts = [
      {
        _id: new ObjectId(),
        userId: adminUser._id,
        name: "Contrato de Servicios TI - TechCorp",
        client: "TechCorp SA de CV",
        type: "services" as const,
        description: "Desarrollo y mantenimiento de software empresarial",
        amount: 500000,
        currency: "MXN" as const,
        startDate: new Date("2025-01-01"),
        endDate: new Date("2025-12-31"),
        status: "active" as const,
        riskLevel: "low" as const,
        riskNotes: "Cliente con buen historial de pagos",
        clauses: [
          {
            name: "Confidencialidad",
            description: "Ambas partes se comprometen a mantener confidencial toda la información compartida durante la vigencia del contrato.",
            riskLevel: "low" as const,
            order: 1,
          },
          {
            name: "Propiedad Intelectual",
            description: "Todo el código y desarrollo realizado será propiedad del cliente una vez pagado en su totalidad.",
            riskLevel: "medium" as const,
            order: 2,
          },
          {
            name: "Niveles de Servicio (SLA)",
            description: "Tiempo de respuesta de 24 horas para incidentes críticos, 99.9% de disponibilidad mensual.",
            riskLevel: "high" as const,
            order: 3,
          },
          {
            name: "Penalizaciones",
            description: "5% del monto mensual por cada incumplimiento de SLA documentado.",
            riskLevel: "high" as const,
            order: 4,
          },
          {
            name: "Terminación",
            description: "Cualquiera de las partes puede terminar el contrato con 30 días de anticipación por escrito.",
            riskLevel: "medium" as const,
            order: 5,
          },
        ],
        documents: [
          {
            name: "Contrato Principal.pdf",
            type: "Contract",
            url: "/documents/contrato-techcorp.pdf",
            uploadedAt: new Date("2024-12-15"),
            uploadedBy: "Admin User",
            status: "approved" as const,
          },
          {
            name: "Anexo Técnico.pdf",
            type: "Technical Specification",
            url: "/documents/anexo-tecnico.pdf",
            uploadedAt: new Date("2024-12-20"),
            uploadedBy: "Admin User",
            status: "approved" as const,
          },
          {
            name: "Propuesta Económica.pdf",
            type: "Financial",
            url: "/documents/propuesta-economica.pdf",
            uploadedAt: new Date("2024-12-10"),
            uploadedBy: "Admin User",
            status: "approved" as const,
          },
        ],
        history: [
          {
            event: "Contrato creado",
            description: "Contrato inicial creado en el sistema",
            user: "Admin User",
            timestamp: new Date("2024-12-01"),
          },
          {
            event: "Enviado para revisión",
            description: "Contrato enviado al departamento legal",
            user: "Admin User",
            timestamp: new Date("2024-12-05"),
          },
          {
            event: "Revisión completada",
            description: "Departamento legal aprobó el contrato",
            user: "Legal Team",
            timestamp: new Date("2024-12-10"),
          },
          {
            event: "Enviado para firma",
            description: "Contrato enviado a TechCorp para firma",
            user: "Admin User",
            timestamp: new Date("2024-12-15"),
          },
          {
            event: "Contrato firmado",
            description: "Ambas partes firmaron el contrato",
            user: "Admin User",
            timestamp: new Date("2024-12-20"),
          },
          {
            event: "Contrato activado",
            description: "Contrato entró en vigencia",
            user: "System",
            timestamp: new Date("2025-01-01"),
          },
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        _id: new ObjectId(),
        userId: adminUser._id,
        name: "NDA - InnovaSoft Inc",
        client: "InnovaSoft Inc",
        type: "nda" as const,
        description: "Acuerdo de confidencialidad para proyecto conjunto",
        amount: 0,
        currency: "USD" as const,
        startDate: new Date("2025-11-01"),
        endDate: new Date("2026-11-01"),
        status: "active" as const,
        riskLevel: "low" as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        _id: new ObjectId(),
        userId: regularUser._id,
        name: "Contrato de Arrendamiento - Oficinas Centro",
        client: "Inmobiliaria del Centro SA",
        type: "lease" as const,
        description: "Arrendamiento de oficinas en zona centro",
        amount: 45000,
        currency: "MXN" as const,
        startDate: new Date("2025-01-01"),
        endDate: new Date("2026-01-01"),
        status: "active" as const,
        riskLevel: "medium" as const,
        riskNotes: "Revisar cláusulas de incremento anual",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]

    await db.collection("contracts").insertMany(contracts)
    console.log("✅ Contracts created")

    // Create tenders
    console.log("📋 Creating tenders...")
    const tenders = [
      {
        _id: new ObjectId(),
        userId: adminUser._id,
        title: "Licitación CFE - Sistema de Gestión",
        entity: "Comisión Federal de Electricidad",
        reference: "LA-012345678-N123-2025",
        description: "Desarrollo de sistema de gestión de recursos humanos",
        amount: 2500000,
        currency: "MXN" as const,
        deadline: new Date("2025-12-15"),
        status: "open" as const,
        requirements: [
          "Experiencia mínima de 5 años",
          "Certificación ISO 9001",
          "Personal certificado en tecnologías Microsoft",
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        _id: new ObjectId(),
        userId: regularUser._id,
        title: "Licitación IMSS - Consultoría Legal",
        entity: "Instituto Mexicano del Seguro Social",
        reference: "LA-987654321-N456-2025",
        description: "Servicios de consultoría legal en materia laboral",
        amount: 1200000,
        currency: "MXN" as const,
        deadline: new Date("2025-12-20"),
        status: "in-progress" as const,
        requirements: [
          "Cédula profesional vigente",
          "Experiencia en derecho laboral",
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]

    await db.collection("tenders").insertMany(tenders)
    console.log("✅ Tenders created")

    // Create KYC records
    console.log("🔍 Creating KYC records...")
    const kycRecords = [
      {
        _id: new ObjectId(),
        userId: adminUser._id,
        clientName: "TechCorp SA de CV",
        clientType: "company" as const,
        rfc: "TEC850101ABC",
        address: "Av. Reforma 123, CDMX",
        phone: "+52 55 1234 5678",
        email: "contacto@techcorp.com",
        status: "approved" as const,
        riskLevel: "low" as const,
        notes: "Cliente verificado, documentación completa",
        reviewedBy: adminUser._id,
        reviewedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        _id: new ObjectId(),
        userId: regularUser._id,
        clientName: "María González López",
        clientType: "individual" as const,
        rfc: "GOLM900515XYZ",
        address: "Calle Principal 456, Guadalajara",
        phone: "+52 33 9876 5432",
        email: "maria.gonzalez@email.com",
        status: "in-review" as const,
        riskLevel: "medium" as const,
        notes: "Pendiente de verificar comprobante de domicilio",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]

    await db.collection("kyc").insertMany(kycRecords)
    console.log("✅ KYC records created")

    // Create signatures
    console.log("✍️  Creating signature records...")
    const signatures = [
      {
        _id: new ObjectId(),
        userId: adminUser._id,
        documentName: "Contrato TechCorp 2025",
        documentUrl: "/documents/contract-techcorp-2025.pdf",
        provider: "docusign" as const,
        status: "signed" as const,
        signers: [
          {
            name: "Carlos Rodríguez",
            email: "carlos@techcorp.com",
            status: "signed" as const,
            signedAt: new Date("2025-11-20"),
          },
          {
            name: "Admin User",
            email: "admin@legalreno.com",
            status: "signed" as const,
            signedAt: new Date("2025-11-21"),
          },
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        _id: new ObjectId(),
        userId: regularUser._id,
        documentName: "NDA InnovaSoft",
        documentUrl: "/documents/nda-innovasoft.pdf",
        provider: "adobesign" as const,
        status: "sent" as const,
        signers: [
          {
            name: "Juan Pérez",
            email: "juan@legalreno.com",
            status: "signed" as const,
            signedAt: new Date("2025-11-22"),
          },
          {
            name: "Laura Martínez",
            email: "laura@innovasoft.com",
            status: "pending" as const,
          },
        ],
        expiresAt: new Date("2025-12-22"),
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]

    await db.collection("signatures").insertMany(signatures)
    console.log("✅ Signature records created")

    // Create data rooms
    console.log("📁 Creating data rooms...")
    const dataRooms = [
      {
        _id: new ObjectId(),
        userId: adminUser._id,
        name: "Due Diligence - TechCorp",
        description: "Documentos para proceso de due diligence",
        status: "active" as const,
        files: [
          {
            name: "Estados Financieros 2024.pdf",
            url: "/files/estados-financieros-2024.pdf",
            size: 2048576,
            type: "application/pdf",
            uploadedAt: new Date("2025-11-15"),
          },
          {
            name: "Acta Constitutiva.pdf",
            url: "/files/acta-constitutiva.pdf",
            size: 1024000,
            type: "application/pdf",
            uploadedAt: new Date("2025-11-16"),
          },
        ],
        sharedWith: [
          {
            email: "auditor@external.com",
            permissions: "view" as const,
            sharedAt: new Date("2025-11-17"),
          },
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]

    await db.collection("datarooms").insertMany(dataRooms)
    console.log("✅ Data rooms created")

    // Create knowledge base entries
    console.log("📚 Creating knowledge base entries...")
    const knowledgeEntries = [
      {
        _id: new ObjectId(),
        userId: adminUser._id,
        title: "Guía de Contratos de Servicios TI",
        content: "Los contratos de servicios de TI deben incluir cláusulas específicas sobre propiedad intelectual, niveles de servicio (SLA), confidencialidad y protección de datos personales según la LFPDPPP...",
        category: "Contratos" as const,
        source: "manual" as const,
        tags: ["contratos", "ti", "tecnología", "sla"],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        _id: new ObjectId(),
        userId: adminUser._id,
        title: "Proceso de Licitaciones Públicas en México",
        content: "Las licitaciones públicas en México se rigen por la Ley de Adquisiciones, Arrendamientos y Servicios del Sector Público. El proceso incluye: convocatoria, junta de aclaraciones, presentación de propuestas...",
        category: "Licitaciones" as const,
        source: "article" as const,
        tags: ["licitaciones", "gobierno", "compras públicas"],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        _id: new ObjectId(),
        userId: regularUser._id,
        title: "Requisitos KYC para Personas Morales",
        content: "Para el proceso de KYC de personas morales se requiere: acta constitutiva, poder notarial del representante legal, identificación oficial, comprobante de domicilio, RFC...",
        category: "Cumplimiento" as const,
        source: "manual" as const,
        tags: ["kyc", "cumplimiento", "personas morales"],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]

    await db.collection("knowledge").insertMany(knowledgeEntries)
    console.log("✅ Knowledge base entries created")

    // Create indexes
    console.log("🔧 Creating indexes...")
    await db.collection("users").createIndex({ email: 1 }, { unique: true })
    await db.collection("contracts").createIndex({ userId: 1 })
    await db.collection("contracts").createIndex({ status: 1 })
    await db.collection("tenders").createIndex({ userId: 1 })
    await db.collection("tenders").createIndex({ status: 1 })
    await db.collection("kyc").createIndex({ userId: 1 })
    await db.collection("signatures").createIndex({ userId: 1 })
    await db.collection("datarooms").createIndex({ userId: 1 })
    await db.collection("knowledge").createIndex({ userId: 1 })
    await db.collection("knowledge").createIndex({ category: 1 })
    console.log("✅ Indexes created")

    console.log("\n🎉 Seed completed successfully!")
    console.log("\n📝 Test credentials:")
    console.log("   Admin: admin@legalreno.com / password123")
    console.log("   User:  juan@legalreno.com / password123")
  } catch (error) {
    console.error("❌ Error seeding database:", error)
    throw error
  } finally {
    await client.close()
    console.log("👋 Disconnected from MongoDB")
  }
}

seed()
