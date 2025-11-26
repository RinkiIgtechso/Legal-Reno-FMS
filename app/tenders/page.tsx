"use client"

import { useLanguage } from "@/lib/i18n/language-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Search, Filter, Eye, Calendar, DollarSign, Building2, TrendingUp } from "lucide-react"
import { mockTenders } from "@/lib/mock-data"
import Link from "next/link"

export default function TendersPage() {
  const { t } = useLanguage()

  const stats = [
    { label: t("activeTenders"), value: "8", icon: TrendingUp, color: "text-primary" },
    { label: t("totalValue"), value: "$2.5M", icon: DollarSign, color: "text-success" },
    { label: t("averageCompetitors"), value: "4.2", icon: Building2, color: "text-info" },
    { label: t("winRate"), value: "68%", icon: TrendingUp, color: "text-warning" },
  ]

  return (
    <div className="p-6">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">{t("tenders")}</h1>
            <p className="text-muted-foreground mt-1">{t("manageTenders")}</p>
          </div>
          <Link href="/tenders/new">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              {t("newTender")}
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <Card key={index}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="text-2xl font-bold mt-1">{stat.value}</p>
                  </div>
                  <Icon className={`h-8 w-8 ${stat.color}`} />
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            {t("filters")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder={t("searchTenders")} className="pl-9" />
            </div>
            <Select>
              <SelectTrigger>
                <SelectValue placeholder={t("status")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("all")}</SelectItem>
                <SelectItem value="preparation">{t("preparation")}</SelectItem>
                <SelectItem value="submitted">{t("submitted")}</SelectItem>
                <SelectItem value="evaluation">{t("evaluation")}</SelectItem>
                <SelectItem value="awarded">{t("awarded")}</SelectItem>
              </SelectContent>
            </Select>
            <Select>
              <SelectTrigger>
                <SelectValue placeholder={t("priority")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("all")}</SelectItem>
                <SelectItem value="high">{t("high")}</SelectItem>
                <SelectItem value="medium">{t("medium")}</SelectItem>
                <SelectItem value="low">{t("low")}</SelectItem>
              </SelectContent>
            </Select>
            <Select>
              <SelectTrigger>
                <SelectValue placeholder={t("dateRange")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("all")}</SelectItem>
                <SelectItem value="thisWeek">{t("thisWeek")}</SelectItem>
                <SelectItem value="thisMonth">{t("thisMonth")}</SelectItem>
                <SelectItem value="thisQuarter">{t("thisQuarter")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Tenders List */}
      <Card>
        <CardHeader>
          <CardTitle>{t("allTenders")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockTenders.map((tender) => (
              <div
                key={tender.id}
                className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-accent/50 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-semibold text-lg">{tender.name}</h3>
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Building2 className="h-4 w-4" />
                          {tender.entity}
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {t("deadline")}: {tender.deadline}
                        </div>
                        <div className="flex items-center gap-1">
                          <DollarSign className="h-4 w-4" />
                          {tender.estimatedValue}
                        </div>
                      </div>
                    </div>
                    <Badge
                      variant={
                        tender.status === "preparation"
                          ? "default"
                          : tender.status === "submitted"
                            ? "secondary"
                            : "outline"
                      }
                    >
                      {t(tender.status)}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{tender.description}</p>
                </div>
                <div className="ml-4 flex items-center gap-2">
                  <Link href={`/tenders/${tender.id}`}>
                    <Button size="sm" variant="outline">
                      <Eye className="h-4 w-4 mr-1" />
                      {t("viewDetails")}
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
