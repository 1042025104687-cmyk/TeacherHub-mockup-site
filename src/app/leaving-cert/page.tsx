import { getAllPages, getPagesBySection, filterPagesByPrefs, UserPrefs } from "@/lib/content";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ContentFilter from "@/components/ContentFilter";
import Link from "next/link";
import type { Metadata } from "next";
import { cookies } from "next/headers";

export const metadata: Metadata = {
  title: "Leaving Cert English Notes",
  description:
    "Complete revision notes for Leaving Cert English — single text, comparative study, prescribed poetry, Paper 1 language and composition. Written by an SEC examiner.",
};

export default async function LeavingCertPage() {
  const cookieStore = await cookies();
  const prefsCookie = cookieStore.get("user_prefs");
  let prefs: UserPrefs | null = null;
  if (prefsCookie) {
    try { prefs = JSON.parse(prefsCookie.value); } catch(e) {}
  }

  const allPages = getAllPages().filter((p) => p.published);
  const rawPages = getPagesBySection("leaving-cert");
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
              <span style={{ color: "var(--saffron)" }}>Leaving Cert</span>
            </nav>
            <div style={{ fontSize: "3.5rem", marginBottom: "var(--space-md)", filter: "drop-shadow(0 4px 20px rgba(232,160,32,0.35))" }}>📚</div>
            <h1 className="hub-page__title">Leaving Cert English Notes</h1>
            <p className="hub-page__desc">
              Every topic you need — Paper 1, Paper 2, comparative study, poetry and more. Written by an experienced SEC examiner.
            </p>
            {/* Quick stat pills */}
            <div style={{ display: "flex", gap: "var(--space-md)", marginTop: "var(--space-xl)", flexWrap: "wrap" }}>
              <span style={{
                display: "inline-flex", alignItems: "center", gap: "6px",
                background: "rgba(232,160,32,0.1)", border: "1px solid rgba(232,160,32,0.2)",
                color: "var(--saffron-light)", fontSize: "var(--text-sm)", fontWeight: 600,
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
                ✅ 400 marks total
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

        <section className="section" aria-label="Leaving Cert topics">
          <div className="container">
            <div className="section-header">
              <div className="section-header__eyebrow">All Topics</div>
              <h2 className="section-header__title">Choose a topic to study</h2>
              <p className="section-header__sub">{pages.length} notes available — updated for the current curriculum</p>
            </div>
            
            <ContentFilter pages={pages} />
          </div>
        </section>

        {/* Enhanced exam tip bar */}
        <div className="exam-tip-bar">
          <div className="container">
            <div className="exam-tip-bar__inner">
              <span className="exam-tip-bar__emoji">🎯</span>
              <div>
                <strong style={{
                  fontFamily: "var(--font-heading)",
                  fontSize: "var(--text-xl)",
                  color: "var(--ink)",
                  display: "block",
                  marginBottom: "4px",
                }}>
                  Leaving Cert English is worth 400 marks
                </strong>
                <span style={{ color: "var(--text-muted)", fontSize: "var(--text-base)" }}>
                  Paper 1 and Paper 2 are each worth 200 marks. Use these notes to study each area systematically.
                </span>
              </div>
              <div style={{ marginLeft: "auto" }}>
                <Link href="/about" className="btn btn--dark btn--sm">
                  About Enda →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
