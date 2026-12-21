import cors from "cors";
import express from "express";
import { isDatabaseConnected } from "./config/database.js";
import sessionsRouter from "./routes/sessions.js";
import weeklyReviewsRouter from "./routes/weekly-reviews.js";
import weeklyGoalsRouter from "./routes/weekly-goals.js";
import outputUnitsRouter from "./routes/output-units.js";
import eventsRouter from "./routes/events.js";
import projectsRouter from "./routes/projects.js";
import integrationsRouter from "./routes/integrations.js";
import aiReviewRouter from "./routes/ai-review.js";

const app = express();
const webOrigin = process.env.WEB_ORIGIN ?? "http://localhost:3000";

app.use(cors({ origin: webOrigin }));
app.use(express.json({ limit: "1mb" }));
app.use("/api", sessionsRouter);
app.use("/api/weekly-reviews", weeklyReviewsRouter);
app.use("/api/weekly-goals", weeklyGoalsRouter);
app.use("/api/output-units", outputUnitsRouter);
app.use("/api/events", eventsRouter);
app.use("/api/projects", projectsRouter);
app.use("/api/integrations", integrationsRouter);
app.use("/api/ai", aiReviewRouter);

app.get("/api/health", (_request, response) => {
  const connected = isDatabaseConnected();

  response.status(connected ? 200 : 503).json({
    status: connected ? "ok" : "unavailable",
    service: "intern-tracker-api",
    database: connected ? "connected" : "disconnected",
  });
});

app.use((error: unknown, _request: express.Request, response: express.Response, _next: express.NextFunction) => {
  if (error instanceof SyntaxError) {
    response.status(400).json({ error: "Request body must be valid JSON." });
    return;
  }
  if (error && typeof error === "object" && "name" in error && error.name === "ValidationError") {
    response.status(400).json({ error: "Session details did not pass validation." });
    return;
  }
  console.error("API request failed:", error);
  response.status(500).json({ error: "Something went wrong while handling the request." });
});

export default app;
