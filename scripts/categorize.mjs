import { readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const PAGES_DIR = join(ROOT, 'content', 'pages');
const INDEX_FILE = join(ROOT, 'content', 'pages.json');

const pages = JSON.parse(readFileSync(INDEX_FILE, 'utf8'));

function getCategory(title, slug, section) {
  const t = (title + ' ' + slug).toLowerCase();

  if (section === 'leaving-cert') {
    if (t.includes('lear') || t.includes('macbeth') || t.includes('hamlet') || t.includes('othello') || t.includes('single text')) {
      return 'Single Text';
    }
    if (t.includes('comparative') || t.includes('cultural context') || t.includes('general vision') || t.includes('theme or issue') || t.includes('shawshank') || t.includes('handmaid') || t.includes('philadelphia') || t.includes('sive')) {
      return 'Comparative Study';
    }
    if (t.includes('poem') || t.includes('poetry') || t.includes('bishop') || t.includes('rich') || t.includes('heaney') || t.includes('plath') || t.includes('yeats') || t.includes('tigers') || t.includes('prodigal') || t.includes('filling station')) {
      return 'Prescribed Poetry';
    }
    if (t.includes('paper 1') || t.includes('question a') || t.includes('question b') || t.includes('speech') || t.includes('blog') || t.includes('article') || t.includes('podcast') || t.includes('letter') || t.includes('diary') || t.includes('essay') || t.includes('personal essay') || t.includes('short story')) {
      return 'Paper 1 (Language & Composition)';
    }
    return 'General Notes';
  } else {
    // junior-cycle
    if (t.includes('drama') || t.includes('blood brothers') || t.includes('merchant of venice') || t.includes('romeo and juliet') || t.includes('film') || t.includes('wilderpeople') || t.includes('rockmount') || t.includes('winter\'s bone') || t.includes('scene')) {
      return 'Drama & Film Studies';
    }
    if (t.includes('novel') || t.includes('fiction') || t.includes('of mice and men') || t.includes('outsiders') || t.includes('trash') || t.includes('small things like these') || t.includes('buddy') || t.includes('check mates') || t.includes('chapter')) {
      return 'Novels & Fiction';
    }
    if (t.includes('poem') || t.includes('poetry') || t.includes('road not taken') || t.includes('dulce') || t.includes('playground blues') || t.includes('firework')) {
      return 'Poetry';
    }
    if (t.includes('speech') || t.includes('talk') || t.includes('blog') || t.includes('writing')) {
      return 'Writing Skills';
    }
    return 'General Notes';
  }
}

for (const page of pages) {
  page.category = getCategory(page.title, page.slug, page.section);
  
  // Update the individual JSON file too
  const filePath = join(PAGES_DIR, `${page.slug}.json`);
  try {
    const fileData = JSON.parse(readFileSync(filePath, 'utf8'));
    fileData.category = page.category;
    writeFileSync(filePath, JSON.stringify(fileData, null, 2), 'utf8');
  } catch (err) {
    console.error('Could not update', filePath, err.message);
  }
}

writeFileSync(INDEX_FILE, JSON.stringify(pages, null, 2), 'utf8');
console.log('Categories updated!');
