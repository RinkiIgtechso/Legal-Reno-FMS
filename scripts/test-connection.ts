import { MongoClient } from "mongodb"
import * as dotenv from "dotenv"

dotenv.config()

async function testConnection() {
  console.log("🔍 Probando conexión a MongoDB...\n")
  
  const uri = process.env.MONGODB_URI

  if (!uri) {
    console.error("❌ MONGODB_URI no está configurado en .env")
    console.log("\n📝 Por favor configura tu MongoDB URI en el archivo .env")
    console.log("   Ver docs/troubleshooting/MONGODB-SSL-ERROR.md para más detalles")
    process.exit(1)
  }

  // Detectar tipo de conexión
  const isAtlas = uri.includes('mongodb+srv://') || uri.includes('mongodb.net')
  const isLocal = uri.includes('localhost') || uri.includes('127.0.0.1')
  
  console.log("📋 Configuración:")
  console.log(`   URI: ${uri.replace(/\/\/([^:]+):([^@]+)@/, "//***:***@")}`)
  console.log(`   Tipo: ${isAtlas ? 'MongoDB Atlas (Cloud)' : isLocal ? 'MongoDB Local' : 'MongoDB Remoto'}`)
  console.log(`   SSL: ${isAtlas ? 'Habilitado' : 'Deshabilitado'}`)
  console.log(`   Entorno: ${process.env.NODE_ENV || 'development'}\n`)

  // Configurar opciones de conexión
  const options: any = {
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
    socketTimeoutMS: 45000,
  }

  // Solo agregar opciones SSL si es MongoDB Atlas
  if (isAtlas) {
    options.tls = true
    options.retryWrites = true
    options.retryReads = true
    
    // En desarrollo, usar tlsInsecure para evitar problemas de certificados en Windows
    if (process.env.NODE_ENV === "development") {
      // tlsInsecure incluye tlsAllowInvalidCertificates y tlsAllowInvalidHostnames
      options.tlsInsecure = true
    }
  }

  const client = new MongoClient(uri, options)

  try {
    console.log("🔌 Conectando...")
    await client.connect()
    console.log("✅ Conexión exitosa a MongoDB!\n")

    const db = client.db(process.env.MONGODB_DB_NAME || "legalreno")
    const collections = await db.listCollections().toArray()

    console.log("📊 Información de la base de datos:")
    console.log(`   Nombre: ${db.databaseName}`)
    console.log(`   Colecciones: ${collections.length}`)

    if (collections.length > 0) {
      console.log("\n📁 Colecciones encontradas:")
      for (const col of collections) {
        const count = await db.collection(col.name).countDocuments()
        console.log(`   - ${col.name}: ${count} documentos`)
      }
    } else {
      console.log("\n⚠️  No hay colecciones. La base de datos está vacía.")
      console.log("   Ejecuta: npm run seed")
    }

    console.log("\n✅ Prueba completada exitosamente!")
    console.log("   Puedes ejecutar 'npm run dev' para iniciar el servidor.")
  } catch (error: any) {
    console.error("\n❌ Error de conexión:\n")

    if (error.message.includes("SSL") || error.message.includes("TLS") || error.message.includes("ssl")) {
      console.error("🔒 Error SSL/TLS detectado")
      console.error("\n💡 Posibles soluciones:")
      console.error("   1. Verifica que tu MONGODB_URI sea correcta")
      console.error("   2. Si usas MongoDB Atlas, verifica tu IP en Network Access")
      console.error("   3. Verifica usuario y contraseña")
      console.error("   4. Lee: docs/troubleshooting/MONGODB-SSL-ERROR.md")
    } else if (error.message.includes("authentication")) {
      console.error("🔐 Error de autenticación")
      console.error("\n💡 Verifica:")
      console.error("   1. Usuario y contraseña en MONGODB_URI")
      console.error("   2. Que el usuario tenga permisos en Database Access")
      console.error("   3. Codifica caracteres especiales en la contraseña")
      console.error("      @ → %40, # → %23, $ → %24, % → %25")
    } else if (error.message.includes("ECONNREFUSED")) {
      console.error("🔌 No se puede conectar al servidor")
      console.error("\n💡 Verifica:")
      console.error("   1. Que MongoDB esté corriendo (si es local)")
      console.error("   2. Que la URI sea correcta")
      console.error("   3. Firewall o antivirus")
    } else if (error.message.includes("ENOTFOUND") || error.message.includes("timeout")) {
      console.error("🌐 Error de red")
      console.error("\n💡 Verifica:")
      console.error("   1. Tu conexión a internet")
      console.error("   2. Que tu IP esté en la whitelist de MongoDB Atlas")
      console.error("   3. Ve a Network Access en MongoDB Atlas y agrega tu IP")
    } else {
      console.error("❓ Error desconocido")
    }

    console.error("\n📝 Detalles del error:")
    console.error(`   ${error.message}`)
    
    if (error.cause) {
      console.error("\n   Causa:")
      console.error(`   ${error.cause}`)
    }

    console.error("\n📖 Documentación: docs/troubleshooting/MONGODB-SSL-ERROR.md")
    process.exit(1)
  } finally {
    await client.close()
  }
}

testConnection()
