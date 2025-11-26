import { MongoClient } from "mongodb"
import * as dotenv from "dotenv"

dotenv.config()

async function checkContracts() {
  const uri = process.env.MONGODB_URI!
  const client = new MongoClient(uri)

  try {
    await client.connect()
    const db = client.db(process.env.MONGODB_DB_NAME || "legalreno")
    
    console.log("📊 Verificando contratos en la base de datos...")
    
    const contracts = await db.collection("contracts").find({}).toArray()
    
    console.log(`\n✅ Contratos encontrados: ${contracts.length}`)
    
    if (contracts.length > 0) {
      console.log("\n📄 Lista de contratos:")
      contracts.forEach((contract, index) => {
        console.log(`\n${index + 1}. ${contract.name}`)
        console.log(`   ID: ${contract._id}`)
        console.log(`   Cliente: ${contract.client}`)
        console.log(`   Tipo: ${contract.type}`)
        console.log(`   Monto: ${contract.currency} ${contract.amount}`)
        console.log(`   Estado: ${contract.status}`)
        console.log(`   UserID: ${contract.userId || "NO TIENE"}`)
      })
    } else {
      console.log("\n⚠️  No se encontraron contratos")
      console.log("   Ejecuta: npm run db:seed")
    }
    
  } catch (error) {
    console.error("❌ Error:", error)
  } finally {
    await client.close()
  }
}

checkContracts()
