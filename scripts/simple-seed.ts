import { MongoClient, ObjectId } from "mongodb"
import bcrypt from "bcryptjs"
import * as dotenv from "dotenv"

dotenv.config()

async function simpleSeed() {
  const uri = process.env.MONGODB_URI!
  const dbName = process.env.MONGODB_DB_NAME || "legalreno"
  
  console.log("🌱 Simple seed starting...")
  console.log(`   URI: ${uri.replace(/\/\/([^:]+):([^@]+)@/, "//***:***@")}`)
  console.log(`   Database: ${dbName}`)
  
  const client = new MongoClient(uri)

  try {
    await client.connect()
    console.log("✅ Connected")

    const db = client.db(dbName)
    
    // Limpiar
    console.log("🗑️  Clearing users...")
    const deleteResult = await db.collection("users").deleteMany({})
    console.log(`   Deleted: ${deleteResult.deletedCount}`)

    // Crear usuarios
    console.log("👤 Creating users...")
    const hashedPassword = await bcrypt.hash("password123", 10)
    console.log(`   Password hashed: ${hashedPassword.substring(0, 20)}...`)

    const users = [
      {
        _id: new ObjectId(),
        name: "Admin User",
        email: "admin@legalreno.com",
        password: hashedPassword,
        role: "admin",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        _id: new ObjectId(),
        name: "Juan Pérez",
        email: "juan@legalreno.com",
        password: hashedPassword,
        role: "user",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]

    const insertResult = await db.collection("users").insertMany(users)
    console.log(`✅ Inserted: ${insertResult.insertedCount} users`)
    console.log(`   IDs: ${Object.values(insertResult.insertedIds).map(id => id.toString()).join(", ")}`)

    // Verificar
    const count = await db.collection("users").countDocuments()
    console.log(`\n📊 Total users in DB: ${count}`)

    const allUsers = await db.collection("users").find({}).toArray()
    console.log("\n👥 Users:")
    allUsers.forEach(user => {
      console.log(`   - ${user.email} (${user.role})`)
    })

    console.log("\n🎉 Seed completed!")
    console.log("\n📝 Credentials:")
    console.log("   admin@legalreno.com / password123")
    console.log("   juan@legalreno.com / password123")

  } catch (error) {
    console.error("❌ Error:", error)
  } finally {
    await client.close()
    console.log("👋 Disconnected")
  }
}

simpleSeed()
