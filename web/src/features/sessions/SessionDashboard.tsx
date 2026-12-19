"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import styles from "../../app/page.module.css";
import OutputUnitPicker from "../shared/OutputUnitPicker";
import ProjectPicker from "../projects/ProjectPicker";

type TrackCode = "CP" | "DSA" | "DL" | "DEV";

type SessionRecord = {
  _id: string;
  track: TrackCode;
  title: string;
  durationMinutes: number;
  link: string;
  occurredAt: string;
  result?: string;
  notes?: string;
  details?: Record<string, string>;
  outputQuantity?: number;
  outputUnit?: string;
  projectId?: string;
};

type TrackTotal = { sessions: number; minutes: number };
type Summary = {
  sessions: number;
  minutes: number;
  byTrack: Record<TrackCode, TrackTotal>;
};

const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:4000/api";
const tracks: { code: TrackCode; name: string; description: string; tone: string; index: string }[] = [
  { code: "CP", name: "Competitive programming", description: "Problems, contests, and the patterns between them.", tone: "vermilion", index: "01" },
  { code: "DSA", name: "Data structures & algorithms", description: "Practice, concepts, and problem-solving notes.", tone: "cobalt", index: "02" },
  { code: "DL", name: "Deep learning", description: "Courses, experiments, and ideas worth keeping.", tone: "moss", index: "03" },
  { code: "DEV", name: "Development", description: "Projects, milestones, and the things you ship.", tone: "ochre", index: "04" },
];

const trackDetailFields = {
  CP: [
    { name: "platform", label: "Platform", options: ["Codeforces", "AtCoder", "CodeChef", "CSES", "Other"] },
    { name: "activityType", label: "Activity type", options: ["Problem", "Contest", "Upsolve"] },
  ],
  DSA: [
    { name: "pattern", label: "Problem pattern", maxLength: 100 },
    { name: "difficulty", label: "Difficulty", options: ["Easy", "Medium", "Hard"] },
  ],
  DL: [
    { name: "materialType", label: "Material type", options: ["Course", "Paper", "Experiment", "Project"] },
    { name: "topic", label: "Topic or model", maxLength: 160 },
  ],
  DEV: [
    { name: "projectName", label: "Project", maxLength: 120 },
    { name: "workType", label: "Work type", options: ["Feature", "Bug fix", "Learning", "Release"] },
  ],
} as const;

function readTrackDetails(formData: FormData, selectedTrack: TrackCode) {
  return Object.fromEntries(
    trackDetailFields[selectedTrack]
      .map((field) => [field.name, String(formData.get(`details.${field.name}`) ?? "").trim()])
      .filter(([, value]) => value),
  );
}

function formatDetails(details?: Record<string, string>) {
  const labels: Record<string, string> = {
    platform: "Platform",
    activityType: "Activity",
    pattern: "Pattern",
    difficulty: "Difficulty",
    materialType: "Material",
    topic: "Topic",
    projectName: "Project",
    workType: "Work",
  };
  return Object.entries(details ?? {})
    .filter(([, value]) => Boolean(value))
    .map(([key, value]) => `${labels[key] ?? key}: ${value}`)
    .join(" · ");
}

