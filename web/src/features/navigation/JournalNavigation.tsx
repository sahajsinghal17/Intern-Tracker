"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "../../app/page.module.css";

const links = [
  ["/", "Home"],
  ["/log", "Log a session"],
  ["/activity", "Activity"],
  ["/calendar", "Calendar"],
  ["/projects", "Projects"],
  ["/goals", "Weekly goals"],
] as const;

export default function JournalNavigation() {
  const pathname = usePathname();
  return <nav className={styles.navigation} aria-label="Journal pages">
    {links.map(([href, label], index) => <Link
      className={pathname === href ? styles.navLinkActive : styles.navLink}
      href={href}
      aria-current={pathname === href ? "page" : undefined}
      key={href}
    >
      <span className={styles.navNumber}>{String(index + 1).padStart(2, "0")}</span>
      {label}
    </Link>)}
  </nav>;
}
