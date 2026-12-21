import "dotenv/config";
import app from "./app.js";
import { connectDatabase, disconnectDatabase } from "./config/database.js";

const databaseConnectionAttempts = 3;
const databaseRetryDelayMs = 2_000;

async function startServer() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error("MONGODB_URI is required. Copy api/.env.example to api/.env.");
  }

  await connectWithRetry(mongoUri);
  console.log("Connected to MongoDB.");

  const port = Number(process.env.PORT ?? 4000);
  const server = app.listen(port, "127.0.0.1", () => {
    console.log("Intern Tracker API listening on http://127.0.0.1:" + port);
  });

  async function shutdown(signal: string) {
    console.log(signal + " received; closing the API.");
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  }

  process.once("SIGINT", () => void shutdown("SIGINT"));
  process.once("SIGTERM", () => void shutdown("SIGTERM"));
}

async function connectWithRetry(uri: string) {
  for (let attempt = 1; attempt <= databaseConnectionAttempts; attempt += 1) {
    try {
      await connectDatabase(uri);
      return;
    } catch {
      console.warn(`MongoDB connection attempt ${attempt} of ${databaseConnectionAttempts} failed.`);
      if (attempt === databaseConnectionAttempts) {
        throw new Error("Could not connect to MongoDB after 3 attempts. Check the connection URI and Atlas network access.");
      }
      await new Promise((resolve) => setTimeout(resolve, databaseRetryDelayMs));
    }
  }
}

void startServer().catch((error: unknown) => {
  console.error("Could not start the Intern Tracker API:", error);
  process.exitCode = 1;
});
