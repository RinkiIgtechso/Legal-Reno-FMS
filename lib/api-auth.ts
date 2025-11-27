import { NextRequest } from "next/server"
import crypto from "crypto"

// Interfaz para API Keys
export interface ApiKey {
  key: string
  name: string
  permissions: string[]
  createdAt: Date
  expiresAt?: Date
  lastUsedAt?: Date
  isActive: boolean
}

// Generar una nueva API Key
export function generateApiKey(): string {
  return `lh_${crypto.randomBytes(32).toString("hex")}`
}

// Validar API Key desde el header
export async function validateApiKey(request: NextRequest): Promise<{ valid: boolean; keyData?: ApiKey; error?: string }> {
  try {
    // Obtener API Key del header
    const apiKey = request.headers.get("x-api-key") || request.headers.get("authorization")?.replace("Bearer ", "")

    if (!apiKey) {
      return { valid: false, error: "API Key no proporcionada" }
    }

    // Verificar formato
    if (!apiKey.startsWith("lh_")) {
      return { valid: false, error: "Formato de API Key inválido" }
    }

    // En producción, esto debería consultar la base de datos
    // Por ahora, validamos contra variable de entorno
    const validKeys = process.env.RPA_API_KEYS?.split(",") || []
    
    if (!validKeys.includes(apiKey)) {
      return { valid: false, error: "API Key inválida" }
    }

    // Crear objeto de API Key (en producción vendría de la DB)
    const keyData: ApiKey = {
      key: apiKey,
      name: "UiPath RPA",
      permissions: ["tenders:create", "tenders:read", "tenders:update"],
      createdAt: new Date(),
      isActive: true,
    }

    return { valid: true, keyData }
  } catch (error) {
    console.error("Error validating API key:", error)
    return { valid: false, error: "Error al validar API Key" }
  }
}

// Verificar permisos
export function hasPermission(keyData: ApiKey, permission: string): boolean {
  return keyData.permissions.includes(permission) || keyData.permissions.includes("*")
}

// Rate limiting simple (en producción usar Redis)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>()

export function checkRateLimit(apiKey: string, maxRequests = 100, windowMs = 60000): { allowed: boolean; remaining: number } {
  const now = Date.now()
  const limit = rateLimitMap.get(apiKey)

  if (!limit || now > limit.resetAt) {
    rateLimitMap.set(apiKey, { count: 1, resetAt: now + windowMs })
    return { allowed: true, remaining: maxRequests - 1 }
  }

  if (limit.count >= maxRequests) {
    return { allowed: false, remaining: 0 }
  }

  limit.count++
  return { allowed: true, remaining: maxRequests - limit.count }
}
