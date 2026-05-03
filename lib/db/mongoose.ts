import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

type GlobalWithMongoose = typeof globalThis & {
  _mongooseConn?: typeof mongoose | null;
  _mongoosePromise?: Promise<typeof mongoose> | null;
};

const cached = globalThis as GlobalWithMongoose;

export async function connectMongoose(): Promise<typeof mongoose> {
  const uri = MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not configured");
  }

  if (cached._mongooseConn) return cached._mongooseConn;

  if (!cached._mongoosePromise) {
    cached._mongoosePromise = mongoose.connect(uri, {
      dbName: process.env.MONGODB_DB ?? "talentos_candidate",
    });
  }

  cached._mongooseConn = await cached._mongoosePromise;
  return cached._mongooseConn;
}
