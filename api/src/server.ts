import "dotenv/config";
import app from "./app.js";
import { connectDatabaseWithRetry, disconnectDatabase } from "./config/database.js";

async function startServer() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error("MONGODB_URI is required. Copy api/.env.example to api/.env.");
  }

  await connectDatabaseWithRetry(mongoUri);
  console.log("Connected to MongoDB.");

  const port = Number(process.env.PORT ?? 4000);
  const server = app.listen(port, () => {
    console.log("Intern Tracker API listening on port " + port);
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

void startServer().catch((error: unknown) => {
  console.error("Could not start the Intern Tracker API:", error);
  process.exitCode = 1;
});
