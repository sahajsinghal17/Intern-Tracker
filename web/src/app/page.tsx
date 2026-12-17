import styles from "./page.module.css";
import ThemeToggle from "./ThemeToggle";

const tracks = [
  {
    code: "CP",
    name: "Competitive programming",
    description: "Problems, contests, and the patterns between them.",
    tone: "vermilion",
    index: "01",
  },
  {
    code: "DSA",
    name: "Data structures & algorithms",
    description: "Practice, concepts, and problem-solving notes.",
    tone: "cobalt",
    index: "02",
  },
  {
    code: "DL",
    name: "Deep learning",
    description: "Courses, experiments, and ideas worth keeping.",
    tone: "moss",
    index: "03",
  },
  {
    code: "DEV",
    name: "Development",
    description: "Projects, milestones, and the things you ship.",
    tone: "ochre",
    index: "04",
  },
] as const;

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
            <a className={styles.primaryLink} href="#tracks">
              Find your starting point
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

        <section className={styles.weekSection} aria-labelledby="week-title">
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.eyebrow}>A quiet look back</p>
              <h2 id="week-title">This week, so far</h2>
            </div>
            <span className={styles.sectionIndex}>01 / OVERVIEW</span>
          </div>

          <div className={styles.weekNote}>
            <div className={styles.weekNoteMark} aria-hidden="true">✳</div>
            <div>
              <p className={styles.weekNoteTitle}>Your journal is ready.</p>
              <p className={styles.weekNoteText}>
                Once you log a session, this space will summarize your time and
                activity by track. Your first entry is the only thing missing.
              </p>
            </div>
            <span className={styles.noteDecoration} aria-hidden="true">START HERE</span>
          </div>
        </section>

        <section className={styles.tracksSection} id="tracks" aria-labelledby="tracks-title">
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.eyebrow}>Four parts of the same season</p>
              <h2 id="tracks-title">Your preparation tracks</h2>
            </div>
            <span className={styles.sectionIndex}>02 / PRACTICE</span>
          </div>

          <div className={styles.trackGrid}>
            {tracks.map((track) => (
              <article
                className={`${styles.trackCard} ${styles[track.tone]}`}
                key={track.code}
              >
                <div className={styles.trackCardTop}>
                  <span className={styles.trackIndex}>{track.index}</span>
                  <span className={styles.trackCode}>{track.code}</span>
                </div>
                <h3>{track.name}</h3>
                <p>{track.description}</p>
                <div className={styles.trackCardBottom}>
                  <span className={styles.emptyDot} />
                  <span>No sessions logged yet</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <div className={styles.lowerGrid}>
          <section className={styles.activitySection} id="activity" aria-labelledby="activity-title">
            <div className={styles.sectionHeading}>
              <div>
                <p className={styles.eyebrow}>The latest work</p>
                <h2 id="activity-title">Recent activity</h2>
              </div>
              <span className={styles.sectionIndex}>03 / LOG</span>
            </div>
            <div className={styles.emptyActivity}>
              <span className={styles.emptyGlyph} aria-hidden="true">—</span>
              <p className={styles.emptyTitle}>Nothing on the page yet.</p>
              <p className={styles.emptyText}>
                Your sessions will appear here in the order you did them, with
                a link back to the work.
              </p>
            </div>
          </section>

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
