import Link from "next/link";
import { getAllPages, filterPagesByPrefs, UserPrefs } from "@/lib/content";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import NoteCard from "@/components/NoteCard";
import type { Metadata } from "next";
import { cookies } from "next/headers";

export const metadata: Metadata = {
  title: "Enda's English Notes | Leaving Cert & Junior Cycle Revision",
  description:
    "Essential English revision notes for Leaving Cert and Junior Cycle students. Created by an experienced SEC examiner — free, clear, and exam-focused.",
};

export default async function HomePage() {
  const cookieStore = await cookies();
  const prefsCookie = cookieStore.get("user_prefs");
  let prefs: UserPrefs | null = null;
  if (prefsCookie) {
    try { prefs = JSON.parse(prefsCookie.value); } catch(e) {}
  }

  const allPublished = getAllPages().filter((p) => p.published);
  const pages = filterPagesByPrefs(allPublished, prefs);
  
  const lcPages = pages.filter((p) => p.section === "leaving-cert");
  const jcPages = pages.filter((p) => p.section === "junior-cycle");

  return (
    <>
      <Navbar pages={pages} />

      {/* ── Hero ─────────────────────────────── */}
      <main>
        <section className="hero" aria-label="Hero">
          {/* Animated background elements */}
          <div className="hero__bg-glow" aria-hidden="true" />
          <div className="hero__grid-pattern" aria-hidden="true" />
          <div className="hero__orb hero__orb--1" aria-hidden="true" />
          <div className="hero__orb hero__orb--2" aria-hidden="true" />
          <div className="hero__orb hero__orb--3" aria-hidden="true" />

          <div className="container hero__content">
            {/* Left content */}
            <div className="hero__left">
              <div className="hero__badge" aria-label="Created by an SEC examiner">
                <span className="hero__badge-dot" aria-hidden="true" />
                Created by an SEC Examiner
              </div>
              <h1 className="hero__title">
                Master your English exam
                <span className="hero__title-accent">with notes that work.</span>
              </h1>
              <p className="hero__subtitle">
                Clear, exam-focused revision notes for Leaving Cert and Junior Cycle English — written by a teacher who marks the papers.
              </p>
              <div className="hero__actions">
                <Link href="/leaving-cert" className="btn btn--primary" id="hero-lc-btn">
                  📚 Leaving Cert Notes
                </Link>
                <Link href="/junior-cycle" className="btn btn--ghost" id="hero-jc-btn">
                  📝 Junior Cycle Notes
                </Link>
              </div>
              <div className="hero__stat-row" aria-label="Key statistics">
                <div className="hero__stat">
                  <div className="hero__stat-num">{pages.length}</div>
                  <div className="hero__stat-label">Topic guides</div>
                </div>
                <div className="hero__stat">
                  <div className="hero__stat-num">100%</div>
                  <div className="hero__stat-label">Exam focused</div>
                </div>
                <div className="hero__stat">
                  <div className="hero__stat-num">Free</div>
                  <div className="hero__stat-label">Always</div>
                </div>
              </div>
            </div>

            {/* Right visual — floating card stack */}
            <div className="hero__visual" aria-hidden="true">
              <div className="hero__cards-stack">
                <div className="hero__card-preview hero__card-preview--1">
                  <div className="hero__card-preview-icon">📖</div>
                  <div className="hero__card-preview-title">Leaving Cert Poetry</div>
                  <div className="hero__card-preview-line" />
                  <div className="hero__card-preview-line" />
                </div>
                <div className="hero__card-preview hero__card-preview--2">
                  <div className="hero__card-preview-icon">✍️</div>
                  <div className="hero__card-preview-title">Comparative Study</div>
                  <div className="hero__card-preview-line" />
                  <div className="hero__card-preview-line" />
                </div>
                <div className="hero__card-preview hero__card-preview--3">
                  <div className="hero__card-preview-icon">🎯</div>
                  <div className="hero__card-preview-title">Paper 1 Language</div>
                  <div className="hero__card-preview-line" />
                  <div className="hero__card-preview-line" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Leaving Cert Section ─────────────────────────────── */}
        <section className="section" aria-labelledby="lc-heading">
          <div className="container">
            <div className="section-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "1rem" }}>
              <div>
                <div className="section-header__eyebrow">Leaving Certificate</div>
                <h2 className="section-header__title" id="lc-heading">Leaving Cert English Notes</h2>
                <p className="section-header__sub">Paper 1, Paper 2, comparative, poetry — everything in one place.</p>
              </div>
              <Link href="/leaving-cert" className="btn btn--dark btn--sm">View all →</Link>
            </div>
            <div className="cards-grid">
              {lcPages.map((page) => (
                <NoteCard key={page.slug} page={page} />
              ))}
            </div>
          </div>
        </section>

        {/* ── Junior Cycle Section ─────────────────────────────── */}
        <section className="section section--alt" aria-labelledby="jc-heading">
          <div className="container">
            <div className="section-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "1rem" }}>
              <div>
                <div className="section-header__eyebrow">Junior Cycle</div>
                <h2 className="section-header__title" id="jc-heading">Junior Cycle English Notes</h2>
                <p className="section-header__sub">Writing tasks, speech writing, grammar and more.</p>
              </div>
              <Link href="/junior-cycle" className="btn btn--dark btn--sm">View all →</Link>
            </div>
            <div className="cards-grid">
              {jcPages.map((page) => (
                <NoteCard key={page.slug} page={page} />
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA Banner ─────────────────────────────── */}
        <section className="section section--dark" aria-label="About the notes">
          <div className="container">
            <div className="cta-section">
              <div className="cta-section__icon">🎓</div>
              <h2 className="cta-section__title font-heading">
                Written by someone who knows the marking scheme
              </h2>
              <p className="cta-section__desc">
                These notes are crafted by an experienced SEC examiner who has seen thousands of exam scripts. Every tip is grounded in what actually earns marks.
              </p>
              <Link href="/about" className="btn btn--primary" id="home-about-btn">
                About Enda →
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
