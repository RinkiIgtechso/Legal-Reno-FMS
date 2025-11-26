import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { LanguageProvider } from "@/lib/i18n/language-context"
import { SidebarProvider } from "@/lib/sidebar-context"
import { Toaster } from "@/components/ui/toaster"
import { LayoutWrapper } from "@/components/layout/layout-wrapper"
import "./globals.css"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "LegalHub - Contract & Tender Management Platform",
  description:
    "Comprehensive legal SaaS platform for contract and tender management with digital signatures, data room, PLD/KYC compliance, and AI-powered assistance",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es">
      <body className="font-sans antialiased">
        <LanguageProvider>
          <SidebarProvider>
            <LayoutWrapper>{children}</LayoutWrapper>
            <Toaster />
          </SidebarProvider>
        </LanguageProvider>
        <Analytics />
      </body>
    </html>
  )
}
