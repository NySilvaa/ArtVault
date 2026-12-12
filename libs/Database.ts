import { MongoClient } from "mongodb";
import { attachDatabasePool } from "@vercel/functions";

const globalForMongo = globalThis as unknown as { _mongoClientPromise?: Promise<MongoClient> };

async function connect(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI não está configurada no ambiente.");

 const client = new MongoClient(uri, {
  maxPoolSize: 10,
  maxIdleTimeMS: 5_000,
  serverSelectionTimeoutMS: 15_000,
  connectTimeoutMS: 15_000,
});
attachDatabasePool(client);

  return client.connect().catch((error) => {
    globalForMongo._mongoClientPromise = undefined;
    throw error;
  });
}

export async function getMongoClient(): Promise<MongoClient> {
  globalForMongo._mongoClientPromise ??= connect();
  return globalForMongo._mongoClientPromise;
}