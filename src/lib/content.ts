// Central data-access layer — reads JSON files from content/
import fs from "fs";
import path from "path";

export type UserLevel = "Ordinary" | "Higher" | "Both";

export interface UserPrefs {
  level: UserLevel;
  texts: string[];
}

export interface PageMeta {
  slug: string;
  title: string;
  section: "leaving-cert" | "junior-cycle";
  description: string;
  icon: string;
  published: boolean;
  updatedAt: string;
  category?: string;
  level?: UserLevel;
  texts?: string[];
}

export type BlockType =
  | "heading"
  | "paragraph"
  | "list"
  | "callout"
  | "quote"
  | "divider";

export interface Block {
  id: string;
  type: BlockType;
  // heading
  level?: 2 | 3;
  content?: string;
  // list
  items?: string[];
  // callout
  variant?: "tip" | "exam";
  title?: string;
  // quote
  attribution?: string;
}

export interface Page extends PageMeta {
  blocks: Block[];
}

const CONTENT_DIR = path.join(process.cwd(), "content");
const PAGES_INDEX = path.join(CONTENT_DIR, "pages.json");

export function getAllPages(): PageMeta[] {
  try {
    const raw = fs.readFileSync(PAGES_INDEX, "utf-8");
    return JSON.parse(raw) as PageMeta[];
  } catch {
    return [];
  }
}

export function getPagesBySection(section: string): PageMeta[] {
  return getAllPages().filter(
    (p) => p.section === section && p.published
  );
}

export function getPage(slug: string): Page | null {
  try {
    const file = path.join(CONTENT_DIR, "pages", `${slug}.json`);
    const raw = fs.readFileSync(file, "utf-8");
    return JSON.parse(raw) as Page;
  } catch {
    return null;
  }
}

export function savePagesIndex(pages: PageMeta[]): void {
  fs.writeFileSync(PAGES_INDEX, JSON.stringify(pages, null, 2), "utf-8");
}

export function savePage(page: Page): void {
  const dir = path.join(CONTENT_DIR, "pages");
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    path.join(dir, `${page.slug}.json`),
    JSON.stringify(page, null, 2),
    "utf-8"
  );
}

export function deletePage(slug: string): void {
  const pages = getAllPages().filter((p) => p.slug !== slug);
  savePagesIndex(pages);
  try {
    fs.unlinkSync(path.join(CONTENT_DIR, "pages", `${slug}.json`));
  } catch {
    // ignore
  }
}

export function filterPagesByPrefs(pages: PageMeta[], prefs: UserPrefs | null): PageMeta[] {
  if (!prefs) return pages;
  
  return pages.filter(page => {
    // Level filtering
    if (page.level && page.level !== "Both" && prefs.level !== "Both") {
      if (page.level !== prefs.level) return false;
    }
    
    // Texts filtering
    if (page.texts && page.texts.length > 0) {
      if (!prefs.texts || prefs.texts.length === 0) {
        // If the page is specific to a text but the user hasn't selected any texts, 
        // they probably shouldn't see it to avoid clutter, or we can show it. 
        // Let's hide it to be safe, or wait, if they selected no texts, maybe show all?
        // "alot of notes tailored to specific texts that might be irrelevent"
        // It's better to hide it if they haven't selected that text.
        return false;
      }
      
      const hasMatchingText = page.texts.some(t => prefs.texts.includes(t));
      if (!hasMatchingText) return false;
    }
    
    return true;
  });
}
