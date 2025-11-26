import { MongoClient } from "mongodb"
import * as dotenv from "dotenv"

dotenv.config()

async function checkUsers() {
  const uri = process.env.MONGODB_URI!
  const client = new MongoClient(uri)

  try {
    await client.connect()
    const db = client.db(process.env.MONGODB_DB_NAME || "legalreno")
    
    console.log("📊 Verificando usuarios en la base de datos...")
    console.log(`   Base de datos: ${db.databaseName}`)
    
    const users = await db.collection("users").find({}).toArray()
    
    console.log(`\n✅ Usuarios encontrados: ${users.length}`)
    
    if (users.length > 0) {
      console.log("\n👥 Lista de usuarios:")
      users.forEach((user, index) => {
        console.log(`\n${index + 1}. ${user.name}`)
        console.log(`   Email: ${user.email}`)
        console.log(`   Rol: ${user.role}`)
        console.log(`   Password hash: ${user.password?.substring(0, 20)}...`)
      })
    } else {
      console.log("\n⚠️  No se encontraron usuarios")
    }
    
    // Listar todas las colecciones
    const collections = await db.listCollections().toArray()
    console.log(`\n📁 Colecciones en la base de datos: ${collections.length}`)
    collections.forEach(col => {
      console.log(`   - ${col.name}`)
    })
    
  } catch (error) {
    console.error("❌ Error:", error)
  } finally {
    await client.close()
  }
}

checkUsers()
