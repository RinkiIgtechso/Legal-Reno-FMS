"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useLanguage } from "@/lib/i18n/language-context"

// Datos de contratos por estado (mock data)
const contractsByState = {
  "Ciudad de México": 45,
  Jalisco: 32,
  "Nuevo León": 38,
  "Estado de México": 28,
  Puebla: 15,
  Guanajuato: 12,
  Veracruz: 18,
  Querétaro: 22,
  Yucatán: 8,
  Chihuahua: 14,
  Coahuila: 16,
  Sonora: 10,
  Tamaulipas: 11,
  "Baja California": 19,
  Sinaloa: 9,
  Michoacán: 7,
  Oaxaca: 6,
  Chiapas: 5,
  Guerrero: 4,
  Morelos: 13,
  Aguascalientes: 8,
  "San Luis Potosí": 10,
  Zacatecas: 6,
  Durango: 5,
  Hidalgo: 11,
  Tlaxcala: 7,
  Tabasco: 8,
  Campeche: 4,
  "Quintana Roo": 12,
  Nayarit: 5,
  Colima: 6,
  "Baja California Sur": 7,
}

const getHeatColor = (value: number) => {
  if (value >= 40) return "fill-red-600 hover:fill-red-700"
  if (value >= 30) return "fill-orange-500 hover:fill-orange-600"
  if (value >= 20) return "fill-yellow-500 hover:fill-yellow-600"
  if (value >= 10) return "fill-green-400 hover:fill-green-500"
  return "fill-green-200 hover:fill-green-300"
}

export function MexicoHeatmap() {
  const { t } = useLanguage()

  const maxContracts = Math.max(...Object.values(contractsByState))
  const totalContracts = Object.values(contractsByState).reduce((a, b) => a + b, 0)

  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle>{t("contractsByStatus")}</CardTitle>
        <p className="text-sm text-muted-foreground">Distribución de {totalContracts} contratos activos por estado</p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Leyenda */}
          <div className="flex items-center justify-end gap-4 text-xs">
            <span className="text-muted-foreground">Menos contratos</span>
            <div className="flex gap-1">
              <div className="w-6 h-4 bg-green-200 rounded" />
              <div className="w-6 h-4 bg-green-400 rounded" />
              <div className="w-6 h-4 bg-yellow-500 rounded" />
              <div className="w-6 h-4 bg-orange-500 rounded" />
              <div className="w-6 h-4 bg-red-600 rounded" />
            </div>
            <span className="text-muted-foreground">Más contratos</span>
          </div>

          {/* Grid de estados */}
          <div className="grid grid-cols-4 gap-3">
            {Object.entries(contractsByState)
              .sort((a, b) => b[1] - a[1])
              .map(([state, count]) => (
                <div
                  key={state}
                  className={`p-3 rounded-lg border border-border transition-all cursor-pointer ${getHeatColor(count).replace("fill-", "bg-").replace("hover:fill-", "hover:bg-")}`}
                  title={`${state}: ${count} contratos`}
                >
                  <div className="text-white">
                    <p className="text-xs font-medium truncate">{state}</p>
                    <p className="text-lg font-bold">{count}</p>
                    <p className="text-xs opacity-90">{((count / totalContracts) * 100).toFixed(1)}%</p>
                  </div>
                </div>
              ))}
          </div>

          {/* Top 5 estados */}
          <div className="pt-4 border-t border-border">
            <h4 className="text-sm font-medium mb-3">Top 5 Estados con más contratos</h4>
            <div className="space-y-2">
              {Object.entries(contractsByState)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5)
                .map(([state, count], index) => (
                  <div key={state} className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">{state}</span>
                        <span className="text-sm text-muted-foreground">{count} contratos</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary transition-all"
                          style={{ width: `${(count / maxContracts) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
