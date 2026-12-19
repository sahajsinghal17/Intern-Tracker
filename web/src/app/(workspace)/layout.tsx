import Link from "next/link";
import styles from "../page.module.css";
import ThemeToggle from "../../features/navigation/ThemeToggle";
import JournalNavigation from "../../features/navigation/JournalNavigation";

export default function WorkspaceLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <div className={styles.pageShell} id="top">
    <aside className={styles.sidebar} aria-label="Journal navigation">
      <Link className={styles.brand} href="/" aria-label="Intern Tracker home">
        <span className={styles.brandMark} aria-hidden="true"><span /></span>
        <span className={styles.brandName}>Intern<br />Tracker</span>
      </Link>
      <div className={styles.navGroup}>
        <p className={styles.navLabel}>The journal</p>
        <JournalNavigation />
      </div>
      <div className={styles.sidebarNote}><span className={styles.sidebarRule} /><p>Made for the long game.</p><span>One session at a time.</span></div>
      <div className={styles.sidebarFooter}><span className={styles.localDot} />Personal workspace</div>
    </aside>
    <main className={styles.main}>
      <header className={styles.topbar}>
        <div className={styles.breadcrumb}><span>PREPARATION SEASON</span><span className={styles.breadcrumbDivider}>/</span><span>FIELD LOG</span></div>
        <div className={styles.topbarActions}><span className={styles.issueMark}>VOL. 01&nbsp;&nbsp;—&nbsp;&nbsp;THE BEGINNING</span><ThemeToggle /></div>
      </header>
      {children}
      <footer className={styles.pageFooter}><span>INTERN TRACKER</span><span>Keep showing up.</span><Link href="/">Home ↑</Link></footer>
    </main>
  </div>;
}
