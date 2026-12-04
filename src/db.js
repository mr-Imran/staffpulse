import { MongoClient, ServerApiVersion } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.DB_NAME || "staffpulse";

let clientPromise = null;

/**
 * Returns a cached connected database handle.
 * Caching the promise keeps a single connection alive across
 * serverless invocations (Vercel) and local hot reloads.
 */
export async function getDb() {
  if (!uri) throw new Error("MONGODB_URI is not set");
  if (!clientPromise) {
    const client = new MongoClient(uri, {
      serverApi: { version: ServerApiVersion.v1, strict: true, deprecationErrors: true },
    });
    clientPromise = client.connect().catch((err) => {
      clientPromise = null;
      throw err;
    });
  }
  const client = await clientPromise;
  return client.db(dbName);
}

export async function collections() {
  const db = await getDb();
  return {
    users: db.collection("users"),
    works: db.collection("works"),
    payroll: db.collection("payroll"),
    messages: db.collection("messages"),
  };
}
