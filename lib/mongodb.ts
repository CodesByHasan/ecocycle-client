import { MongoClient } from "mongodb";

const globalForMongo = globalThis as typeof globalThis & {
  __ecocycleMongoClient?: MongoClient;
};

function getMongoUri(): string {
  const uri = process.env.DATABASE_URL?.trim();
  if (!uri) {
    throw new Error("DATABASE_URL environment variable is required for Better Auth.");
  }
  return uri;
}

export function getMongoClient(): MongoClient {
  if (!globalForMongo.__ecocycleMongoClient) {
    globalForMongo.__ecocycleMongoClient = new MongoClient(getMongoUri(), {
      serverSelectionTimeoutMS: 10_000,
    });
  }
  return globalForMongo.__ecocycleMongoClient;
}

export function getMongoDb() {
  return getMongoClient().db();
}

/** After a failed first connect the driver keeps a closed topology; connect() rebuilds it. */
export async function ensureMongoConnected(): Promise<void> {
  await getMongoClient().connect();
}
