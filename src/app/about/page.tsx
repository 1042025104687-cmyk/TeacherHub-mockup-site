import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getAllPages } from "@/lib/content";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description:
    "Enda is an experienced Irish secondary school English teacher and SEC examiner. These notes are built on years of seeing exactly what earns marks in the Leaving Cert and Junior Cycle exams.",
};

const features = [
  {
    icon: "🎓",
    title: "Experienced Examiner",
    desc: "Years of marking Leaving Cert and Junior Cycle scripts — Enda knows exactly what scores marks.",
  },
  {
    icon: "📝",
    title: "Exam-Focused Notes",
    desc: "Every note is written with the exam question in mind. No wasted words, no filler.",
  },
  {
    icon: "🆓",
    title: "Always Free",
    desc: "Quality revision shouldn't cost money. These notes are free for every student, always.",
  },
  {
    icon: "🔄",
    title: "Regularly Updated",
    desc: "Notes are updated each year to reflect any changes to the curriculum or exam format.",
  },
];

export default function AboutPage() {
  const pages = getAllPages().filter((p) => p.published);

  return (
    <>
      <Navbar pages={pages} />
      <main className="about-page">
        <div className="container">
          <nav aria-label="Breadcrumb" className="breadcrumb">
            <Link href="/">Home</Link>
            <span className="breadcrumb__sep" aria-hidden="true">›</span>
            <span>About</span>
          </nav>

          <div className="about-intro">
            <div>
              <div className="section-header__eyebrow">The person behind the notes</div>
              <h1 style={{
                fontFamily: "var(--font-heading)",
                fontSize: "clamp(2rem,5vw,3.5rem)",
                color: "var(--ink)",
                marginBottom: "var(--space-lg)",
                marginTop: "var(--space-sm)",
                letterSpacing: "-0.02em",
              }}>
                About Enda
              </h1>
              <p style={{
                fontSize: "var(--text-xl)",
                color: "var(--text-muted)",
                lineHeight: 1.8,
                marginBottom: "var(--space-lg)",
                fontWeight: 300,
              }}>
                Enda is an experienced Irish secondary school English teacher with years of experience preparing students for Leaving Cert and Junior Cycle examinations. He has served as an SEC examiner, giving him a unique insight into exactly what the marking scheme rewards.
              </p>
              <p style={{
                fontSize: "var(--text-lg)",
                color: "var(--text-muted)",
                lineHeight: 1.8,
                marginBottom: "var(--space-xl)",
              }}>
                These notes grew from a simple ambition: to give students the same level of guidance that some students pay hundreds of euros for in grinds — completely free. Every note is written with the exam in mind. No filler, no fluff — just exactly what you need to know.
              </p>
              <Link href="/leaving-cert" className="btn btn--primary" id="about-lc-btn">
                Start Studying →
              </Link>
            </div>

            {/* Rich graphic card */}
            <div className="about-intro__graphic" role="img" aria-label="Illustration of books and study">
              <div className="about-intro__graphic-card">
                <div className="about-intro__graphic-card" style={{ position: "static", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "var(--space-lg)", padding: "var(--space-2xl)", height: "100%", inset: "unset" }}>
                  <div className="about-graphic-icon">📖</div>
                  <div className="about-graphic-stat">
                    <div className="about-graphic-stat-num">10+</div>
                    <div className="about-graphic-stat-label">Years Examining</div>
                  </div>
                  <div className="about-graphic-stat" style={{ background: "rgba(45,155,138,0.12)", borderColor: "rgba(45,155,138,0.25)" }}>
                    <div className="about-graphic-stat-num" style={{ color: "var(--accent-teal)" }}>Free</div>
                    <div className="about-graphic-stat-label">Always & Forever</div>
                  </div>
                </div>
              </div>
              <div className="about-graphic-badges">
                <div className="about-graphic-badge">📋 SEC Examiner</div>
                <div className="about-graphic-badge">🏫 Teacher</div>
              </div>
            </div>
          </div>

          {/* Feature grid */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
            gap: "var(--space-lg)",
            marginTop: "var(--space-2xl)",
          }}>
            {features.map((item, i) => (
              <div key={item.title} className="feature-card" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="feature-card__icon-wrap">
                  <span style={{ fontSize: "1.5rem" }}>{item.icon}</span>
                </div>
                <strong className="feature-card__title">{item.title}</strong>
                <p className="feature-card__desc">{item.desc}</p>
              </div>
            ))}
          </div>

          {/* CTA strip */}
          <div style={{
            marginTop: "var(--space-3xl)",
            padding: "var(--space-2xl)",
            background: "var(--ink)",
            borderRadius: "var(--radius-2xl)",
            textAlign: "center",
            position: "relative",
            overflow: "hidden",
          }}>
            <div style={{
              position: "absolute",
              inset: 0,
              background: "radial-gradient(ellipse 60% 70% at 50% 50%, rgba(232,160,32,0.08) 0%, transparent 70%)",
              pointerEvents: "none",
            }} />
            <div style={{ position: "relative", zIndex: 1 }}>
              <div style={{ fontSize: "2.5rem", marginBottom: "var(--space-md)" }}>🚀</div>
              <h2 style={{
                fontFamily: "var(--font-heading)",
                fontSize: "clamp(1.5rem,3vw,2rem)",
                color: "#fff",
                marginBottom: "var(--space-md)",
                letterSpacing: "-0.01em",
              }}>
                Ready to ace your exams?
              </h2>
              <p style={{ color: "rgba(255,255,255,0.55)", maxWidth: 420, margin: "0 auto var(--space-lg)", fontWeight: 300 }}>
                Browse all revision notes — completely free, always up to date.
              </p>
              <div style={{ display: "flex", gap: "var(--space-md)", justifyContent: "center", flexWrap: "wrap" }}>
                <Link href="/leaving-cert" className="btn btn--primary">📚 Leaving Cert</Link>
                <Link href="/junior-cycle" className="btn btn--ghost">📝 Junior Cycle</Link>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
