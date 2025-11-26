import { NextRequest, NextResponse } from "next/server"
import { readFile } from "fs/promises"
import { join } from "path"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await params
    const filePath = join(process.cwd(), "public", "documents", filename)
    
    console.log("Attempting to read file:", filePath)
    console.log("Filename:", filename)
    console.log("Working directory:", process.cwd())

    const fileBuffer = await readFile(filePath)
    
    // Determinar el tipo de contenido basado en la extensión
    const ext = filename.split(".").pop()?.toLowerCase()
    let contentType = "application/octet-stream"
    
    if (ext === "pdf") contentType = "application/pdf"
    else if (ext === "xlsx" || ext === "xls") contentType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    else if (ext === "docx") contentType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    else if (ext === "doc") contentType = "application/msword"

    return new NextResponse(fileBuffer, {
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `inline; filename="${filename}"`,
      },
    })
  } catch (error) {
    console.error("Error serving document:", error)
    return NextResponse.json(
      { error: "Documento no encontrado" },
      { status: 404 }
    )
  }
}
