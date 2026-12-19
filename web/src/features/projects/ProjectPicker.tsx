"use client";

import { useCallback, useEffect, useState } from "react";
import styles from "../../app/page.module.css";

type Project = { _id: string; name: string; status: string };
const api = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:4000/api";

export default function ProjectPicker({ value, onChange, name = "projectId" }: {
  value: string; onChange: (id: string) => void; name?: string;
}) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [creating, setCreating] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    const response = await fetch(`${api}/projects`);
    const body = await response.json();
    if (response.ok) setProjects(body.projects ?? []);
  }, []);
  useEffect(() => {
    queueMicrotask(() => void load());
    window.addEventListener("intern-tracker:projects-changed", load);
    return () => window.removeEventListener("intern-tracker:projects-changed", load);
  }, [load]);
  async function create() {
    setError("");
    const response = await fetch(`${api}/projects`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: projectName, status: "active" }),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) { setError(body.error ?? "Could not create project."); return; }
    await load();
    onChange(body.project._id);
    setProjectName("");
    setCreating(false);
    window.dispatchEvent(new Event("intern-tracker:projects-changed"));
  }
  return <div className={styles.projectPickerControl}>
    {!creating ? <select name={name} value={value} onChange={event => {
      if (event.target.value === "__new_project__") setCreating(true);
      else onChange(event.target.value);
    }}>
      <option value="">No project</option>
      {projects.filter(project => project.status !== "completed").map(project => <option key={project._id} value={project._id}>{project.name}</option>)}
      <option value="__new_project__">＋ Create new project…</option>
    </select> : <div className={styles.createProjectRow}>
      <input autoFocus required maxLength={120} placeholder="Project name" value={projectName} onChange={event => setProjectName(event.target.value)} />
      <button type="button" disabled={!projectName.trim()} onClick={() => void create()}>Create</button>
      <button type="button" onClick={() => setCreating(false)}>Cancel</button>
    </div>}
    {error && <small className={styles.formError} role="alert">{error}</small>}
  </div>;
}
