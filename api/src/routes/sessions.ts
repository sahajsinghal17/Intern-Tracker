import { Router } from "express";
import mongoose from "mongoose";
import { LOCAL_OWNER_ID } from "../config/owner.js";
import { Project } from "../models/project.js";
import {
  CP_ACTIVITY_TYPES,
  CP_PLATFORMS,
  DEV_WORK_TYPES,
  DL_MATERIAL_TYPES,
  DSA_DIFFICULTIES,
  Session,
  SESSION_TRACKS,
} from "../models/session.js";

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
    const { track, title, durationMinutes, link, occurredAt, result, notes, outputQuantity, outputUnit, projectId } = request.body ?? {};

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
    const details = normalizeDetails(track, request.body?.details);
    if (!details) {
      response.status(400).json({ error: "Track details are invalid. Check the options and text lengths." });
      return;
    }
    const output = normalizeOutput(outputQuantity, outputUnit);
    if (!output) {
      response.status(400).json({ error: "Enter a whole-number output quantity and its unit together." });
      return;
    }
    const linkedProject = await verifyProject(track, projectId);
    if (linkedProject === null) {
      response.status(400).json({ error: "Choose a valid project for a development session." });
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
      details,
      ...output,
      ...(linkedProject ? { projectId: linkedProject } : {}),
    });

    response.status(201).json({ session });
  } catch (error) {
    next(error);
  }
});

router.patch("/sessions/:id", async (request, response, next) => {
  try {
    const { track, title, durationMinutes, link, occurredAt, result, notes, outputQuantity, outputUnit, projectId } = request.body ?? {};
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
    const details = normalizeDetails(track, request.body?.details);
    if (!details) {
      response.status(400).json({ error: "Track details are invalid. Check the options and text lengths." });
      return;
    }
    const output = normalizeOutput(outputQuantity, outputUnit);
    if (!output) {
      response.status(400).json({ error: "Enter a whole-number output quantity and its unit together." });
      return;
    }
    const linkedProject = await verifyProject(track, projectId);
    if (linkedProject === null) {
      response.status(400).json({ error: "Choose a valid project for a development session." });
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
        details,
        outputQuantity: output.outputQuantity,
        outputUnit: output.outputUnit,
        projectId: linkedProject,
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

function normalizeDetails(track: (typeof SESSION_TRACKS)[number], raw: unknown): Record<string, string> | null {
  if (raw === undefined || raw === null) return {};
  if (typeof raw !== "object" || Array.isArray(raw)) return null;
  const values = raw as Record<string, unknown>;
  const fields: Record<string, { maxLength?: number; options?: readonly string[] }> = {
    ...(track === "CP" ? {
      platform: { options: CP_PLATFORMS },
      activityType: { options: CP_ACTIVITY_TYPES },
    } : {}),
    ...(track === "DSA" ? {
      pattern: { maxLength: 100 },
      difficulty: { options: DSA_DIFFICULTIES },
    } : {}),
    ...(track === "DL" ? {
      materialType: { options: DL_MATERIAL_TYPES },
      topic: { maxLength: 160 },
    } : {}),
    ...(track === "DEV" ? {
      projectName: { maxLength: 120 },
      workType: { options: DEV_WORK_TYPES },
    } : {}),
  };
  const cleaned: Record<string, string> = {};
  for (const [field, rule] of Object.entries(fields)) {
    const value = values[field];
    if (value === undefined || value === "") continue;
    if (typeof value !== "string") return null;
    const trimmed = value.trim();
    if (rule.options && !rule.options.includes(trimmed)) return null;
    if (rule.maxLength && trimmed.length > rule.maxLength) return null;
    if (trimmed) cleaned[field] = trimmed;
  }
  return cleaned;
}

function normalizeOutput(quantity: unknown, unit: unknown): { outputQuantity?: number; outputUnit?: string } | null {
  if (unit !== undefined && unit !== null && typeof unit !== "string") return null;
  const hasQuantity = quantity !== undefined && quantity !== null && quantity !== "";
  const hasUnit = typeof unit === "string" && unit.trim().length > 0;
  if (!hasQuantity && !hasUnit) return {};
  if (!hasQuantity || !hasUnit || typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1 || quantity > 100000) return null;
  if ((unit as string).trim().length > 80) return null;
  return { outputQuantity: quantity, outputUnit: (unit as string).trim() };
}

async function verifyProject(track: unknown, projectId: unknown) {
  if (!projectId) return undefined;
  if (track !== "DEV" || typeof projectId !== "string" || !mongoose.isValidObjectId(projectId)) return null;
  const project = await Project.findOne({ _id: projectId, ownerId: LOCAL_OWNER_ID }).select("_id").lean();
  return project?._id ?? null;
}

export default router;
