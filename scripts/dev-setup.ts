import { MongoMemoryServer } from "mongodb-memory-server"
import { MongoClient, ObjectId } from "mongodb"
import bcrypt from "bcryptjs"
import fs from "fs"

async function setupDevEnvironment() {
  console.log("🚀 Setting up development environment...")

  // Start in-memory MongoDB
  console.log("📦 Starting MongoDB in-memory server...")
  const mongod = await MongoMemoryServer.create()
  const uri = mongod.getUri()

  console.log(`✅ MongoDB started at: ${uri}`)

  // Update .env file
  const envContent = `# MongoDB - Development (in-memory)
MONGODB_URI=${uri}
MONGODB_DB_NAME=legalreno

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=supersecretkey123456789012345678901234567890

# AI APIs (optional)
# OPENAI_API_KEY=your-openai-api-key
# ANTHROPIC_API_KEY=your-anthropic-api-key
`

  fs.writeFileSync(".env.local", envContent)
  console.log("✅ Created .env.local with in-memory MongoDB URI")

  // Seed the database
  const client = new MongoClient(uri)

  try {
    await client.connect()
    const db = client.db("legalreno")

    console.log("🌱 Seeding database...")

    const hashedPassword = await bcrypt.hash("password123", 10)

    const adminUser = {
      _id: new ObjectId(),
      name: "Admin User",
      email: "admin@legalreno.com",
      password: hashedPassword,
      role: "admin" as const,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    await db.collection("users").insertOne(adminUser)

    // Add sample contract
    await db.collection("contracts").insertOne({
      _id: new ObjectId(),
      userId: adminUser._id,
      name: "Contrato de Servicios TI - TechCorp",
      client: "TechCorp SA de CV",
      type: "services",
      description: "Desarrollo y mantenimiento de software empresarial",
      amount: 500000,
      currency: "MXN",
      startDate: new Date("2025-01-01"),
      endDate: new Date("2025-12-31"),
      status: "active",
      riskLevel: "low",
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    console.log("✅ Database seeded")

    console.log("\n🎉 Development environment ready!")
    console.log("\n📝 Test credentials:")
    console.log("   Email: admin@legalreno.com")
    console.log("   Password: password123")
    console.log("\n⚠️  Note: This is an in-memory database. Data will be lost when you stop the server.")
    console.log("\n🔧 To use a persistent database, configure MongoDB Atlas or install MongoDB locally.")
    console.log("   See SETUP.md for instructions.")
  } finally {
    await client.close()
  }

  console.log("\n✨ You can now run: npm run dev")
}

setupDevEnvironment().catch(console.error)
