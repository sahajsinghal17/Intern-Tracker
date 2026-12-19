"use client";

import { useCallback, useEffect, useState } from "react";
import styles from "../../app/page.module.css";
import OutputUnitPicker from "../shared/OutputUnitPicker";

type Track = "CP" | "DSA" | "DL" | "DEV";
type Metric = "minutes" | "sessions" | "output";
type Goal = { _id: string; track: Track; metric: Metric; target: number; outputUnit: string; actual: number };
type Week = { weekStart: string; byTrack: Record<Track, { minutes: number; sessions: number }> };
const api = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:4000/api";
const trackNames: Track[] = ["CP", "DSA", "DL", "DEV"];
const colors: Record<Track, string> = { CP: "#ee806d", DSA: "#8baee4", DL: "#9eb18c", DEV: "#d3b16f" };

export default function WeeklyGoals() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [weeks, setWeeks] = useState<Week[]>([]);
  const [range, setRange] = useState(12);
  const [track, setTrack] = useState<Track>("CP");
  const [metric, setMetric] = useState<Metric>("minutes");
  const [target, setTarget] = useState("3");
  const [unit, setUnit] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState("");

  const loadGoals = useCallback(async () => {
    const response = await fetch(`${api}/weekly-goals`);
    if (!response.ok) throw new Error("Could not load weekly goals.");
    setGoals((await response.json()).goals);
  }, []);
  const loadHistory = useCallback(async (count: number) => {
    const response = await fetch(`${api}/weekly-goals/history?weeks=${count}`);
    if (!response.ok) throw new Error("Could not load activity history.");
    setWeeks((await response.json()).weeks);
  }, []);
  useEffect(() => {
    const reload = () => {
      void Promise.all([loadGoals(), loadHistory(range)]).catch((reason: unknown) =>
        setError(reason instanceof Error ? reason.message : "Could not load goal data."),
      );
    };
    queueMicrotask(reload);
    window.addEventListener("intern-tracker:sessions-changed", reload);
    return () => window.removeEventListener("intern-tracker:sessions-changed", reload);
  }, [loadGoals, loadHistory, range]);

  function resetForm() {
    setEditing(null);
    setMetric("minutes");
    setTarget("3");
    setUnit("");
  }
  async function saveGoal(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    try {
      const response = await fetch(editing ? `${api}/weekly-goals/${editing}` : `${api}/weekly-goals`, {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ track, metric, target: Number(target), outputUnit: metric === "output" ? unit : "" }),
      });
      if (!response.ok) throw new Error((await response.json()).error ?? "Could not save this goal.");
      resetForm();
      await loadGoals();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save this goal.");
    }
  }
  async function removeGoal(id: string) {
    try {
      const response = await fetch(`${api}/weekly-goals/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Could not delete this goal.");
      await loadGoals();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not delete this goal.");
    }
  }
  function editGoal(goal: Goal) {
    setEditing(goal._id);
    setTrack(goal.track);
    setMetric(goal.metric);
    setTarget(String(goal.target));
    setUnit(goal.outputUnit);
  }

  const chart = (metricName: "minutes" | "sessions") => {
    const width = 720, height = 190, left = 38, right = 10, top = 12, bottom = 24;
    const maximum = Math.max(1, ...weeks.flatMap((week) => trackNames.map((t) => week.byTrack[t]?.[metricName] ?? 0)));
    const x = (index: number) => left + index * (width - left - right) / Math.max(1, weeks.length - 1);
    const y = (value: number) => top + (maximum - value) * (height - top - bottom) / maximum;
    return (
      <svg className={styles.historySvg} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Weekly ${metricName} by track`}>
        {[0, 0.5, 1].map((fraction) => <g key={fraction}><line x1={left} x2={width-right} y1={y(maximum*fraction)} y2={y(maximum*fraction)} className={styles.chartGridLine} /><text x={left-7} y={y(maximum*fraction)+3} textAnchor="end">{Math.round(maximum*fraction)}</text></g>)}
        {trackNames.map((t) => <polyline key={t} fill="none" stroke={colors[t]} strokeWidth="2" points={weeks.map((week, index) => `${x(index)},${y(week.byTrack[t]?.[metricName] ?? 0)}`).join(" ")} />)}
        {[0, weeks.length-1].filter((i) => i >= 0).map((i) => <text key={i} x={x(i)} y={height-4} textAnchor={i === 0 ? "start" : "end"}>{weeks[i] ? new Date(weeks[i].weekStart).toLocaleDateString(undefined,{month:"short",day:"numeric"}) : ""}</text>)}
      </svg>
    );
  };

  return <section className={styles.goalsSection} id="goals">
    <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>Targets that fit your week</p><h2>Weekly goals</h2></div><span className={styles.sectionIndex}>05 / INTENTION</span></div>
    {error && <p className={styles.formError} role="alert">{error}</p>}
    <form className={styles.goalForm} onSubmit={saveGoal}>
      <label>Track<select value={track} onChange={e=>setTrack(e.target.value as Track)}>{trackNames.map(t=><option key={t}>{t}</option>)}</select></label>
      <label>Measure<select value={metric} onChange={e=>setMetric(e.target.value as Metric)}><option value="minutes">Minutes</option><option value="sessions">Sessions</option><option value="output">Output</option></select></label>
      <label>Target<input type="number" min="1" max="100000" step="1" required value={target} onChange={e=>setTarget(e.target.value)} /></label>
      {metric === "output" && <label>Output unit<OutputUnitPicker track={track} value={unit} onChange={setUnit} /></label>}
      <button className={styles.saveButton}>{editing ? "Update target" : "Add target"}</button>
      {editing && <button type="button" className={styles.goalCancel} onClick={resetForm}>Cancel</button>}
    </form>
    <div className={styles.goalList}>
      {goals.length === 0 ? <p className={styles.formNotice}>No weekly targets yet.</p> : goals.map(goal=><article className={styles.goalCard} key={goal._id}>
        <div><span>{goal.track}</span><h3>{goal.metric === "output" ? goal.outputUnit : goal.metric}</h3><p>{goal.actual} / {goal.target} {goal.metric === "output" ? goal.outputUnit : goal.metric === "minutes" ? "min" : "sessions"} this week</p></div>
        <div className={styles.goalActions}><button onClick={()=>editGoal(goal)}>Edit</button><button onClick={()=>void removeGoal(goal._id)}>Delete</button></div>
      </article>)}
    </div>
    <div className={styles.historyHeading}><div><p className={styles.eyebrow}>A longer view</p><h2>Activity history</h2></div><div className={styles.rangeButtons}>{[4,12,26].map(n=><button key={n} aria-pressed={range===n} onClick={()=>setRange(n)}>{n} weeks</button>)}</div></div>
    <div className={styles.chartLegend}>{trackNames.map(t=><span key={t}><i style={{backgroundColor:colors[t]}} />{t}</span>)}</div>
    <div className={styles.chartGrid}><article><h3>Time per week · minutes</h3>{chart("minutes")}</article><article><h3>Sessions per week</h3>{chart("sessions")}</article></div>
  </section>;
}
