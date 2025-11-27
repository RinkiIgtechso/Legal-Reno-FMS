import { MongoClient, ObjectId } from "mongodb"
import * as dotenv from "dotenv"

dotenv.config()

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017"
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME || "legalreno"

async function testConversations() {
  console.log("🧪 Testing AI Conversations...\n")

  const client = new MongoClient(MONGODB_URI)

  try {
    await client.connect()
    console.log("✅ Connected to MongoDB\n")

    const db = client.db(MONGODB_DB_NAME)
    const conversations = db.collection("ai_conversations")

    // Verificar si existe la colección
    const collections = await db.listCollections({ name: "ai_conversations" }).toArray()
    
    if (collections.length === 0) {
      console.log("📝 Creating ai_conversations collection...")
      await db.createCollection("ai_conversations")
      console.log("✅ Collection created\n")
    } else {
      console.log("✅ Collection ai_conversations exists\n")
    }

    // Contar conversaciones
    const count = await conversations.countDocuments()
    console.log(`📊 Total conversations: ${count}\n`)

    // Mostrar algunas conversaciones de ejemplo
    if (count > 0) {
      console.log("📋 Sample conversations:")
      const samples = await conversations.find().limit(5).toArray()
      
      samples.forEach((conv, index) => {
        console.log(`\n${index + 1}. ${conv.title}`)
        console.log(`   ID: ${conv._id}`)
        console.log(`   Messages: ${conv.messages?.length || 0}`)
        console.log(`   Created: ${conv.createdAt}`)
      })
    } else {
      console.log("ℹ️  No conversations found. They will be created when you use the chat.")
    }

    // Crear índices recomendados
    console.log("\n🔧 Creating indexes...")
    await conversations.createIndex({ userId: 1, updatedAt: -1 })
    await conversations.createIndex({ userId: 1, createdAt: -1 })
    console.log("✅ Indexes created\n")

    console.log("🎉 Test completed successfully!")

  } catch (error) {
    console.error("❌ Error:", error)
  } finally {
    await client.close()
    console.log("\n👋 Disconnected from MongoDB")
  }
}

testConversations()
