import { getPage, getAllPages, getPagesBySection } from "@/lib/content";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ContentRenderer from "@/components/ContentRenderer";
import NoteCard from "@/components/NoteCard";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = getPage(slug);
  if (!page) return {};
  return {
    title: page.title,
    description: page.description,
    openGraph: { title: page.title, description: page.description },
  };
}

export async function generateStaticParams() {
  const pages = getPagesBySection("leaving-cert");
  return pages.map((p) => ({ slug: p.slug }));
}

export default async function LeavingCertNotePage({ params }: Props) {
  const { slug } = await params;
  const page = getPage(slug);
  if (!page) notFound();

  const allPages = getAllPages().filter((p) => p.published);
  const related = allPages
    .filter((p) => p.section === "leaving-cert" && p.slug !== slug)
    .slice(0, 3);

  const readTime = Math.max(
    1,
    Math.ceil(page.blocks.filter((b) => b.type === "paragraph" || b.type === "list").length * 0.8)
  );

  return (
    <>
      <Navbar pages={allPages} />
      <main>
        {/* Page hero */}
        <div className="content-page__hero">
          <div className="content-page__hero-bg" aria-hidden="true" />
          <div className="container content-page__hero-inner">
            <nav aria-label="Breadcrumb" className="breadcrumb" style={{ color: "rgba(255,255,255,0.4)" }}>
              <Link href="/" style={{ color: "rgba(255,255,255,0.4)" }}>Home</Link>
              <span className="breadcrumb__sep" aria-hidden="true">›</span>
              <Link href="/leaving-cert" style={{ color: "rgba(255,255,255,0.4)" }}>Leaving Cert</Link>
              <span className="breadcrumb__sep" aria-hidden="true">›</span>
              <span style={{ color: "var(--saffron)" }}>{page.title}</span>
            </nav>
            <div className="content-page__icon" aria-hidden="true">{page.icon}</div>
            <h1 className="content-page__title">{page.title}</h1>
            <p className="content-page__desc">{page.description}</p>
            <div style={{ display: "flex", gap: "var(--space-lg)", marginTop: "var(--space-xl)", flexWrap: "wrap" }}>
              <span className="badge badge--lc">Leaving Cert</span>
              <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "var(--text-sm)" }}>
                ⏱ ~{readTime} min read · Updated {page.updatedAt}
              </span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="section">
          <div className="container container--narrow">
            <ContentRenderer blocks={page.blocks} />
          </div>
        </div>

        {/* Related notes */}
        {related.length > 0 && (
          <section className="section section--alt" aria-labelledby="related-heading">
            <div className="container">
              <div className="section-header">
                <div className="section-header__eyebrow">Keep Studying</div>
                <h2 className="section-header__title" id="related-heading">Related Notes</h2>
              </div>
              <div className="cards-grid">
                {related.map((p) => <NoteCard key={p.slug} page={p} />)}
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
