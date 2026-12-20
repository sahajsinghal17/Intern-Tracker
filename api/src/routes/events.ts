import { Router } from "express";
import { LOCAL_OWNER_ID } from "../config/owner.js";
import { EVENT_STATUSES, EVENT_TYPES, Event } from "../models/event.js";
import { Project } from "../models/project.js";

const router = Router();

router.get("/", async (_request, response, next) => {
  try {
    const events = await Event.find({ ownerId: LOCAL_OWNER_ID })
      .sort({ startAt: 1 })
      .limit(500)
      .lean();
    response.json({ events });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (request, response, next) => {
  try {
    const input = await normalizeEvent(request.body);
    if (!input) {
      response.status(400).json({ error: "Check the event type, title, dates, registration deadline, and link." });
      return;
    }
    const event = await Event.create({ ownerId: LOCAL_OWNER_ID, ...input });
    response.status(201).json({ event });
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (request, response, next) => {
  try {
    const input = await normalizeEvent(request.body);
    if (!input) {
      response.status(400).json({ error: "Check the event type, title, dates, registration deadline, and link." });
      return;
    }
    const event = await Event.findOneAndUpdate(
      { _id: request.params.id, ownerId: LOCAL_OWNER_ID },
      input,
      { new: true, runValidators: true },
    );
    if (!event) {
      response.status(404).json({ error: "Event not found." });
      return;
    }
    response.json({ event });
  } catch (error) {
    next(error);
  }
});

router.delete("/", async (_request, response, next) => {
  try {
    const result = await Event.deleteMany({ ownerId: LOCAL_OWNER_ID });
    response.json({ deleted: result.deletedCount });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (request, response, next) => {
  try {
    const event = await Event.findOneAndDelete({ _id: request.params.id, ownerId: LOCAL_OWNER_ID });
    if (!event) {
      response.status(404).json({ error: "Event not found." });
      return;
    }
    response.status(204).end();
  } catch (error) {
    next(error);
  }
});

async function normalizeEvent(raw: unknown) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const body = raw as Record<string, unknown>;
  if (!EVENT_TYPES.includes(body.type as (typeof EVENT_TYPES)[number])) return null;
  if (typeof body.title !== "string" || !body.title.trim() || body.title.trim().length > 160) return null;
  if (typeof body.startAt !== "string" || !Number.isFinite(new Date(body.startAt).getTime())) return null;
  const startAt = new Date(body.startAt);
  const endAt = body.endAt ? new Date(String(body.endAt)) : undefined;
  const registrationDeadline = body.registrationDeadline ? new Date(String(body.registrationDeadline)) : undefined;
  if (endAt && (!Number.isFinite(endAt.getTime()) || endAt < startAt)) return null;
  if (registrationDeadline && (!Number.isFinite(registrationDeadline.getTime()) || body.type !== "contest")) return null;
  if (body.link && (typeof body.link !== "string" || !isHttpUrl(body.link))) return null;
  if (body.status !== undefined && !EVENT_STATUSES.includes(body.status as (typeof EVENT_STATUSES)[number])) return null;
  if (body.isAllDay !== undefined && typeof body.isAllDay !== "boolean") return null;
  if (typeof body.notes === "string" && body.notes.length > 5000) return null;
  let projectId;
  if (body.projectId) {
    if (body.type !== "project_milestone" || typeof body.projectId !== "string") return null;
    const project = await Project.findOne({ _id: body.projectId, ownerId: LOCAL_OWNER_ID }).select("_id").lean();
    if (!project) return null;
    projectId = project._id;
  }
  let evidenceLinks: string[] = [];
  if (body.evidenceLinks !== undefined) {
    if (body.type !== "project_milestone" || !Array.isArray(body.evidenceLinks) || body.evidenceLinks.length > 20) return null;
    if (!body.evidenceLinks.every((item) => typeof item === "string" && item.length <= 2048 && isHttpUrl(item))) return null;
    evidenceLinks = [...new Set(body.evidenceLinks.map((item: string) => item.trim()).filter(Boolean))];
  }
  if (body.milestoneStatus !== undefined && (body.type !== "project_milestone" || !["planned", "in_progress", "completed"].includes(String(body.milestoneStatus)))) return null;
  return {
    type: body.type,
    title: body.title.trim(),
    startAt,
    ...(endAt ? { endAt } : {}),
    isAllDay: body.isAllDay ?? true,
    ...(registrationDeadline ? { registrationDeadline } : {}),
    link: typeof body.link === "string" ? body.link.trim() : "",
    notes: typeof body.notes === "string" ? body.notes.trim() : "",
    status: body.status ?? "upcoming",
    ...(projectId ? { projectId, evidenceLinks, milestoneStatus: body.milestoneStatus ?? "planned" } : {}),
  };
}

function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export default router;
