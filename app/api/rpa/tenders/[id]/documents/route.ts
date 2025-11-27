import { NextRequest, NextResponse } from "next/server"
import { validateApiKey, hasPermission, checkRateLimit } from "@/lib/api-auth"
import { getDb } from "@/lib/db"
import { Tender } from "@/lib/db/schema"
import { ObjectId } from "mongodb"
import { writeFile, mkdir } from "fs/promises"
import { join } from "path"
import { existsSync } from "fs"

// POST - Subir documentos a una licitación
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Validar API Key
    const authResult = await validateApiKey(request)
    if (!authResult.valid || !authResult.keyData) {
      return NextResponse.json(
        { error: authResult.error || "No autorizado" },
        { status: 401 }
      )
    }

    // Verificar permisos
    if (!hasPermission(authResult.keyData, "tenders:update")) {
      return NextResponse.json(
        { error: "Sin permisos para actualizar licitaciones" },
        { status: 403 }
      )
    }

    // Rate limiting
    const rateLimit = checkRateLimit(authResult.keyData.key + ":upload", 50, 60000)
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Límite de uploads excedido. Intenta en 1 minuto." },
        { status: 429 }
      )
    }

    // Validar ID
    if (!ObjectId.isValid(params.id)) {
      return NextResponse.json(
        { error: "ID de licitación inválido" },
        { status: 400 }
      )
    }

    const db = await getDb()
    const tenders = db.collection<Tender>("tenders")

    // Verificar que la licitación existe
    const tender = await tenders.findOne({ _id: new ObjectId(params.id) })
    if (!tender) {
      return NextResponse.json(
        { error: "Licitación no encontrada" },
        { status: 404 }
      )
    }

    // Obtener FormData
    const formData = await request.formData()
    const files = formData.getAll("files") as File[]
    const documentType = formData.get("type") as string || "general"
    const documentName = formData.get("name") as string
    const uploadedBy = formData.get("uploadedBy") as string || "RPA System"

    if (files.length === 0) {
      return NextResponse.json(
        { error: "No se proporcionaron archivos" },
        { status: 400 }
      )
    }

    // Límite de archivos por request
    if (files.length > 10) {
      return NextResponse.json(
        { error: "Máximo 10 archivos por request" },
        { status: 400 }
      )
    }

    const uploadedDocuments = []
    const errors = []

    // Crear directorio si no existe
    const uploadDir = join(process.cwd(), "public", "uploads", "tenders", params.id)
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true })
    }

    // Procesar cada archivo
    for (let i = 0; i < files.length; i++) {
      const file = files[i]

      try {
        // Validar tamaño (máximo 50MB)
        if (file.size > 50 * 1024 * 1024) {
          errors.push({
            file: file.name,
            error: "Archivo excede 50MB"
          })
          continue
        }

        // Validar tipo de archivo
        const allowedTypes = [
          "application/pdf",
          "application/msword",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          "application/vnd.ms-excel",
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "image/jpeg",
          "image/png",
          "image/jpg"
        ]

        if (!allowedTypes.includes(file.type)) {
          errors.push({
            file: file.name,
            error: "Tipo de archivo no permitido"
          })
          continue
        }

        // Generar nombre único
        const timestamp = Date.now()
        const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_")
        const fileName = `${timestamp}_${sanitizedName}`
        const filePath = join(uploadDir, fileName)

        // Guardar archivo
        const bytes = await file.arrayBuffer()
        const buffer = Buffer.from(bytes)
        await writeFile(filePath, buffer)

        // URL pública del archivo
        const fileUrl = `/uploads/tenders/${params.id}/${fileName}`

        // Crear objeto de documento
        const document = {
          name: documentName || file.name,
          type: documentType,
          url: fileUrl,
          uploadedAt: new Date(),
          uploadedBy: uploadedBy,
          status: "pending" as const,
          size: file.size,
          mimeType: file.type
        }

        uploadedDocuments.push(document)
      } catch (error: any) {
        errors.push({
          file: file.name,
          error: error.message
        })
      }
    }

    // Actualizar licitación con los documentos
    if (uploadedDocuments.length > 0) {
      await tenders.updateOne(
        { _id: new ObjectId(params.id) },
        {
          $push: { documents: { $each: uploadedDocuments } } as any,
          $set: { updatedAt: new Date() }
        }
      )
    }

    return NextResponse.json({
      success: true,
      message: `${uploadedDocuments.length} documento(s) subido(s) exitosamente`,
      uploaded: uploadedDocuments.length,
      failed: errors.length,
      documents: uploadedDocuments.map(doc => ({
        name: doc.name,
        type: doc.type,
        url: doc.url,
        size: doc.size
      })),
      errors: errors.length > 0 ? errors : undefined
    }, { status: 201 })
  } catch (error: any) {
    console.error("Error uploading documents from RPA:", error)
    return NextResponse.json(
      { 
        error: "Error al subir documentos",
        details: error.message 
      },
      { status: 500 }
    )
  }
}

// GET - Obtener documentos de una licitación
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Validar API Key
    const authResult = await validateApiKey(request)
    if (!authResult.valid || !authResult.keyData) {
      return NextResponse.json(
        { error: authResult.error || "No autorizado" },
        { status: 401 }
      )
    }

    // Verificar permisos
    if (!hasPermission(authResult.keyData, "tenders:read")) {
      return NextResponse.json(
        { error: "Sin permisos para leer licitaciones" },
        { status: 403 }
      )
    }

    // Validar ID
    if (!ObjectId.isValid(params.id)) {
      return NextResponse.json(
        { error: "ID de licitación inválido" },
        { status: 400 }
      )
    }

    const db = await getDb()
    const tenders = db.collection<Tender>("tenders")

    // Obtener licitación
    const tender = await tenders.findOne({ _id: new ObjectId(params.id) })
    if (!tender) {
      return NextResponse.json(
        { error: "Licitación no encontrada" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      tenderId: params.id,
      count: tender.documents?.length || 0,
      documents: tender.documents || []
    })
  } catch (error: any) {
    console.error("Error fetching documents from RPA:", error)
    return NextResponse.json(
      { error: "Error al obtener documentos" },
      { status: 500 }
    )
  }
}
