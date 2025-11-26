import { MongoClient } from "mongodb"
import * as dotenv from "dotenv"

dotenv.config()

async function testConnection() {
  const uri = process.env.MONGODB_URI

  if (!uri) {
    console.error("❌ MONGODB_URI no está configurado en .env")
    console.log("\n📝 Por favor configura tu MongoDB URI en el archivo .env")
    console.log("   Ver INSTRUCCIONES.md para más detalles")
    process.exit(1)
  }

  console.log("🔌 Intentando conectar a MongoDB...")
  console.log(`   URI: ${uri.replace(/\/\/([^:]+):([^@]+)@/, "//***:***@")}`)

  const client = new MongoClient(uri)

  try {
    await client.connect()
    console.log("✅ Conexión exitosa a MongoDB!")

    const db = client.db(process.env.MONGODB_DB_NAME || "legalreno")
    const collections = await db.listCollections().toArray()

    console.log(`\n📊 Base de datos: ${db.databaseName}`)
    console.log(`   Colecciones encontradas: ${collections.length}`)

    if (collections.length > 0) {
      console.log("\n   Colecciones:")
      for (const col of collections) {
        const count = await db.collection(col.name).countDocuments()
        console.log(`   - ${col.name}: ${count} documentos`)
      }
    } else {
      console.log("\n⚠️  No hay colecciones. Ejecuta 'npm run db:seed' para poblar la base de datos.")
    }

    console.log("\n✨ Todo listo! Puedes ejecutar 'npm run dev' para iniciar el servidor.")
  } catch (error: any) {
    console.error("\n❌ Error al conectar a MongoDB:")
    console.error(`   ${error.message}`)

    if (error.message.includes("authentication")) {
      console.log("\n💡 Sugerencias:")
      console.log("   - Verifica que el usuario y contraseña sean correctos")
      console.log("   - Asegúrate de reemplazar <password> en la connection string")
    } else if (error.message.includes("ENOTFOUND") || error.message.includes("timeout")) {
      console.log("\n💡 Sugerencias:")
      console.log("   - Verifica tu conexión a internet")
      console.log("   - Verifica que tu IP esté en la whitelist de MongoDB Atlas")
      console.log("   - Ve a Network Access en MongoDB Atlas y agrega tu IP")
    }

    console.log("\n📖 Ver INSTRUCCIONES.md para configuración detallada")
    process.exit(1)
  } finally {
    await client.close()
  }
}

testConnection()
