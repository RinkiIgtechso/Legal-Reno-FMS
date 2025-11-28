"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Info, FileText, Calendar } from "lucide-react"

interface FieldSource {
  document: string
  page: number
  extractedAt: Date
  confidence: number
}

interface FieldSourceInfoProps {
  fieldName: string
  source?: FieldSource
  value: any
}

export function FieldSourceInfo({ fieldName, source, value }: FieldSourceInfoProps) {
  if (!source) {
    return (
      <div className="flex items-center gap-2">
        <span>{value}</span>
        <Badge variant="outline" className="text-xs">
          Manual
        </Badge>
      </div>
    )
  }

  const documentName = source.document.split('/').pop() || source.document
  const extractedDate = new Date(source.extractedAt).toLocaleDateString('es-MX')
  const confidenceColor = source.confidence >= 0.9 ? 'text-green-600' : 
                         source.confidence >= 0.7 ? 'text-yellow-600' : 'text-red-600'

  return (
    <div className="flex items-center gap-2">
      <span>{value}</span>
      
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
            <Info className="h-3 w-3" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80" align="start">
          <div className="space-y-3">
            <div className="font-medium text-sm">Fuente de Información</div>
            
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Documento:</span>
                <span className="text-muted-foreground">{documentName}</span>
              </div>
              
              <div className="flex items-center gap-2">
                <span className="font-medium">Página:</span>
                <Badge variant="outline">{source.page}</Badge>
              </div>
              
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Extraído:</span>
                <span className="text-muted-foreground">{extractedDate}</span>
              </div>
              
              <div className="flex items-center gap-2">
                <span className="font-medium">Confianza:</span>
                <span className={`font-medium ${confidenceColor}`}>
                  {Math.round(source.confidence * 100)}%
                </span>
              </div>
            </div>
            
            <div className="pt-2 border-t">
              <div className="text-xs text-muted-foreground">
                Campo: <code className="bg-muted px-1 rounded">{fieldName}</code>
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>
      
      <Badge 
        variant="outline" 
        className="text-xs"
        title={`Extraído de ${documentName}, página ${source.page}`}
      >
        IA
      </Badge>
    </div>
  )
}

/**
 * Componente para mostrar estadísticas de fuentes
 */
interface SourceStatisticsProps {
  sources: Record<string, FieldSource>
}

export function SourceStatistics({ sources }: SourceStatisticsProps) {
  const totalFields = Object.keys(sources).length
  const documentsUsed = new Set(Object.values(sources).map(s => s.document)).size
  const averageConfidence = Object.values(sources)
    .reduce((sum, s) => sum + s.confidence, 0) / totalFields

  const documentBreakdown: Record<string, number> = {}
  Object.values(sources).forEach(source => {
    const docName = source.document.split('/').pop() || source.document
    documentBreakdown[docName] = (documentBreakdown[docName] || 0) + 1
  })

  if (totalFields === 0) {
    return (
      <div className="text-sm text-muted-foreground italic">
        No hay información de fuentes disponible
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="font-medium text-sm">Estadísticas de Extracción</div>
      
      <div className="grid grid-cols-3 gap-4 text-sm">
        <div className="text-center">
          <div className="font-bold text-lg">{totalFields}</div>
          <div className="text-muted-foreground">Campos Extraídos</div>
        </div>
        <div className="text-center">
          <div className="font-bold text-lg">{documentsUsed}</div>
          <div className="text-muted-foreground">Documentos Usados</div>
        </div>
        <div className="text-center">
          <div className="font-bold text-lg">{Math.round(averageConfidence * 100)}%</div>
          <div className="text-muted-foreground">Confianza Promedio</div>
        </div>
      </div>
      
      <div className="space-y-2">
        <div className="font-medium text-sm">Campos por Documento:</div>
        {Object.entries(documentBreakdown).map(([doc, count]) => (
          <div key={doc} className="flex justify-between items-center text-sm">
            <span className="text-muted-foreground">{doc}</span>
            <Badge variant="outline">{count} campos</Badge>
          </div>
        ))}
      </div>
    </div>
  )
}
