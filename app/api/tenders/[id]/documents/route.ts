import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getCollection } from "@/lib/db"
import { Tender } from "@/lib/db/schema"
import { ObjectId } from "mongodb"
import { writeFile } from "fs/promises"
import { join } from "path"

// GET - Obtener documentos de una licitación
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const session = await auth()
    if (!session?.user?.email) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const tenders = await getCollection<Tender>("tenders")

    const tender = await tenders.findOne({
      _id: new ObjectId(id),
    })

    if (!tender) {
      return NextResponse.json(
        { error: "Licitación no encontrada" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      documents: tender.documents || [],
    })
  } catch (error: any) {
    console.error("Error fetching documents:", error)
    return NextResponse.json(
      { error: "Error al obtener documentos", details: error.message },
      { status: 500 }
    )
  }
}

// POST - Subir un nuevo documento y extraer campos faltantes
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const session = await auth()
    if (!session?.user?.email) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get("file") as File
    const type = formData.get("type") as string

    if (!file) {
      return NextResponse.json(
        { error: "No se proporcionó archivo" },
        { status: 400 }
      )
    }

    // Generar nombre único para el archivo
    const timestamp = Date.now()
    const sanitizedFileName = file.name
      .replace(/[^a-zA-Z0-9.-]/g, "_")
      .replace(/_{2,}/g, "_")
    const uniqueFileName = `${timestamp}_${sanitizedFileName}`

    // Guardar el archivo en public/documents
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const filePath = join(process.cwd(), "public", "documents", uniqueFileName)

    await writeFile(filePath, buffer)
    console.log("✅ Archivo guardado:", uniqueFileName)

    // Agregar documento a la base de datos
    const tenders = await getCollection<Tender>("tenders")

    const document = {
      name: file.name,
      type: type || "general",
      url: `/documents/${uniqueFileName}`,
      uploadedAt: new Date(),
      uploadedBy: session.user.email,
      status: "pending" as const,
    }

    const result = await tenders.updateOne(
      { _id: new ObjectId(id) },
      {
        $push: { documents: document },
        $set: { updatedAt: new Date() },
      }
    )

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: "Licitación no encontrada" },
        { status: 404 }
      )
    }

    // Si es un PDF, intentar extraer campos faltantes
    let extractedData = null
    let fieldsUpdated = 0
    
    if (file.type === "application/pdf") {
      try {
        console.log("📄 Detectado PDF, intentando extraer campos faltantes...")
        
        // Obtener la licitación actual
        const currentTender = await tenders.findOne({ _id: new ObjectId(id) })
        
        if (currentTender) {
          // Crear FormData para enviar al endpoint de extracción
          const extractFormData = new FormData()
          extractFormData.append("file", file)
          extractFormData.append("tenderId", id)
          
          // Llamar al endpoint de extracción
          const extractResponse = await fetch(`${request.url.split('/api')[0]}/api/tenders/extract-missing`, {
            method: "POST",
            body: extractFormData,
          })
          
          if (extractResponse.ok) {
            const extractResult = await extractResponse.json()
            
            if (extractResult.success && extractResult.fieldsUpdated > 0) {
              extractedData = extractResult.data
              fieldsUpdated = extractResult.fieldsUpdated
              
              console.log(`✅ Campos actualizados: ${fieldsUpdated}`)
            }
          }
        }
      } catch (extractError) {
        console.error("⚠️ Error al extraer campos (no crítico):", extractError)
        // No fallar la subida del documento si la extracción falla
      }
    }

    return NextResponse.json({
      success: true,
      document,
      message: "Documento subido exitosamente",
      extractedData,
      fieldsUpdated,
    })
  } catch (error: any) {
    console.error("Error uploading document:", error)
    return NextResponse.json(
      { error: "Error al subir documento", details: error.message },
      { status: 500 }
    )
  }
}

// DELETE - Eliminar un documento
export async function DELETE(request: Request) {
  try {
    const session = await auth()
    if (!session?.user?.email) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const tenderId = searchParams.get("tenderId")
    const documentUrl = searchParams.get("documentUrl")

    if (!tenderId || !documentUrl) {
      return NextResponse.json(
        { error: "Parámetros faltantes" },
        { status: 400 }
      )
    }

    const tenders = await getCollection<Tender>("tenders")

    const result = await tenders.updateOne(
      { _id: new ObjectId(tenderId) },
      {
        $pull: { documents: { url: documentUrl } },
        $set: { updatedAt: new Date() },
      }
    )

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: "Licitación no encontrada" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: "Documento eliminado exitosamente",
    })
  } catch (error: any) {
    console.error("Error deleting document:", error)
    return NextResponse.json(
      { error: "Error al eliminar documento", details: error.message },
      { status: 500 }
    )
  }
}

// PATCH - Actualizar estado de un documento
export async function PATCH(request: Request) {
  try {
    const session = await auth()
    if (!session?.user?.email) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const { tenderId, documentUrl, status } = body

    if (!tenderId || !documentUrl || !status) {
      return NextResponse.json(
        { error: "Parámetros faltantes" },
        { status: 400 }
      )
    }

    const tenders = await getCollection<Tender>("tenders")

    const result = await tenders.updateOne(
      {
        _id: new ObjectId(tenderId),
        "documents.url": documentUrl,
      },
      {
        $set: {
          "documents.$.status": status,
          updatedAt: new Date(),
        },
      }
    )

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: "Licitación o documento no encontrado" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: "Estado del documento actualizado",
    })
  } catch (error: any) {
    console.error("Error updating document status:", error)
    return NextResponse.json(
      { error: "Error al actualizar estado", details: error.message },
      { status: 500 }
    )
  }
}
