import { Router } from "express";
import { LOCAL_OWNER_ID } from "../config/owner.js";
import { SESSION_TRACKS } from "../models/session.js";
import { OutputUnit } from "../models/output-unit.js";

const router = Router();
const defaults: Record<(typeof SESSION_TRACKS)[number], string[]> = {
  CP: ["Problems solved", "Problems upsolved", "Contests completed"],
  DSA: ["Problems solved", "Patterns practiced", "Mock interviews completed"],
  DL: ["Experiments completed", "Papers read", "Course modules completed"],
  DEV: ["Features shipped", "Bugs fixed", "Milestones completed"],
};

router.get("/", async (request, response, next) => {
  try {
    const track = request.query.track;
    if (typeof track !== "string" || !SESSION_TRACKS.includes(track as (typeof SESSION_TRACKS)[number])) {
      response.status(400).json({ error: "Choose a valid track." });
      return;
    }
    const saved = await OutputUnit.find({ ownerId: LOCAL_OWNER_ID, track }).sort({ label: 1 }).lean();
    const byKey = new Map(defaults[track as (typeof SESSION_TRACKS)[number]].map((label) => [label.toLowerCase(), { label, custom: false }]));
    for (const unit of saved) byKey.set(unit.unitKey, { label: unit.label, custom: true });
    response.json({ units: [...byKey.values()] });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (request, response, next) => {
  try {
    const { track, label } = request.body ?? {};
    if (!SESSION_TRACKS.includes(track)) {
      response.status(400).json({ error: "Choose a valid track." });
      return;
    }
    const trackCode = track as (typeof SESSION_TRACKS)[number];
    if (typeof label !== "string" || !label.trim() || label.trim().length > 80) {
      response.status(400).json({ error: "Unit label must contain 1 to 80 characters." });
      return;
    }
    const normalized = label.trim();
    const unitKey = normalized.toLocaleLowerCase();
    const existing = await OutputUnit.findOne({ ownerId: LOCAL_OWNER_ID, track, unitKey }).lean();
    if (existing || defaults[trackCode].some((item) => item.toLowerCase() === unitKey)) {
      response.status(409).json({ error: "That unit is already available for this track." });
      return;
    }
    const unit = await OutputUnit.create({ ownerId: LOCAL_OWNER_ID, track, label: normalized, unitKey });
    response.status(201).json({ unit: { label: unit.label, custom: true } });
  } catch (error) {
    next(error);
  }
});

export default router;
