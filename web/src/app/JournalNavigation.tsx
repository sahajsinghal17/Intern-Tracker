"use client";

import { useEffect, useState } from "react";
import styles from "./page.module.css";

const sections = [
  ["today", "Today"],
  ["log", "Log a session"],
  ["goals", "Weekly goals"],
  ["activity", "Activity"],
  ["tracks", "Tracks"],
  ["events", "Calendar"],
  ["projects", "Projects"],
  ["connections", "Connections"],
  ["review", "Weekly review"],
] as const;

export default function JournalNavigation() {
  const [activeId, setActiveId] = useState<string>("today");

  useEffect(() => {
    const observedSections = sections
      .map(([id]) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null);
    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.boundingClientRect.top - a.boundingClientRect.top);
      if (visible[0]) setActiveId(visible[0].target.id);
    }, { rootMargin: "-35% 0px -55% 0px", threshold: 0 });

    for (const section of observedSections) observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return <nav className={styles.navigation} aria-label="Journal sections">
    {sections.map(([id, label], index) => <a
      className={activeId === id ? styles.navLinkActive : styles.navLink}
      href={`#${id}`}
      aria-current={activeId === id ? "location" : undefined}
      key={id}
    >
      <span className={styles.navNumber}>{String(index + 1).padStart(2, "0")}</span>
      {label}
    </a>)}
  </nav>;
}
