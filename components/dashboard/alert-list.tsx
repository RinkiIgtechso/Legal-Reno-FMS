"use client"

import { AlertCircle } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useLanguage } from "@/lib/i18n/language-context"

const mockAlerts = [
  {
    id: "1",
    vehicle: "STU268C",
    message: "The vehicle has reached its maintenance frequency and requires service",
  },
  {
    id: "2",
    vehicle: "MD114",
    message: "The vehicle has reached its maintenance frequency and requires service",
  },
  {
    id: "3",
    vehicle: "3S179",
    message: "The vehicle has reached its maintenance frequency and requires service",
  },
]

export function AlertList() {
  const { t } = useLanguage()

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("alerts")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {mockAlerts.map((alert) => (
          <div key={alert.id} className="flex gap-3 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
            <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-sm">Maintenance Schedule for vehicle {alert.vehicle}</p>
              <p className="text-sm text-muted-foreground mt-1">{alert.message}</p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
