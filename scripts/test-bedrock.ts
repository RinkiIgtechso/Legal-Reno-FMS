import { BedrockRuntimeClient, InvokeModelCommand } from "@aws-sdk/client-bedrock-runtime"
import * as dotenv from "dotenv"

// Cargar variables de entorno
dotenv.config()

async function testBedrock() {
  console.log("🧪 Testing AWS Bedrock connection...\n")

  // Verificar variables de entorno
  console.log("📋 Environment variables:")
  console.log(`   AWS_REGION: ${process.env.AWS_REGION || "NOT SET"}`)
  console.log(`   AWS_ACCESS_KEY_ID: ${process.env.AWS_ACCESS_KEY_ID ? "SET (hidden)" : "NOT SET"}`)
  console.log(`   AWS_SECRET_ACCESS_KEY: ${process.env.AWS_SECRET_ACCESS_KEY ? "SET (hidden)" : "NOT SET"}`)
  console.log()

  if (!process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
    console.error("❌ AWS credentials not configured in .env file")
    return
  }

  try {
    // Crear cliente
    console.log("🔌 Creating Bedrock client...")
    const client = new BedrockRuntimeClient({
      region: process.env.AWS_REGION || "us-east-1",
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      },
    })
    console.log("✅ Client created successfully\n")

    // Probar con Claude 3.5 Sonnet
    console.log("🤖 Testing Claude 3.5 Sonnet...")
    const model = "anthropic.claude-3-5-sonnet-20240620-v1:0"
    
    const payload = {
      anthropic_version: "bedrock-2023-05-31",
      max_tokens: 1024,
      temperature: 0.7,
      messages: [
        {
          role: "user",
          content: "Hola, ¿puedes confirmar que estás funcionando correctamente? Responde en español."
        }
      ]
    }

    console.log(`   Model: ${model}`)
    console.log(`   Sending request...`)

    const command = new InvokeModelCommand({
      modelId: model,
      contentType: "application/json",
      accept: "application/json",
      body: JSON.stringify(payload),
    })

    const response = await client.send(command)
    const responseBody = JSON.parse(new TextDecoder().decode(response.body))

    console.log("✅ Response received!\n")
    console.log("📝 AI Response:")
    console.log(`   ${responseBody.content[0].text}\n`)

    console.log("🎉 Bedrock is working correctly!")
    console.log("\n✅ All tests passed!")

  } catch (error: any) {
    console.error("\n❌ Error testing Bedrock:")
    console.error(`   Error type: ${error.name}`)
    console.error(`   Error message: ${error.message}`)
    
    if (error.name === "AccessDeniedException") {
      console.error("\n💡 Possible solutions:")
      console.error("   1. Verify your AWS credentials are correct")
      console.error("   2. Check if your IAM user has bedrock:InvokeModel permission")
      console.error("   3. Verify the model is available in your region")
      console.error("   4. Check if Bedrock is enabled in your AWS account")
    } else if (error.name === "ValidationException") {
      console.error("\n💡 Possible solutions:")
      console.error("   1. Check if the model ID is correct")
      console.error("   2. Verify the request payload format")
    } else if (error.name === "ResourceNotFoundException") {
      console.error("\n💡 Possible solutions:")
      console.error("   1. The model might not be available in your region")
      console.error("   2. Try a different region (e.g., us-east-1, us-west-2)")
      console.error("   3. Request access to the model in AWS Console")
    }
    
    console.error("\n📚 Full error details:")
    console.error(error)
  }
}

testBedrock()
