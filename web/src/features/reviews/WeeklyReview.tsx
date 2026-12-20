"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import styles from "../../app/page.module.css";

type ReviewFields = { wins: string; difficulties: string; nextFocus: string };
type ReviewNote = ReviewFields & { _id: string; weekStart: string };
const api = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:4000/api";
const emptyReview = (): ReviewFields => ({ wins: "", difficulties: "", nextFocus: "" });

function mondayKey() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function formatWeek(dateString: string) {
  const date = new Date(`${dateString.slice(0, 10)}T12:00:00`);
  return `Week of ${date.toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })}`;
}

export default function WeeklyReview() {
  const [reviews, setReviews] = useState<ReviewNote[]>([]);
  const [editingWeek, setEditingWeek] = useState<string | null>(null);
  const [draft, setDraft] = useState<ReviewFields>(emptyReview);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const response = await fetch(`${api}/weekly-reviews`);
      if (!response.ok) throw new Error("Could not load weekly notes.");
      setReviews((await response.json()).reviews);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load weekly notes.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => void load());
  }, [load]);

  function openNew() {
    const week = mondayKey();
    const existing = reviews.find((review) => review.weekStart.slice(0, 10) === week);
    setEditingWeek(week);
    setDraft(existing ? { wins: existing.wins, difficulties: existing.difficulties, nextFocus: existing.nextFocus } : emptyReview());
    setMessage("");
    setError("");
  }

  function openEdit(review: ReviewNote) {
    setEditingWeek(review.weekStart.slice(0, 10));
    setDraft({ wins: review.wins, difficulties: review.difficulties, nextFocus: review.nextFocus });
    setMessage("");
    setError("");
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingWeek) return;
    if (!Object.values(draft).some((answer) => answer.trim())) {
      setError("Write something in at least one field before saving.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const response = await fetch(`${api}/weekly-reviews/${editingWeek}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      if (!response.ok) throw new Error("Could not save this weekly note.");
      setEditingWeek(null);
      setMessage("Weekly note saved.");
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save this weekly note.");
    } finally {
      setSaving(false);
    }
  }

  return <section className={styles.reviewSection} id="review" aria-labelledby="review-title">
    <div className={styles.reviewHeading}>
      <div><p className={styles.eyebrow}>A note to your future self</p><h2 id="review-title">Weekly notes</h2></div>
      {!editingWeek && <button className={styles.saveButton} type="button" onClick={openNew}>Write a note</button>}
    </div>
    {message && <p className={styles.formNotice} role="status">{message}</p>}
    {error && !editingWeek && <p className={styles.formError} role="alert">{error}</p>}

    {editingWeek ? <form className={styles.reviewForm} onSubmit={save}>
      <h3>{formatWeek(editingWeek)}</h3>
      <label>What felt good this week?
        <textarea rows={3} maxLength={5000} value={draft.wins} disabled={saving} onChange={(event) => setDraft({ ...draft, wins: event.target.value })} />
      </label>
      <label>Where did you get stuck?
        <textarea rows={3} maxLength={5000} value={draft.difficulties} disabled={saving} onChange={(event) => setDraft({ ...draft, difficulties: event.target.value })} />
      </label>
      <label>What would you like to carry forward?
        <textarea rows={3} maxLength={5000} value={draft.nextFocus} disabled={saving} onChange={(event) => setDraft({ ...draft, nextFocus: event.target.value })} />
      </label>
      <div className={styles.reviewSaveRow}>
        <p className={error ? styles.formError : styles.formNotice} role="status">{error || "Saved privately in your local journal."}</p>
        <button className={styles.saveButton} type="submit" disabled={saving}>{saving ? "Saving…" : "Save note"}</button>
        <button className={styles.reviewCancel} type="button" disabled={saving} onClick={() => { setEditingWeek(null); setError(""); }}>Cancel</button>
      </div>
    </form> : loading ? <p className={styles.formNotice}>Loading weekly notes…</p> : reviews.length ? <div className={styles.reviewNoteList}>
      {reviews.map((review) => <article className={styles.reviewNoteCard} key={review._id}>
        <div className={styles.reviewNoteHeading}><h3>{formatWeek(review.weekStart)}</h3><button type="button" onClick={() => openEdit(review)}>Edit</button></div>
        {review.wins && <p><strong>What felt good</strong>{review.wins}</p>}
        {review.difficulties && <p><strong>Where you got stuck</strong>{review.difficulties}</p>}
        {review.nextFocus && <p><strong>Carry forward</strong>{review.nextFocus}</p>}
      </article>)}
    </div> : <p className={styles.formNotice}>No weekly notes yet. Write one when you’re ready.</p>}
  </section>;
}
