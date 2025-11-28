"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Upload, FileText, CheckCircle, XCircle, Loader2, Trash2, Eye } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface ExtractedFile {
  id: string
  file: File
  status: "pending" | "processing" | "completed" | "error"
  progress: number
  data?: any
  error?: string
  completeness?: number
  fieldsExtracted?: number
}

interface MultiFileUploadExtractorProps {
  onDataExtracted: (combinedData: any, files: ExtractedFile[]) => void
  onFilesChange?: (files: ExtractedFile[]) => void
}

export function MultiFileUploadExtractor({ onDataExtracted, onFilesChange }: MultiFileUploadExtractorProps) {
  const [files, setFiles] = useState<ExtractedFile[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const { toast } = useToast()

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || [])
    
    if (selectedFiles.length === 0) return

    const newFiles: ExtractedFile[] = selectedFiles.map(file => ({
      id: `${file.name}-${Date.now()}-${Math.random()}`,
      file,
      status: "pending",
      progress: 0
    }))

    setFiles(prev => [...prev, ...newFiles])
    
    toast({
      title: "Archivos agregados",
      description: `${selectedFiles.length} archivo(s) listo(s) para procesar`,
    })
  }

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id))
  }

  const processFiles = async () => {
    if (files.length === 0) {
      toast({
        title: "Sin archivos",
        description: "Agrega al menos un archivo para procesar",
        variant: "destructive"
      })
      return
    }

    setIsProcessing(true)

    // Procesar archivos secuencialmente
    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      
      if (file.status === "completed") continue

      // Actualizar estado a processing
      setFiles(prev => prev.map(f => 
        f.id === file.id ? { ...f, status: "processing" as const, progress: 10 } : f
      ))

      try {
        // Extraer datos del archivo
        const formData = new FormData()
        formData.append("file", file.file)

        const response = await fetch("/api/tenders/extract", {
          method: "POST",
          body: formData
        })

        if (!response.ok) {
          throw new Error("Error al extraer datos")
        }

        const result = await response.json()

        // Contar campos extraídos (no vacíos)
        const fieldsExtracted = result.data ? Object.keys(result.data).filter(key => {
          const value = result.data[key]
          if (value === null || value === undefined || value === "") return false
          if (Array.isArray(value) && value.length === 0) return false
          if (typeof value === 'object' && Object.keys(value).length === 0) return false
          return true
        }).length : 0

        console.log(`✅ Archivo ${file.file.name} procesado:`, {
          fieldsExtracted,
          data: result.data
        })

        // Actualizar con datos extraídos
        setFiles(prev => prev.map(f => 
          f.id === file.id ? {
            ...f,
            status: "completed" as const,
            progress: 100,
            data: result.data,
            completeness: result.completeness?.percentage || 0,
            fieldsExtracted
          } : f
        ))

        toast({
          title: "Archivo procesado",
          description: `${file.file.name} - ${fieldsExtracted} campos extraídos`,
        })

      } catch (error) {
        console.error(`Error procesando ${file.file.name}:`, error)
        
        setFiles(prev => prev.map(f => 
          f.id === file.id ? {
            ...f,
            status: "error" as const,
            progress: 0,
            error: error instanceof Error ? error.message : "Error desconocido"
          } : f
        ))

        toast({
          title: "Error",
          description: `No se pudo procesar ${file.file.name}`,
          variant: "destructive"
        })
      }
    }

    setIsProcessing(false)

    // Obtener el estado actualizado de files después del procesamiento
    setFiles(currentFiles => {
      // Combinar datos de todos los archivos completados
      const completedFiles = currentFiles.filter(f => f.status === "completed" && f.data)
      
      console.log("📊 Archivos completados:", completedFiles.length)
      console.log("📦 Datos a combinar:", completedFiles.map(f => f.data))
      
      if (completedFiles.length > 0) {
        const combinedData = combineExtractedData(completedFiles.map(f => f.data))
        
        console.log("🔄 Datos combinados:", combinedData)
        console.log("📤 Llamando onDataExtracted...")
        
        onDataExtracted(combinedData, currentFiles)
        
        toast({
          title: "Extracción completada",
          description: `Datos combinados de ${completedFiles.length} archivo(s)`,
        })
      }
      
      return currentFiles
    })
  }

  const combineExtractedData = (dataArray: any[]): any => {
    const combined: any = {}

    dataArray.forEach(data => {
      Object.entries(data).forEach(([key, value]) => {
        if (value === null || value === undefined || value === "") return

        // Si el campo ya existe, decidir cómo combinar
        if (combined[key]) {
          // Arrays: combinar sin duplicados
          if (Array.isArray(value) && Array.isArray(combined[key])) {
            const newItems = value.filter(item => !combined[key].includes(item))
            combined[key] = [...combined[key], ...newItems]
          }
          // Strings: mantener el más largo
          else if (typeof value === "string" && typeof combined[key] === "string") {
            if (value.length > combined[key].length) {
              combined[key] = value
            }
          }
          // Números: mantener el mayor (o podrías sumar, promediar, etc.)
          else if (typeof value === "number" && typeof combined[key] === "number") {
            combined[key] = Math.max(value, combined[key])
          }
          // Otros: mantener el primero
        } else {
          combined[key] = value
        }
      })
    })

    return combined
  }

  const getStatusIcon = (status: ExtractedFile["status"]) => {
    switch (status) {
      case "pending":
        return <FileText className="h-4 w-4 text-gray-400" />
      case "processing":
        return <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "error":
        return <XCircle className="h-4 w-4 text-red-500" />
    }
  }

  const getStatusBadge = (status: ExtractedFile["status"]) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline">Pendiente</Badge>
      case "processing":
        return <Badge variant="secondary">Procesando...</Badge>
      case "completed":
        return <Badge variant="default" className="bg-green-500">Completado</Badge>
      case "error":
        return <Badge variant="destructive">Error</Badge>
    }
  }

  const totalFiles = files.length
  const completedFiles = files.filter(f => f.status === "completed").length
  const errorFiles = files.filter(f => f.status === "error").length
  const overallProgress = totalFiles > 0 ? (completedFiles / totalFiles) * 100 : 0

  return (
    <div className="space-y-4">
      {/* Área de carga */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Cargar Documentos
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={() => document.getElementById("multi-file-input")?.click()}
              disabled={isProcessing}
            >
              <Upload className="h-4 w-4 mr-2" />
              Seleccionar Archivos
            </Button>
            
            <input
              id="multi-file-input"
              type="file"
              accept=".pdf"
              multiple
              onChange={handleFileSelect}
              className="hidden"
            />

            {files.length > 0 && (
              <Button
                onClick={processFiles}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Procesando...
                  </>
                ) : (
                  <>
                    <FileText className="h-4 w-4 mr-2" />
                    Procesar {files.length} Archivo(s)
                  </>
                )}
              </Button>
            )}
          </div>

          {files.length > 0 && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Progreso general</span>
                <span>{completedFiles}/{totalFiles} completados</span>
              </div>
              <Progress value={overallProgress} className="w-full" />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Lista de archivos */}
      {files.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Archivos ({files.length})</span>
              <div className="flex gap-2 text-sm font-normal">
                <Badge variant="default" className="bg-green-500">{completedFiles} OK</Badge>
                {errorFiles > 0 && <Badge variant="destructive">{errorFiles} Error</Badge>}
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[400px] pr-4">
              <div className="space-y-3">
                {files.map(file => (
                  <div
                    key={file.id}
                    className="flex items-center gap-3 p-3 border rounded-lg"
                  >
                    {getStatusIcon(file.status)}
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium truncate">{file.file.name}</p>
                        {getStatusBadge(file.status)}
                      </div>
                      
                      <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                        <span>{(file.file.size / 1024 / 1024).toFixed(2)} MB</span>
                        {file.fieldsExtracted !== undefined && (
                          <span>{file.fieldsExtracted} campos</span>
                        )}
                        {file.completeness !== undefined && (
                          <span>{file.completeness}% completo</span>
                        )}
                      </div>

                      {file.status === "processing" && (
                        <Progress value={file.progress} className="w-full mt-2" />
                      )}

                      {file.error && (
                        <p className="text-sm text-red-600 mt-1">{file.error}</p>
                      )}
                    </div>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFile(file.id)}
                      disabled={isProcessing}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
