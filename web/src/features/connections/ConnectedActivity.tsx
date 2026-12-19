"use client";

import { useEffect, useState } from "react";
import styles from "../../app/page.module.css";

type Provider = "github" | "codeforces" | "leetcode";
type ActivityItem = { id: string; title: string; detail: string; date: string; url: string };
type Account = { username: string; items: ActivityItem[]; error: string; loaded: boolean };
const providers: { id: Provider; name: string; placeholder: string; note?: string }[] = [
  { id: "github", name: "GitHub", placeholder: "username" },
  { id: "codeforces", name: "Codeforces", placeholder: "handle" },
  { id: "leetcode", name: "LeetCode", placeholder: "username", note: "Uses LeetCode’s unofficial public recent-submission query." },
];
const api = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:4000/api";
const blankAccounts = (): Record<Provider, Account> => ({
  github: { username: "", items: [], error: "", loaded: false },
  codeforces: { username: "", items: [], error: "", loaded: false },
  leetcode: { username: "", items: [], error: "", loaded: false },
});

export default function ConnectedActivity() {
  const [accounts, setAccounts] = useState(blankAccounts);
  const [loading, setLoading] = useState<Provider | null>(null);

  useEffect(() => {
    const saved = window.localStorage.getItem("intern-tracker-connected-accounts");
    if (!saved) return;
    try {
      const handles = JSON.parse(saved) as Partial<Record<Provider, string>>;
      setAccounts((current) => ({
        ...current,
        github: { ...current.github, username: typeof handles.github === "string" ? handles.github : "" },
        codeforces: { ...current.codeforces, username: typeof handles.codeforces === "string" ? handles.codeforces : "" },
        leetcode: { ...current.leetcode, username: typeof handles.leetcode === "string" ? handles.leetcode : "" },
      }));
    } catch {
      window.localStorage.removeItem("intern-tracker-connected-accounts");
    }
  }, []);

  function setUsername(provider: Provider, username: string) {
    const next = { ...accounts, [provider]: { ...accounts[provider], username, error: "", loaded: false, items: [] } };
    setAccounts(next);
    window.localStorage.setItem("intern-tracker-connected-accounts", JSON.stringify({
      github: next.github.username, codeforces: next.codeforces.username, leetcode: next.leetcode.username,
    }));
  }

  async function loadActivity(provider: Provider) {
    const username = accounts[provider].username.trim();
    if (!username) {
      setAccounts((current) => ({ ...current, [provider]: { ...current[provider], error: "Enter a username first." } }));
      return;
    }
    setLoading(provider);
    setAccounts((current) => ({ ...current, [provider]: { ...current[provider], error: "" } }));
    try {
      const query = new URLSearchParams({ provider, username });
      const response = await fetch(`${api}/integrations/activity?${query}`);
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not load public activity.");
      setAccounts((current) => ({ ...current, [provider]: { ...current[provider], username, items: result.items, loaded: true, error: "" } }));
    } catch (reason) {
      setAccounts((current) => ({ ...current, [provider]: { ...current[provider], error: reason instanceof Error ? reason.message : "Could not load public activity." } }));
    } finally {
      setLoading(null);
    }
  }

  return <section className={styles.connectedSection} id="connections">
    <div className={styles.sectionHeading}>
      <div><p className={styles.eyebrow}>Public profiles, read only</p><h2>Connected activity</h2></div>
      <span className={styles.sectionIndex}>08 / SOURCES</span>
    </div>
    <div className={styles.connectedGrid}>
      {providers.map((provider) => {
        const account = accounts[provider.id];
        return <article className={styles.connectedCard} key={provider.id}>
          <h3>{provider.name}</h3>
          {provider.note && <p className={styles.connectedNote}>{provider.note}</p>}
          <form onSubmit={(event) => { event.preventDefault(); void loadActivity(provider.id); }}>
            <label>{provider.name} username
              <input value={account.username} onChange={(event) => setUsername(provider.id, event.target.value)} placeholder={provider.placeholder} maxLength={39} autoComplete="off" />
            </label>
            <button className={styles.saveButton} disabled={loading !== null}>{loading === provider.id ? "Loading…" : "View recent activity"}</button>
          </form>
          {account.error && <p className={styles.formError} role="alert">{account.error}</p>}
          {account.loaded && <div className={styles.connectedItems}>
            {account.items.length ? account.items.map((item) => <article key={item.id}>
              <time dateTime={item.date}>{new Date(item.date).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}</time>
              <a href={item.url} target="_blank" rel="noreferrer">{item.title}</a>
              <span>{item.detail}</span>
            </article>) : <p className={styles.formNotice}>No recent activity was returned.</p>}
          </div>}
        </article>;
      })}
    </div>
  </section>;
}
