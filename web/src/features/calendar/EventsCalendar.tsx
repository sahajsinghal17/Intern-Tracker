"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import styles from "../../app/page.module.css";

type EventType = "contest" | "coursework" | "project_milestone";
type Status = "upcoming" | "completed" | "cancelled";
type CalendarEvent = {
  _id: string; type: EventType; title: string; startAt: string; endAt?: string;
  isAllDay: boolean; registrationDeadline?: string; link?: string; notes?: string; status: Status;
};
type FormState = {
  type: EventType; title: string; startDate: string; startTime: string; endDate: string;
  endTime: string; allDay: boolean; registrationDate: string; link: string; notes: string; status: Status;
};
const api = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:4000/api";
const emptyForm = (): FormState => ({
  type: "contest", title: "", startDate: dayKey(new Date()), startTime: "", endDate: "",
  endTime: "", allDay: true, registrationDate: "", link: "", notes: "", status: "upcoming",
});
function dayKey(date: Date) {
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 10);
}
function monday(date: Date) {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  return start;
}
function localDate(date: string, time = "00:00") {
  return new Date(`${date}T${time}:00`).toISOString();
}
function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export default function EventsCalendar() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [date, setDate] = useState(() => new Date());
  const [view, setView] = useState<"month" | "week">("month");
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importMessage, setImportMessage] = useState("");
  const [importDaysAhead, setImportDaysAhead] = useState("90");

  const load = useCallback(async () => {
    const response = await fetch(`${api}/events`);
    if (!response.ok) throw new Error("Could not load events.");
    setEvents((await response.json()).events);
  }, []);
  useEffect(() => {
    const reload=()=>void load().catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not load events."));
    queueMicrotask(reload);
    window.addEventListener("intern-tracker:events-changed",reload);
    return ()=>window.removeEventListener("intern-tracker:events-changed",reload);
  }, [load]);

  function editEvent(item: CalendarEvent) {
    const start = new Date(item.startAt);
    const end = item.endAt ? new Date(item.endAt) : undefined;
    setEditing(item._id);
    setForm({
      type: item.type, title: item.title, startDate: dayKey(start),
      startTime: item.isAllDay ? "" : `${String(start.getHours()).padStart(2,"0")}:${String(start.getMinutes()).padStart(2,"0")}`,
      endDate: end ? dayKey(end) : item.isAllDay ? "" : dayKey(start), endTime: end && !item.isAllDay ? `${String(end.getHours()).padStart(2,"0")}:${String(end.getMinutes()).padStart(2,"0")}` : "",
      allDay: item.isAllDay, registrationDate: item.registrationDeadline ? dayKey(new Date(item.registrationDeadline)) : "",
      link: item.link ?? "", notes: item.notes ?? "", status: item.status,
    });
    document.getElementById("event-form")?.scrollIntoView({ behavior: "smooth" });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const body = {
        type: form.type, title: form.title, isAllDay: form.allDay,
        startAt: localDate(form.startDate, form.allDay ? "00:00" : form.startTime || "00:00"),
        endAt: form.endDate || form.endTime
          ? localDate(form.endDate || form.startDate, form.allDay ? "23:59" : form.endTime || form.startTime || "00:00")
          : undefined,
        registrationDeadline: form.type === "contest" && form.registrationDate ? localDate(form.registrationDate, "23:59") : undefined,
        link: form.link, notes: form.notes, status: form.status,
      };
      const response = await fetch(editing ? `${api}/events/${editing}` : `${api}/events`, {
        method: editing ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      });
      if (!response.ok) throw new Error((await response.json()).error ?? "Could not save event.");
      setForm(emptyForm()); setEditing(null); await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save event.");
    } finally { setSaving(false); }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this event?")) return;
    const response = await fetch(`${api}/events/${id}`, { method: "DELETE" });
    if (!response.ok) { setError("Could not delete event."); return; }
    await load();
  }

  async function removeAll() {
    if (!events.length) return;
    const milestoneCount = events.filter((item) => item.type === "project_milestone").length;
    const milestoneNote = milestoneCount ? ` This includes ${milestoneCount} project milestone${milestoneCount === 1 ? "" : "s"}.` : "";
    if (!window.confirm(`Delete all ${events.length} calendar events?${milestoneNote} This cannot be undone.`)) return;
    setError("");
    setNotice("");
    try {
      const response = await fetch(`${api}/events`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not delete all events.");
      await load();
      setNotice(`Deleted ${result.deleted} event${result.deleted === 1 ? "" : "s"}.`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not delete all events.");
    }
  }

  async function importCodeforcesContests() {
    setImporting(true);
    setError("");
    setImportMessage("");
    try {
      const response = await fetch(`${api}/integrations/codeforces/contests/import`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ daysAhead: Number(importDaysAhead) }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not import Codeforces contests.");
      await load();
      setImportMessage(result.imported
        ? `Added ${result.imported} Codeforces contest${result.imported === 1 ? "" : "s"} in the selected window${result.alreadyImported ? `; ${result.alreadyImported} already in your calendar` : ""}.`
        : result.alreadyImported
          ? "All Codeforces contests in the selected window are already in your calendar."
          : "No Codeforces contests were found in the selected window.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not import Codeforces contests.");
    } finally {
      setImporting(false);
    }
  }

  const days = useMemo(() => {
    if (view === "week") {
      return Array.from({ length: 7 }, (_, i) => {
        const d = monday(date); d.setDate(d.getDate() + i); return d;
      });
    }
    const first = new Date(date.getFullYear(), date.getMonth(), 1);
    const start = monday(first);
    return Array.from({ length: 42 }, (_, i) => { const d = new Date(start); d.setDate(d.getDate() + i); return d; });
  }, [date, view]);

  function eventsOn(day: Date) {
    return events.filter((item) => {
      const start = new Date(item.startAt);
      const end = item.endAt ? new Date(item.endAt) : start;
      return day >= new Date(start.getFullYear(), start.getMonth(), start.getDate()) &&
        day <= new Date(end.getFullYear(), end.getMonth(), end.getDate());
    });
  }
  const upcoming = events.filter(e => e.status === "upcoming" && new Date(e.startAt).getTime() >= new Date(dayKey(new Date()) + "T00:00:00").getTime()).sort((a,b)=>a.startAt.localeCompare(b.startAt)).slice(0,6);
  function shiftPeriod(direction: -1 | 1) {
    setDate((current) => {
      const next = new Date(current);
      if (view === "month") next.setMonth(next.getMonth() + direction);
      else next.setDate(next.getDate() + direction * 7);
      return next;
    });
  }

  return <section className={styles.eventsSection} id="events">
    <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>Dates to keep in view</p><h2>Calendar</h2></div><span className={styles.sectionIndex}>06 / EVENTS</span></div>
    {error && <p className={styles.formError} role="alert">{error}</p>}
    {notice && <p className={styles.formNotice} role="status">{notice}</p>}
    <details className={styles.eventImportDetails}>
      <summary>Import Codeforces contests</summary>
      <div className={styles.eventImportRow}>
        <label>Look ahead
          <select value={importDaysAhead} onChange={event => setImportDaysAhead(event.target.value)} disabled={importing}>
            <option value="30">Next 30 days</option>
            <option value="90">Next 3 months</option>
            <option value="180">Next 6 months</option>
            <option value="365">Next 12 months</option>
          </select>
        </label>
        <button className={styles.saveButton} type="button" onClick={() => void importCodeforcesContests()} disabled={importing}>
          {importing ? "Checking Codeforces…" : "Import contests"}
        </button>
        {importMessage && <p className={styles.formNotice} role="status">{importMessage}</p>}
      </div>
    </details>
    <div className={styles.eventsLayout}>
      <div className={styles.eventCalendar}>
        <div className={styles.calendarToolbar}>
          <div><button onClick={()=>shiftPeriod(-1)} aria-label="Previous period">←</button><button onClick={()=>setDate(new Date())}>Today</button><button onClick={()=>shiftPeriod(1)} aria-label="Next period">→</button><strong>{view==="month" ? date.toLocaleDateString(undefined,{month:"long",year:"numeric"}) : `Week of ${dayKey(days[0])}`}</strong></div>
          <div className={styles.rangeButtons}><button aria-pressed={view==="month"} onClick={()=>setView("month")}>Month</button><button aria-pressed={view==="week"} onClick={()=>setView("week")}>Week</button></div>
        </div>
        <div className={`${styles.calendarGrid} ${view==="week" ? styles.calendarWeek : ""}`}>
          {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d=><span className={styles.calendarWeekday} key={d}>{d}</span>)}
          {days.map(day=><div key={day.toISOString()} className={`${styles.calendarDay} ${view==="month" && day.getMonth()!==date.getMonth()?styles.otherMonth:""}`}>
            <span className={sameDay(day,new Date())?styles.todayMark:""}>{day.getDate()}</span>
            {eventsOn(day).slice(0,3).map(item=><button key={item._id} className={`${styles.calendarEvent} ${styles["event_"+item.type]}`} onClick={()=>editEvent(item)} title={item.title}>{item.title}</button>)}
          </div>)}
        </div>
      </div>
      <aside className={styles.upcomingEvents}><p className={styles.eyebrow}>On the horizon</p><h3>Upcoming</h3>
        {upcoming.length ? upcoming.map(item=><article key={item._id}><time>{new Date(item.startAt).toLocaleDateString(undefined,{month:"short",day:"numeric"})}</time><button onClick={()=>editEvent(item)}>{item.title}</button><span>{item.type.replace("_"," ")}</span></article>) : <p className={styles.formNotice}>Nothing scheduled yet.</p>}
      </aside>
    </div>
    <details className={styles.eventFormDetails} open>
      <summary id="event-form">{editing?"Edit event":"Add an event"}</summary>
      <form className={styles.eventForm} onSubmit={submit}>
        <label>Type<select value={form.type} onChange={e=>setForm({...form,type:e.target.value as EventType})}><option value="contest">Contest</option><option value="coursework">Coursework deadline</option><option value="project_milestone">Project milestone</option></select></label>
        <label>Title<input required maxLength={160} value={form.title} onChange={e=>setForm({...form,title:e.target.value})} /></label>
        <label>Start date<input type="date" required value={form.startDate} onChange={e=>setForm({...form,startDate:e.target.value,endDate:!form.allDay && (!form.endDate || form.endDate===form.startDate) ? e.target.value : form.endDate})} /></label>
        <label className={styles.allDayToggle}><input type="checkbox" checked={form.allDay} onChange={e=>setForm({...form,allDay:e.target.checked,endDate:e.target.checked ? "" : form.endDate || form.startDate})} />All day</label>
        {!form.allDay && <label>Start time<input type="time" value={form.startTime} onChange={e=>setForm({...form,startTime:e.target.value})} /></label>}
        <label>End date <small>optional</small><input type="date" min={form.startDate} value={form.endDate} onChange={e=>setForm({...form,endDate:e.target.value})} /></label>
        {!form.allDay && <label>End time <small>optional</small><input type="time" value={form.endTime} onChange={e=>setForm({...form,endTime:e.target.value})} /></label>}
        {form.type==="contest" && <label>Registration deadline <small>optional</small><input type="date" value={form.registrationDate} onChange={e=>setForm({...form,registrationDate:e.target.value})} /></label>}
        <label>Status<select value={form.status} onChange={e=>setForm({...form,status:e.target.value as Status})}><option value="upcoming">Upcoming</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></label>
        <label>Link <small>optional</small><input type="url" value={form.link} onChange={e=>setForm({...form,link:e.target.value})} /></label>
        <label className={styles.eventWide}>Notes <small>optional</small><textarea rows={2} value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} /></label>
        <div className={styles.eventActions}><button className={styles.saveButton} disabled={saving}>{saving?"Saving…":editing?"Save changes":"Add event"}</button>{editing&&<button type="button" onClick={()=>{setForm(emptyForm());setEditing(null);}}>Cancel</button>}</div>
      </form>
    </details>
    {events.length>0&&<div className={styles.eventManageList}><div className={styles.eventManageHeading}><h3>Manage events</h3><button className={styles.eventDeleteAll} type="button" onClick={() => void removeAll()}>Delete all events</button></div>{events.map(item=><article key={item._id}><span>{item.status}</span><strong>{item.title}</strong><button onClick={()=>editEvent(item)}>Edit</button><button onClick={()=>void remove(item._id)}>Delete</button>{item.status==="upcoming"&&<button onClick={async()=>{await fetch(`${api}/events/${item._id}`,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({...item,status:"completed"})});await load();}}>Mark complete</button>}</article>)}</div>}
  </section>;
}
