import { TECH } from "./tech"

export function TechPage() {
  return (
    <section className="view">
      <p className="eyebrow">Tech Used</p>
      <h2 className="head">Tools I build with</h2>
      <p className="lead">The stack I reach for across the front end, the back end, and everything running in production.</p>
      <div className="tech-grid">
        {TECH.map((t) => (
          <div className="tech" key={t.name}>
            <span className="logo">
              <svg viewBox="0 0 24 24" role="img" aria-label={t.name}>
                <path fill={t.color} d={t.path} />
              </svg>
            </span>
            <b>{t.name}</b>
          </div>
        ))}
      </div>
    </section>
  )
}
