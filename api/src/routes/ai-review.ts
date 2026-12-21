import Groq, { APIError } from "groq-sdk";
import { Router } from "express";
import { LOCAL_OWNER_ID } from "../config/owner.js";
import { Session, SESSION_TRACKS } from "../models/session.js";
import { WeeklyGoal } from "../models/weekly-goal.js";

const router = Router();

router.post("/weekly-review/draft", async (request, response) => {
  const weekStart = parseWeekStart(request.body?.weekStart);
  if (!weekStart) {
    response.status(400).json({ error: "Week start must be a Monday in YYYY-MM-DD format." });
    return;
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    response.status(503).json({ error: "Add GROQ_API_KEY to api/.env to generate a draft." });
    return;
  }

  try {
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);
    const [sessions, goals] = await Promise.all([
      Session.find({
        ownerId: LOCAL_OWNER_ID,
        occurredAt: { $gte: weekStart, $lt: weekEnd },
      }).select("track durationMinutes outputQuantity outputUnit occurredAt").lean(),
      WeeklyGoal.find({ ownerId: LOCAL_OWNER_ID }).select("track metric target outputUnit unitKey").lean(),
    ]);

    const activity = SESSION_TRACKS.map((track) => {
      const trackSessions = sessions.filter((session) => session.track === track);
      const outputTotals = new Map<string, { unit: string; quantity: number }>();
      for (const session of trackSessions) {
        if (!session.outputQuantity || !session.outputUnit?.trim()) continue;
        const unit = session.outputUnit.trim();
        const key = unit.toLocaleLowerCase();
        const previous = outputTotals.get(key);
        outputTotals.set(key, {
          unit: previous?.unit ?? unit,
          quantity: (previous?.quantity ?? 0) + session.outputQuantity,
        });
      }
      return {
        track,
        sessionCount: trackSessions.length,
        minutes: trackSessions.reduce((sum, session) => sum + session.durationMinutes, 0),
        outputs: [...outputTotals.values()],
      };
    });

    const goalSummary = goals.map((goal) => {
      const trackSessions = sessions.filter((session) => session.track === goal.track);
      let actual = 0;
      if (goal.metric === "minutes") actual = trackSessions.reduce((sum, session) => sum + session.durationMinutes, 0);
      if (goal.metric === "sessions") actual = trackSessions.length;
      if (goal.metric === "output") {
        actual = trackSessions.reduce((sum, session) =>
          session.outputUnit?.trim().toLocaleLowerCase() === goal.unitKey
            ? sum + (session.outputQuantity ?? 0)
            : sum, 0);
      }
      return {
        track: goal.track,
        metric: goal.metric,
        target: goal.target,
        actual,
        ...(goal.metric === "output" ? { unit: goal.outputUnit } : {}),
      };
    });

    const client = new Groq({ apiKey });
    const generated = await client.chat.completions.create({
      model: process.env.GROQ_MODEL ?? "openai/gpt-oss-20b",
      max_completion_tokens: 700,
      messages: [
        {
          role: "system",
          content: [
            "Draft a thoughtful weekly preparation reflection for a personal journal.",
            "Use only the structured activity totals and goals provided. Do not invent events, feelings, causes, or achievements.",
            "If the numbers do not support a confident statement, say so briefly and suggest a useful question to reflect on.",
            "Keep each answer concise, specific, and editable. Avoid judging the user or turning activity into a score.",
            "Return three short text fields: wins, difficulties, and nextFocus.",
          ].join(" "),
        },
        { role: "user", content: JSON.stringify({ weekStart: formatDate(weekStart), activity, goals: goalSummary }) },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "weekly_review_draft",
          strict: true,
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              wins: { type: "string" },
              difficulties: { type: "string" },
              nextFocus: { type: "string" },
            },
            required: ["wins", "difficulties", "nextFocus"],
          },
        },
      },
    });

    const text = generated.choices[0]?.message.content;
    if (!text) {
      response.status(502).json({ error: "Groq did not return a review draft. Try again." });
      return;
    }
    const draft = JSON.parse(text) as { wins: string; difficulties: string; nextFocus: string };
    response.json({ draft });
  } catch (error) {
    if (error instanceof APIError) {
      console.error("Groq weekly review request failed:", {
        status: error.status,
      });
      if (error.status === 401 || error.status === 403) {
        response.status(502).json({ error: "Groq rejected the API key or its access. Check GROQ_API_KEY." });
        return;
      }
      if (error.status === 429) {
        response.status(429).json({ error: "Groq's free-plan request or token limit was reached. Try again after the limit resets." });
        return;
      }
      if (error.status === 400 || error.status === 404) {
        response.status(502).json({ error: "Groq rejected the model or request. Check GROQ_MODEL in api/.env." });
        return;
      }
    } else {
      console.error("Could not connect to Groq for weekly review draft.");
    }
    response.status(502).json({ error: "Groq could not generate a draft right now. Check the API connection and try again." });
  }
});

function parseWeekStart(value: unknown): Date | null {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day ||
    date.getDay() !== 1
  ) return null;
  return date;
}

function formatDate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export default router;
