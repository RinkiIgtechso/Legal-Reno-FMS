export interface SignatureProvider {
  id: string
  name: string
  description: string
  logo: string
  requiresApiKey: boolean
  requiresClientId: boolean
  requiresSecret: boolean
}

export const signatureProviders: SignatureProvider[] = [
  {
    id: "docusign",
    name: "DocuSign",
    description: "Líder mundial en firma electrónica y gestión de acuerdos",
    logo: "https://logos-world.net/wp-content/uploads/2021/10/DocuSign-Logo.png",
    requiresApiKey: true,
    requiresClientId: true,
    requiresSecret: true,
  },
  {
    id: "adobesign",
    name: "Adobe Sign",
    description: "Solución de firma electrónica de Adobe",
    logo: "https://www.adobe.com/content/dam/cc/icons/sign.svg",
    requiresApiKey: true,
    requiresClientId: false,
    requiresSecret: false,
  },
  {
    id: "hellosign",
    name: "HelloSign",
    description: "Firma electrónica simple y segura",
    logo: "https://www.hellosign.com/images/logo.svg",
    requiresApiKey: true,
    requiresClientId: false,
    requiresSecret: false,
  },
  {
    id: "signaturit",
    name: "Signaturit",
    description: "Firma electrónica y certificación de documentos",
    logo: "https://www.signaturit.com/images/logo.svg",
    requiresApiKey: true,
    requiresClientId: false,
    requiresSecret: false,
  },
  {
    id: "internal",
    name: "Sistema Interno",
    description: "Sistema de firma interno de LegalHub",
    logo: "🔐",
    requiresApiKey: false,
    requiresClientId: false,
    requiresSecret: false,
  },
]

export type SignatureProviderConfig = {
  provider: string
  apiKey?: string
  clientId?: string
  clientSecret?: string
  accountId?: string
  enabled: boolean
}
