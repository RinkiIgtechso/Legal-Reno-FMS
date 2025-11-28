"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { useToast } from "@/hooks/use-toast"
import { Play, Square, RefreshCw, FileText, CheckCircle, XCircle, Clock } from "lucide-react"

interface BatchResult {
  tenderId: string
  status: "success" | "error" | "skipped"
  fieldsUpdated?: number
  error?: string
  completeness?: number
}

interface BatchSummary {
  totalRequested: number
  totalProcessed: number
  totalFailed: number
  totalSkipped: number
  averageCompleteness: number
  processingTime: number
}

export default function BatchProcessingPage() {
  const [isProcessing, setIsProcessing] = useState(false)
  const [mode, setMode] = useState<"missing-fields" | "full-reprocess" | "auto-detect">("auto-detect")
  const [maxConcurrent, setMaxConcurrent] = useState(5)
  const [tenderIds, setTenderIds] = useState("")
  const [results, setResults] = useState<BatchResult[]>([])
  const [summary, setSummary] = useState<BatchSummary | null>(null)
  const [progress, setProgress] = useState(0)
  const { toast } = useToast()

  const handleStartProcessing = async () => {
    if (isProcessing) return

    setIsProcessing(true)
    setResults([])
    setSummary(null)
    setProgress(0)

    try {
      const tenderIdArray = tenderIds
        .split('\n')
        .map(id => id.trim())
        .filter(id => id.length > 0)

      const response = await fetch('/api/tenders/batch-process', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tenderIds: tenderIdArray.length > 0 ? tenderIdArray : undefined,
          mode,
          maxConcurrent,
        }),
      })

      const data = await response.json()

      if (data.success) {
        setResults(data.results || [])
        setSummary(data.summary)
        setProgress(100)
        
        toast({
          title: "Procesamiento Completado",
          description: `${data.processed} licitaciones procesadas exitosamente`,
        })
      } else {
        toast({
          title: "Error",
          description: data.error || "Error en el procesamiento",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error('Error:', error)
      toast({
        title: "Error",
        description: "Error de conexión",
        variant: "destructive",
      })
    } finally {
      setIsProcessing(false)
    }
  }

  const handleStopProcessing = () => {
    setIsProcessing(false)
    toast({
      title: "Procesamiento Detenido",
      description: "El procesamiento ha sido cancelado",
      variant: "destructive",
    })
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "error":
        return <XCircle className="h-4 w-4 text-red-500" />
      case "skipped":
        return <Clock className="h-4 w-4 text-yellow-500" />
      default:
        return <FileText className="h-4 w-4" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "success":
        return <Badge variant="default" className="bg-green-500">Éxito</Badge>
      case "error":
        return <Badge variant="destructive">Error</Badge>
      case "skipped":
        return <Badge variant="secondary">Omitido</Badge>
      default:
        return <Badge variant="outline">Desconocido</Badge>
    }
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Procesamiento Batch</h1>
          <p className="text-muted-foreground">
            Procesa múltiples licitaciones automáticamente
          </p>
        </div>
      </div>

      {/* Configuración */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RefreshCw className="h-5 w-5" />
            Configuración de Procesamiento
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="mode">Modo de Procesamiento</Label>
              <Select value={mode} onValueChange={(value: any) => setMode(value)}>
                <SelectTrigger id="mode">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="auto-detect">Auto-detectar (Recomendado)</SelectItem>
                  <SelectItem value="missing-fields">Solo Campos Faltantes</SelectItem>
                  <SelectItem value="full-reprocess">Reprocesar Completo</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {mode === "auto-detect" && "Procesa licitaciones pendientes o incompletas"}
                {mode === "missing-fields" && "Solo licitaciones con campos faltantes"}
                {mode === "full-reprocess" && "Reprocesa todas las licitaciones"}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="concurrent">Procesamiento Concurrente</Label>
              <Input
                id="concurrent"
                type="number"
                min="1"
                max="10"
                value={maxConcurrent}
                onChange={(e) => setMaxConcurrent(parseInt(e.target.value) || 5)}
              />
              <p className="text-xs text-muted-foreground">
                Número de licitaciones a procesar simultáneamente
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="tenderIds">IDs de Licitaciones (Opcional)</Label>
            <Textarea
              id="tenderIds"
              placeholder="Ingresa los IDs de licitaciones, uno por línea.&#10;Deja vacío para auto-detectar."
              rows={4}
              value={tenderIds}
              onChange={(e) => setTenderIds(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Si está vacío, se auto-detectarán las licitaciones según el modo seleccionado
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={handleStartProcessing}
              disabled={isProcessing}
              className="flex items-center gap-2"
            >
              <Play className="h-4 w-4" />
              {isProcessing ? "Procesando..." : "Iniciar Procesamiento"}
            </Button>
            
            {isProcessing && (
              <Button
                onClick={handleStopProcessing}
                variant="destructive"
                className="flex items-center gap-2"
              >
                <Square className="h-4 w-4" />
                Detener
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Progreso */}
      {isProcessing && (
        <Card>
          <CardHeader>
            <CardTitle>Progreso</CardTitle>
          </CardHeader>
          <CardContent>
            <Progress value={progress} className="w-full" />
            <p className="text-sm text-muted-foreground mt-2">
              Procesando licitaciones...
            </p>
          </CardContent>
        </Card>
      )}

      {/* Resumen */}
      {summary && (
        <Card>
          <CardHeader>
            <CardTitle>Resumen de Procesamiento</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{summary.totalProcessed}</div>
                <div className="text-sm text-muted-foreground">Procesadas</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">{summary.totalFailed}</div>
                <div className="text-sm text-muted-foreground">Fallidas</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600">{summary.totalSkipped}</div>
                <div className="text-sm text-muted-foreground">Omitidas</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{summary.averageCompleteness}%</div>
                <div className="text-sm text-muted-foreground">Completitud Promedio</div>
              </div>
            </div>
            <div className="mt-4 text-center">
              <p className="text-sm text-muted-foreground">
                Tiempo total: {Math.round(summary.processingTime / 1000)}s
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Resultados */}
      {results.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Resultados Detallados</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {results.map((result, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    {getStatusIcon(result.status)}
                    <div>
                      <div className="font-medium">{result.tenderId}</div>
                      {result.error && (
                        <div className="text-sm text-red-600">{result.error}</div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {result.fieldsUpdated !== undefined && (
                      <Badge variant="outline">
                        {result.fieldsUpdated} campos
                      </Badge>
                    )}
                    {result.completeness !== undefined && (
                      <Badge variant="outline">
                        {result.completeness}% completo
                      </Badge>
                    )}
                    {getStatusBadge(result.status)}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
