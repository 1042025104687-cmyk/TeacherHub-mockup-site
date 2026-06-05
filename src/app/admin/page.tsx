"use client";
import { useState, useEffect, useCallback } from "react";
import ContentRenderer from "@/components/ContentRenderer";
import type { Page, Block, BlockType } from "@/lib/content";

const PASSWORD = "enda2026";

// ─── Helpers ────────────────────────────────────────────────
function uid() {
  return Math.random().toString(36).slice(2, 9);
}

function makeBlock(type: BlockType): Block {
  switch (type) {
    case "heading":
      return { id: uid(), type: "heading", level: 2, content: "New heading" };
    case "paragraph":
      return { id: uid(), type: "paragraph", content: "Start writing your paragraph here." };
    case "list":
      return { id: uid(), type: "list", items: ["First point", "Second point", "Third point"] };
    case "callout":
      return { id: uid(), type: "callout", variant: "tip", title: "Tip", content: "Your tip here." };
    case "quote":
      return { id: uid(), type: "quote", content: "Your quote here.", attribution: "Source" };
    case "divider":
      return { id: uid(), type: "divider" };
    default:
      return { id: uid(), type: "paragraph", content: "" };
  }
}

function emptyPage(): Page {
  return {
    slug: "",
    title: "",
    section: "leaving-cert",
    description: "",
    icon: "📄",
    published: true,
    updatedAt: new Date().toISOString().slice(0, 10),
    blocks: [],
  };
}

// ─── API helpers ─────────────────────────────────────────────
async function apiFetch(url: string, opts: RequestInit = {}) {
  return fetch(url, {
    ...opts,
    headers: {
      "Content-Type": "application/json",
      "x-admin-key": PASSWORD,
      ...(opts.headers ?? {}),
    },
  });
}

// ─── Types ────────────────────────────────────────────────────
type View = "list" | "editor" | "new";
import type { PageMeta } from "@/lib/content";

