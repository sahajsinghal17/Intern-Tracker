"use client";

import { useEffect, useState } from "react";
import styles from "../../app/page.module.css";

type Theme = "dark" | "light";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("intern-tracker-theme");
    const initialTheme: Theme = savedTheme === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = initialTheme;
    queueMicrotask(() => setTheme(initialTheme));
  }, []);

  function selectTheme(nextTheme: Theme) {
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    window.localStorage.setItem("intern-tracker-theme", nextTheme);
  }

  return (
    <div className={styles.themeToggle} role="group" aria-label="Color theme">
      <button
        className={theme === "dark" ? styles.themeButtonActive : styles.themeButton}
        type="button"
        aria-pressed={theme === "dark"}
        onClick={() => selectTheme("dark")}
      >
        Dark
      </button>
      <button
        className={theme === "light" ? styles.themeButtonActive : styles.themeButton}
        type="button"
        aria-pressed={theme === "light"}
        onClick={() => selectTheme("light")}
      >
        Light
      </button>
    </div>
  );
}
