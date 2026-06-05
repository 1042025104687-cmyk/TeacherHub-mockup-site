import Link from "next/link";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__top">
          <div className="footer__grid">
            {/* Brand column */}
            <div className="footer__brand-col">
              <div className="footer__brand">
                <span className="footer__brand-icon" aria-hidden="true">📚</span>
                Enda&apos;s <span>English</span>
              </div>
              <p className="footer__tagline">
                Free, exam-focused revision notes for Irish secondary school students. Written by a teacher who knows exactly what earns marks.
              </p>
              <div className="footer__badge">
                <span className="footer__badge-dot" aria-hidden="true" />
                Always free · Updated annually
              </div>
            </div>

            {/* Nav column */}
            <div>
              <div className="footer__col-title">Revision</div>
              <nav className="footer__links" aria-label="Footer revision links">
                <Link href="/leaving-cert" className="footer__link">📚 Leaving Cert Notes</Link>
                <Link href="/junior-cycle" className="footer__link">📝 Junior Cycle Notes</Link>
                <Link href="/personalized" className="footer__link">🌟 My Notes</Link>
                <Link href="/onboarding?returnTo=/" className="footer__link">⚙️ Preferences</Link>
              </nav>
            </div>

            {/* Info column */}
            <div>
              <div className="footer__col-title">About</div>
              <nav className="footer__links" aria-label="Footer info links">
                <Link href="/about" className="footer__link">About Enda</Link>
                <Link href="/about" className="footer__link">How it works</Link>
                <Link href="/leaving-cert" className="footer__link">Start studying →</Link>
              </nav>
            </div>
          </div>
        </div>

        <div className="footer__bottom">
          <div className="footer__bottom-inner">
            <p className="footer__copy">
              © {year} Enda&apos;s English Notes · For Irish students
            </p>
            <p className="footer__credit">
              Built with ❤️ as a gift for an inspiring teacher
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
