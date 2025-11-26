"use client"

import { StatCard } from "@/components/dashboard/stat-card"
import { AlertList } from "@/components/dashboard/alert-list"
import MexicoGeographicMap from "@/components/dashboard/mexico-geographic-map"
import { useLanguage } from "@/lib/i18n/language-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileText, Gavel, AlertTriangle, TrendingDown, Eye, FileSignature } from "lucide-react"
import { mockContracts, mockTenders, mockSignatureRequests } from "@/lib/mock-data"
import Link from "next/link"

export default function DashboardPage() {
  const { t } = useLanguage()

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
          value={3}
          icon={FileText}
          variant="primary"
          href="/contracts?filter=expiring"
        />
        <StatCard
          title={t("upcomingTenders")}
          value={5}
          icon={Gavel}
          variant="default"
          href="/tenders?filter=upcoming"
        />
        <StatCard
          title={t("averageRiskLevel")}
          value={t("medium")}
          icon={AlertTriangle}
          variant="warning"
          href="/pld-kyc?filter=medium-risk"
        />
        <StatCard
          title={t("activeAlerts")}
          value={12}
          icon={TrendingDown}
          variant="default"
          href="/pld-kyc?section=alerts"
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
            <div className="space-y-4">
              {mockContracts.slice(0, 3).map((contract) => (
                <div
                  key={contract.id}
                  className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-accent/50 transition-colors"
                >
                  <div className="flex-1">
                    <p className="font-medium text-sm">{contract.name}</p>
                    <p className="text-xs text-muted-foreground mt-1">{contract.client}</p>
                  </div>
                  <div
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      contract.status === "active"
                        ? "bg-success/10 text-success"
                        : contract.status === "renewalDue"
                          ? "bg-warning/10 text-warning"
                          : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {t(contract.status)}
                  </div>
                </div>
              ))}
            </div>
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
            <div className="space-y-4">
              {mockTenders.map((tender) => (
                <div
                  key={tender.id}
                  className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-accent/50 transition-colors"
                >
                  <div className="flex-1">
                    <p className="font-medium text-sm">{tender.name}</p>
                    <p className="text-xs text-muted-foreground mt-1">{tender.entity}</p>
                  </div>
                  <div
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      tender.status === "preparation" ? "bg-info/10 text-info" : "bg-primary/10 text-primary"
                    }`}
                  >
                    {t(tender.status)}
                  </div>
                </div>
              ))}
            </div>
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
