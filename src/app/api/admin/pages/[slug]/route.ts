import { NextRequest, NextResponse } from "next/server";
import { getPage } from "@/lib/content";

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "enda2026";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const auth = req.headers.get("x-admin-key");
  if (auth !== ADMIN_PASSWORD) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { slug } = await params;
  const page = getPage(slug);
  if (!page) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(page);
}