// ─── Main Admin Component ─────────────────────────────────────
export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [pw, setPw] = useState("");
  const [pwError, setPwError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");
  const [view, setView] = useState<View>("list");
  const [pages, setPages] = useState<PageMeta[]>([]);
  const [currentPage, setCurrentPage] = useState<Page>(emptyPage());

  // Load pages list
  const loadPages = useCallback(async () => {
    const res = await apiFetch("/api/admin/pages");
    if (res.ok) setPages(await res.json());
  }, []);

  useEffect(() => {
    if (authed) loadPages();
  }, [authed, loadPages]);

  // ── Login ──────────────────────────────────────────────
  if (!authed) {
    return (
      <div className="login-page">
        <div className="login-page__bg" aria-hidden="true" />
        <div className="login-card">
          <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🔐</div>
          <h1 className="login-card__title">Admin Access</h1>
          <p className="login-card__sub">Enter the editor password to continue</p>
          {pwError && <p className="login-error">Incorrect password. Try again.</p>}
          <input
            id="admin-password-input"
            type="password"
            className="login-input"
            placeholder="••••••••"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                if (pw === PASSWORD) setAuthed(true);
                else { setPwError(true); setPw(""); }
              }
            }}
            autoFocus
            aria-label="Admin password"
          />
          <button
            id="admin-login-btn"
            className="btn btn--primary"
            style={{ width: "100%" }}
            onClick={() => {
              if (pw === PASSWORD) setAuthed(true);
              else { setPwError(true); setPw(""); }
            }}
          >
            Enter Editor
          </button>
        </div>
      </div>
    );
  }

  // ── Open editor for existing page ──────────────────────
  async function openEditor(slug: string) {
    const res = await apiFetch(`/api/admin/pages/${slug}`);
    if (res.ok) {
      const p: Page = await res.json();
      setCurrentPage(p);
      setView("editor");
    }
  }

  // ── Create new page ─────────────────────────────────────
  function newPage() {
    setCurrentPage(emptyPage());
    setView("new");
  }

  // ── Save page ───────────────────────────────────────────
  async function saveCurrent() {
    setSaving(true);
    setSaveMsg("");
    const res = await apiFetch("/api/admin/pages", {
      method: "POST",
      body: JSON.stringify(currentPage),
    });
    setSaving(false);
    if (res.ok) {
      setSaveMsg("✓ Saved!");
      await loadPages();
      setTimeout(() => setSaveMsg(""), 3000);
    } else {
      setSaveMsg("❌ Save failed");
    }
  }

  // ── Delete page ─────────────────────────────────────────
  async function deleteCurrent(slug: string) {
    if (!confirm(`Delete "${slug}"? This cannot be undone.`)) return;
    await apiFetch(`/api/admin/pages?slug=${slug}`, { method: "DELETE" });
    await loadPages();
    if (currentPage.slug === slug) {
      setView("list");
      setCurrentPage(emptyPage());
    }
  }

  // ── Block helpers ───────────────────────────────────────
  function addBlock(type: BlockType) {
    setCurrentPage((p) => ({ ...p, blocks: [...p.blocks, makeBlock(type)] }));
  }

  function updateBlock(id: string, patch: Partial<Block>) {
    setCurrentPage((p) => ({
      ...p,
      blocks: p.blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));
  }

  function removeBlock(id: string) {
    setCurrentPage((p) => ({ ...p, blocks: p.blocks.filter((b) => b.id !== id) }));
  }

  function moveBlock(id: string, dir: -1 | 1) {
    setCurrentPage((p) => {
      const blocks = [...p.blocks];
      const idx = blocks.findIndex((b) => b.id === id);
      const swap = idx + dir;
      if (swap < 0 || swap >= blocks.length) return p;
      [blocks[idx], blocks[swap]] = [blocks[swap], blocks[idx]];
      return { ...p, blocks };
    });
  }

  // ── VIEWS ───────────────────────────────────────────────

  // LIST VIEW
  if (view === "list") {
    return (
      <div className="admin-layout">
        <div className="admin-topbar">
          <div className="admin-topbar__brand">📚 Enda&apos;s <span>English</span> — Admin</div>
          <a href="/" className="btn btn--ghost btn--sm">← View site</a>
        </div>
        <div className="admin-container">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--space-xl)" }}>
            <div>
              <h1 style={{ fontFamily: "var(--font-heading)", fontSize: "var(--text-3xl)", color: "var(--ink)" }}>Page Manager</h1>
              <p style={{ color: "var(--text-muted)", marginTop: "4px" }}>{pages.length} pages · Click to edit</p>
            </div>
            <button id="admin-new-page-btn" className="btn btn--primary" onClick={newPage}>+ New Page</button>
          </div>

          <div className="admin-card">
            <div className="admin-card__header">
              <span className="admin-card__title">All Pages</span>
            </div>
            {pages.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state__icon">📄</div>
                <div className="empty-state__title">No pages yet</div>
                <p>Click &quot;New Page&quot; to create your first note page.</p>
              </div>
            ) : (
              pages.map((page) => (
                <div key={page.slug} className="page-list-item">
                  <div className="page-list-item__info">
                    <span className="page-list-item__icon">{page.icon}</span>
                    <div>
                      <div className="page-list-item__title">{page.title}</div>
                      <div className="page-list-item__section">
                        {page.section === "leaving-cert" ? "📚 Leaving Cert" : "📝 Junior Cycle"} · /{page.section}/{page.slug}
                      </div>
                    </div>
                  </div>
                  <div className="page-list-item__actions">
                    <a
                      href={`/${page.section}/${page.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn--ghost btn--sm"
                    >
                      Preview ↗
                    </a>
                    <button className="btn btn--dark btn--sm" onClick={() => openEditor(page.slug)}>
                      Edit
                    </button>
                    <button className="btn btn--danger btn--sm" onClick={() => deleteCurrent(page.slug)}>
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }

  // EDITOR VIEW (new or existing)
  return (
    <div className="admin-layout">
      <div className="admin-topbar">
        <div className="admin-topbar__brand">📚 Enda&apos;s <span>English</span> — Editor</div>
        <div style={{ display: "flex", gap: "var(--space-sm)", alignItems: "center" }}>
          {saveMsg && <span style={{ color: saveMsg.startsWith("✓") ? "#27ae60" : "#e74c3c", fontSize: "var(--text-sm)", fontWeight: 600 }}>{saveMsg}</span>}
          <button id="admin-save-btn" className="btn btn--primary btn--sm" onClick={saveCurrent} disabled={saving}>
            {saving ? "Saving…" : "Publish"}
          </button>
          <button className="btn btn--ghost btn--sm" onClick={() => { setView("list"); loadPages(); }}>← Pages</button>
        </div>
      </div>

      <div className="admin-container">
        {/* Page meta */}
        <div className="admin-card" style={{ marginBottom: "var(--space-xl)" }}>
          <div className="admin-card__header">
            <span className="admin-card__title">Page Details</span>
          </div>
          <div className="admin-card__body" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "var(--space-lg)" }}>
            <div className="form-group">
              <label className="form-label" htmlFor="page-title">Title *</label>
              <input id="page-title" className="form-input" value={currentPage.title} onChange={(e) => setCurrentPage((p) => ({ ...p, title: e.target.value }))} placeholder="e.g. Single Text" />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="page-slug">Slug * (URL)</label>
              <input id="page-slug" className="form-input" value={currentPage.slug}
                onChange={(e) => setCurrentPage((p) => ({ ...p, slug: e.target.value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "") }))}
                placeholder="e.g. single-text" disabled={view === "editor"} style={view === "editor" ? { opacity: 0.6 } : {}}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="page-section">Section *</label>
              <select id="page-section" className="form-select" value={currentPage.section} onChange={(e) => setCurrentPage((p) => ({ ...p, section: e.target.value as "leaving-cert" | "junior-cycle" }))}>
                <option value="leaving-cert">📚 Leaving Cert</option>
                <option value="junior-cycle">📝 Junior Cycle</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="page-icon">Icon (emoji)</label>
              <input id="page-icon" className="form-input" value={currentPage.icon} onChange={(e) => setCurrentPage((p) => ({ ...p, icon: e.target.value }))} placeholder="📖" maxLength={4} />
            </div>
            <div className="form-group" style={{ gridColumn: "1 / -1" }}>
              <label className="form-label" htmlFor="page-desc">Short Description</label>
              <input id="page-desc" className="form-input" value={currentPage.description} onChange={(e) => setCurrentPage((p) => ({ ...p, description: e.target.value }))} placeholder="A brief description shown on cards and in search results" />
            </div>
          </div>
        </div>

        {/* Editor grid */}
        <div className="editor-grid">
          {/* Left: block palette + block list */}
          <div>
            {/* Block palette */}
            <div className="admin-card" style={{ marginBottom: "var(--space-lg)" }}>
              <div className="admin-card__header">
                <span className="admin-card__title">Add Block</span>
              </div>
              <div className="admin-card__body">
                <div className="block-palette">
                  {([
                    ["heading", "H", "Heading (H2 or H3)"],
                    ["paragraph", "¶", "Paragraph"],
                    ["list", "≡", "Bullet List"],
                    ["callout", "💡", "Callout / Tip Box"],
                    ["quote", "❝", "Blockquote"],
                    ["divider", "—", "Divider"],
                  ] as [BlockType, string, string][]).map(([type, icon, label]) => (
                    <button
                      key={type}
                      id={`add-block-${type}`}
                      className="block-palette__item"
                      onClick={() => addBlock(type)}
                    >
                      <span className="block-palette__icon">{icon}</span>
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Block list */}
            <div className="admin-card">
              <div className="admin-card__header">
                <span className="admin-card__title">Content Blocks ({currentPage.blocks.length})</span>
              </div>
              <div className="admin-card__body">
                {currentPage.blocks.length === 0 && (
                  <div className="empty-state" style={{ padding: "var(--space-xl)" }}>
                    <div className="empty-state__icon">🧱</div>
                    <div className="empty-state__title">No blocks yet</div>
                    <p>Use the palette above to add content.</p>
                  </div>
                )}
                <div className="editor-blocks">
                  {currentPage.blocks.map((block, idx) => (
                    <EditorBlock
                      key={block.id}
                      block={block}
                      isFirst={idx === 0}
                      isLast={idx === currentPage.blocks.length - 1}
                      onChange={(patch) => updateBlock(block.id, patch)}
                      onDelete={() => removeBlock(block.id)}
                      onMove={(dir) => moveBlock(block.id, dir)}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right: live preview */}
          <div className="admin-card">
            <div className="admin-card__header">
              <span className="admin-card__title">Live Preview</span>
              <span style={{ fontSize: "var(--text-sm)", color: "var(--text-muted)" }}>Updates as you type</span>
            </div>
            <div className="editor-preview">
              <h1 style={{ fontFamily: "var(--font-heading)", fontSize: "var(--text-3xl)", color: "var(--ink)", marginBottom: "var(--space-md)" }}>
                {currentPage.icon} {currentPage.title || "Untitled"}
              </h1>
              {currentPage.description && (
                <p style={{ color: "var(--text-muted)", marginBottom: "var(--space-xl)", fontSize: "var(--text-lg)" }}>
                  {currentPage.description}
                </p>
              )}
              {currentPage.blocks.length > 0 ? (
                <ContentRenderer blocks={currentPage.blocks} />
              ) : (
                <p style={{ color: "var(--text-muted)", fontStyle: "italic" }}>Add some blocks to see a preview…</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Editor Block Component ──────────────────────────────────
interface EditorBlockProps {
  block: Block;
  isFirst: boolean;
  isLast: boolean;
  onChange: (patch: Partial<Block>) => void;
  onDelete: () => void;
  onMove: (dir: -1 | 1) => void;
}

function EditorBlock({ block, isFirst, isLast, onChange, onDelete, onMove }: EditorBlockProps) {
  const typeLabel: Record<BlockType, string> = {
    heading: "H Heading",
    paragraph: "¶ Paragraph",
    list: "≡ List",
    callout: "💡 Callout",
    quote: "❝ Quote",
    divider: "— Divider",
  };

  return (
    <div className="editor-block">
      <div className="editor-block__header">
        <span className="editor-block__type">{typeLabel[block.type]}</span>
        <div className="editor-block__controls">
          <button className="editor-block__btn" onClick={() => onMove(-1)} disabled={isFirst} aria-label="Move up" title="Move up">↑</button>
          <button className="editor-block__btn" onClick={() => onMove(1)} disabled={isLast} aria-label="Move down" title="Move down">↓</button>
          <button className="editor-block__btn editor-block__btn--delete" onClick={onDelete} aria-label="Delete block" title="Delete">✕</button>
        </div>
      </div>

      <div className="editor-block__body">
        {block.type === "heading" && (
          <>
            <div className="editor-label">Level</div>
            <select className="editor-select" value={block.level} onChange={(e) => onChange({ level: Number(e.target.value) as 2 | 3 })}>
              <option value={2}>H2 — Section heading</option>
              <option value={3}>H3 — Sub-heading</option>
            </select>
            <div className="editor-label">Text</div>
            <input className="editor-input" value={block.content ?? ""} onChange={(e) => onChange({ content: e.target.value })} placeholder="Heading text" />
          </>
        )}

        {block.type === "paragraph" && (
          <>
            <div className="editor-label">Content (use **bold** for bold text)</div>
            <textarea className="editor-textarea" rows={4} value={block.content ?? ""} onChange={(e) => onChange({ content: e.target.value })} placeholder="Paragraph text…" />
          </>
        )}

        {block.type === "list" && (
          <>
            <div className="editor-label">Items (use **text** for bold)</div>
            <div className="editor-list-items">
              {(block.items ?? []).map((item, idx) => (
                <div key={idx} className="editor-list-item">
                  <input
                    className="editor-input"
                    value={item}
                    onChange={(e) => {
                      const items = [...(block.items ?? [])];
                      items[idx] = e.target.value;
                      onChange({ items });
                    }}
                    placeholder={`Item ${idx + 1}`}
                  />
                  <button
                    className="editor-block__btn editor-block__btn--delete"
                    onClick={() => {
                      const items = (block.items ?? []).filter((_, i) => i !== idx);
                      onChange({ items });
                    }}
                    aria-label="Remove item"
                  >✕</button>
                </div>
              ))}
              <button
                className="btn btn--ghost btn--sm"
                style={{ alignSelf: "flex-start", marginTop: "4px" }}
                onClick={() => onChange({ items: [...(block.items ?? []), "New item"] })}
              >
                + Add item
              </button>
            </div>
          </>
        )}

        {block.type === "callout" && (
          <>
            <div className="editor-label">Type</div>
            <select className="editor-select" value={block.variant ?? "tip"} onChange={(e) => onChange({ variant: e.target.value as "tip" | "exam" })}>
              <option value="tip">💡 Tip</option>
              <option value="exam">🎯 Exam Strategy</option>
            </select>
            <div className="editor-label">Title</div>
            <input className="editor-input" value={block.title ?? ""} onChange={(e) => onChange({ title: e.target.value })} placeholder="e.g. Examiner Tip" />
            <div className="editor-label">Content</div>
            <textarea className="editor-textarea" rows={3} value={block.content ?? ""} onChange={(e) => onChange({ content: e.target.value })} placeholder="Tip or strategy text…" />
          </>
        )}

        {block.type === "quote" && (
          <>
            <div className="editor-label">Quote text</div>
            <textarea className="editor-textarea" rows={3} value={block.content ?? ""} onChange={(e) => onChange({ content: e.target.value })} placeholder="The quote…" />
            <div className="editor-label">Attribution</div>
            <input className="editor-input" value={block.attribution ?? ""} onChange={(e) => onChange({ attribution: e.target.value })} placeholder="e.g. T.S. Eliot" />
          </>
        )}

        {block.type === "divider" && (
          <p style={{ color: "var(--text-muted)", fontSize: "var(--text-sm)", fontStyle: "italic" }}>Horizontal divider line</p>
        )}
      </div>
    </div>
  );
}
