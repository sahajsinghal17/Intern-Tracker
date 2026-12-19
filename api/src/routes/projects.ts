import { Router } from "express";
import { LOCAL_OWNER_ID } from "../config/owner.js";
import { Event } from "../models/event.js";
import { Project, PROJECT_STATUSES } from "../models/project.js";
import { Session } from "../models/session.js";

const router = Router();

router.get("/", async (_request, response, next) => {
  try {
    const projects = await Project.find({ ownerId: LOCAL_OWNER_ID }).sort({ updatedAt: -1 }).lean();
    response.json({ projects });
  } catch (error) { next(error); }
});

router.get("/:id", async (request, response, next) => {
  try {
    const project = await Project.findOne({ _id: request.params.id, ownerId: LOCAL_OWNER_ID }).lean();
    if (!project) { response.status(404).json({ error: "Project not found." }); return; }
    const [milestones, sessions] = await Promise.all([
      Event.find({ ownerId: LOCAL_OWNER_ID, projectId: project._id, type: "project_milestone" }).sort({ startAt: 1 }).lean(),
      Session.find({ ownerId: LOCAL_OWNER_ID, projectId: project._id }).sort({ occurredAt: -1 }).limit(50).lean(),
    ]);
    response.json({ project, milestones, sessions });
  } catch (error) { next(error); }
});

router.post("/", async (request, response, next) => {
  try {
    const input = normalizeProject(request.body);
    if (!input) { response.status(400).json({ error: "Check the project name, status, and link fields." }); return; }
    const project = await Project.create({ ownerId: LOCAL_OWNER_ID, ...input });
    response.status(201).json({ project });
  } catch (error) { next(error); }
});

router.put("/:id", async (request, response, next) => {
  try {
    const input = normalizeProject(request.body);
    if (!input) { response.status(400).json({ error: "Check the project name, status, and link fields." }); return; }
    const project = await Project.findOneAndUpdate(
      { _id: request.params.id, ownerId: LOCAL_OWNER_ID },
      input,
      { new: true, runValidators: true },
    );
    if (!project) { response.status(404).json({ error: "Project not found." }); return; }
    response.json({ project });
  } catch (error) { next(error); }
});

router.delete("/:id", async (request, response, next) => {
  try {
    const filter = { ownerId: LOCAL_OWNER_ID, projectId: request.params.id };
    const project = await Project.findOne({ _id: request.params.id, ownerId: LOCAL_OWNER_ID }).select("_id");
    if (!project) { response.status(404).json({ error: "Project not found." }); return; }
    await Session.updateMany(filter, { $unset: { projectId: 1 } });
    await Event.deleteMany({ ...filter, type: "project_milestone" });
    const deleted = await Project.findOneAndDelete({ _id: project._id, ownerId: LOCAL_OWNER_ID });
    if (!deleted) { response.status(404).json({ error: "Project not found." }); return; }
    response.status(204).end();
  } catch (error) { next(error); }
});

function normalizeProject(raw: unknown) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const body = raw as Record<string, unknown>;
  if (typeof body.name !== "string" || !body.name.trim() || body.name.trim().length > 120) return null;
  if (body.status !== undefined && !PROJECT_STATUSES.includes(body.status as (typeof PROJECT_STATUSES)[number])) return null;
  if (typeof body.description === "string" && body.description.length > 5000) return null;
  const techStack = Array.isArray(body.techStack) && body.techStack.every((item) => typeof item === "string" && item.length <= 60)
    ? [...new Set(body.techStack.map((item: string) => item.trim()).filter(Boolean))]
    : body.techStack === undefined ? [] : null;
  if (!techStack) return null;
  if (!validOptionalUrl(body.repositoryUrl) || !validOptionalUrl(body.demoUrl)) return null;
  return {
    name: body.name.trim(),
    description: typeof body.description === "string" ? body.description.trim() : "",
    status: body.status ?? "active",
    techStack,
    repositoryUrl: typeof body.repositoryUrl === "string" ? body.repositoryUrl.trim() : "",
    demoUrl: typeof body.demoUrl === "string" ? body.demoUrl.trim() : "",
  };
}

function validOptionalUrl(value: unknown) {
  if (!value) return true;
  if (typeof value !== "string") return false;
  try { const url = new URL(value); return url.protocol === "http:" || url.protocol === "https:"; }
  catch { return false; }
}

export default router;
