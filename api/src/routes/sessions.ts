import { Router } from "express";
import { LOCAL_OWNER_ID } from "../config/owner.js";
import { Session, SESSION_TRACKS } from "../models/session.js";

const router = Router();

router.get("/sessions", async (request, response, next) => {
  try {
    const track = request.query.track;
    if (typeof track === "string" && !SESSION_TRACKS.includes(track as (typeof SESSION_TRACKS)[number])) {
      response.status(400).json({ error: "Track must be CP, DSA, DL, or DEV." });
      return;
    }

    const sessions = await Session.find({
      ownerId: LOCAL_OWNER_ID,
      ...(typeof track === "string" ? { track } : {}),
    })
      .sort({ occurredAt: -1, createdAt: -1 })
      .limit(50)
      .lean();

    response.json({ sessions });
  } catch (error) {
    next(error);
  }
});

router.post("/sessions", async (request, response, next) => {
  try {
    const { track, title, durationMinutes, link, occurredAt, result, notes } = request.body ?? {};

    if (!SESSION_TRACKS.includes(track)) {
      response.status(400).json({ error: "Choose a valid preparation track." });
      return;
    }
    if (typeof title !== "string" || !title.trim()) {
      response.status(400).json({ error: "Describe what you worked on." });
      return;
    }
    if (!Number.isInteger(durationMinutes) || durationMinutes < 1 || durationMinutes > 1440) {
      response.status(400).json({ error: "Time must be between 1 and 1,440 whole minutes." });
      return;
    }
    if (typeof link !== "string" || !isHttpUrl(link)) {
      response.status(400).json({ error: "Add a valid link starting with http:// or https://." });
      return;
    }

    const session = await Session.create({
      ownerId: LOCAL_OWNER_ID,
      track,
      title: title.trim(),
      durationMinutes,
      link: link.trim(),
      ...(occurredAt ? { occurredAt: new Date(occurredAt) } : {}),
      ...(typeof result === "string" && result.trim() ? { result: result.trim() } : {}),
      ...(typeof notes === "string" && notes.trim() ? { notes: notes.trim() } : {}),
    });

    response.status(201).json({ session });
  } catch (error) {
    next(error);
  }
});

router.patch("/sessions/:id", async (request, response, next) => {
  try {
    const { track, title, durationMinutes, link, occurredAt, result, notes } = request.body ?? {};
    if (!SESSION_TRACKS.includes(track)) {
      response.status(400).json({ error: "Choose a valid preparation track." });
      return;
    }
    if (typeof title !== "string" || !title.trim()) {
      response.status(400).json({ error: "Describe what you worked on." });
      return;
    }
    if (!Number.isInteger(durationMinutes) || durationMinutes < 1 || durationMinutes > 1440) {
      response.status(400).json({ error: "Time must be between 1 and 1,440 whole minutes." });
      return;
    }
    if (typeof link !== "string" || !isHttpUrl(link)) {
      response.status(400).json({ error: "Add a valid link starting with http:// or https://." });
      return;
    }
    const session = await Session.findOneAndUpdate(
      { _id: request.params.id, ownerId: LOCAL_OWNER_ID },
      {
        track,
        title: title.trim(),
        durationMinutes,
        link: link.trim(),
        ...(occurredAt ? { occurredAt: new Date(occurredAt) } : {}),
        result: typeof result === "string" ? result.trim() : "",
        notes: typeof notes === "string" ? notes.trim() : "",
      },
      { new: true, runValidators: true },
    );
    if (!session) {
      response.status(404).json({ error: "Session not found." });
      return;
    }
    response.json({ session });
  } catch (error) {
    next(error);
  }
});

router.delete("/sessions/:id", async (request, response, next) => {
  try {
    const session = await Session.findOneAndDelete({
      _id: request.params.id,
      ownerId: LOCAL_OWNER_ID,
    });
    if (!session) {
      response.status(404).json({ error: "Session not found." });
      return;
    }
    response.status(204).end();
  } catch (error) {
    next(error);
  }
});

router.get("/summary", async (_request, response, next) => {
  try {
    const weekStart = new Date();
    weekStart.setHours(0, 0, 0, 0);
    weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));

    const totals = await Session.aggregate([
      { $match: { ownerId: LOCAL_OWNER_ID, occurredAt: { $gte: weekStart } } },
      {
        $group: {
          _id: "$track",
          sessions: { $sum: 1 },
          minutes: { $sum: "$durationMinutes" },
        },
      },
    ]);

    const byTrack = Object.fromEntries(
      SESSION_TRACKS.map((track) => [track, { sessions: 0, minutes: 0 }]),
    );
    for (const total of totals) {
      byTrack[total._id as (typeof SESSION_TRACKS)[number]] = {
        sessions: total.sessions,
        minutes: total.minutes,
      };
    }

    response.json({
      weekStart: weekStart.toISOString(),
      sessions: totals.reduce((sum, total) => sum + total.sessions, 0),
      minutes: totals.reduce((sum, total) => sum + total.minutes, 0),
      byTrack,
    });
  } catch (error) {
    next(error);
  }
});

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export default router;
