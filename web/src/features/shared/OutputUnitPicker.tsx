"use client";

import { useEffect, useState } from "react";
import styles from "../../app/page.module.css";

type Track = "CP" | "DSA" | "DL" | "DEV";
type Unit = { label: string; custom: boolean };
const api = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:4000/api";

export default function OutputUnitPicker({ track, value, onChange, name = "outputUnit", required = true }: {
  track: Track; value: string; onChange: (value: string) => void; name?: string; required?: boolean;
}) {
  const [units, setUnits] = useState<Unit[]>([]);
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const load = () => void fetch(`${api}/output-units?track=${track}`)
      .then((response) => response.json())
      .then((body) => setUnits(body.units ?? []))
      .catch(() => setError("Could not load units."));
    load();
    const handleCreated = (event: Event) => {
      if ((event as CustomEvent<{track: Track}>).detail.track === track) load();
    };
    window.addEventListener("intern-tracker:units-changed", handleCreated);
    return () => window.removeEventListener("intern-tracker:units-changed", handleCreated);
  }, [track]);

  async function createUnit() {
    setError("");
    const response = await fetch(`${api}/output-units`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ track, label: draft }),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      setError(body.error ?? "Could not create this unit.");
      return;
    }
    const unit = body.unit as Unit;
    setUnits((current) => [...current, unit]);
    onChange(unit.label);
    window.dispatchEvent(new CustomEvent("intern-tracker:units-changed", { detail: { track } }));
    setDraft("");
    setCreating(false);
  }

  return (
    <div className={styles.unitPicker}>
      {!creating ? (
        <select name={name} required={required} value={value} onChange={(event) => {
          if (event.target.value === "__create__") setCreating(true);
          else onChange(event.target.value);
        }}>
          <option value="">Choose an output unit</option>
          {value && !units.some((unit) => unit.label === value) && <option value={value}>{value} (existing)</option>}
          {units.map((unit) => <option key={unit.label} value={unit.label}>{unit.label}{unit.custom ? " · custom" : ""}</option>)}
          <option value="__create__">＋ Create new unit…</option>
        </select>
      ) : (
        <div className={styles.createUnitRow}>
          <input autoFocus maxLength={80} placeholder="Name this output unit" value={draft} onChange={(event) => setDraft(event.target.value)} />
          <button type="button" onClick={() => void createUnit()} disabled={!draft.trim()}>Add</button>
          <button type="button" onClick={() => setCreating(false)}>Cancel</button>
        </div>
      )}
      {error && <small role="alert" className={styles.formError}>{error}</small>}
    </div>
  );
}
