import PDFDocument from "pdfkit"
import { createWriteStream } from "fs"
import { join } from "path"

const docsPath = join(process.cwd(), "public", "documents")

function generateContractPDF() {
  return new Promise<void>((resolve, reject) => {
    const doc = new PDFDocument()
    const stream = createWriteStream(join(docsPath, "contrato-techcorp.pdf"))

    doc.pipe(stream)

    // Header
    doc.fontSize(20).text("CONTRATO DE SERVICIOS TI", { align: "center" })
    doc.moveDown()
    doc.fontSize(12).text("TechCorp SA de CV", { align: "center" })
    doc.moveDown(2)

    // Content
    doc.fontSize(14).text("PARTES DEL CONTRATO", { underline: true })
    doc.moveDown()
    doc.fontSize(11)
    doc.text("PROVEEDOR: LegalReno SA de CV")
    doc.text("CLIENTE: TechCorp SA de CV")
    doc.moveDown(2)

    doc.fontSize(14).text("OBJETO DEL CONTRATO", { underline: true })
    doc.moveDown()
    doc.fontSize(11)
    doc.text(
      "El presente contrato tiene por objeto el desarrollo y mantenimiento de software empresarial, " +
      "incluyendo servicios de consultoría, desarrollo, implementación y soporte técnico."
    )
    doc.moveDown(2)

    doc.fontSize(14).text("CLÁUSULAS", { underline: true })
    doc.moveDown()

    doc.fontSize(12).text("1. CONFIDENCIALIDAD", { underline: true })
    doc.fontSize(11)
    doc.text(
      "Ambas partes se comprometen a mantener confidencial toda la información compartida " +
      "durante la vigencia del contrato y por un período de 5 años posterior a su terminación."
    )
    doc.moveDown()

    doc.fontSize(12).text("2. PROPIEDAD INTELECTUAL", { underline: true })
    doc.fontSize(11)
    doc.text(
      "Todo el código y desarrollo realizado será propiedad del cliente una vez pagado en su totalidad. " +
      "El proveedor conserva los derechos sobre herramientas y frameworks de uso general."
    )
    doc.moveDown()

    doc.fontSize(12).text("3. NIVELES DE SERVICIO (SLA)", { underline: true })
    doc.fontSize(11)
    doc.text("- Tiempo de respuesta: 24 horas para incidentes críticos")
    doc.text("- Disponibilidad: 99.9% mensual")
    doc.text("- Soporte: 8x5 (lunes a viernes, 9:00 - 18:00)")
    doc.moveDown()

    doc.fontSize(12).text("4. PENALIZACIONES", { underline: true })
    doc.fontSize(11)
    doc.text(
      "En caso de incumplimiento de los SLA, se aplicará una penalización del 5% del monto mensual " +
      "por cada incidente documentado."
    )
    doc.moveDown()

    doc.fontSize(12).text("5. VIGENCIA Y TERMINACIÓN", { underline: true })
    doc.fontSize(11)
    doc.text("Vigencia: 1 de enero de 2025 al 31 de diciembre de 2025")
    doc.text("Cualquiera de las partes puede terminar el contrato con 30 días de anticipación por escrito.")
    doc.moveDown(2)

    doc.fontSize(14).text("MONTO Y FORMA DE PAGO", { underline: true })
    doc.moveDown()
    doc.fontSize(11)
    doc.text("Monto total: $500,000.00 MXN")
    doc.text("Forma de pago: Mensual, $41,666.67 MXN")
    doc.text("Método de pago: Transferencia bancaria")

    doc.end()
    stream.on("finish", resolve)
    stream.on("error", reject)
  })
}

function generateTechnicalAnnexPDF() {
  return new Promise<void>((resolve, reject) => {
    const doc = new PDFDocument()
    const stream = createWriteStream(join(docsPath, "anexo-tecnico.pdf"))

    doc.pipe(stream)

    doc.fontSize(20).text("ANEXO TÉCNICO", { align: "center" })
    doc.moveDown(2)

    doc.fontSize(14).text("ESPECIFICACIONES TÉCNICAS", { underline: true })
    doc.moveDown()
    doc.fontSize(11)

    doc.text("1. TECNOLOGÍAS A UTILIZAR")
    doc.moveDown(0.5)
    doc.text("- Frontend: React, Next.js, TypeScript")
    doc.text("- Backend: Node.js, Express")
    doc.text("- Base de datos: MongoDB")
    doc.text("- Infraestructura: AWS (EC2, S3, RDS)")
    doc.moveDown()

    doc.text("2. ENTREGABLES")
    doc.moveDown(0.5)
    doc.text("- Sistema de gestión de contratos")
    doc.text("- Sistema de licitaciones")
    doc.text("- Sistema de KYC/PLD")
    doc.text("- Sistema de firmas electrónicas")
    doc.text("- Data Room virtual")
    doc.text("- Base de conocimiento con IA")
    doc.moveDown()

    doc.text("3. CRONOGRAMA")
    doc.moveDown(0.5)
    doc.text("Fase 1 (Meses 1-3): Análisis y diseño")
    doc.text("Fase 2 (Meses 4-6): Desarrollo core")
    doc.text("Fase 3 (Meses 7-9): Integración y pruebas")
    doc.text("Fase 4 (Meses 10-12): Despliegue y capacitación")
    doc.moveDown()

    doc.text("4. REQUISITOS DE INFRAESTRUCTURA")
    doc.moveDown(0.5)
    doc.text("- Servidor: AWS EC2 t3.medium (mínimo)")
    doc.text("- Almacenamiento: 100GB SSD")
    doc.text("- Ancho de banda: 1TB/mes")
    doc.text("- Backup: Diario, retención 30 días")

    doc.end()
    stream.on("finish", resolve)
    stream.on("error", reject)
  })
}

