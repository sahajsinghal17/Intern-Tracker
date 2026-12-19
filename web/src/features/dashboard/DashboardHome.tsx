"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import styles from "../../app/page.module.css";

type Track = "CP" | "DSA" | "DL" | "DEV";
type Session = { _id: string; track: Track; title: string; durationMinutes: number; occurredAt: string; link: string };
type Goal = { _id: string; track: Track; metric: "minutes" | "sessions" | "output"; target: number; actual: number; outputUnit: string };
type Summary = { sessions: number; minutes: number; byTrack: Record<Track, { sessions: number; minutes: number }> };
type CalendarEvent = { _id: string; title: string; type: string; startAt: string; endAt?: string; status: string; link?: string };
const api = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:4000/api";
const trackNames: Record<Track, string> = { CP: "Competitive programming", DSA: "Data structures & algorithms", DL: "Deep learning", DEV: "Development" };
const trackStyles: Record<Track, string> = { CP: "vermilion", DSA: "cobalt", DL: "moss", DEV: "ochre" };

export default function DashboardHome() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const [summaryResponse, sessionsResponse, goalsResponse, eventsResponse] = await Promise.all([
        fetch(`${api}/summary`), fetch(`${api}/sessions`), fetch(`${api}/weekly-goals`), fetch(`${api}/events`),
      ]);
      if (!summaryResponse.ok || !sessionsResponse.ok || !goalsResponse.ok || !eventsResponse.ok) throw new Error("Could not load your journal overview.");
      const [summaryData, sessionData, goalData, eventData] = await Promise.all([
        summaryResponse.json(), sessionsResponse.json(), goalsResponse.json(), eventsResponse.json(),
      ]);
      setSummary(summaryData);
      setSessions(sessionData.sessions);
      setGoals(goalData.goals);
      setEvents(eventData.events);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not reach the local API.");
    } finally {
      setLoading(false);
    }
  }, []);

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const weekEnd = new Date(todayStart);
  weekEnd.setDate(weekEnd.getDate() + 7);
  const upcomingEvents = events
    .filter((event) => {
      const start = new Date(event.startAt);
      const end = event.endAt ? new Date(event.endAt) : start;
      return event.status === "upcoming" && start < weekEnd && end >= todayStart;
    })
    .sort((a, b) => a.startAt.localeCompare(b.startAt));

  function eventDayLabel(dateString: string) {
    const eventDate = new Date(dateString);
    if (eventDate.toDateString() === todayStart.toDateString()) return "Today";
    return eventDate.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
  }

  useEffect(() => {
    queueMicrotask(() => void load());
    window.addEventListener("intern-tracker:sessions-changed", load);
    return () => window.removeEventListener("intern-tracker:sessions-changed", load);
  }, [load]);

  return <div className={styles.dashboardHome}>
    <section className={styles.homeWelcome}>
      <div><p className={styles.eyebrow}>Your preparation, in one place</p><h1>This week,<br /><em>so far.</em></h1></div>
      <div className={styles.homeWeekSummary}>
        <span>{loading ? "Loading this week" : `${summary?.sessions ?? 0} sessions`}</span>
        <strong>{loading ? "—" : `${summary?.minutes ?? 0} min`}</strong>
        <p>recorded across your preparation tracks</p>
      </div>
    </section>

    {error && <p className={styles.formError} role="alert">{error}</p>}

    <section className={styles.homeSection}>
      <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>This week&apos;s intentions</p><h2>Weekly goals</h2></div><Link href="/goals">Manage goals ↗</Link></div>
      {loading ? <p className={styles.formNotice}>Loading goals…</p> : goals.length ? <div className={styles.homeGoalList}>
        {goals.map((goal) => <article key={goal._id}><span>{goal.track}</span><div><strong>{goal.metric === "output" ? goal.outputUnit : goal.metric === "minutes" ? "Time" : "Sessions"}</strong><small>{goal.actual} / {goal.target} {goal.metric === "minutes" ? "min" : goal.metric === "sessions" ? "sessions" : goal.outputUnit}</small></div></article>)}
      </div> : <p className={styles.formNotice}>No weekly goals yet. <Link href="/goals">Set a goal ↗</Link></p>}
    </section>

    <section className={styles.homeSection}>
      <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>Dates to keep in view</p><h2>Today &amp; next 7 days</h2></div><Link href="/calendar">Full calendar ↗</Link></div>
      {loading ? <p className={styles.formNotice}>Loading upcoming events…</p> : upcomingEvents.length ? <ol className={styles.homeEventList}>
        {upcomingEvents.map((event) => <li key={event._id}><time>{eventDayLabel(event.startAt)}</time><div><strong>{event.title}</strong><span>{event.type.replaceAll("_", " ")}</span></div>{event.link && <a href={event.link} target="_blank" rel="noreferrer">Details ↗</a>}</li>)}
      </ol> : <p className={styles.formNotice}>Nothing scheduled for today or the next seven days. <Link href="/calendar">Open the calendar ↗</Link></p>}
    </section>

    <section className={styles.homeSection}>
      <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>Four parts of the same season</p><h2>Your prep tracks</h2></div></div>
      <div className={styles.homeTrackGrid}>{(Object.keys(trackNames) as Track[]).map((track) => <article className={`${styles.homeTrackCard} ${styles[trackStyles[track]]}`} key={track}>
        <span>{track}</span><h3>{trackNames[track]}</h3><p>{loading ? "Loading this week…" : `${summary?.byTrack[track]?.sessions ?? 0} sessions · ${summary?.byTrack[track]?.minutes ?? 0} min this week`}</p>
      </article>)}</div>
    </section>

    <section className={styles.homeSection}>
      <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>The latest work</p><h2>Recent activity</h2></div><Link href="/activity">View all activity ↗</Link></div>
      {loading ? <p className={styles.formNotice}>Loading recent activity…</p> : sessions.length ? <ol className={styles.homeRecentList}>
        {sessions.slice(0, 6).map((session) => <li key={session._id}><span className={styles[trackStyles[session.track]]}>{session.track}</span><a href={session.link} target="_blank" rel="noreferrer">{session.title}</a><time>{new Date(session.occurredAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</time><span>{session.durationMinutes} min</span></li>)}
      </ol> : <p className={styles.formNotice}>No sessions yet. Start with <Link href="/log">a field note ↗</Link></p>}
    </section>

    <nav className={styles.homeActions} aria-label="Main actions">
      <Link href="/log">Log a session <span>↗</span></Link>
      <Link href="/calendar">Open calendar <span>↗</span></Link>
      <Link href="/projects">View projects <span>↗</span></Link>
      <Link href="/goals">Weekly goals <span>↗</span></Link>
    </nav>
  </div>;
}
