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

router.get("/activity", async (request, response, next) => {
  try {
    const provider = request.query.provider;
    const username = request.query.username;
    if (!(["github", "codeforces", "leetcode"] as const).includes(provider as "github" | "codeforces" | "leetcode") ||
      typeof username !== "string" || !/^[A-Za-z0-9_.-]{1,39}$/.test(username)) {
      response.status(400).json({ error: "Choose GitHub, Codeforces, or LeetCode and enter a valid public username." });
      return;
    }

    try {
      const items = provider === "github"
        ? await getGitHubActivity(username)
        : provider === "codeforces"
          ? await getCodeforcesActivity(username)
          : await getLeetCodeActivity(username);
      response.json({ provider, username, items });
    } catch (error) {
      const message = error instanceof Error ? error.message : "The activity source could not be reached.";
      const status = error instanceof Error && error.name === "TimeoutError" ? 504 : 502;
      response.status(status).json({ error: message });
    }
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

type ActivityItem = { id: string; title: string; detail: string; date: string; url: string };

async function getGitHubActivity(username: string): Promise<ActivityItem[]> {
  const response = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=30`, {
    headers: { Accept: "application/vnd.github+json", "User-Agent": "Intern-Tracker" },
    signal: AbortSignal.timeout(12_000),
  });
  if (response.status === 404) throw new Error("GitHub user was not found.");
  if (!response.ok) throw new Error("GitHub activity is unavailable right now.");
  const events: unknown = await response.json();
  if (!Array.isArray(events)) throw new Error("GitHub returned an unreadable activity list.");
  return events.flatMap((event: Record<string, unknown>) => {
    if (!event || typeof event.id !== "string" || typeof event.type !== "string" ||
      typeof event.created_at !== "string" || !event.repo || typeof event.repo !== "object") return [];
    const repoName = "name" in event.repo && typeof event.repo.name === "string" ? event.repo.name : "repository";
    const kind = event.type.replace("Event", "");
    return [{
      id: event.id,
      title: `${kind} · ${repoName}`,
      detail: githubEventDetail(kind, event.payload),
      date: event.created_at,
      url: `https://github.com/${repoName}`,
    }];
  }).slice(0, 20);
}

function githubEventDetail(kind: string, payload: unknown) {
  if (payload && typeof payload === "object" && "action" in payload && typeof payload.action === "string") {
    return `${kind} ${payload.action}`;
  }
  return kind === "Push" ? "Pushed changes" : kind;
}

async function getCodeforcesActivity(username: string): Promise<ActivityItem[]> {
  const response = await fetch(`https://codeforces.com/api/user.status?handle=${encodeURIComponent(username)}&from=1&count=20`, {
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) throw new Error("Codeforces activity is unavailable right now.");
  const payload: unknown = await response.json();
  if (!payload || typeof payload !== "object" || !("status" in payload) || payload.status !== "OK" ||
    !("result" in payload) || !Array.isArray(payload.result)) {
    throw new Error("Codeforces could not find that handle or return its activity.");
  }
  return payload.result.flatMap((submission: Record<string, unknown>) => {
    if (!Number.isInteger(submission.id) || !Number.isInteger(submission.creationTimeSeconds) ||
      !submission.problem || typeof submission.problem !== "object") return [];
    const problem = submission.problem as Record<string, unknown>;
    const name = typeof problem.name === "string" ? problem.name : "Problem";
    const contestId = Number.isInteger(problem.contestId) ? problem.contestId : undefined;
    const index = typeof problem.index === "string" ? problem.index : "";
    const verdict = typeof submission.verdict === "string" ? submission.verdict.replaceAll("_", " ") : "Pending";
    const id = String(submission.id);
    return [{
      id,
      title: `${contestId ?? "Codeforces"}${index ? ` · ${index}` : ""} · ${name}`,
      detail: verdict,
      date: new Date((submission.creationTimeSeconds as number) * 1000).toISOString(),
      url: contestId ? `https://codeforces.com/contest/${contestId}/submission/${id}` : `https://codeforces.com/submissions/${encodeURIComponent(username)}`,
    }];
  });
}

async function getLeetCodeActivity(username: string): Promise<ActivityItem[]> {
  const query = `query recentSubmissions { recentAcSubmissionList(username: "${username}", limit: 20) { id title titleSlug timestamp statusDisplay lang } }`;
  const response = await fetch(`https://leetcode.com/graphql?query=${encodeURIComponent(query)}`, {
    headers: { "User-Agent": "Intern-Tracker", Referer: "https://leetcode.com/" },
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) throw new Error("LeetCode activity is unavailable right now; its public query may have changed.");
  const payload: unknown = await response.json();
  if (!payload || typeof payload !== "object" || !("data" in payload) || !payload.data || typeof payload.data !== "object" ||
    !("recentAcSubmissionList" in payload.data) || !Array.isArray(payload.data.recentAcSubmissionList)) {
    throw new Error("LeetCode did not return recent submissions for that username.");
  }
  return payload.data.recentAcSubmissionList.flatMap((submission: Record<string, unknown>) => {
    if (typeof submission.title !== "string" || typeof submission.titleSlug !== "string" || typeof submission.timestamp !== "string") return [];
    return [{
      id: typeof submission.id === "string" ? submission.id : `${submission.titleSlug}-${submission.timestamp}`,
      title: submission.title,
      detail: [submission.statusDisplay, submission.lang].filter((part) => typeof part === "string").join(" · "),
      date: new Date(Number(submission.timestamp) * 1000).toISOString(),
      url: `https://leetcode.com/problems/${encodeURIComponent(submission.titleSlug)}/`,
    }];
  });
}

export default router;
