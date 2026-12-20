import { Router } from "express";
import { LOCAL_OWNER_ID } from "../config/owner.js";
import { WeeklyReview } from "../models/weekly-review.js";

const router = Router();
const fields = ["wins", "difficulties", "nextFocus"] as const;

router.get("/", async (_request, response, next) => {
  try {
    const reviews = await WeeklyReview.find({ ownerId: LOCAL_OWNER_ID })
      .sort({ weekStart: -1 })
      .limit(5)
      .lean();
    response.json({ reviews });
  } catch (error) {
    next(error);
  }
});

router.get("/:weekStart", async (request, response, next) => {
  try {
    const weekStart = parseWeekStart(request.params.weekStart);
    if (!weekStart) {
      response.status(400).json({ error: "Week start must be a Monday in YYYY-MM-DD format." });
      return;
    }
    const review = await WeeklyReview.findOne({ ownerId: LOCAL_OWNER_ID, weekStart }).lean();
    response.json({ review });
  } catch (error) {
    next(error);
  }
});

router.put("/:weekStart", async (request, response, next) => {
  try {
    const weekStart = parseWeekStart(request.params.weekStart);
    if (!weekStart) {
      response.status(400).json({ error: "Week start must be a Monday in YYYY-MM-DD format." });
      return;
    }
    const body = request.body ?? {};
    for (const field of fields) {
      if (body[field] !== undefined && typeof body[field] !== "string") {
        response.status(400).json({ error: "Review answers must be text." });
        return;
      }
      if (typeof body[field] === "string" && body[field].length > 5000) {
        response.status(400).json({ error: "Each review answer must be 5,000 characters or fewer." });
        return;
      }
    }
    if (!fields.some((field) => typeof body[field] === "string" && body[field].trim().length > 0)) {
      response.status(400).json({ error: "Write something in at least one reflection field before saving." });
      return;
    }
    const review = await WeeklyReview.findOneAndUpdate(
      { ownerId: LOCAL_OWNER_ID, weekStart },
      {
        $set: {
          wins: body.wins?.trim() ?? "",
          difficulties: body.difficulties?.trim() ?? "",
          nextFocus: body.nextFocus?.trim() ?? "",
        },
        $setOnInsert: { ownerId: LOCAL_OWNER_ID, weekStart },
      },
      { new: true, upsert: true, runValidators: true },
    );
    response.json({ review });
  } catch (error) {
    next(error);
  }
});

function parseWeekStart(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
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

export default router;
