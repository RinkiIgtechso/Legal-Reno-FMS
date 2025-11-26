"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useState } from "react"
import { Plus, Minus } from "lucide-react"

interface StateData {
  id: string
  name: string
  contracts: number
  coordinates: { x: number; y: number }
}

export default function MexicoGeographicMap() {
  const statesData: StateData[] = [
    { id: "CDMX", name: "Ciudad de México", contracts: 145, coordinates: { x: 450, y: 380 } },
    { id: "JAL", name: "Jalisco", contracts: 98, coordinates: { x: 320, y: 380 } },
    { id: "NL", name: "Nuevo León", contracts: 87, coordinates: { x: 450, y: 280 } },
    { id: "MEX", name: "Estado de México", contracts: 76, coordinates: { x: 460, y: 370 } },
    { id: "PUE", name: "Puebla", contracts: 65, coordinates: { x: 490, y: 400 } },
    { id: "GTO", name: "Guanajuato", contracts: 54, coordinates: { x: 400, y: 360 } },
    { id: "VER", name: "Veracruz", contracts: 48, coordinates: { x: 510, y: 400 } },
    { id: "QRO", name: "Querétaro", contracts: 42, coordinates: { x: 420, y: 360 } },
    { id: "CHIH", name: "Chihuahua", contracts: 38, coordinates: { x: 320, y: 220 } },
    { id: "COAH", name: "Coahuila", contracts: 35, coordinates: { x: 400, y: 260 } },
    { id: "TAMPS", name: "Tamaulipas", contracts: 32, coordinates: { x: 480, y: 300 } },
    { id: "SIN", name: "Sinaloa", contracts: 28, coordinates: { x: 300, y: 300 } },
    { id: "BCN", name: "Baja California", contracts: 25, coordinates: { x: 180, y: 200 } },
    { id: "YUC", name: "Yucatán", contracts: 22, coordinates: { x: 600, y: 380 } },
    { id: "SON", name: "Sonora", contracts: 20, coordinates: { x: 260, y: 240 } },
  ]

  const [hoveredState, setHoveredState] = useState<string | null>(null)
  const [zoom, setZoom] = useState(5)

  const maxContracts = Math.max(...statesData.map((s) => s.contracts))

  const getHeatColor = (contracts: number) => {
    const intensity = contracts / maxContracts
    if (intensity > 0.8) return { color: "rgb(220, 38, 38)", opacity: 0.8 }
    if (intensity > 0.6) return { color: "rgb(249, 115, 22)", opacity: 0.75 }
    if (intensity > 0.4) return { color: "rgb(251, 191, 36)", opacity: 0.7 }
    if (intensity > 0.2) return { color: "rgb(250, 204, 21)", opacity: 0.65 }
    return { color: "rgb(134, 239, 172)", opacity: 0.6 }
  }

  const getHeatRadius = (contracts: number) => {
    const intensity = contracts / maxContracts
    return 50 + intensity * 80
  }

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(prev + 1, 10))
  }

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(prev - 1, 4))
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Contratos por Estado</h3>
        <div className="text-sm text-muted-foreground">
          Total: {statesData.reduce((acc, s) => acc + s.contracts, 0)} contratos
        </div>
      </div>

      <div className="relative w-full h-[500px] bg-gray-100 rounded-lg overflow-hidden border">
        <iframe
          key={zoom}
          src={`https://www.openstreetmap.org/export/embed.html?bbox=-117.1275,14.5388,-86.7105,32.7186&layer=mapnik&marker=23.6345,-102.5528`}
          className="absolute inset-0 w-full h-full border-0"
          title="Mapa de México"
          style={{
            pointerEvents: "none",
            transform: `scale(${1 + (zoom - 5) * 0.2})`,
            transition: "transform 0.3s ease",
          }}
        />

        <svg viewBox="0 0 800 600" className="absolute inset-0 w-full h-full pointer-events-none">
          <defs>
            {statesData.map((state) => {
              const heat = getHeatColor(state.contracts)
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
              r={getHeatRadius(state.contracts)}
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
                    {state.contracts} contratos
                  </text>
                </g>
              )}
            </g>
          ))}
        </svg>

        <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
          <Button size="icon" variant="secondary" onClick={handleZoomIn} disabled={zoom >= 10} className="shadow-lg">
            <Plus className="h-4 w-4" />
          </Button>
          <Button size="icon" variant="secondary" onClick={handleZoomOut} disabled={zoom <= 4} className="shadow-lg">
            <Minus className="h-4 w-4" />
          </Button>
        </div>

        <div className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-sm rounded-lg p-4 shadow-lg border">
          <div className="text-sm font-semibold mb-2">Número de Contratos</div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="w-6 h-3 rounded bg-red-600"></div>
              <span className="text-xs">116+ (Alto)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-3 rounded bg-orange-500"></div>
              <span className="text-xs">87-115</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-3 rounded bg-amber-400"></div>
              <span className="text-xs">58-86</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-3 rounded bg-yellow-300"></div>
              <span className="text-xs">29-57</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-3 rounded bg-green-300"></div>
              <span className="text-xs">1-28 (Bajo)</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t">
        <h4 className="text-sm font-semibold mb-3">Estados con más contratos</h4>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {statesData.slice(0, 5).map((state, index) => (
            <div key={state.id} className="text-center">
              <div className="text-2xl font-bold text-primary">{state.contracts}</div>
              <div className="text-xs text-muted-foreground">{state.name}</div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
}
