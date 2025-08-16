import { MongoClient, type Db } from "mongodb"

// Validate MongoDB Atlas connection format
if (!process.env.MONGODB_URI?.startsWith('mongodb+srv://')) {
  throw new Error('Invalid MongoDB Atlas connection string format')
}

// Validate JWT configuration
if (!process.env.JWT_SECRET || !process.env.JWT_REFRESH_SECRET) {
  throw new Error('JWT secrets not configured in environment variables')
}

// Singleton pattern for MongoDB connection
const client = new MongoClient(process.env.MONGODB_URI)
let clientPromise: Promise<MongoClient>

if (process.env.NODE_ENV === 'development') {
  // Use global variable to preserve connection during HMR
  const globalWithMongo = global as typeof globalThis & {
    _mongoClientPromise?: Promise<MongoClient>
  }
  
  if (!globalWithMongo._mongoClientPromise) {
    globalWithMongo._mongoClientPromise = client.connect()
  }
  clientPromise = globalWithMongo._mongoClientPromise
} else {
  // Production connection
  clientPromise = client.connect()
}

export async function connectToDatabase(): Promise<{ client: MongoClient; db: Db }> {
  const client = await clientPromise
  const db = client.db("library_management")
  return { client, db }
}

export default clientPromise
