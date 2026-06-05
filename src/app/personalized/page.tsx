import { getAllPages, filterPagesByPrefs, UserPrefs } from "@/lib/content";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ContentFilter from "@/components/ContentFilter";
import Link from "next/link";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "My Personalized Notes",
  description: "Your personalized dashboard with notes tailored to your level and texts.",
};

export default async function PersonalizedPage() {
  const cookieStore = await cookies();
  const prefsCookie = cookieStore.get("user_prefs");
  let prefs: UserPrefs | null = null;
  
  if (prefsCookie) {
    try { prefs = JSON.parse(prefsCookie.value); } catch(e) {}
  }

  // If no preferences, redirect to onboarding.
  if (!prefs) {
    redirect("/onboarding?returnTo=/personalized");
  }

  const allPages = getAllPages().filter((p) => p.published);
  // Get all pages and filter by preferences
  const personalizedPages = filterPagesByPrefs(allPages, prefs);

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
              <span style={{ color: "var(--saffron)" }}>My Notes</span>
            </nav>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🌟</div>
            <h1 className="hub-page__title">Your Personalized Notes</h1>
            <p className="hub-page__desc">
              Here are all the notes across Leaving Cert and Junior Cycle, specifically filtered for {prefs.level === "Both" ? "all levels" : `${prefs.level} Level`}{prefs.texts.length > 0 ? " and your selected texts" : ""}.
            </p>
          </div>
        </div>

        <section className="section" aria-label="Personalized topics">
          <div className="container">
            <div className="section-header">
              <div className="section-header__eyebrow">Your Dashboard</div>
              <h2 className="section-header__title">Ready to revise?</h2>
              <p className="section-header__sub">{personalizedPages.length} tailored notes available</p>
            </div>
            
            {personalizedPages.length === 0 ? (
              <div style={{ padding: "var(--space-3xl) 0", textAlign: "center", color: "var(--text-muted)", background: "var(--bg-alt)", borderRadius: "var(--radius-xl)" }}>
                <div style={{ fontSize: "3rem", marginBottom: "var(--space-md)" }}>🤔</div>
                <p style={{ fontSize: "var(--text-lg)" }}>We couldn't find any notes matching your specific combination of level and texts.</p>
                <Link href="/onboarding?returnTo=/personalized" className="btn btn--primary" style={{ marginTop: "var(--space-lg)" }}>
                  Update Preferences
                </Link>
              </div>
            ) : (
              <ContentFilter pages={personalizedPages} />
            )}
          </div>
        </section>

      </main>
      <Footer />
    </>
  );
}
