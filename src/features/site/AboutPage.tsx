const GITHUB_PATH =
  "M12 .5A11.5 11.5 0 0 0 .5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.2 1.77 1.2 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.7 0-1.26.45-2.29 1.2-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.75.81 1.2 1.84 1.2 3.1 0 4.43-2.69 5.4-5.26 5.69.41.36.78 1.05.78 2.12v3.14c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5z"
const LINKEDIN_PATH =
  "M4.98 3.5A2.5 2.5 0 1 1 5 8.5a2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.64h.05c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.3c0-1.26-.02-2.9-1.77-2.9-1.77 0-2.04 1.38-2.04 2.8V21H9z"

// Static, hand-highlighted snippet (no user content).
const PROFILE_SNIPPET = "<span class=\"k\">const</span> dev <span class=\"p\">=</span> {\n  name<span class=\"p\">:</span> <span class=\"s\">\"Aadarsha\"</span><span class=\"p\">,</span>\n  role<span class=\"p\">:</span> <span class=\"s\">\"Full Stack Developer\"</span><span class=\"p\">,</span>\n  stack<span class=\"p\">:</span> [\n    <span class=\"s\">\"Node\"</span><span class=\"p\">,</span> <span class=\"s\">\"TypeScript\"</span><span class=\"p\">,</span>\n    <span class=\"s\">\"React\"</span><span class=\"p\">,</span>\n  ]<span class=\"p\">,</span>\n  data<span class=\"p\">:</span> [<span class=\"s\">\"MongoDB\"</span><span class=\"p\">,</span> <span class=\"s\">\"Redis\"</span>]<span class=\"p\">,</span>\n  ships<span class=\"p\">:</span> <span class=\"s\">\"Linux + Docker\"</span><span class=\"p\">,</span>\n  location<span class=\"p\">:</span> <span class=\"s\">\"Nepal\"</span><span class=\"p\">,</span>\n  focus<span class=\"p\">:</span> <span class=\"s\">\"clean, reliable APIs\"</span><span class=\"p\">,</span>\n  enemy<span class=\"p\">:</span> <span class=\"s\">\"merge conflicts\"</span><span class=\"p\">,</span>\n}<span class=\"p\">;</span>"

export function AboutPage() {
  return (
    <section className="view">
      <p className="eyebrow">About</p>
      <div className="about-grid">
        <div>
          <h1 className="title">Aadarsha Bhattarai</h1>
          <p className="role">Full Stack Developer</p>
          <div className="about-body">
            <p>
              Hi, I am Aadarsha. I build full stack web applications, from the database and API layer up to the
              interface people actually click on. I care about software that is fast, reliable, and simple to reason
              about.
            </p>
            <p className="soft">
              This site is where I keep my work in public. The blog is for longer writing once I have something worked
              out, and notes are shorter thoughts while I am still figuring things out. Use the search box at the top to
              look through both.
            </p>
            <p className="soft">My public profiles are below.</p>
          </div>
          <div className="socials">
            <a className="social" href="mailto:ashimjunior12@gmail.com">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
              </svg>
              Email <small>ashimjunior12@gmail.com</small>
            </a>
            <a className="social" href="https://github.com/ashimjunior12" target="_blank" rel="noopener">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d={GITHUB_PATH} />
              </svg>
              GitHub <small>ashimjunior12</small>
            </a>
            <a className="social" href="https://www.linkedin.com/in/aadarsha-bhattarai-ba75271ab/" target="_blank" rel="noopener">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d={LINKEDIN_PATH} />
              </svg>
              LinkedIn <small>aadarsha-bhattarai</small>
            </a>
          </div>
        </div>

        <aside className="card" aria-label="Quick profile">
          <div className="bar">
            <span className="dot" />
            <span className="dot" />
            <span className="dot" />
            <span className="fname">dev.ts</span>
          </div>
          <pre dangerouslySetInnerHTML={{ __html: PROFILE_SNIPPET }} />
          <div className="status">
            <span className="ping" /> Open to interesting problems
          </div>
        </aside>
      </div>
    </section>
  )
}
