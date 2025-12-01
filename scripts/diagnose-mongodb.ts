import * as dotenv from "dotenv"

dotenv.config()

async function diagnose() {
  console.log("🔍 Diagnóstico de MongoDB Atlas\n")
  
  const uri = process.env.MONGODB_URI
  
  if (!uri) {
    console.error("❌ MONGODB_URI no está configurada")
    process.exit(1)
  }
  
  // Extraer información de la URI
  const uriPattern = /mongodb\+srv:\/\/([^:]+):([^@]+)@([^/]+)\/([^?]+)/
  const match = uri.match(uriPattern)
  
  if (!match) {
    console.error("❌ Formato de URI inválido")
    console.log("\nFormato esperado:")
    console.log("mongodb+srv://usuario:contraseña@cluster.mongodb.net/database")
    process.exit(1)
  }
  
  const [, username, password, cluster, database] = match
  
  console.log("📋 Información extraída de la URI:")
  console.log(`   Usuario: ${username}`)
  console.log(`   Contraseña: ${"*".repeat(password.length)} (${password.length} caracteres)`)
  console.log(`   Cluster: ${cluster}`)
  console.log(`   Base de datos: ${database}\n`)
  
  // Verificar caracteres especiales en la contraseña
  const specialChars = /[^a-zA-Z0-9]/g
  const hasSpecialChars = specialChars.test(password)
  
  if (hasSpecialChars) {
    console.log("⚠️  ADVERTENCIA: La contraseña contiene caracteres especiales")
    console.log("   Caracteres detectados:", password.match(specialChars)?.join(", "))
    console.log("\n   Estos caracteres deben estar codificados:")
    console.log("   @ → %40")
    console.log("   # → %23")
    console.log("   $ → %24")
    console.log("   % → %25")
    console.log("   / → %2F")
    console.log("   : → %3A\n")
  } else {
    console.log("✅ La contraseña no tiene caracteres especiales\n")
  }
  
  // Checklist
  console.log("📝 CHECKLIST - Verifica estos puntos en MongoDB Atlas:\n")
  
  console.log("1. Network Access (https://cloud.mongodb.com)")
  console.log("   □ Ve a tu proyecto")
  console.log("   □ Click en 'Network Access'")
  console.log("   □ Verifica que 0.0.0.0/0 esté en la lista")
  console.log("   □ Si no está, agrégalo y ESPERA 2 MINUTOS\n")
  
  console.log("2. Database Access")
  console.log("   □ Click en 'Database Access'")
  console.log(`   □ Verifica que el usuario '${username}' existe`)
  console.log("   □ Verifica que tiene rol 'Atlas admin' o 'Read and write'")
  console.log("   □ Si acabas de crearlo, ESPERA 2 MINUTOS\n")
  
  console.log("3. Cluster")
  console.log("   □ Ve a 'Database'")
  console.log("   □ Verifica que tu cluster NO esté pausado")
  console.log("   □ Debe mostrar 'Active' o 'Running'\n")
  
  console.log("4. Connection String")
  console.log("   □ Click en 'Connect' en tu cluster")
  console.log("   □ Selecciona 'Drivers'")
  console.log("   □ Copia la connection string")
  console.log("   □ Reemplaza <password> con tu contraseña")
  console.log("   □ Actualiza MONGODB_URI en .env\n")
  
  console.log("═".repeat(60))
  console.log("\n🎯 ACCIÓN RECOMENDADA:\n")
  console.log("1. Ve a MongoDB Atlas → Network Access")
  console.log("2. Agrega 0.0.0.0/0 (permite todas las IPs)")
  console.log("3. ESPERA 2 MINUTOS")
  console.log("4. Ejecuta: npx tsx scripts/test-connection.ts")
  console.log("\n═".repeat(60))
  
  console.log("\n💡 ALTERNATIVA: Usar MongoDB Local\n")
  console.log("Si MongoDB Atlas sigue dando problemas:")
  console.log("1. Instala MongoDB Community: https://www.mongodb.com/try/download/community")
  console.log("2. Inicia el servicio: net start MongoDB")
  console.log("3. Actualiza .env:")
  console.log("   MONGODB_URI=mongodb://localhost:27017/legalreno")
  console.log("4. Prueba de nuevo\n")
}

diagnose()
