import { getAllPages, getPagesBySection, filterPagesByPrefs, UserPrefs } from "@/lib/content";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ContentFilter from "@/components/ContentFilter";
import Link from "next/link";
import type { Metadata } from "next";
import { cookies } from "next/headers";

export const metadata: Metadata = {
  title: "Junior Cycle English Notes",
  description:
    "Revision notes for Junior Cycle English — writing tasks, speech writing, grammar and comprehension. Clear, concise and exam-focused.",
};

export default async function JuniorCyclePage() {
  const cookieStore = await cookies();
  const prefsCookie = cookieStore.get("user_prefs");
  let prefs: UserPrefs | null = null;
  if (prefsCookie) {
    try { prefs = JSON.parse(prefsCookie.value); } catch(e) {}
  }

  const allPages = getAllPages().filter((p) => p.published);
  const rawPages = getPagesBySection("junior-cycle");
  const pages = filterPagesByPrefs(rawPages, prefs);

  return (
    <>
      <Navbar pages={allPages} />
      <main className="hub-page">
        <div className="hub-page__hero">
          <div className="hub-page__hero-bg" aria-hidden="true" />
          <div className="container hub-page__hero-inner">
            <nav aria-label="Breadcrumb" className="breadcrumb" style={{ color: "rgba(255,255,255,0.4)" }}>
              <Link href="/" style={{ color: "rgba(255,255,255,0.4)" }}>Home</Link>
              <span className="breadcrumb__sep" aria-hidden="true">›</span>
              <span style={{ color: "var(--accent-teal)" }}>Junior Cycle</span>
            </nav>
            <div style={{ fontSize: "3.5rem", marginBottom: "var(--space-md)", filter: "drop-shadow(0 4px 20px rgba(45,155,138,0.4))" }}>📝</div>
            <h1 className="hub-page__title">Junior Cycle English Notes</h1>
            <p className="hub-page__desc">
              Writing tasks, speech writing, grammar and comprehension — everything you need for Junior Cycle English.
            </p>
            {/* Quick stat pills */}
            <div style={{ display: "flex", gap: "var(--space-md)", marginTop: "var(--space-xl)", flexWrap: "wrap" }}>
              <span style={{
                display: "inline-flex", alignItems: "center", gap: "6px",
                background: "rgba(45,155,138,0.12)", border: "1px solid rgba(45,155,138,0.25)",
                color: "#4ecdb4", fontSize: "var(--text-sm)", fontWeight: 600,
                padding: "6px 16px", borderRadius: "var(--radius-full)", fontFamily: "var(--font-display)",
              }}>
                📄 {pages.length} topics
              </span>
              <span style={{
                display: "inline-flex", alignItems: "center", gap: "6px",
                background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
                color: "rgba(255,255,255,0.6)", fontSize: "var(--text-sm)", fontWeight: 500,
                padding: "6px 16px", borderRadius: "var(--radius-full)",
              }}>
                🆓 Always free
              </span>
            </div>
          </div>
        </div>

        <section className="section" aria-label="Junior Cycle topics">
          <div className="container">
            <div className="section-header">
              <div className="section-header__eyebrow" style={{ color: "var(--accent-teal)" }}>
                All Topics
              </div>
              <h2 className="section-header__title">Choose a topic to study</h2>
              <p className="section-header__sub">{pages.length} notes available — updated for the current curriculum</p>
            </div>
            
            <ContentFilter pages={pages} />
          </div>
        </section>

        {/* Enhanced tip bar */}
        <div style={{
          background: "linear-gradient(135deg, var(--accent-teal-pale), #e8f8f5)",
          borderTop: "1px solid rgba(45,155,138,0.2)",
          borderBottom: "1px solid rgba(45,155,138,0.1)",
          padding: "var(--space-xl) 0",
          position: "relative",
          overflow: "hidden",
        }}>
          <div style={{
            position: "absolute",
            right: "2rem",
            top: "50%",
            transform: "translateY(-50%)",
            fontSize: "8rem",
            color: "rgba(45,155,138,0.06)",
            lineHeight: 1,
          }}>💡</div>
          <div className="container" style={{ display: "flex", alignItems: "center", gap: "var(--space-lg)", flexWrap: "wrap" }}>
            <span style={{ fontSize: "2.5rem", flexShrink: 0 }}>💡</span>
            <div>
              <strong style={{
                fontFamily: "var(--font-heading)",
                fontSize: "var(--text-xl)",
                color: "var(--ink)",
                display: "block",
                marginBottom: "4px",
              }}>
                Junior Cycle tip: vocabulary is key
              </strong>
              <span style={{ color: "var(--text-muted)", fontSize: "var(--text-base)" }}>
                The Junior Cycle examiners reward students who write with variety and precision. Read often, note new words, and use them confidently.
              </span>
            </div>
            <div style={{ marginLeft: "auto" }}>
              <Link href="/about" className="btn btn--dark btn--sm">
                About Enda →
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
