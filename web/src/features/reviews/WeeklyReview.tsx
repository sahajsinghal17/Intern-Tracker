"use client";

import { FormEvent, useEffect, useState } from "react";
import styles from "../../app/page.module.css";

type Review = { wins: string; difficulties: string; nextFocus: string };
const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:4000/api";

function mondayKey() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export default function WeeklyReview() {
  const [weekStart] = useState(mondayKey);
  const [review, setReview] = useState<Review>({ wins: "", difficulties: "", nextFocus: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    void fetch(`${apiBase}/weekly-reviews/${weekStart}`)
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load this week's review.");
        const data = await response.json();
        if (data.review) setReview({
          wins: data.review.wins ?? "",
          difficulties: data.review.difficulties ?? "",
          nextFocus: data.review.nextFocus ?? "",
        });
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not load this week's review."))
      .finally(() => setLoading(false));
  }, [weekStart]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!Object.values(review).some((answer) => answer.trim().length > 0)) {
      setError("Write something in at least one reflection field before saving.");
      return;
    }
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch(`${apiBase}/weekly-reviews/${weekStart}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(review),
      });
      if (!response.ok) throw new Error("Could not save this week's review.");
      setMessage("Review saved for this week.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save this week's review.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className={styles.reviewSection} id="review" aria-labelledby="review-title">
      <p className={styles.eyebrow}>A note to your future self</p>
      <h2 id="review-title">Weekly review</h2>
      <p className={styles.reviewIntro}>A few honest lines can make next week clearer.</p>
      <form className={styles.reviewForm} onSubmit={save}>
        <label>What felt good this week?
          <textarea rows={3} maxLength={5000} value={review.wins} disabled={loading} onChange={(event) => setReview({ ...review, wins: event.target.value })} />
        </label>
        <label>Where did you get stuck?
          <textarea rows={3} maxLength={5000} value={review.difficulties} disabled={loading} onChange={(event) => setReview({ ...review, difficulties: event.target.value })} />
        </label>
        <label>What would you like to carry forward?
          <textarea rows={3} maxLength={5000} value={review.nextFocus} disabled={loading} onChange={(event) => setReview({ ...review, nextFocus: event.target.value })} />
        </label>
        <div className={styles.reviewSaveRow}>
          <p className={error ? styles.formError : styles.formNotice} role="status">{error || message || (loading ? "Loading this week's review…" : "Saved privately in your local journal.")}</p>
          <button className={styles.saveButton} type="submit" disabled={loading || saving || !weekStart || !Object.values(review).some((answer) => answer.trim().length > 0)}>{saving ? "Saving…" : "Save review"}</button>
        </div>
      </form>
      <p className={styles.reviewFootnote}>Your reflections stay yours. AI drafting can be added later, if you want it.</p>
    </section>
  );
}
