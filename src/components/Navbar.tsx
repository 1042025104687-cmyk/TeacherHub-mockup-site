"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Cookies from "js-cookie";
import type { PageMeta } from "@/lib/content";

interface NavbarProps {
  pages?: PageMeta[];
}

export default function Navbar({ pages = [] }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<PageMeta[]>([]);
  const [hasPrefs, setHasPrefs] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    setHasPrefs(!!Cookies.get("user_prefs"));
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!search.trim()) { setResults([]); return; }
    const q = search.toLowerCase();
    setResults(
      pages.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      ).slice(0, 6)
    );
  }, [search, pages]);

  // Close search on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearch("");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Close menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  return (
    <>
      {/* Reading progress bar */}
      <ReadingProgress />

      <header className={`navbar${scrolled ? " navbar--scrolled" : ""}`}>
        <div className="container navbar__inner">
          <Link href="/" className="navbar__brand">
            <span className="navbar__brand-icon" aria-hidden="true">📚</span>
            <span>Enda&apos;s <span className="navbar__brand-accent">English</span></span>
          </Link>

          <nav className="navbar__nav" aria-label="Main navigation">
            <Link href="/" className={`navbar__link${isActive("/") && pathname === "/" ? " active" : ""}`}>Home</Link>
            <Link href="/leaving-cert" className={`navbar__link${isActive("/leaving-cert") ? " active" : ""}`}>Leaving Cert</Link>
            <Link href="/junior-cycle" className={`navbar__link${isActive("/junior-cycle") ? " active" : ""}`}>Junior Cycle</Link>
            {hasPrefs && (
              <Link href="/personalized" className={`navbar__link${isActive("/personalized") ? " active" : ""}`} style={{ color: "var(--saffron)" }}>🌟 My Notes</Link>
            )}
            <Link href="/about" className={`navbar__link${isActive("/about") ? " active" : ""}`}>About</Link>
            <Link href="/onboarding?returnTo=/" className="navbar__link" style={{ marginLeft: "0.25rem" }}>⚙️</Link>

            {/* Search */}
            <div ref={searchRef} className="search-bar" style={{ marginLeft: "0.5rem" }}>
              <svg className="search-bar__icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
              <input
                className="search-bar__input"
                style={{ background: "rgba(255,255,255,0.07)", borderColor: "rgba(255,255,255,0.1)", color: "#fff", width: 175 }}
                placeholder="Search notes…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search notes"
                id="navbar-search"
              />
              {!search && (
                <span className="search-bar__hint" aria-hidden="true">⌘K</span>
              )}
              {results.length > 0 && (
                <div className="search-results" role="listbox" aria-label="Search results">
                  {results.map((r) => (
                    <Link
                      key={r.slug}
                      href={`/${r.section}/${r.slug}`}
                      className="search-result__item"
                      onClick={() => setSearch("")}
                      role="option"
                    >
                      <span className="search-result__icon">{r.icon}</span>
                      <div>
                        <div className="search-result__title">{r.title}</div>
                        <div className="search-result__section">
                          {r.section === "leaving-cert" ? "Leaving Cert" : "Junior Cycle"}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>

          <button
            className="navbar__hamburger"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            <span style={{ transform: menuOpen ? "rotate(45deg) translate(5px,5px)" : "none" }} />
            <span style={{ opacity: menuOpen ? 0 : 1 }} />
            <span style={{ transform: menuOpen ? "rotate(-45deg) translate(5px,-5px)" : "none" }} />
          </button>
        </div>

        {/* Mobile menu */}
        <div className={`navbar__mobile-menu${menuOpen ? " open" : ""}`} aria-hidden={!menuOpen}>
          <Link href="/" className="navbar__mobile-link" onClick={() => setMenuOpen(false)}>🏠 Home</Link>
          <Link href="/leaving-cert" className="navbar__mobile-link" onClick={() => setMenuOpen(false)}>📚 Leaving Cert</Link>
          <Link href="/junior-cycle" className="navbar__mobile-link" onClick={() => setMenuOpen(false)}>📝 Junior Cycle</Link>
          {hasPrefs && (
            <Link href="/personalized" className="navbar__mobile-link" onClick={() => setMenuOpen(false)} style={{ color: "var(--saffron)" }}>🌟 My Notes</Link>
          )}
          <Link href="/about" className="navbar__mobile-link" onClick={() => setMenuOpen(false)}>ℹ️ About</Link>
          <Link href="/onboarding?returnTo=/" className="navbar__mobile-link" onClick={() => setMenuOpen(false)}>⚙️ Preferences</Link>
        </div>
      </header>
    </>
  );
}

function ReadingProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const doc = document.documentElement;
      const scrollTop = window.scrollY;
      const height = doc.scrollHeight - doc.clientHeight;
      setProgress(height > 0 ? (scrollTop / height) * 100 : 0);
    };
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <div
      className="reading-progress"
      style={{ width: `${progress}%` }}
      role="progressbar"
      aria-valuenow={Math.round(progress)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="Reading progress"
    />
  );
}
