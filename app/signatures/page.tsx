"use client"

import { useState } from "react"
import { useLanguage } from "@/lib/i18n/language-context"
import { getTranslation } from "@/lib/i18n/translations"
import { mockSignatureRequests } from "@/lib/mock-data"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Search, FileText, Eye, Edit } from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"

export default function SignaturesPage() {
  const { language } = useLanguage()
  const { toast } = useToast()
  const t = (key: string) => getTranslation(language, key)
  const [searchQuery, setSearchQuery] = useState("")

  const handleNewSignatureRequest = () => {
    window.location.href = "/signatures/new"
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "signed":
        return "bg-green-100 text-green-800"
      case "rejected":
        return "bg-red-100 text-red-800"
      case "expired":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getSignatureTypeColor = (type: string) => {
    switch (type) {
      case "simple":
        return "bg-blue-100 text-blue-800"
      case "advanced":
        return "bg-purple-100 text-purple-800"
      case "qualified":
        return "bg-indigo-100 text-indigo-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const stats = [
    {
      title: t("pending"),
      value: mockSignatureRequests.filter((r) => r.status === "pending").length,
      color: "bg-yellow-500",
    },
    {
      title: t("signed"),
      value: mockSignatureRequests.filter((r) => r.status === "signed").length,
      color: "bg-green-500",
    },
    {
      title: t("rejected"),
      value: mockSignatureRequests.filter((r) => r.status === "rejected").length,
      color: "bg-red-500",
    },
  ]

  return (
    <div className="p-6">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{t("digitalSignatures")}</h1>
            <p className="text-muted-foreground">{t("signatureRequests")}</p>
          </div>
          <Button onClick={handleNewSignatureRequest} className="bg-primary">
            <Plus className="mr-2 h-4 w-4" />
            {t("newSignatureRequest")}
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {stats.map((stat) => (
            <Card key={stat.title}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                    <p className="text-3xl font-bold">{stat.value}</p>
                  </div>
                  <div className={`h-12 w-12 rounded-full ${stat.color} opacity-20`} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <CardTitle>{t("signatureRequests")}</CardTitle>
              <div className="flex gap-2">
                <div className="relative flex-1 md:w-64">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder={t("search")}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8"
                  />
                </div>
                <Select>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder={t("status")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    <SelectItem value="pending">{t("pending")}</SelectItem>
                    <SelectItem value="signed">{t("signed")}</SelectItem>
                    <SelectItem value="rejected">{t("rejected")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="pb-3 text-left text-sm font-medium text-muted-foreground">{t("documentName")}</th>
                    <th className="pb-3 text-left text-sm font-medium text-muted-foreground">{t("client")}</th>
                    <th className="pb-3 text-left text-sm font-medium text-muted-foreground">{t("signatureType")}</th>
                    <th className="pb-3 text-left text-sm font-medium text-muted-foreground">{t("createdDate")}</th>
                    <th className="pb-3 text-left text-sm font-medium text-muted-foreground">{t("dueDate")}</th>
                    <th className="pb-3 text-left text-sm font-medium text-muted-foreground">{t("status")}</th>
                    <th className="pb-3 text-left text-sm font-medium text-muted-foreground">{t("actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {mockSignatureRequests.map((request) => (
                    <tr key={request.id} className="border-b">
                      <td className="py-4">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">{request.documentName}</span>
                        </div>
                      </td>
                      <td className="py-4 text-sm">{request.client}</td>
                      <td className="py-4">
                        <Badge className={getSignatureTypeColor(request.signatureType)}>
                          {t(request.signatureType)}
                        </Badge>
                      </td>
                      <td className="py-4 text-sm">{request.createdDate}</td>
                      <td className="py-4 text-sm">{request.dueDate}</td>
                      <td className="py-4">
                        <Badge className={getStatusColor(request.status)}>{t(request.status)}</Badge>
                      </td>
                      <td className="py-4">
                        <div className="flex gap-2">
                          <Link href={`/signatures/${request.id}`}>
                            <Button variant="ghost" size="icon">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Button variant="ghost" size="icon">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
