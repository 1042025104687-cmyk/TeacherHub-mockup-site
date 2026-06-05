"use client";

import { useState, useMemo } from "react";
import type { PageMeta } from "@/lib/content";
import NoteCard from "@/components/NoteCard";

interface ContentFilterProps {
  pages: PageMeta[];
}

export default function ContentFilter({ pages }: ContentFilterProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("All");

  const categories = useMemo(() => {
    const cats = Array.from(new Set(pages.map(p => p.category || "Uncategorized")));
    return ["All", ...cats.sort()];
  }, [pages]);

  const filteredPages = useMemo(() => {
    return pages.filter(p => {
      const matchesSearch = (p.title + " " + (p.description || "")).toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = activeCategory === "All" || p.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [pages, searchQuery, activeCategory]);

  return (
    <div className="content-filter">
      <div className="filter-controls" style={{ marginBottom: "var(--space-2xl)", display: "flex", flexDirection: "column", gap: "var(--space-lg)" }}>
        
        {/* Search */}
        <div className="search-bar" style={{ maxWidth: 520 }}>
          <svg className="search-bar__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            type="text"
            className="search-bar__input"
            placeholder="Search notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Filter notes"
            style={{ paddingLeft: "3rem" }}
          />
        </div>

        {/* Categories */}
        <div className="filter-categories" style={{ display: "flex", gap: "var(--space-sm)", flexWrap: "wrap" }}>
          {categories.map(cat => (
            <button
              key={cat}
              className={`btn btn--sm ${activeCategory === cat ? "btn--primary" : ""}`}
              style={activeCategory !== cat ? {
                background: "var(--surface)",
                border: "1.5px solid var(--border)",
                color: "var(--text-muted)",
                borderRadius: "var(--radius-full)",
                fontFamily: "var(--font-body)",
                fontSize: "var(--text-sm)",
                fontWeight: 500,
                padding: "0.5rem 1.25rem",
                cursor: "pointer",
                transition: "all var(--transition)",
              } : {}}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
          {(searchQuery || activeCategory !== "All") && (
            <button
              style={{
                background: "none",
                border: "none",
                color: "var(--text-muted)",
                fontSize: "var(--text-sm)",
                cursor: "pointer",
                padding: "0.5rem 0.75rem",
                display: "flex",
                alignItems: "center",
                gap: "4px",
                fontFamily: "var(--font-body)",
                transition: "color var(--transition)",
              }}
              onClick={() => { setSearchQuery(""); setActiveCategory("All"); }}
            >
              ✕ Clear
            </button>
          )}
        </div>

        {/* Results count */}
        {(searchQuery || activeCategory !== "All") && (
          <div style={{ fontSize: "var(--text-sm)", color: "var(--text-muted)" }}>
            Showing <strong style={{ color: "var(--ink)" }}>{filteredPages.length}</strong> of {pages.length} notes
            {searchQuery && <> for "<em>{searchQuery}</em>"</>}
          </div>
        )}
      </div>

      {/* Results */}
      {filteredPages.length === 0 ? (
        <div style={{ padding: "var(--space-3xl) 0", textAlign: "center", color: "var(--text-muted)" }}>
          <div style={{ fontSize: "3rem", marginBottom: "var(--space-md)" }}>🕵️</div>
          <p style={{ fontSize: "var(--text-lg)", marginBottom: "var(--space-md)" }}>No notes found for &ldquo;{searchQuery}&rdquo;.</p>
          <button
            className="btn btn--dark btn--sm"
            onClick={() => { setSearchQuery(""); setActiveCategory("All"); }}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="cards-grid">
          {filteredPages.map(page => (
            <NoteCard key={page.slug} page={page} />
          ))}
        </div>
      )}
    </div>
  );
}
