import styles from "./page.module.css";
import ThemeToggle from "./ThemeToggle";
import SessionDashboard from "./SessionDashboard";

export default function Home() {
  return (
    <div className={styles.pageShell} id="top">
      <aside className={styles.sidebar} aria-label="Journal navigation">
        <a className={styles.brand} href="#top" aria-label="Intern Tracker home">
          <span className={styles.brandMark} aria-hidden="true">
            <span />
          </span>
          <span className={styles.brandName}>
            Intern
            <br />
            Tracker
          </span>
        </a>

        <div className={styles.navGroup}>
          <p className={styles.navLabel}>The journal</p>
          <nav className={styles.navigation}>
            <a className={styles.navLinkActive} href="#today">
              <span className={styles.navNumber}>01</span>
              Today
            </a>
            <a className={styles.navLink} href="#activity">
              <span className={styles.navNumber}>02</span>
              Activity
            </a>
            <a className={styles.navLink} href="#tracks">
              <span className={styles.navNumber}>03</span>
              Tracks
            </a>
            <a className={styles.navLink} href="#review">
              <span className={styles.navNumber}>04</span>
              Weekly review
            </a>
          </nav>
        </div>

        <div className={styles.sidebarNote}>
          <span className={styles.sidebarRule} />
          <p>Made for the long game.</p>
          <span>One session at a time.</span>
        </div>

        <div className={styles.sidebarFooter}>
          <span className={styles.localDot} />
          Personal workspace
        </div>
      </aside>

      <main className={styles.main}>
        <header className={styles.topbar}>
          <div className={styles.breadcrumb}>
            <span>PREPARATION SEASON</span>
            <span className={styles.breadcrumbDivider}>/</span>
            <span>FIELD LOG</span>
          </div>
          <div className={styles.topbarActions}>
            <span className={styles.issueMark}>VOL. 01&nbsp;&nbsp;—&nbsp;&nbsp;THE BEGINNING</span>
            <ThemeToggle />
          </div>
        </header>

        <section className={styles.hero} id="today" aria-labelledby="hero-title">
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>
              <span className={styles.eyebrowLine} />
              Your work, gathered in one place
            </p>
            <h1 id="hero-title">
              Make the
              <br />
              work <em>visible.</em>
            </h1>
            <p className={styles.heroDescription}>
              A personal journal for the hours, problems, experiments, and
              projects that make up your preparation.
            </p>
            <a className={styles.primaryLink} href="#log">
              Log your latest work
              <span aria-hidden="true">↘</span>
            </a>
          </div>

          <div className={styles.heroArtwork} aria-label="A blank journal page ready for your first session">
            <div className={styles.artworkTopline}>
              <span>FIELD NOTE</span>
              <span>NO. 001</span>
            </div>
            <div className={styles.artworkCenter}>
              <span className={styles.artworkOrbit} aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              <p>Begin anywhere.</p>
            </div>
            <div className={styles.artworkBottom}>
              <span>THE FIRST ENTRY</span>
              <span className={styles.artworkArrow} aria-hidden="true">↗</span>
            </div>
          </div>

          <span className={styles.marginNote}>A record, not a scoreboard.</span>
        </section>

        <SessionDashboard />

        <div className={styles.lowerGrid}>
          <section className={styles.reviewSection} id="review" aria-labelledby="review-title">
            <p className={styles.eyebrow}>A note to your future self</p>
            <h2 id="review-title">Weekly review</h2>
            <p className={styles.reviewIntro}>
              A few honest lines can make next week clearer.
            </p>
            <div className={styles.promptList}>
              <div>
                <span>01</span>
                <p>What felt good this week?</p>
              </div>
              <div>
                <span>02</span>
                <p>Where did you get stuck?</p>
              </div>
              <div>
                <span>03</span>
                <p>What would you like to carry forward?</p>
              </div>
            </div>
            <p className={styles.reviewFootnote}>
              Your reflections stay yours. AI drafting can be added later, if you want it.
            </p>
          </section>
        </div>

        <footer className={styles.pageFooter}>
          <span>INTERN TRACKER</span>
          <span>Keep showing up.</span>
          <a href="#top">Back to top ↑</a>
        </footer>
      </main>
    </div>
  );
}
