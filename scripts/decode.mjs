import { readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const PAGES_DIR = join(ROOT, 'content', 'pages');
const INDEX_FILE = join(ROOT, 'content', 'pages.json');

const decodeHtmlEntities = (str) => {
  if (!str) return str;
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&#8217;/g, "'")
    .replace(/&#8216;/g, "'")
    .replace(/&#8220;/g, '"')
    .replace(/&#8221;/g, '"')
    .replace(/&#8211;/g, '–')
    .replace(/&#8212;/g, '—')
    .replace(/&nbsp;/g, ' ');
};

const pages = JSON.parse(readFileSync(INDEX_FILE, 'utf8'));

for (const page of pages) {
  page.title = decodeHtmlEntities(page.title);
  page.description = decodeHtmlEntities(page.description);
  
  const filePath = join(PAGES_DIR, `${page.slug}.json`);
  try {
    const fileData = JSON.parse(readFileSync(filePath, 'utf8'));
    fileData.title = decodeHtmlEntities(fileData.title);
    fileData.description = decodeHtmlEntities(fileData.description);
    
    // Also decode block contents
    if (fileData.blocks) {
      fileData.blocks = fileData.blocks.map(block => ({
        ...block,
        content: decodeHtmlEntities(block.content),
        title: decodeHtmlEntities(block.title),
        attribution: decodeHtmlEntities(block.attribution),
        items: block.items ? block.items.map(decodeHtmlEntities) : undefined
      }));
    }
    
    writeFileSync(filePath, JSON.stringify(fileData, null, 2), 'utf8');
  } catch (err) {
    console.error('Could not update', filePath, err.message);
  }
}

writeFileSync(INDEX_FILE, JSON.stringify(pages, null, 2), 'utf8');
console.log('Entities decoded!');
