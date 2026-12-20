import { Router } from "express";
import { LOCAL_OWNER_ID } from "../config/owner.js";
import { Session, SESSION_TRACKS } from "../models/session.js";
import { GOAL_METRICS, WeeklyGoal } from "../models/weekly-goal.js";

const router = Router();

router.get("/history", async (request, response, next) => {
  try {
    const requested = Number(request.query.weeks ?? 12);
    if (![4, 12, 26].includes(requested)) {
      response.status(400).json({ error: "Choose a history range of 4, 12, or 26 weeks." });
      return;
    }
    const currentStart = currentWeekStart();
    const firstStart = new Date(currentStart);
    firstStart.setDate(firstStart.getDate() - (requested - 1) * 7);
    const sessions = await Session.find({
      ownerId: LOCAL_OWNER_ID,
      occurredAt: { $gte: firstStart },
    }).select("track durationMinutes outputQuantity outputUnit occurredAt").lean();
    const weeks = Array.from({ length: requested }, (_, index) => {
      const start = new Date(firstStart);
      start.setDate(start.getDate() + index * 7);
      const byTrack = Object.fromEntries(SESSION_TRACKS.map((track) => [track, { minutes: 0, sessions: 0 }]));
      const outputTotals = Object.fromEntries(SESSION_TRACKS.map((track) => [track, new Map<string, { unit: string; quantity: number }>()])) as Record<string, Map<string, { unit: string; quantity: number }>>;
      for (const session of sessions) {
        const sessionWeek = new Date(session.occurredAt);
        sessionWeek.setHours(0, 0, 0, 0);
        sessionWeek.setDate(sessionWeek.getDate() - ((sessionWeek.getDay() + 6) % 7));
        if (sessionWeek.getTime() === start.getTime()) {
          byTrack[session.track].sessions += 1;
          byTrack[session.track].minutes += session.durationMinutes;
          if (Number.isInteger(session.outputQuantity) && session.outputQuantity && session.outputUnit?.trim()) {
            const unit = session.outputUnit.trim();
            const unitKey = unit.toLocaleLowerCase();
            const previous = outputTotals[session.track].get(unitKey);
            outputTotals[session.track].set(unitKey, {
              unit: previous?.unit ?? unit,
              quantity: (previous?.quantity ?? 0) + session.outputQuantity,
            });
          }
        }
      }
      const outputsByTrack = Object.fromEntries(SESSION_TRACKS.map((track) => [track, Array.from(outputTotals[track].values())]));
      return { weekStart: start.toISOString(), byTrack, outputsByTrack };
    });
    response.json({ weeks });
  } catch (error) {
    next(error);
  }
});

router.get("/", async (_request, response, next) => {
  try {
    const start = currentWeekStart();
    const [goals, sessions] = await Promise.all([
      WeeklyGoal.find({ ownerId: LOCAL_OWNER_ID }).sort({ track: 1, metric: 1, outputUnit: 1 }).lean(),
      Session.find({ ownerId: LOCAL_OWNER_ID, occurredAt: { $gte: start } })
        .select("track durationMinutes outputQuantity outputUnit")
        .lean(),
    ]);
    const withActuals = goals.map((goal) => {
      const actual = sessions.reduce((total, session) => {
        if (session.track !== goal.track) return total;
        if (goal.metric === "minutes") return total + session.durationMinutes;
        if (goal.metric === "sessions") return total + 1;
        if (session.outputUnit?.trim().toLocaleLowerCase() !== goal.unitKey) return total;
        return total + (session.outputQuantity ?? 0);
      }, 0);
      return { ...goal, actual };
    });
    response.json({ weekStart: start.toISOString(), goals: withActuals });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (request, response, next) => {
  try {
    const input = normalizeGoal(request.body);
    if (!input) {
      response.status(400).json({ error: "Choose a track, valid goal type, positive whole-number target, and matching output unit when needed." });
      return;
    }
    const goal = await WeeklyGoal.create({ ownerId: LOCAL_OWNER_ID, ...input });
    response.status(201).json({ goal });
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (request, response, next) => {
  try {
    const input = normalizeGoal(request.body);
    if (!input) {
      response.status(400).json({ error: "Choose a track, valid goal type, positive whole-number target, and matching output unit when needed." });
      return;
    }
    const goal = await WeeklyGoal.findOneAndUpdate(
      { _id: request.params.id, ownerId: LOCAL_OWNER_ID },
      input,
      { new: true, runValidators: true },
    );
    if (!goal) {
      response.status(404).json({ error: "Weekly goal not found." });
      return;
    }
    response.json({ goal });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (request, response, next) => {
  try {
    const goal = await WeeklyGoal.findOneAndDelete({ _id: request.params.id, ownerId: LOCAL_OWNER_ID });
    if (!goal) {
      response.status(404).json({ error: "Weekly goal not found." });
      return;
    }
    response.status(204).end();
  } catch (error) {
    next(error);
  }
});

function normalizeGoal(raw: unknown) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const body = raw as Record<string, unknown>;
  if (!SESSION_TRACKS.includes(body.track as (typeof SESSION_TRACKS)[number])) return null;
  if (!GOAL_METRICS.includes(body.metric as (typeof GOAL_METRICS)[number])) return null;
  if (typeof body.target !== "number" || !Number.isInteger(body.target) || body.target < 1 || body.target > 100000) return null;
  if (body.metric === "output") {
    if (typeof body.outputUnit !== "string" || !body.outputUnit.trim() || body.outputUnit.trim().length > 80) return null;
    const outputUnit = body.outputUnit.trim();
    return { track: body.track, metric: body.metric, target: body.target, outputUnit, unitKey: outputUnit.toLocaleLowerCase() };
  }
  if (body.outputUnit && (typeof body.outputUnit !== "string" || body.outputUnit.trim())) return null;
  return { track: body.track, metric: body.metric, target: body.target, outputUnit: "", unitKey: "" };
}

function currentWeekStart() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  return start;
}

export default router;
