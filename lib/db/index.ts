import { MongoClient, Db } from "mongodb"

if (!process.env.MONGODB_URI) {
  throw new Error('Invalid/Missing environment variable: "MONGODB_URI"')
}

const uri = process.env.MONGODB_URI

// Detectar si es MongoDB Atlas (cloud) o local
const isAtlas = uri.includes('mongodb+srv://') || uri.includes('mongodb.net')

// Opciones de conexión
const options: any = {
  // Timeouts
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

let client: MongoClient
let clientPromise: Promise<MongoClient>

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined
}

if (process.env.NODE_ENV === "development") {
  if (!global._mongoClientPromise) {
    client = new MongoClient(uri, options)
    global._mongoClientPromise = client.connect()
  }
  clientPromise = global._mongoClientPromise
} else {
  client = new MongoClient(uri, options)
  clientPromise = client.connect()
}

export default clientPromise

export async function getDb(): Promise<Db> {
  const client = await clientPromise
  return client.db(process.env.MONGODB_DB_NAME || "legalreno")
}

// Collection helpers
export async function getCollection<T>(collectionName: string) {
  const db = await getDb()
  return db.collection<T>(collectionName)
}