function generateFinancialProposalPDF() {
  return new Promise<void>((resolve, reject) => {
    const doc = new PDFDocument()
    const stream = createWriteStream(join(docsPath, "propuesta-economica.pdf"))

    doc.pipe(stream)

    doc.fontSize(20).text("PROPUESTA ECONÓMICA", { align: "center" })
    doc.moveDown(2)

    doc.fontSize(14).text("DESGLOSE DE COSTOS", { underline: true })
    doc.moveDown()
    doc.fontSize(11)

    doc.text("DESARROLLO Y CONSULTORÍA")
    doc.moveDown(0.5)
    doc.text("Análisis y diseño: $80,000.00 MXN")
    doc.text("Desarrollo frontend: $150,000.00 MXN")
    doc.text("Desarrollo backend: $150,000.00 MXN")
    doc.text("Integración de sistemas: $50,000.00 MXN")
    doc.moveDown()

    doc.text("INFRAESTRUCTURA Y SERVICIOS")
    doc.moveDown(0.5)
    doc.text("Configuración de servidores: $20,000.00 MXN")
    doc.text("Licencias y servicios cloud: $30,000.00 MXN")
    doc.moveDown()

    doc.text("CAPACITACIÓN Y SOPORTE")
    doc.moveDown(0.5)
    doc.text("Capacitación de usuarios: $15,000.00 MXN")
    doc.text("Documentación: $5,000.00 MXN")
    doc.moveDown(2)

    doc.fontSize(14).text("TOTAL: $500,000.00 MXN", { underline: true })
    doc.moveDown()

    doc.fontSize(11)
    doc.text("IVA incluido")
    doc.text("Forma de pago: Mensual")
    doc.text("Pago mensual: $41,666.67 MXN")

    doc.end()
    stream.on("finish", resolve)
    stream.on("error", reject)
  })
}

function generateGenericContractPDF(filename: string, title: string) {
  return new Promise<void>((resolve, reject) => {
    const doc = new PDFDocument()
    const stream = createWriteStream(join(docsPath, filename))

    doc.pipe(stream)

    doc.fontSize(20).text(title, { align: "center" })
    doc.moveDown(2)

    doc.fontSize(14).text("DOCUMENTO DE EJEMPLO", { underline: true })
    doc.moveDown()
    doc.fontSize(11)
    doc.text(
      "Este es un documento de ejemplo generado automáticamente para demostración. " +
      "En un entorno de producción, aquí se encontraría el documento real."
    )
    doc.moveDown(2)

    doc.text("Contenido del documento:")
    doc.moveDown()
    doc.text("- Información legal relevante")
    doc.text("- Cláusulas y términos")
    doc.text("- Firmas y validaciones")
    doc.moveDown(2)

    doc.fontSize(10)
    doc.text(`Generado: ${new Date().toLocaleString("es-MX")}`, { align: "center" })

    doc.end()
    stream.on("finish", resolve)
    stream.on("error", reject)
  })
}

async function main() {
  console.log("📄 Generando documentos de ejemplo...")

  try {
    await generateContractPDF()
    console.log("✅ Contrato principal generado")

    await generateTechnicalAnnexPDF()
    console.log("✅ Anexo técnico generado")

    await generateFinancialProposalPDF()
    console.log("✅ Propuesta económica generada")

    // Generar documentos genéricos adicionales
    await generateGenericContractPDF("contrato_servicios_completo.pdf", "CONTRATO DE SERVICIOS")
    await generateGenericContractPDF("contract-techcorp-2025.pdf", "CONTRACT TECHCORP 2025")
    await generateGenericContractPDF("nda-innovasoft.pdf", "NDA INNOVASOFT")
    console.log("✅ Documentos genéricos generados")

    console.log("🎉 Todos los documentos generados exitosamente")
  } catch (error) {
    console.error("❌ Error generando documentos:", error)
    process.exit(1)
  }
}

main()
