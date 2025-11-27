"use client"

import { StatCard } from "@/components/dashboard/stat-card"
import { AlertList } from "@/components/dashboard/alert-list"
import MexicoGeographicMap from "@/components/dashboard/mexico-geographic-map"
import { useLanguage } from "@/lib/i18n/language-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileText, Gavel, AlertTriangle, TrendingDown, Eye, FileSignature, Loader2 } from "lucide-react"
import { mockSignatureRequests } from "@/lib/mock-data"
import Link from "next/link"
import { useEffect, useState } from "react"

interface Contract {
  _id: string
  name: string
  client: string
  status: string
  endDate: string
}

interface Tender {
  _id: string
  title: string
  entity: string
  status: string
  deadline: string
}

interface DashboardStats {
  expiringContracts: number
  upcomingTenders: number
  averageRisk: string
  activeAlerts: number
}

export default function DashboardPage() {
  const { t } = useLanguage()
  const [contracts, setContracts] = useState<Contract[]>([])
  const [tenders, setTenders] = useState<Tender[]>([])
  const [stats, setStats] = useState<DashboardStats>({
    expiringContracts: 0,
    upcomingTenders: 0,
    averageRisk: "low",
    activeAlerts: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      // Fetch estadísticas
      const statsRes = await fetch("/api/dashboard/stats")
      if (statsRes.ok) {
        const statsData = await statsRes.json()
        setStats(statsData.stats)
      }

      // Fetch contratos recientes
      const contractsRes = await fetch("/api/contracts?limit=3")
      if (contractsRes.ok) {
        const contractsData = await contractsRes.json()
        setContracts(contractsData.contracts || [])
      }

      // Fetch licitaciones recientes
      const tendersRes = await fetch("/api/tenders?limit=3")
      if (tendersRes.ok) {
        const tendersData = await tendersRes.json()
        setTenders(tendersData.tenders || [])
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground">{t("dashboard")}</h1>
        <p className="text-muted-foreground mt-1">{t("welcome")} a LegalHub</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <StatCard
          title={t("contractsExpiringSoon")}
          value={loading ? "..." : stats.expiringContracts}
          icon={FileText}
          variant="primary"
          href="/contracts?filter=expiring"
        />
        <StatCard
          title={t("upcomingTenders")}
          value={loading ? "..." : stats.upcomingTenders}
          icon={Gavel}
          variant="default"
          href="/tenders?filter=upcoming"
        />
        <StatCard
          title={t("averageRiskLevel")}
          value={loading ? "..." : t(stats.averageRisk)}
          icon={AlertTriangle}
          variant={stats.averageRisk === "high" ? "destructive" : stats.averageRisk === "medium" ? "warning" : "default"}
          href="/contracts"
        />
        <StatCard
          title={t("activeAlerts")}
          value={loading ? "..." : stats.activeAlerts}
          icon={TrendingDown}
          variant={stats.activeAlerts > 5 ? "destructive" : "default"}
          href="/contracts"
        />
      </div>

      {/* Charts and Alerts Grid */}
      <div className="grid gap-6 lg:grid-cols-3 mb-6">
        <div className="lg:col-span-2">
          <MexicoGeographicMap />
        </div>

        <AlertList />
      </div>

      {/* Recent Items Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Contracts */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{t("recentContracts")}</CardTitle>
            <Link href="/contracts">
              <Button size="sm" variant="ghost">
                <Eye className="h-4 w-4 mr-1" />
                {t("viewDetails")}
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : contracts.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-2 opacity-20" />
                <p className="text-sm">No hay contratos recientes</p>
              </div>
            ) : (
              <div className="space-y-4">
                {contracts.map((contract) => (
                  <Link key={contract._id} href={`/contracts/${contract._id}`}>
                    <div className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-accent/50 transition-colors cursor-pointer">
                      <div className="flex-1">
                        <p className="font-medium text-sm">{contract.name}</p>
                        <p className="text-xs text-muted-foreground mt-1">{contract.client}</p>
                      </div>
                      <div
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          contract.status === "active"
                            ? "bg-green-100 text-green-800"
                            : contract.status === "draft"
                              ? "bg-gray-100 text-gray-800"
                              : contract.status === "expired"
                                ? "bg-red-100 text-red-800"
                                : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {t(contract.status)}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Tenders */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{t("recentTenders")}</CardTitle>
            <Link href="/tenders">
              <Button size="sm" variant="ghost">
                <Eye className="h-4 w-4 mr-1" />
                {t("viewDetails")}
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : tenders.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Gavel className="h-12 w-12 mx-auto mb-2 opacity-20" />
                <p className="text-sm">No hay licitaciones recientes</p>
              </div>
            ) : (
              <div className="space-y-4">
                {tenders.map((tender) => (
                  <Link key={tender._id} href={`/tenders/${tender._id}`}>
                    <div className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-accent/50 transition-colors cursor-pointer">
                      <div className="flex-1">
                        <p className="font-medium text-sm">{tender.title}</p>
                        <p className="text-xs text-muted-foreground mt-1">{tender.entity}</p>
                      </div>
                      <div
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          tender.status === "open"
                            ? "bg-blue-100 text-blue-800"
                            : tender.status === "in-progress"
                              ? "bg-yellow-100 text-yellow-800"
                              : tender.status === "submitted"
                                ? "bg-purple-100 text-purple-800"
                                : tender.status === "awarded"
                                  ? "bg-green-100 text-green-800"
                                  : "bg-red-100 text-red-800"
                        }`}
                      >
                        {t(tender.status)}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Signature Requests */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{t("recentSignatureRequests")}</CardTitle>
            <Link href="/signatures">
              <Button size="sm" variant="ghost">
                <Eye className="h-4 w-4 mr-1" />
                {t("viewDetails")}
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockSignatureRequests.map((request) => (
                <div
                  key={request.id}
                  className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-accent/50 transition-colors"
                >
                  <div className="flex-1">
                    <p className="font-medium text-sm">{request.documentName}</p>
                    <p className="text-xs text-muted-foreground mt-1">{request.client}</p>
                  </div>
                  <FileSignature
                    className={`h-5 w-5 ${request.status === "signed" ? "text-success" : "text-warning"}`}
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
