import mongoose from "mongoose";

const connectionTimeoutMs = 10_000;
const connectionAttempts = 3;
const retryDelayMs = 2_000;
let connectionAttempt: Promise<void> | null = null;

export async function connectDatabase(uri: string): Promise<void> {
  if (mongoose.connection.readyState === 1) return;
  if (connectionAttempt) return connectionAttempt;

  connectionAttempt = mongoose.connect(uri, { serverSelectionTimeoutMS: connectionTimeoutMs }).then(() => undefined);
  try {
    await connectionAttempt;
  } finally {
    connectionAttempt = null;
  }
}

export async function connectDatabaseWithRetry(uri: string): Promise<void> {
  for (let attempt = 1; attempt <= connectionAttempts; attempt += 1) {
    try {
      await connectDatabase(uri);
      return;
    } catch {
      if (attempt === connectionAttempts) {
        throw new Error("Could not connect to MongoDB after 3 attempts. Check the connection URI and Atlas network access.");
      }
      await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
    }
  }
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}

export function isDatabaseConnected(): boolean {
  return mongoose.connection.readyState === 1;
}
