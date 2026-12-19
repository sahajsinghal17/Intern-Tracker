import { Router } from "express";
import { LOCAL_OWNER_ID } from "../config/owner.js";
import { Event } from "../models/event.js";

const router = Router();
const CODEFORCES_CONTESTS_URL = "https://codeforces.com/api/contest.list?gym=false";
const CONTEST_CACHE_MS = 30_000;
let contestCache: CodeforcesContest[] = [];
let contestCacheTime = 0;

type CodeforcesContest = {
  id: number;
  name: string;
  phase: string;
  startTimeSeconds?: number;
  durationSeconds?: number;
};

router.post("/codeforces/contests/import", async (request, response, next) => {
  try {
    const daysAhead = request.body?.daysAhead;
    if (!Number.isInteger(daysAhead) || daysAhead < 1 || daysAhead > 365) {
      response.status(400).json({ error: "Choose a look-ahead window from 1 to 365 days." });
      return;
    }
    let contests: CodeforcesContest[];
    try {
      contests = await fetchCodeforcesContests();
    } catch (error) {
      if (error instanceof Error && error.name === "TimeoutError") {
        response.status(504).json({ error: "Codeforces did not respond in time. Try again shortly." });
      } else {
        response.status(502).json({ error: "Codeforces could not provide its contest schedule right now." });
      }
      return;
    }

    const nowSeconds = Math.floor(Date.now() / 1000);
    const cutoffSeconds = nowSeconds + daysAhead * 24 * 60 * 60;
    const upcoming = contests.filter((contest) =>
      contest.phase === "BEFORE" &&
      Number.isInteger(contest.id) &&
      typeof contest.name === "string" &&
      Number.isInteger(contest.startTimeSeconds) &&
      (contest.startTimeSeconds as number) > nowSeconds &&
      (contest.startTimeSeconds as number) <= cutoffSeconds &&
      Number.isFinite(contest.durationSeconds) &&
      (contest.durationSeconds as number) > 0,
    );
    const importedIds = await Event.find({
      ownerId: LOCAL_OWNER_ID,
      source: "codeforces",
      sourceEventId: { $in: upcoming.map((contest) => String(contest.id)) },
    }).distinct("sourceEventId");
    const importedSet = new Set(importedIds);
    const fresh = upcoming.filter((contest) => !importedSet.has(String(contest.id)));

    if (fresh.length) {
      await Event.insertMany(fresh.map((contest) => {
        const startAt = new Date((contest.startTimeSeconds as number) * 1000);
        return {
          ownerId: LOCAL_OWNER_ID,
          source: "codeforces",
          sourceEventId: String(contest.id),
          type: "contest",
          title: contest.name.trim().slice(0, 160) || `Codeforces contest ${contest.id}`,
          startAt,
          endAt: new Date(startAt.getTime() + (contest.durationSeconds as number) * 1000),
          isAllDay: false,
          link: `https://codeforces.com/contests/${contest.id}`,
          notes: "Imported from the Codeforces contest schedule.",
          status: "upcoming",
        };
      }), { ordered: false });
    }

    response.json({ imported: fresh.length, alreadyImported: upcoming.length - fresh.length, daysAhead });
  } catch (error) {
    next(error);
  }
});

async function fetchCodeforcesContests() {
  if (Date.now() - contestCacheTime < CONTEST_CACHE_MS && contestCacheTime > 0) return contestCache;
  const upstream = await fetch(CODEFORCES_CONTESTS_URL, { signal: AbortSignal.timeout(12_000) });
  if (!upstream.ok) throw new Error("Codeforces request failed.");
  const payload: unknown = await upstream.json();
  if (!isCodeforcesResponse(payload)) throw new Error("Codeforces response was invalid.");
  contestCache = payload.result;
  contestCacheTime = Date.now();
  return contestCache;
}

function isCodeforcesResponse(value: unknown): value is { status: "OK"; result: CodeforcesContest[] } {
  return Boolean(
    value && typeof value === "object" &&
    "status" in value && value.status === "OK" &&
    "result" in value && Array.isArray(value.result) && value.result.every((contest) =>
      Boolean(contest && typeof contest === "object" &&
        "id" in contest && typeof contest.id === "number" &&
        "name" in contest && typeof contest.name === "string" &&
        "phase" in contest && typeof contest.phase === "string"),
    ),
  );
}

export default router;
