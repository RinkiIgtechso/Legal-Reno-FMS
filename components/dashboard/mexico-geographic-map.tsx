"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useState, useEffect } from "react"
import { Loader2 } from "lucide-react"

interface StateData {
  id: string
  name: string
  tenders: number
  totalAmount?: number
  coordinates: { x: number; y: number }
}

interface MapConfig {
  bbox: string
  marker: string
  zoom: number
}

export default function MexicoGeographicMap() {
  const [statesData, setStatesData] = useState<StateData[]>([])
  const [loading, setLoading] = useState(true)
  const [hoveredState, setHoveredState] = useState<string | null>(null)
  const [zoom, setZoom] = useState(5)
  const [mapConfig, setMapConfig] = useState<MapConfig>({
    bbox: "-117.1275,14.5388,-86.7105,32.7186",
    marker: "23.6345,-102.5528",
    zoom: 5
  })
  const [countryName, setCountryName] = useState("México")

  useEffect(() => {
    fetchGeolocation()
    fetchTendersByState()
  }, [])

  const fetchGeolocation = async () => {
    try {
      const response = await fetch("/api/geolocation")
      if (response.ok) {
        const data = await response.json()
        setMapConfig(data.mapConfig)
        setCountryName(data.countryName)
        setZoom(data.mapConfig.zoom)
      }
    } catch (error) {
      console.error("Error fetching geolocation:", error)
    }
  }

  const fetchTendersByState = async () => {
    try {
      const response = await fetch("/api/analytics/tenders-by-state")
      if (response.ok) {
        const data = await response.json()
        setStatesData(data.states)
      }
    } catch (error) {
      console.error("Error fetching tenders by state:", error)
    } finally {
      setLoading(false)
    }
  }

  const maxTenders = Math.max(...statesData.map((s) => s.tenders), 1)

  const getHeatColor = (tenders: number) => {
    const intensity = tenders / maxTenders
    if (intensity > 0.8) return { color: "rgb(220, 38, 38)", opacity: 0.8 }
    if (intensity > 0.6) return { color: "rgb(249, 115, 22)", opacity: 0.75 }
    if (intensity > 0.4) return { color: "rgb(251, 191, 36)", opacity: 0.7 }
    if (intensity > 0.2) return { color: "rgb(250, 204, 21)", opacity: 0.65 }
    return { color: "rgb(134, 239, 172)", opacity: 0.6 }
  }

  const getHeatRadius = (tenders: number) => {
    const intensity = tenders / maxTenders
    return 30 + intensity * 40 // Radio más pequeño: de 30 a 70 (antes era 50 a 130)
  }



  if (loading) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center h-[500px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Card>
    )
  }

  if (statesData.length === 0) {
    return (
      <Card className="p-6">
        <div className="flex flex-col items-center justify-center h-[500px] text-center">
          <p className="text-muted-foreground mb-2">No hay datos de licitaciones por estado</p>
          <p className="text-sm text-muted-foreground">
            Las licitaciones deben tener asignado un estado para aparecer en el mapa
          </p>
        </div>
      </Card>
    )
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold">Licitaciones por Estado</h3>
          <p className="text-xs text-muted-foreground mt-1">Visualización para {countryName}</p>
        </div>
        <div className="text-sm text-muted-foreground">
          Total: {statesData.reduce((acc, s) => acc + s.tenders, 0)} licitaciones
        </div>
      </div>

      <div className="relative w-full h-[500px] bg-gray-100 rounded-lg overflow-hidden border">
        <iframe
          key={`${zoom}-${mapConfig.bbox}`}
          src={`https://www.openstreetmap.org/export/embed.html?bbox=${mapConfig.bbox}&layer=mapnik&marker=${mapConfig.marker}`}
          className="absolute inset-0 w-full h-full border-0"
          title={`Mapa de ${countryName}`}
          style={{
            pointerEvents: "auto",
            transform: `scale(${1 + (zoom - mapConfig.zoom) * 0.2})`,
            transition: "transform 0.3s ease",
          }}
        />

        <svg viewBox="0 0 800 600" className="absolute inset-0 w-full h-full pointer-events-none">
          <defs>
            {statesData.map((state) => {
              const heat = getHeatColor(state.tenders)
              return (
                <radialGradient key={`gradient-${state.id}`} id={`heat-${state.id}`}>
                  <stop offset="0%" stopColor={heat.color} stopOpacity={heat.opacity} />
                  <stop offset="50%" stopColor={heat.color} stopOpacity={heat.opacity * 0.6} />
                  <stop offset="100%" stopColor={heat.color} stopOpacity="0" />
                </radialGradient>
              )
            })}
          </defs>

          {statesData.map((state) => (
            <circle
              key={`heat-${state.id}`}
              cx={state.coordinates.x}
              cy={state.coordinates.y}
              r={getHeatRadius(state.tenders)}
              fill={`url(#heat-${state.id})`}
              className="transition-all duration-300"
              style={{
                filter: hoveredState === state.id ? "brightness(1.3)" : "none",
                mixBlendMode: "multiply",
              }}
            />
          ))}
        </svg>

        <svg viewBox="0 0 800 600" className="absolute inset-0 w-full h-full">
          {statesData.map((state) => (
            <g
              key={state.id}
              onMouseEnter={() => setHoveredState(state.id)}
              onMouseLeave={() => setHoveredState(null)}
              className="cursor-pointer"
            >
              <circle
                cx={state.coordinates.x}
                cy={state.coordinates.y}
                r="5"
                className="fill-white stroke-gray-900 stroke-2 drop-shadow-lg"
              />

              {hoveredState === state.id && (
                <g>
                  <rect
                    x={state.coordinates.x + 10}
                    y={state.coordinates.y - 25}
                    width="140"
                    height="40"
                    rx="4"
                    className="fill-gray-900/95 drop-shadow-xl"
                  />
                  <text
                    x={state.coordinates.x + 18}
                    y={state.coordinates.y - 12}
                    className="fill-white text-xs font-semibold"
                  >
                    {state.name}
                  </text>
                  <text x={state.coordinates.x + 18} y={state.coordinates.y - 0} className="fill-white text-xs">
                    {state.tenders} licitaciones
                  </text>
                </g>
              )}
            </g>
          ))}
        </svg>

        <div className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-sm rounded-lg p-4 shadow-lg border">
          <div className="text-sm font-semibold mb-2">Número de Licitaciones</div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="w-6 h-3 rounded bg-red-600"></div>
              <span className="text-xs">Alto</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-3 rounded bg-orange-500"></div>
              <span className="text-xs">Medio-Alto</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-3 rounded bg-amber-400"></div>
              <span className="text-xs">Medio</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-3 rounded bg-yellow-300"></div>
              <span className="text-xs">Medio-Bajo</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-3 rounded bg-green-300"></div>
              <span className="text-xs">Bajo</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t">
        <h4 className="text-sm font-semibold mb-3">Estados con más licitaciones</h4>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {statesData.slice(0, 5).map((state, index) => (
            <div key={state.id} className="text-center">
              <div className="text-2xl font-bold text-primary">{state.tenders}</div>
              <div className="text-xs text-muted-foreground">{state.name}</div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
}