function TrackDetailsFields({ track, details = {} }: { track: TrackCode; details?: Record<string, string> }) {
  return (
    <div className={styles.detailsGrid}>
      {trackDetailFields[track].filter((field) => !(track === "DEV" && field.name === "projectName")).map((field) => (
        <label className={styles.formField} key={field.name}>
          <span>{field.label} <small>optional</small></span>
          {"options" in field ? (
            <select name={`details.${field.name}`} defaultValue={details[field.name] ?? ""}>
              <option value="">Choose if useful</option>
              {field.options.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          ) : (
            <input name={`details.${field.name}`} maxLength={field.maxLength} defaultValue={details[field.name] ?? ""} />
          )}
        </label>
      ))}
    </div>
  );
}

function localDateInputValue() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

async function readError(response: Response) {
  const body = await response.json().catch(() => ({}));
  return typeof body.error === "string" ? body.error : "The request could not be completed.";
}

function notifySessionsChanged() {
  window.dispatchEvent(new Event("intern-tracker:sessions-changed"));
}

export default function SessionDashboard({ mode = "all" }: { mode?: "all" | "log" | "activity" }) {
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [date, setDate] = useState(localDateInputValue);
  const [track, setTrack] = useState<TrackCode>("CP");
  const [outputUnit, setOutputUnit] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [formError, setFormError] = useState("");
  const [savedNotice, setSavedNotice] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTrack, setEditingTrack] = useState<TrackCode>("CP");
  const [editingOutputUnit, setEditingOutputUnit] = useState("");
  const [projectId, setProjectId] = useState("");
  const [changeError, setChangeError] = useState("");
  const [changing, setChanging] = useState(false);

  const refresh = useCallback(async () => {
    if (mode === "log") {
      setLoading(false);
      return;
    }
    setLoadError("");
    try {
      const [sessionsResponse, summaryResponse] = await Promise.all([
        fetch(`${apiBase}/sessions`),
        fetch(`${apiBase}/summary`),
      ]);
      if (!sessionsResponse.ok) throw new Error(await readError(sessionsResponse));
      if (!summaryResponse.ok) throw new Error(await readError(summaryResponse));
      const sessionsBody = (await sessionsResponse.json()) as { sessions: SessionRecord[] };
      const summaryBody = (await summaryResponse.json()) as Summary;
      setSessions(sessionsBody.sessions);
      setSummary(summaryBody);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Could not reach the local API.");
    } finally {
      setLoading(false);
    }
  }, [mode]);

  useEffect(() => {
    queueMicrotask(() => void refresh());
  }, [refresh]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setSaving(true);
    setFormError("");
    setSavedNotice("");

    const formData = new FormData(event.currentTarget);
    const occurredAt = new Date(`${String(formData.get("date"))}T12:00:00`);
    const payload = {
      track,
      title: String(formData.get("title")),
      durationMinutes: Number(formData.get("durationMinutes")),
      link: String(formData.get("link")),
      occurredAt: occurredAt.toISOString(),
      result: String(formData.get("result") ?? ""),
      notes: String(formData.get("notes") ?? ""),
      outputQuantity: formData.get("outputQuantity") ? Number(formData.get("outputQuantity")) : undefined,
      outputUnit: String(formData.get("outputUnit") ?? ""),
      projectId: track === "DEV" ? String(formData.get("projectId") ?? "") : undefined,
      details: readTrackDetails(formData, track),
    };

    try {
      const response = await fetch(`${apiBase}/sessions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error(await readError(response));
      form.reset();
      setTrack("CP");
      setDate(localDateInputValue());
      setSavedNotice("Session added to your journal.");
      await refresh();
      notifySessionsChanged();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Could not save this session.");
    } finally {
      setSaving(false);
    }
  }

  async function handleEdit(event: FormEvent<HTMLFormElement>, sessionId: string) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setChanging(true);
    setChangeError("");
    try {
      const occurredAt = new Date(`${String(values.get("date"))}T12:00:00`).toISOString();
      const editedTrack = String(values.get("track")) as TrackCode;
      const response = await fetch(`${apiBase}/sessions/${sessionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          track: values.get("track"),
          title: values.get("title"),
          durationMinutes: Number(values.get("durationMinutes")),
          link: values.get("link"),
          occurredAt,
          result: values.get("result"),
          notes: values.get("notes"),
          outputQuantity: values.get("outputQuantity") ? Number(values.get("outputQuantity")) : undefined,
          outputUnit: values.get("outputUnit"),
          projectId: editedTrack === "DEV" ? String(values.get("projectId") ?? "") : undefined,
          details: readTrackDetails(values, editedTrack),
        }),
      });
      if (!response.ok) throw new Error(await readError(response));
      setEditingId(null);
      await refresh();
      notifySessionsChanged();
    } catch (error) {
      setChangeError(error instanceof Error ? error.message : "Could not update this session.");
    } finally {
      setChanging(false);
    }
  }

  async function handleDelete(sessionId: string) {
    if (!window.confirm("Delete this session from your journal?")) return;
    setChangeError("");
    try {
      const response = await fetch(`${apiBase}/sessions/${sessionId}`, { method: "DELETE" });
      if (!response.ok) throw new Error(await readError(response));
      await refresh();
      notifySessionsChanged();
    } catch (error) {
      setChangeError(error instanceof Error ? error.message : "Could not delete this session.");
    }
  }

  return (
    <>
      {mode !== "activity" && <section className={styles.logSection} id="log" aria-labelledby="log-title">
        <div className={styles.sectionHeading}>
          <div>
            <p className={styles.eyebrow}>A new field note</p>
            <h2 id="log-title">Log a session</h2>
          </div>
          <span className={styles.sectionIndex}>01 / ENTRY</span>
        </div>

        <form className={styles.sessionForm} onSubmit={handleSubmit}>
          <div className={styles.formGrid}>
            <label className={styles.formField}>
              <span>Track</span>
              <select value={track} onChange={(event) => { setTrack(event.target.value as TrackCode); setOutputUnit(""); }}>
                {tracks.map((item) => <option key={item.code} value={item.code}>{item.code} · {item.name}</option>)}
              </select>
            </label>
            {track === "DEV" && <label className={styles.formField}><span>Project <small>optional</small></span><ProjectPicker value={projectId} onChange={setProjectId} /></label>}
            <div className={styles.formFieldWide}>
              <TrackDetailsFields track={track} />
            </div>
            <label className={`${styles.formField} ${styles.formFieldWide}`}>
              <span>What did you work on?</span>
              <input name="title" required maxLength={160} placeholder="e.g. Binary search on answer problems" />
            </label>
            <label className={styles.formField}>
              <span>Time spent (minutes)</span>
              <input name="durationMinutes" type="number" required min={1} max={1440} step={1} placeholder="45" />
            </label>
            <label className={styles.formField}>
              <span>Date</span>
              <input name="date" type="date" required value={date} onChange={(event) => setDate(event.target.value)} />
            </label>
            <label className={`${styles.formField} ${styles.formFieldWide}`}>
              <span>Link to the work</span>
              <input name="link" type="url" required maxLength={2048} placeholder="https://…" />
            </label>
            <label className={styles.formField}>
              <span>Result <small>optional</small></span>
              <input name="result" maxLength={2000} placeholder="Solved, learned, shipped…" />
            </label>
            <label className={styles.formField}>
              <span>Output quantity <small>optional</small></span>
              <input name="outputQuantity" type="number" min={1} max={100000} step={1} placeholder="e.g. 2" />
            </label>
            <label className={styles.formField}>
              <span>Output unit <small>optional</small></span>
              <OutputUnitPicker track={track} value={outputUnit} onChange={setOutputUnit} required={false} />
            </label>
            <label className={`${styles.formField} ${styles.formFieldWide}`}>
              <span>Notes <small>optional</small></span>
              <textarea name="notes" rows={3} maxLength={10000} placeholder="What clicked? What do you want to revisit?" />
            </label>
          </div>
          <div className={styles.formActions}>
            <p role="status" className={formError ? styles.formError : styles.formNotice}>
              {formError || savedNotice || "Your entries stay on this computer."}
            </p>
            <button className={styles.saveButton} type="submit" disabled={saving}>
              {saving ? "Saving…" : "Save field note"}<span aria-hidden="true">↗</span>
            </button>
          </div>
        </form>
      </section>}

      {mode === "all" && <>
      <section className={styles.weekSection} aria-labelledby="week-title">
        <div className={styles.sectionHeading}>
          <div>
            <p className={styles.eyebrow}>A quiet look back</p>
            <h2 id="week-title">This week, so far</h2>
          </div>
          <span className={styles.sectionIndex}>02 / OVERVIEW</span>
        </div>
        <div className={styles.weekNote}>
          <div className={styles.weekNoteMark} aria-hidden="true">✳</div>
          <div>
            <p className={styles.weekNoteTitle}>
              {loading ? "Gathering the week's work…" : `${summary?.sessions ?? 0} ${summary?.sessions === 1 ? "session" : "sessions"} recorded`}
            </p>
            <p className={styles.weekNoteText}>
              {loadError || (loading
                ? "Connecting your journal to the local API."
                : `${summary?.minutes ?? 0} minutes across your preparation tracks since Monday.`)}
            </p>
          </div>
          <span className={styles.noteDecoration} aria-hidden="true">WEEK NOTES</span>
        </div>
      </section>

      <section className={styles.tracksSection} id="tracks" aria-labelledby="tracks-title">
        <div className={styles.sectionHeading}>
          <div>
            <p className={styles.eyebrow}>Four parts of the same season</p>
            <h2 id="tracks-title">Your preparation tracks</h2>
          </div>
          <span className={styles.sectionIndex}>03 / PRACTICE</span>
        </div>
        <div className={styles.trackGrid}>
          {tracks.map((item) => {
            const total = summary?.byTrack[item.code];
            return (
              <article className={`${styles.trackCard} ${styles[item.tone]}`} key={item.code}>
                <div className={styles.trackCardTop}>
                  <span className={styles.trackIndex}>{item.index}</span>
                  <span className={styles.trackCode}>{item.code}</span>
                </div>
                <h3>{item.name}</h3>
                <p>{item.description}</p>
                <div className={styles.trackCardBottom}>
                  <span className={styles.emptyDot} />
                  {loading ? "Loading this week's notes" : `${total?.sessions ?? 0} sessions · ${total?.minutes ?? 0} min this week`}
                </div>
              </article>
            );
          })}
        </div>
      </section>
      </>}

      {mode !== "log" && <section className={styles.activitySectionStandalone} id="activity" aria-labelledby="activity-title">
        <div className={styles.sectionHeading}>
          <div>
            <p className={styles.eyebrow}>The latest work</p>
            <h2 id="activity-title">Recent activity</h2>
          </div>
          <span className={styles.sectionIndex}>04 / LOG</span>
        </div>
        {loadError ? (
          <div className={styles.emptyActivity} role="status">
            <p className={styles.emptyTitle}>The journal could not be reached.</p>
            <p className={styles.emptyText}>Check that the API and MongoDB are running, then refresh this page.</p>
          </div>
        ) : loading ? (
          <div className={styles.emptyActivity} role="status"><p className={styles.emptyText}>Loading your field notes…</p></div>
        ) : sessions.length === 0 ? (
          <div className={styles.emptyActivity}>
            <span className={styles.emptyGlyph} aria-hidden="true">—</span>
            <p className={styles.emptyTitle}>Nothing on the page yet.</p>
            <p className={styles.emptyText}>Your sessions will appear here with a link back to the work.</p>
          </div>
        ) : (
          <>
          {changeError && <p className={styles.formError} role="alert">{changeError}</p>}
          <ol className={styles.sessionList}>
            {sessions.slice(0, 10).map((session) => (
              <li className={styles.sessionRow} key={session._id}>
                <span className={`${styles.sessionTrack} ${styles[tracks.find((item) => item.code === session.track)?.tone ?? "vermilion"]}`}>{session.track}</span>
                {editingId === session._id ? (
                  <form className={styles.inlineEdit} onSubmit={(event) => void handleEdit(event, session._id)}>
                    <label>Track<select name="track" value={editingTrack} onChange={(event) => { setEditingTrack(event.target.value as TrackCode); setEditingOutputUnit(""); }}>{tracks.map((item) => <option key={item.code} value={item.code}>{item.code}</option>)}</select></label>
                    {editingTrack === "DEV" && <label>Project<ProjectPicker value={projectId} onChange={setProjectId} /></label>}
                    <label>What you worked on<input name="title" required maxLength={160} defaultValue={session.title} /></label>
                    <label>Minutes<input name="durationMinutes" type="number" required min={1} max={1440} defaultValue={session.durationMinutes} /></label>
                    <label>Date<input name="date" type="date" required defaultValue={new Date(new Date(session.occurredAt).getTime() - new Date(session.occurredAt).getTimezoneOffset() * 60000).toISOString().slice(0, 10)} /></label>
                    <label>Link<input name="link" type="url" required defaultValue={session.link} /></label>
                    <label>Result<input name="result" defaultValue={session.result ?? ""} /></label>
                    <label>Output quantity<input name="outputQuantity" type="number" min={1} max={100000} step={1} defaultValue={session.outputQuantity ?? ""} /></label>
                    <label>Output unit<OutputUnitPicker track={editingTrack} value={editingOutputUnit} onChange={setEditingOutputUnit} required={false} /></label>
                    <label className={styles.editWide}>Notes<textarea name="notes" rows={2} defaultValue={session.notes ?? ""} /></label>
                    <input type="hidden" name="details.projectName" value={session.details?.projectName ?? ""} readOnly />
                    <div className={styles.editWide}><TrackDetailsFields key={editingTrack} track={editingTrack} details={session.details} /></div>
                    <div className={styles.editActions}>
                      <button type="submit" disabled={changing}>{changing ? "Saving…" : "Save changes"}</button>
                      <button type="button" onClick={() => setEditingId(null)}>Cancel</button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className={styles.sessionDetails}>
                      <a href={session.link} target="_blank" rel="noreferrer">{session.title}<span aria-hidden="true"> ↗</span></a>
                      <span>{new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(session.occurredAt))}{session.result ? ` · ${session.result}` : session.notes ? ` · ${session.notes}` : ""}{session.outputQuantity ? ` · ${session.outputQuantity} ${session.outputUnit}` : ""}{formatDetails(session.details) ? ` · ${formatDetails(session.details)}` : ""}</span>
                    </div>
                    <span className={styles.sessionDuration}>{session.durationMinutes} min</span>
                    <div className={styles.sessionActions}>
                      <button type="button" onClick={() => { setChangeError(""); setEditingTrack(session.track); setEditingOutputUnit(session.outputUnit ?? ""); setProjectId(session.projectId??""); setEditingId(session._id); }}>Edit</button>
                      <button type="button" onClick={() => void handleDelete(session._id)}>Delete</button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ol>
          </>
        )}
      </section>}
    </>
  );
}
