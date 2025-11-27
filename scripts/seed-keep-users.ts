import { MongoClient, ObjectId } from "mongodb"

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017"
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME || "legalreno"

// Estados de México
const mexicanStates = [
  "CDMX", "JAL", "NL", "MEX", "PUE", "GTO", "QRO", "VER", "YUC", "SLP",
  "AGS", "BC", "BCS", "CAMP", "CHIS", "CHIH", "COAH", "COL", "DGO", "GRO",
  "HGO", "MICH", "MOR", "NAY", "OAX", "SIN", "SON", "TAB", "TAMPS", "TLAX", "ZAC"
]

async function seed() {
  console.log("🌱 Starting seed (keeping existing users)...")

  const client = new MongoClient(MONGODB_URI)

  try {
    await client.connect()
    console.log("✅ Connected to MongoDB")

    const db = client.db(MONGODB_DB_NAME)

    // Obtener usuarios existentes
    console.log("👤 Getting existing users...")
    const usersCollection = db.collection("users")
    const existingUsers = await usersCollection.find({}).toArray()
    
    if (existingUsers.length === 0) {
      console.error("❌ No users found. Please create a user first or run db:seed:realistic")
      return
    }
    
    console.log(`✅ Found ${existingUsers.length} existing users`)

    // Clear only contracts and tenders
    console.log("🗑️  Clearing contracts and tenders...")
    await db.collection("contracts").deleteMany({})
    await db.collection("tenders").deleteMany({})

    // Distribuir datos entre usuarios existentes
    const getUserId = (index: number) => {
      return existingUsers[index % existingUsers.length]._id
    }

    // Create 25 realistic tenders
    console.log("📋 Creating tenders...")
    const tenderData = [
      {
        title: "Adquisición de Equipo de Cómputo y Licencias de Software",
        entity: "Comisión Federal de Electricidad (CFE)",
        reference: "LA-009GYR001-E123-2025",
        description: "Adquisición de 500 equipos de cómputo de escritorio, 200 laptops y licencias de software Microsoft Office 365.",
        amount: 15750000,
        deadline: new Date("2025-12-15"),
        status: "open" as const,
        state: "CDMX",
        requirements: ["Experiencia mínima de 5 años", "Certificación Microsoft", "Garantía de 3 años", "Soporte técnico"]
      },
      {
        title: "Servicios de Consultoría en Seguridad de la Información",
        entity: "Instituto Mexicano del Seguro Social (IMSS)",
        reference: "LA-019000999-N87-2025",
        description: "Implementación de controles de seguridad ISO 27001 y auditoría de vulnerabilidades.",
        amount: 8500000,
        deadline: new Date("2025-12-20"),
        status: "open" as const,
        state: "CDMX",
        requirements: ["Certificación ISO 27001", "Experiencia en sector salud", "Personal CISSP", "Metodología documentada"]
      },
      {
        title: "Construcción de Centro de Datos Tier III",
        entity: "Petróleos Mexicanos (PEMEX)",
        reference: "LA-004PEP001-I45-2025",
        description: "Diseño y construcción de centro de datos Tier III con 200 racks y sistema redundante.",
        amount: 125000000,
        deadline: new Date("2026-01-15"),
        status: "open" as const,
        state: "CDMX",
        requirements: ["Experiencia Tier III", "Certificación Uptime", "Seguro $50 MDP", "Personal certificado"]
      },
      {
        title: "Desarrollo de Plataforma Educativa Digital",
        entity: "Secretaría de Educación Pública (SEP)",
        reference: "LA-011SEP001-N234-2025",
        description: "Plataforma educativa para 5 millones de usuarios con contenidos multimedia.",
        amount: 45000000,
        deadline: new Date("2025-12-28"),
        status: "in-progress" as const,
        state: "CDMX",
        requirements: ["Experiencia educativa", "Arquitectura cloud", "WCAG 2.1", "Soporte multilingüe"]
      },
      {
        title: "Suministro de Medicamentos Oncológicos",
        entity: "Secretaría de Salud (SSA)",
        reference: "LA-012SSA001-N567-2025",
        description: "Medicamentos oncológicos para hospitales de alta especialidad a nivel nacional.",
        amount: 89000000,
        deadline: new Date("2026-01-10"),
        status: "open" as const,
        state: "CDMX",
        requirements: ["Registro COFEPRIS", "Buenas prácticas", "Cadena de frío", "5 años experiencia"]
      },
      {
        title: "Modernización de Sistema de Nómina",
        entity: "ISSSTE",
        reference: "LA-019ISS001-N890-2025",
        description: "Sistema de nómina para 1.2 millones de trabajadores con integración SAT.",
        amount: 32000000,
        deadline: new Date("2025-12-30"),
        status: "open" as const,
        state: "CDMX",
        requirements: ["Experiencia 500k+ empleados", "CFDI 4.0", "Seguridad datos", "Soporte 24/7"]
      },
      {
        title: "Infraestructura Hidráulica Zona Metropolitana",
        entity: "CONAGUA",
        reference: "LA-016CNA001-O123-2025",
        description: "Red de agua potable y drenaje para 50,000 habitantes en Guadalajara.",
        amount: 156000000,
        deadline: new Date("2026-02-15"),
        status: "open" as const,
        state: "JAL",
        requirements: ["Obras >100 MDP", "Ingeniería hidráulica", "Maquinaria propia", "ISO 14001"]
      },
      {
        title: "Mantenimiento Carreteras Federales",
        entity: "SCT",
        reference: "LA-017SCT001-O456-2025",
        description: "Mantenimiento de 450 km de carreteras federales en el norte.",
        amount: 78000000,
        deadline: new Date("2026-01-20"),
        status: "open" as const,
        state: "NL",
        requirements: ["5 años experiencia", "Equipo especializado", "Certificación SCT", "Póliza RC"]
      },
      {
        title: "Sistema de Recaudación Fiscal",
        entity: "SHCP",
        reference: "LA-006SHCP001-N789-2025",
        description: "Sistema de recaudación con integración bancaria en tiempo real.",
        amount: 67000000,
        deadline: new Date("2026-01-25"),
        status: "submitted" as const,
        state: "CDMX",
        requirements: ["OWASP", "Sistemas financieros", "99.99% disponibilidad", "Normativa bancaria"]
      },
      {
        title: "Mobiliario para Escuelas Públicas",
        entity: "Gobierno del Estado de México",
        reference: "LA-015GEM001-N234-2025",
        description: "Mobiliario escolar para 150 escuelas primarias del Estado de México.",
        amount: 23500000,
        deadline: new Date("2025-12-18"),
        status: "open" as const,
        state: "MEX",
        requirements: ["Normas NOM", "Materiales seguros", "Garantía 2 años", "Entrega 90 días"]
      },
      {
        title: "Red de Videovigilancia Urbana",
        entity: "Gobierno CDMX",
        reference: "LA-009CDMX001-O567-2025",
        description: "2,000 cámaras con reconocimiento facial y análisis inteligente.",
        amount: 95000000,
        deadline: new Date("2026-02-28"),
        status: "open" as const,
        state: "CDMX",
        requirements: ["Reconocimiento facial", "90 días almacenamiento", "Monitoreo 24/7", "LPDP"]
      },
      {
        title: "Servicios de Limpieza Edificios Públicos",
        entity: "Gobierno de Jalisco",
        reference: "LA-014JAL001-S890-2025",
        description: "Limpieza y mantenimiento para 45 edificios gubernamentales.",
        amount: 18000000,
        deadline: new Date("2025-12-22"),
        status: "open" as const,
        state: "JAL",
        requirements: ["3 años experiencia", "Personal uniformado", "Productos biodegradables", "Seguro RC"]
      },
      {
        title: "Alumbrado Público LED",
        entity: "Gobierno de Nuevo León",
        reference: "LA-019NL001-O123-2025",
        description: "35,000 luminarias LED con control remoto y monitoreo.",
        amount: 142000000,
        deadline: new Date("2026-03-15"),
        status: "open" as const,
        state: "NL",
        requirements: ["LED Energy Star", "Garantía 5 años", "Telegestión", "60% ahorro"]
      },
      {
        title: "Ambulancias y Equipo Médico",
        entity: "Gobierno de Puebla",
        reference: "LA-021PUE001-N456-2025",
        description: "25 ambulancias tipo III con equipo de soporte vital avanzado.",
        amount: 52000000,
        deadline: new Date("2026-01-30"),
        status: "open" as const,
        state: "PUE",
        requirements: ["NOM-034-SSA3", "Certificación FDA", "Garantía 3 años", "Capacitación"]
      },
      {
        title: "Sistema de Gestión Electoral",
        entity: "INE",
        reference: "LA-001INE001-N789-2025",
        description: "Sistema digital para procesos electorales y resultados preliminares.",
        amount: 58000000,
        deadline: new Date("2026-02-10"),
        status: "in-progress" as const,
        state: "CDMX",
        requirements: ["Sistemas electorales", "Seguridad crítica", "90M registros", "99.99% disponibilidad"]
      },
      {
        title: "Capacitación en Derechos Humanos",
        entity: "CNDH",
        reference: "LA-010CNDH001-S234-2025",
        description: "Capacitación para 5,000 servidores públicos en derechos humanos.",
        amount: 12500000,
        deadline: new Date("2025-12-27"),
        status: "open" as const,
        state: "CDMX",
        requirements: ["Experiencia DDHH", "Instructores certificados", "Plataforma e-learning", "Material incluido"]
      },
      {
        title: "Sistema de Quejas del Consumidor",
        entity: "PROFECO",
        reference: "LA-018PROF001-N567-2025",
        description: "Plataforma digital para quejas con integración a proveedores.",
        amount: 28000000,
        deadline: new Date("2026-01-18"),
        status: "open" as const,
        state: "CDMX",
        requirements: ["Atención ciudadana", "App móvil", "Firma electrónica", "Conciliación online"]
      },
      {
        title: "Auditoría Fiscal Grandes Contribuyentes",
        entity: "SAT",
        reference: "LA-033SAT001-S890-2025",
        description: "Auditoría fiscal para grandes contribuyentes en ISR, IVA y comercio exterior.",
        amount: 34000000,
        deadline: new Date("2025-12-29"),
        status: "open" as const,
        state: "CDMX",
        requirements: ["CPC especialidad fiscal", "5 años auditoría", "Certificación SAT", "Metodología documentada"]
      },
      {
        title: "Ciberseguridad Sistema Financiero",
        entity: "BANXICO",
        reference: "LA-001BM001-N123-2025",
        description: "SOC, SIEM y respuesta a incidentes para sistema financiero nacional.",
        amount: 185000000,
        deadline: new Date("2026-03-30"),
        status: "open" as const,
        state: "CDMX",
        requirements: ["ISO 27001 SOC 2", "Sector financiero", "SOC 24/7/365", "Regulación CNBV"]
      },
      {
        title: "Financiamiento MIPYMES",
        entity: "NAFIN",
        reference: "LA-025NAF001-S456-2025",
        description: "Programa de financiamiento para 10,000 micro, pequeñas y medianas empresas.",
        amount: 42000000,
        deadline: new Date("2026-02-20"),
        status: "open" as const,
        state: "CDMX",
        requirements: ["Desarrollo empresarial", "Red nacional", "Plataforma digital", "Evaluación impacto"]
      },
      {
        title: "Renovación Flota Vehicular",
        entity: "Gobierno de Guanajuato",
        reference: "LA-012GTO001-N789-2025",
        description: "120 vehículos sedán y 30 camionetas con seguro y mantenimiento.",
        amount: 68000000,
        deadline: new Date("2026-01-12"),
        status: "awarded" as const,
        state: "GTO",
        requirements: ["Modelo 2025-2026", "15 km/l mínimo", "Garantía 3 años", "Seguro amplia"]
      },
      {
        title: "Sistema Integral Gestión Hospitalaria",
        entity: "SSA",
        reference: "LA-045SSA002-N234-2025",
        description: "HIS para 50 hospitales con expediente clínico electrónico.",
        amount: 156000000,
        deadline: new Date("2026-04-15"),
        status: "open" as const,
        state: "CDMX",
        requirements: ["HL7 FHIR", "NOM-024-SSA3", "Interoperabilidad", "5,000 usuarios"]
      },
      {
        title: "Planta Tratamiento Aguas Residuales",
        entity: "CONAGUA",
        reference: "LA-028CNA002-O567-2025",
        description: "Planta de 250 l/s con tratamiento terciario y puesta en marcha.",
        amount: 245000000,
        deadline: new Date("2026-05-30"),
        status: "open" as const,
        state: "QRO",
        requirements: ["Plantas >200 l/s", "Tratamiento terciario", "ISO 14001", "Garantía 2 años"]
      },
      {
        title: "Conectividad y Telecomunicaciones",
        entity: "SCT",
        reference: "LA-052SCT002-S890-2025",
        description: "Internet dedicado y telefonía IP para 200 oficinas nacionales.",
        amount: 38000000,
        deadline: new Date("2025-12-31"),
        status: "open" as const,
        state: "CDMX",
        requirements: ["Concesión vigente", "SLA 99.5%", "Soporte 24/7", "100 Mbps mínimo"]
      },
      {
        title: "Modernización Laboratorios Universitarios",
        entity: "SEP",
        reference: "LA-067SEP002-N123-2025",
        description: "80 laboratorios de física, química y biología en universidades públicas.",
        amount: 92000000,
        deadline: new Date("2026-03-20"),
        status: "rejected" as const,
        state: "CDMX",
        requirements: ["Equipo certificado", "Normas seguridad", "Capacitación docente", "Manuales español"]
      }
    ]

    const tenders = tenderData.map((tender, index) => ({
      _id: new ObjectId(),
      userId: getUserId(index),
      ...tender,
      currency: "MXN" as const,
      createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
      updatedAt: new Date()
    }))

    await db.collection("tenders").insertMany(tenders)
    console.log(`✅ ${tenders.length} tenders created`)

    // Create 25 realistic contracts
    console.log("📄 Creating contracts...")
    const contractData = [
      {
        name: "Desarrollo de Software - Grupo Bimbo",
        client: "Grupo Bimbo SA de CV",
        type: "services" as const,
        description: "Sistema de gestión de rutas para 5,000 vehículos con GPS.",
        amount: 12500000,
        startDate: new Date("2025-01-15"),
        endDate: new Date("2026-01-15"),
        status: "active" as const,
        riskLevel: "medium" as const,
        state: "CDMX"
      },
      {
        name: "NDA - América Móvil",
        client: "América Móvil SAB de CV",
        type: "nda" as const,
        description: "Acuerdo de confidencialidad para proyecto 5G.",
        amount: 0,
        startDate: new Date("2025-11-01"),
        endDate: new Date("2027-11-01"),
        status: "active" as const,
        riskLevel: "low" as const,
        state: "CDMX"
      },
      {
        name: "Suministro de Cemento - Cemex",
        client: "Cemex SAB de CV",
        type: "purchase" as const,
        description: "50,000 toneladas de cemento Portland.",
        amount: 45000000,
        startDate: new Date("2025-02-01"),
        endDate: new Date("2025-08-31"),
        status: "active" as const,
        riskLevel: "low" as const,
        state: "VER"
      },
      {
        name: "Marketing Digital - Televisa",
        client: "Grupo Televisa SAB",
        type: "services" as const,
        description: "Marketing digital y gestión de redes sociales.",
        amount: 8500000,
        startDate: new Date("2025-01-01"),
        endDate: new Date("2025-12-31"),
        status: "active" as const,
        riskLevel: "low" as const,
        state: "CDMX"
      },
      {
        name: "Consultoría Financiera - Grupo Carso",
        client: "Grupo Carso SAB de CV",
        type: "services" as const,
        description: "Reestructuración corporativa y optimización de capital.",
        amount: 15000000,
        startDate: new Date("2025-03-01"),
        endDate: new Date("2025-09-30"),
        status: "active" as const,
        riskLevel: "medium" as const,
        state: "CDMX"
      },
      {
        name: "Suministro de Cobre - Grupo México",
        client: "Grupo México SAB de CV",
        type: "purchase" as const,
        description: "2,000 toneladas de cobre refinado.",
        amount: 180000000,
        startDate: new Date("2025-01-10"),
        endDate: new Date("2025-06-30"),
        status: "active" as const,
        riskLevel: "high" as const,
        state: "SON",
        riskNotes: "Precio sujeto a mercado internacional"
      },
      {
        name: "Alianza Automotriz - Alfa",
        client: "Alfa SAB de CV",
        type: "partnership" as const,
        description: "Desarrollo de componentes para vehículos eléctricos.",
        amount: 250000000,
        startDate: new Date("2025-02-15"),
        endDate: new Date("2028-02-15"),
        status: "active" as const,
        riskLevel: "high" as const,
        state: "NL",
        riskNotes: "Definir derechos de propiedad intelectual"
      },
      {
        name: "Distribución de Bebidas - Femsa",
        client: "Femsa SAB de CV",
        type: "services" as const,
        description: "Logística y distribución en zona norte.",
        amount: 32000000,
        startDate: new Date("2025-01-01"),
        endDate: new Date("2026-12-31"),
        status: "active" as const,
        riskLevel: "medium" as const,
        state: "NL"
      },
      {
        name: "Banca Digital - Grupo Elektra",
        client: "Grupo Elektra SAB de CV",
        type: "services" as const,
        description: "Plataforma de banca digital y pagos móviles.",
        amount: 28000000,
        startDate: new Date("2025-02-01"),
        endDate: new Date("2025-11-30"),
        status: "active" as const,
        riskLevel: "high" as const,
        state: "CDMX",
        riskNotes: "Cumplimiento CNBV crítico"
      },
      {
        name: "Arrendamiento Locales - Liverpool",
        client: "Liverpool SA de CV",
        type: "lease" as const,
        description: "15 locales en centros comerciales premium.",
        amount: 18000000,
        startDate: new Date("2025-03-01"),
        endDate: new Date("2030-02-28"),
        status: "active" as const,
        riskLevel: "medium" as const,
        state: "CDMX"
      },
      {
        name: "Tecnología Retail - Soriana",
        client: "Soriana SA de CV",
        type: "services" as const,
        description: "POS, inventarios y lealtad para 300 tiendas.",
        amount: 45000000,
        startDate: new Date("2025-01-15"),
        endDate: new Date("2026-01-15"),
        status: "active" as const,
        riskLevel: "medium" as const,
        state: "NL"
      },
      {
        name: "Expansión Comercial - Chedraui",
        client: "Chedraui SA de CV",
        type: "services" as const,
        description: "Análisis de mercado y estrategia de expansión.",
        amount: 6500000,
        startDate: new Date("2025-02-01"),
        endDate: new Date("2025-07-31"),
        status: "active" as const,
        riskLevel: "low" as const,
        state: "VER"
      },
      {
        name: "Suministro Envases - Grupo Lala",
        client: "Grupo Lala SA de CV",
        type: "purchase" as const,
        description: "Envases tetra pak y material de empaque.",
        amount: 38000000,
        startDate: new Date("2025-01-01"),
        endDate: new Date("2025-12-31"),
        status: "active" as const,
        riskLevel: "low" as const,
        state: "JAL"
      },
      {
        name: "Exportación Harina - Gruma",
        client: "Gruma SAB de CV",
        type: "services" as const,
        description: "Logística internacional a USA y Centroamérica.",
        amount: 22000000,
        startDate: new Date("2025-01-01"),
        endDate: new Date("2026-12-31"),
        status: "active" as const,
        riskLevel: "medium" as const,
        state: "NL",
        riskNotes: "Riesgo cambiario"
      },
      {
        name: "Servicios Aeroportuarios - GAP",
        client: "Grupo Aeroportuario del Pacífico",
        type: "services" as const,
        description: "Mantenimiento de seguridad en 12 aeropuertos.",
        amount: 42000000,
        startDate: new Date("2025-01-01"),
        endDate: new Date("2027-12-31"),
        status: "active" as const,
        riskLevel: "high" as const,
        state: "JAL",
        riskNotes: "Certificaciones de seguridad aeroportuaria"
      },
      {
        name: "Banca Digital - Banorte",
        client: "Grupo Financiero Banorte",
        type: "services" as const,
        description: "App móvil con biometría para 8M usuarios.",
        amount: 65000000,
        startDate: new Date("2025-02-01"),
        endDate: new Date("2026-02-01"),
        status: "active" as const,
        riskLevel: "high" as const,
        state: "NL",
        riskNotes: "PCI-DSS obligatorio"
      },
      {
        name: "Asesoría Legal - Inbursa",
        client: "Grupo Financiero Inbursa",
        type: "services" as const,
        description: "Asesoría corporativa y cumplimiento regulatorio.",
        amount: 18000000,
        startDate: new Date("2025-01-01"),
        endDate: new Date("2025-12-31"),
        status: "active" as const,
        riskLevel: "medium" as const,
        state: "CDMX"
      },
      {
        name: "Gestión Hotelera - Posadas",
        client: "Grupo Posadas SAB de CV",
        type: "services" as const,
        description: "Consultoría y revenue management para 25 hoteles.",
        amount: 12000000,
        startDate: new Date("2025-03-01"),
        endDate: new Date("2026-02-28"),
        status: "active" as const,
        riskLevel: "low" as const,
        state: "CDMX"
      },
      {
        name: "Suministro Concentrados - Peñoles",
        client: "Industrias Peñoles SAB de CV",
        type: "purchase" as const,
        description: "Reactivos químicos para procesamiento de minerales.",
        amount: 95000000,
        startDate: new Date("2025-01-15"),
        endDate: new Date("2025-12-31"),
        status: "active" as const,
        riskLevel: "medium" as const,
        state: "CHIH"
      },
      {
        name: "Productos Higiene - Kimberly-Clark",
        client: "Kimberly-Clark de México SAB",
        type: "purchase" as const,
        description: "Pulpa de celulosa y materiales absorbentes.",
        amount: 125000000,
        startDate: new Date("2025-01-01"),
        endDate: new Date("2025-12-31"),
        status: "active" as const,
        riskLevel: "low" as const,
        state: "MEX"
      },
      {
        name: "Migración Cloud - Grupo Bimbo",
        client: "Grupo Bimbo SA de CV",
        type: "services" as const,
        description: "Migración a nube híbrida AWS/Azure.",
        amount: 38000000,
        startDate: new Date("2025-02-15"),
        endDate: new Date("2025-11-30"),
        status: "active" as const,
        riskLevel: "high" as const,
        state: "CDMX",
        riskNotes: "Plan de rollback obligatorio"
      },
      {
        name: "Arrendamiento Torres - América Móvil",
        client: "América Móvil SAB de CV",
        type: "lease" as const,
        description: "150 torres para expansión de red móvil.",
        amount: 24000000,
        startDate: new Date("2025-01-01"),
        endDate: new Date("2030-12-31"),
        status: "active" as const,
        riskLevel: "low" as const,
        state: "JAL"
      },
      {
        name: "Planta Industrial - Cemex",
        client: "Cemex SAB de CV",
        type: "services" as const,
        description: "Construcción de planta con tecnología de bajo consumo.",
        amount: 450000000,
        startDate: new Date("2025-03-01"),
        endDate: new Date("2027-02-28"),
        status: "active" as const,
        riskLevel: "high" as const,
        state: "HGO",
        riskNotes: "Garantías robustas requeridas"
      },
      {
        name: "Producción Audiovisual - Televisa",
        client: "Grupo Televisa SAB",
        type: "services" as const,
        description: "200 horas de contenido original para streaming.",
        amount: 85000000,
        startDate: new Date("2025-01-15"),
        endDate: new Date("2026-01-15"),
        status: "active" as const,
        riskLevel: "medium" as const,
        state: "CDMX"
      },
      {
        name: "Mantenimiento Infraestructura - Grupo Carso",
        client: "Grupo Carso SAB de CV",
        type: "services" as const,
        description: "Mantenimiento de infraestructura tecnológica.",
        amount: 5500000,
        startDate: new Date("2024-01-01"),
        endDate: new Date("2024-12-31"),
        status: "expired" as const,
        riskLevel: "low" as const,
        state: "CDMX"
      }
    ]

    const contracts = contractData.map((contract, index) => ({
      _id: new ObjectId(),
      userId: getUserId(index),
      ...contract,
      currency: "MXN" as const,
      createdAt: new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000),
      updatedAt: new Date()
    }))

    await db.collection("contracts").insertMany(contracts)
    console.log(`✅ ${contracts.length} contracts created`)

    console.log("\n🎉 Seed completed successfully!")
    console.log(`\n📊 Summary:`)
    console.log(`   - ${existingUsers.length} users (kept existing)`)
    console.log(`   - ${tenders.length} tenders`)
    console.log(`   - ${contracts.length} contracts`)

  } catch (error) {
    console.error("❌ Error seeding database:", error)
    throw error
  } finally {
    await client.close()
    console.log("\n👋 Disconnected from MongoDB")
  }
}

seed()
