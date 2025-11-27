import { BedrockRuntimeClient, InvokeModelCommand } from "@aws-sdk/client-bedrock-runtime"

// Cliente de Bedrock
const bedrockClient = new BedrockRuntimeClient({
  region: process.env.AWS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
  },
})

// Modelos disponibles
export const BEDROCK_MODELS = {
  CLAUDE_3_SONNET: "anthropic.claude-3-sonnet-20240229-v1:0",
  CLAUDE_3_HAIKU: "anthropic.claude-3-haiku-20240307-v1:0",
  CLAUDE_3_5_SONNET: "anthropic.claude-3-5-sonnet-20240620-v1:0",
  TITAN_TEXT: "amazon.titan-text-express-v1",
  LLAMA_3_70B: "meta.llama3-70b-instruct-v1:0",
} as const

export type BedrockModel = typeof BEDROCK_MODELS[keyof typeof BEDROCK_MODELS]

// Interfaz para mensajes
export interface Message {
  role: "user" | "assistant"
  content: string
}

// Interfaz para opciones de invocación
export interface InvokeOptions {
  model?: BedrockModel
  temperature?: number
  maxTokens?: number
  topP?: number
  systemPrompt?: string
}

// Función principal para invocar Bedrock
export async function invokeBedrock(
  messages: Message[],
  options: InvokeOptions = {}
): Promise<string> {
  const {
    model = BEDROCK_MODELS.CLAUDE_3_5_SONNET,
    temperature = 0.7,
    maxTokens = 4096,
    topP = 0.9,
    systemPrompt,
  } = options

  try {
    // Preparar el payload según el modelo
    let payload: any

    if (model.startsWith("anthropic.claude")) {
      // Formato para Claude
      payload = {
        anthropic_version: "bedrock-2023-05-31",
        max_tokens: maxTokens,
        temperature,
        top_p: topP,
        messages: messages.map(m => ({
          role: m.role,
          content: m.content
        }))
      }

      if (systemPrompt) {
        payload.system = systemPrompt
      }
    } else if (model.startsWith("amazon.titan")) {
      // Formato para Titan
      const prompt = messages.map(m => `${m.role}: ${m.content}`).join("\n\n")
      payload = {
        inputText: systemPrompt ? `${systemPrompt}\n\n${prompt}` : prompt,
        textGenerationConfig: {
          temperature,
          topP,
          maxTokenCount: maxTokens,
        }
      }
    } else if (model.startsWith("meta.llama")) {
      // Formato para Llama
      const prompt = messages.map(m => `${m.role}: ${m.content}`).join("\n\n")
      payload = {
        prompt: systemPrompt ? `${systemPrompt}\n\n${prompt}` : prompt,
        temperature,
        top_p: topP,
        max_gen_len: maxTokens,
      }
    }

    // Invocar el modelo
    const command = new InvokeModelCommand({
      modelId: model,
      contentType: "application/json",
      accept: "application/json",
      body: JSON.stringify(payload),
    })

    const response = await bedrockClient.send(command)
    const responseBody = JSON.parse(new TextDecoder().decode(response.body))

    // Extraer respuesta según el modelo
    if (model.startsWith("anthropic.claude")) {
      return responseBody.content[0].text
    } else if (model.startsWith("amazon.titan")) {
      return responseBody.results[0].outputText
    } else if (model.startsWith("meta.llama")) {
      return responseBody.generation
    }

    throw new Error("Modelo no soportado")
  } catch (error: any) {
    console.error("Error invoking Bedrock:", error)
    throw new Error(`Error al invocar Bedrock: ${error.message}`)
  }
}

// Función para streaming (para chat en tiempo real)
export async function* streamBedrock(
  messages: Message[],
  options: InvokeOptions = {}
): AsyncGenerator<string> {
  // Por ahora, simulamos streaming dividiendo la respuesta
  // En producción, usarías InvokeModelWithResponseStreamCommand
  const response = await invokeBedrock(messages, options)
  
  // Simular streaming palabra por palabra
  const words = response.split(" ")
  for (const word of words) {
    yield word + " "
    await new Promise(resolve => setTimeout(resolve, 50))
  }
}

// Función helper para análisis de documentos legales
export async function analyzeDocument(
  documentText: string,
  analysisType: "risk" | "summary" | "clauses" | "compliance"
): Promise<string> {
  const systemPrompts = {
    risk: "Eres un experto en análisis de riesgo legal. Analiza el documento y identifica todos los riesgos potenciales, clasificándolos por nivel de severidad.",
    summary: "Eres un experto legal. Proporciona un resumen conciso y claro del documento, destacando los puntos más importantes.",
    clauses: "Eres un experto en contratos. Identifica y explica todas las cláusulas importantes del documento, especialmente las que requieren atención especial.",
    compliance: "Eres un experto en cumplimiento legal. Analiza el documento y verifica su cumplimiento con las regulaciones aplicables, identificando cualquier problema potencial."
  }

  return invokeBedrock(
    [
      {
        role: "user",
        content: `Analiza el siguiente documento:\n\n${documentText}`
      }
    ],
    {
      systemPrompt: systemPrompts[analysisType],
      temperature: 0.3, // Más determinístico para análisis
      maxTokens: 4096
    }
  )
}

// Función helper para responder preguntas sobre licitaciones/contratos
export async function answerLegalQuestion(
  question: string,
  context: string
): Promise<string> {
  return invokeBedrock(
    [
      {
        role: "user",
        content: `Contexto:\n${context}\n\nPregunta: ${question}`
      }
    ],
    {
      systemPrompt: "Eres un asistente legal experto en licitaciones y contratos en México. Proporciona respuestas precisas, claras y basadas en el contexto proporcionado. Si no tienes suficiente información, indícalo claramente.",
      temperature: 0.5,
      maxTokens: 2048
    }
  )
}
