import { NextRequest, NextResponse } from "next/server";
import { getAllPages, getPage, savePagesIndex, savePage, deletePage } from "@/lib/content";
import type { PageMeta, Page } from "@/lib/content";

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "enda2026";

function checkAuth(req: NextRequest): boolean {
  const auth = req.headers.get("x-admin-key");
  return auth === ADMIN_PASSWORD;
}

// GET /api/admin/pages — list all pages
export async function GET(req: NextRequest) {
  if (!checkAuth(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const pages = getAllPages();
  return NextResponse.json(pages);
}

// POST /api/admin/pages — create or update a page
export async function POST(req: NextRequest) {
  if (!checkAuth(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json() as Page;
  if (!body.slug || !body.title) {
    return NextResponse.json({ error: "slug and title required" }, { status: 400 });
  }

  // Upsert into pages index
  const pages = getAllPages();
  const meta: PageMeta = {
    slug: body.slug,
    title: body.title,
    section: body.section,
    description: body.description ?? "",
    icon: body.icon ?? "📄",
    published: body.published ?? true,
    updatedAt: new Date().toISOString().slice(0, 10),
  };
  const idx = pages.findIndex((p) => p.slug === body.slug);
  if (idx >= 0) pages[idx] = meta;
  else pages.push(meta);
  savePagesIndex(pages);
  savePage({ ...body, updatedAt: meta.updatedAt });

  return NextResponse.json({ ok: true });
}

// DELETE /api/admin/pages?slug=xxx
export async function DELETE(req: NextRequest) {
  if (!checkAuth(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const slug = new URL(req.url).searchParams.get("slug");
  if (!slug) return NextResponse.json({ error: "slug required" }, { status: 400 });
  deletePage(slug);
  return NextResponse.json({ ok: true });
}
