/**
 * scrape.mjs
 * Scrapes every post from endasenglishnotes.com and writes structured JSON
 * files to content/pages/<slug>.json and updates content/pages.json index.
 *
 * Run:  node scripts/scrape.mjs
 */

import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const PAGES_DIR = join(ROOT, 'content', 'pages');
const INDEX_FILE = join(ROOT, 'content', 'pages.json');

// ── All URLs extracted from the sitemap ──────────────────────────────────────
const URLS = [
  'https://endasenglishnotes.com/leaving-cert-notes-2/',
  'https://endasenglishnotes.com/2020/10/29/king-lear-notes/',
  'https://endasenglishnotes.com/2020/10/29/king-lear-act-1-scene-1-summary-and-questions/',
  'https://endasenglishnotes.com/2020/10/29/king-lear-act-1-scene-2-summary-and-questions/',
  'https://endasenglishnotes.com/2020/10/30/king-lear-act-1-scene-5-summary-and-questions/',
  'https://endasenglishnotes.com/2020/10/30/king-lear-act-2-scene-1-summary-and-questions/',
  'https://endasenglishnotes.com/2020/10/30/king-lear-act-2-scene-2-summary-and-questions/',
  'https://endasenglishnotes.com/2020/10/30/king-lear-act-2-scene-3/',
  'https://endasenglishnotes.com/2020/10/30/king-lear-act-2-scene-4/',
  'https://endasenglishnotes.com/2020/10/31/king-lear-act-3-scene-1/',
  'https://endasenglishnotes.com/2020/10/31/king-lear-act-3-scene-2/',
  'https://endasenglishnotes.com/2020/11/01/introduction-to-the-comparative-course-the-cultural-context/',
  'https://endasenglishnotes.com/2020/11/01/introduction-to-the-comparative-course-literary-genre/',
  'https://endasenglishnotes.com/2020/11/11/philadelphia-here-i-come-sample-answer/',
  'https://endasenglishnotes.com/2020/11/15/romeo-and-juliet-act-1-video-summaries/',
  'https://endasenglishnotes.com/2020/11/16/act-2-scene-6/',
  'https://endasenglishnotes.com/2020/12/17/sample-answer-on-social-setting/',
  'https://endasenglishnotes.com/2020/12/28/act-3-scene-3-king-lear/',
  'https://endasenglishnotes.com/2021/01/17/the-handmaids-tale/',
  'https://endasenglishnotes.com/2021/01/24/blackberry-picking-by-seamus-heaney/',
  'https://endasenglishnotes.com/2021/09/15/2021-question-b-sample/',
  'https://endasenglishnotes.com/2021/09/15/othello-video-summaries-of-scenes/',
  'https://endasenglishnotes.com/2021/09/19/of-mice-and-men-section-1/',
  'https://endasenglishnotes.com/2021/09/19/of-mice-and-men-section-2/',
  'https://endasenglishnotes.com/2021/09/19/section-3-summary-and-questions/',
  'https://endasenglishnotes.com/2021/09/19/philadelphia-here-i-come/',
  'https://endasenglishnotes.com/2021/09/19/episode-i-introduction-to-gar-madge-and-s-b/',
  'https://endasenglishnotes.com/2021/09/21/episode-i-the-flashback-with-kate-doogan/',
  'https://endasenglishnotes.com/2021/09/22/othello-act-1-summary/',
  'https://endasenglishnotes.com/2021/09/22/episode-i-dinner-with-s-b-meeting-master-boyle/',
  'https://endasenglishnotes.com/2021/09/29/of-mice-and-men-section-four-summary-and-questions/',
  'https://endasenglishnotes.com/2021/10/04/of-mice-and-men-section-5-summary-and-questions/',
  'https://endasenglishnotes.com/2021/10/04/episode-ii-the-flashback-with-aunt-lizzy/',
  'https://endasenglishnotes.com/2021/10/05/section-6-summary-and-questions/',
  'https://endasenglishnotes.com/2021/10/05/act-2-othello-summary/',
  'https://endasenglishnotes.com/2021/10/06/episode-ii-saying-goodbye-to-the-boys/',
  'https://endasenglishnotes.com/2021/10/11/episode-ii-kate-doogan-comes-to-visit/',
  'https://endasenglishnotes.com/2021/10/11/episode-iii-the-memory-of-fishing-with-s-b/',
  'https://endasenglishnotes.com/2021/10/13/episode-iii-s-b-plays-draughts-with-the-canon/',
  'https://endasenglishnotes.com/2021/11/01/writing-tasks-for-junior-and-leaving-cert/',
  'https://endasenglishnotes.com/2021/11/01/blog-writing/',
  'https://endasenglishnotes.com/2021/11/01/speech-on-the-value-of-education/',
  'https://endasenglishnotes.com/2021/11/01/debate-we-are-self-obsessed-generation/',
  'https://endasenglishnotes.com/2021/11/01/speech-addressing-government-ministers-on-the-importance-of-sport/',
  'https://endasenglishnotes.com/2021/11/01/diary-entries/',
  'https://endasenglishnotes.com/2021/11/01/open-letters/',
  'https://endasenglishnotes.com/2021/11/02/episode-iii-final-goodbye-to-s-b/',
  'https://endasenglishnotes.com/2021/11/04/2014-exam-question-on-yeats/',
  'https://endasenglishnotes.com/2021/11/08/buddy-chapter-one-summary-and-questions/',
  'https://endasenglishnotes.com/2021/11/08/buddy-chapter-summaries-and-questions/',
  'https://endasenglishnotes.com/2021/11/08/buddy-chapter-two-summary-and-questions/',
  'https://endasenglishnotes.com/2021/11/08/chapter-three-summary-and-questions/',
  'https://endasenglishnotes.com/2021/11/08/chapter-four-summary-and-questions/',
  'https://endasenglishnotes.com/2021/11/09/chapter-five-summary-and-questions/',
  'https://endasenglishnotes.com/2021/11/15/chapter-six-summary-and-questions/',
  'https://endasenglishnotes.com/2021/11/16/buddy-chapter-seven-summary-and-questions/',
  'https://endasenglishnotes.com/2021/11/16/buddy-chapter-eight-summary-and-questions/',
  'https://endasenglishnotes.com/2021/11/16/buddy-chapter-nine-summary-and-questions/',
  'https://endasenglishnotes.com/2021/11/16/buddy-chapter-ten-summary-and-question/',
  'https://endasenglishnotes.com/2021/11/21/student-sample-2021-speech/',
  'https://endasenglishnotes.com/2021/12/01/chapter-11-summary-and-questions/',
  'https://endasenglishnotes.com/2021/12/01/buddy-chapter-12-summary-and-questions/',
  'https://endasenglishnotes.com/2021/12/03/aunt-jennifers-tigers/',
  'https://endasenglishnotes.com/2021/12/03/the-uncle-speaks-in-the-drawing-room/',
  'https://endasenglishnotes.com/2021/12/03/storm-warnings/',
  'https://endasenglishnotes.com/2021/12/03/power/',
  'https://endasenglishnotes.com/2021/12/03/adrienne-rich-poems/',
  'https://endasenglishnotes.com/2021/12/05/living-in-sin-by-adrienne-rich/',
  'https://endasenglishnotes.com/2022/01/31/romeo-and-juliet-sample-answer/',
  'https://endasenglishnotes.com/2022/02/05/winters-bone/',
  'https://endasenglishnotes.com/2022/02/06/features-of-the-language-of-persuasion/',
  'https://endasenglishnotes.com/2022/02/06/the-language-of-persuasion/',
  'https://endasenglishnotes.com/2022/02/06/features-of-the-language-of-argument/',
  'https://endasenglishnotes.com/2022/02/06/the-language-of-narration/',
  'https://endasenglishnotes.com/2022/02/06/the-aesthetic-use-of-language/',
  'https://endasenglishnotes.com/2022/02/06/features-of-the-language-of-information/',
  'https://endasenglishnotes.com/2022/02/07/comprehension-question-a-tips/',
  'https://endasenglishnotes.com/2022/05/30/personal-essay/',
  'https://endasenglishnotes.com/2022/10/17/article-hero-orphan-saves-kids/',
  'https://endasenglishnotes.com/2022/10/19/act-1-quotes-romeo-and-juliet/',
  'https://endasenglishnotes.com/2023/03/23/how-setting-affects-the-main-character/',
  'https://endasenglishnotes.com/2023/03/23/blood-brothers-sample-answers/',
  'https://endasenglishnotes.com/2023/10/17/the-merchant-of-venice/',
  'https://endasenglishnotes.com/2023/10/17/the-merchant-of-venice-act-1/',
  'https://endasenglishnotes.com/2023/10/17/the-merchant-of-venice-act-1-scene-1/',
  'https://endasenglishnotes.com/2023/10/17/the-merchant-of-venice-act-1-scene-2/',
  'https://endasenglishnotes.com/2023/10/17/the-merchant-of-venice-act-1-scene-3/',
  'https://endasenglishnotes.com/2023/10/17/the-merchant-of-venice-act-2/',
  'https://endasenglishnotes.com/2023/10/17/the-merchant-of-venice-act-2-scene-1/',
  'https://endasenglishnotes.com/2023/10/17/the-merchant-of-venice-act-2-scene-2/',
  'https://endasenglishnotes.com/2023/10/17/the-merchant-of-venice-act-2-scene-3/',
  'https://endasenglishnotes.com/2023/10/17/the-merchant-of-venice-act-2-scene-4/',
  'https://endasenglishnotes.com/2023/10/17/the-merchant-of-venice-act-2-scene-5/',
  'https://endasenglishnotes.com/2023/10/17/the-merchant-of-venice-act-2-scene-6/',
  'https://endasenglishnotes.com/2023/10/17/the-merchant-of-venice-act-2-scene-7/',
  'https://endasenglishnotes.com/2023/10/17/the-merchant-of-venice-act-2-scene-8/',
  'https://endasenglishnotes.com/2023/10/18/the-merchant-of-venice-act-2-scene-9/',
  'https://endasenglishnotes.com/2023/10/18/the-merchant-of-venice-act-3/',
  'https://endasenglishnotes.com/2023/10/18/the-merchant-of-venice-act-3-scene-1/',
  'https://endasenglishnotes.com/2023/10/23/student-sample-the-dangers-of-stereotypes/',
  'https://endasenglishnotes.com/2023/11/14/the-merchant-of-venice-act-3-scene-2/',
  'https://endasenglishnotes.com/2023/11/14/the-merchant-of-venice-act-3-scenes-3/',
  'https://endasenglishnotes.com/2023/11/14/the-merchant-of-venice-act-3-scene-4/',
  'https://endasenglishnotes.com/2023/11/14/the-merchant-of-venice-act-3-scene-5/',
  'https://endasenglishnotes.com/2023/11/14/the-merchant-of-venice-act-4/',
  'https://endasenglishnotes.com/2023/11/14/the-merchant-of-venice-act-4-scene-1/',
  'https://endasenglishnotes.com/2023/11/14/the-merchant-of-venice-act-4-scene-2/',
  'https://endasenglishnotes.com/2023/11/14/the-merchant-of-venice-act-5/',
  'https://endasenglishnotes.com/2023/11/14/the-merchant-of-venice-act-5-scene-1/',
  'https://endasenglishnotes.com/2023/11/14/2019-question-b-opinion-piece/',
  'https://endasenglishnotes.com/2023/11/14/key-elements-in-drama/',
  'https://endasenglishnotes.com/2023/11/25/sive/',
  'https://endasenglishnotes.com/2023/11/25/sive-thomasheen-comes-to-visit/',
  'https://endasenglishnotes.com/2023/11/25/sive-introduction-to-sive-mena-and-nanna/',
  'https://endasenglishnotes.com/2023/11/27/sive-mena-proposes-the-match-to-mike/',
  'https://endasenglishnotes.com/2024/01/20/act-1-scene-3-mena-and-thomasheen-threaten-nanna/',
  'https://endasenglishnotes.com/2024/01/20/act-1-scene-3-sive-is-told-about-the-match/',
  'https://endasenglishnotes.com/2024/01/20/act-two-scene-one-liam-scuab-comes-to-plead-with-mike-and-mena/',
  'https://endasenglishnotes.com/2024/01/20/act-2-scene-2-nanna-pleads-with-mike/',
  'https://endasenglishnotes.com/2024/02/03/staging-a-scene/',
  'https://endasenglishnotes.com/2024/03/02/act-2-scene-2-nanna-and-pats-come-up-with-a-plan/',
  'https://endasenglishnotes.com/2024/03/04/act-2-scene-2-nanna-gives-the-letter-to-mike/',
  'https://endasenglishnotes.com/2024/03/07/act-2-scene-2-sean-dota-visits/',
  'https://endasenglishnotes.com/2024/03/07/act-2-scene-2-sive-is-missing/',
  'https://endasenglishnotes.com/2024/04/09/key-quotes-from-the-play/',
  'https://endasenglishnotes.com/2024/04/10/exam-question-cultural-context/',
  'https://endasenglishnotes.com/2024/04/11/leaving-cert-hamlet-sample-answer/',
  'https://endasenglishnotes.com/2024/04/11/hamlet/',
  'https://endasenglishnotes.com/2024/04/18/sample-essay-plath/',
  'https://endasenglishnotes.com/2024/05/27/tips-on-answering-question-b-on-paper-1/',
  'https://endasenglishnotes.com/2024/05/27/question-b-2023-text-3-article/',
  'https://endasenglishnotes.com/2024/05/28/tips-on-writing-articles/',
  'https://endasenglishnotes.com/2024/05/28/articles/',
  'https://endasenglishnotes.com/2024/05/28/tips-on-writing-letters/',
  'https://endasenglishnotes.com/2024/05/28/letters/',
  'https://endasenglishnotes.com/2024/05/28/tips-on-writing-speeches-talks/',
  'https://endasenglishnotes.com/2024/05/28/diary-entries-2/',
  'https://endasenglishnotes.com/2024/05/28/tips-for-writing-a-podcast/',
  'https://endasenglishnotes.com/2024/05/28/blog-on-climate-protest/',
  'https://endasenglishnotes.com/2024/05/28/sample-letter-letter-to-the-minister-for-education/',
  'https://endasenglishnotes.com/2024/05/28/speech-to-ministers-on-sport-ireland-report/',
  'https://endasenglishnotes.com/2024/05/28/introduction-to-a-collection-of-essays-detective-fiction/',
  'https://endasenglishnotes.com/2024/05/28/tips-on-writing-an-introduction-to-a-collection-of-essays/',
  'https://endasenglishnotes.com/2024/05/28/question-b-notes-and-samples/',
  'https://endasenglishnotes.com/2024/05/28/speeches-and-talks/',
  'https://endasenglishnotes.com/2024/05/28/introduction-to-a-collection-of-essays/',
  'https://endasenglishnotes.com/2024/05/28/blogs/',
  'https://endasenglishnotes.com/2024/05/28/podcasts-2/',
  'https://endasenglishnotes.com/2025/10/19/tips-on-answering-question-b-in-the-exam/',
  'https://endasenglishnotes.com/2025/10/20/sample-question-b-talk/',
  'https://endasenglishnotes.com/2025/10/20/sample-b-talk-on-racism/',
  'https://endasenglishnotes.com/2025/10/20/exam-question-question-b-talk/',
  'https://endasenglishnotes.com/2021/11/01/speech-talk/',
  'https://endasenglishnotes.com/2025/10/20/sample-b-talk/',
  'https://endasenglishnotes.com/2025/10/13/trash-part-one/',
  'https://endasenglishnotes.com/2025/10/13/chapter-summaries-and-questions/',
  'https://endasenglishnotes.com/2025/10/13/trash-by-andy-mulligan/',
  'https://endasenglishnotes.com/2025/11/27/small-things-like-these/',
  'https://endasenglishnotes.com/2025/12/02/small-things-like-these-chapter-3-summary-and-questions/',
  'https://endasenglishnotes.com/2025/12/04/small-things-like-these-chapter-4-summary/',
  'https://endasenglishnotes.com/2025/12/09/small-things-like-these-chapter-five/',
  'https://endasenglishnotes.com/2025/12/10/small-things-like-these-chapter-6-summary/',
  'https://endasenglishnotes.com/2025/11/06/the-fish/',
  'https://endasenglishnotes.com/2025/11/06/line-by-line-summary-of-the-fish/',
  'https://endasenglishnotes.com/2025/11/05/the-prodigal/',
  'https://endasenglishnotes.com/2025/11/05/elizabeth-bishop/',
  'https://endasenglishnotes.com/2025/11/03/trash-part-2-chapter-1father-juilliard/',
  'https://endasenglishnotes.com/2025/11/03/trash-chapter-6-raphael/',
  'https://endasenglishnotes.com/2025/11/03/trash-chapter-5-gardo/',
  'https://endasenglishnotes.com/2025/11/02/trash-chapter-4-raphael/',
  'https://endasenglishnotes.com/2025/11/02/trash-chapter-3-raphael/',
  'https://endasenglishnotes.com/2025/11/27/chapter-2-summary/',
  'https://endasenglishnotes.com/2025/11/27/chapter-1-summary-and-questions/',
  'https://endasenglishnotes.com/2025/10/20/sample-b-talk-on-the-housing-crisis/',
  'https://endasenglishnotes.com/2025/12/08/othello-highlights-the-weakness-in-human-judgement/',
  'https://endasenglishnotes.com/2025/12/08/sample-othello-answer-on-iago/',
  'https://endasenglishnotes.com/2026/01/28/sample-answer-o-l/',
  'https://endasenglishnotes.com/2026/01/28/2024-question-on-hero-heroine-villain/',
  'https://endasenglishnotes.com/2026/01/28/a-hero-from-small-things-like-these/',
  'https://endasenglishnotes.com/2026/01/28/comparing-a-hero-and-a-villain/',
  'https://endasenglishnotes.com/2026/01/28/hero-heroine-villain/',
  'https://endasenglishnotes.com/2021/01/10/blood-brothers-part-6-questions/',
  'https://endasenglishnotes.com/2021/01/12/blood-brothers-part-seven-questions/',
  'https://endasenglishnotes.com/2021/01/17/blood-brothers-part-8-questions/',
  'https://endasenglishnotes.com/2021/01/18/blood-brothers-part-9-questions/',
  'https://endasenglishnotes.com/2025/10/22/blood-brothers-part-10-questions/',
  'https://endasenglishnotes.com/2026/02/10/blood-brothers-stage-drama-clips/',
  'https://endasenglishnotes.com/2026/02/25/adrienne-rich-sample-essay/',
  'https://endasenglishnotes.com/2026/03/09/cultural-context-in-shawshank-philadelphia-and-room/',
  'https://endasenglishnotes.com/2026/03/09/key-moments-in-blood-brothers/',
  'https://endasenglishnotes.com/2026/03/09/the-shawshank-redemption/',
  'https://endasenglishnotes.com/2026/03/09/sample-answer-a-hero-in-the-shawshank-redemption/',
  'https://endasenglishnotes.com/2026/03/10/the-shawshank-redemption-hero-and-villain/',
  'https://endasenglishnotes.com/2026/03/10/small-things-like-these-hero-and-villain/',
  'https://endasenglishnotes.com/2026/03/10/a-hero-who-faces-a-difficult-decision/',
  'https://endasenglishnotes.com/2026/03/14/comparative-40-mark-question-bill-furlong-v-andy-dufresne/',
  'https://endasenglishnotes.com/2026/03/18/the-five-genres-of-language-pdf/',
  'https://endasenglishnotes.com/2026/03/21/teaching-resources-for-the-40-mark-question/',
  'https://endasenglishnotes.com/2026/03/24/sample-essay-on-elizabeth-bishop/',
  'https://endasenglishnotes.com/2026/03/24/teaching-resources-for-bishop-essay/',
  'https://endasenglishnotes.com/2026/03/25/the-road-not-taken/',
  'https://endasenglishnotes.com/2026/03/28/sive-by-john-b-keane/',
  'https://endasenglishnotes.com/2026/03/28/general-vision-and-viewpoint/',
  'https://endasenglishnotes.com/2020/11/01/introduction-to-the-comparative-course/',
  'https://endasenglishnotes.com/2026/03/29/blood-brothers-live-performance/',
  'https://endasenglishnotes.com/2020/10/28/blood-brothers/',
  'https://endasenglishnotes.com/2026/03/28/the-outsiders/',
  'https://endasenglishnotes.com/2026/04/13/h1-personal-essay-leaving-cert-english/',
  'https://endasenglishnotes.com/2026/04/13/personal-essay-leaving-cert/',
  'https://endasenglishnotes.com/2026/04/13/write-a-h1-short-story-for-leaving-cert/',
  'https://endasenglishnotes.com/2026/04/13/ace-your-leaving-cert-short-story/',
  'https://endasenglishnotes.com/2026/04/13/h1-in-macb/',
  'https://endasenglishnotes.com/2026/04/13/get-a-h1-in-leaving-cert-poetry/',
  'https://endasenglishnotes.com/2026/04/13/leaving-cert-poetry-revision-notes/',
  'https://endasenglishnotes.com/2026/04/13/question-a-revision-leaving-cert/',
  'https://endasenglishnotes.com/2026/04/13/h1-in-cultural-context/',
  'https://endasenglishnotes.com/2026/04/13/master-question-b/',
  'https://endasenglishnotes.com/2026/04/13/revision-notes-2026-english/',
  'https://endasenglishnotes.com/2026/04/13/revision-notes-junior-cycle-english/',
  'https://endasenglishnotes.com/2026/04/14/film-studies-revision-notes/',
  'https://endasenglishnotes.com/2026/04/14/hunt-for-the-wilderpeople/',
  'https://endasenglishnotes.com/2026/04/14/character-question-in-macbeth/',
  'https://endasenglishnotes.com/2026/04/14/write-a-podcast/',
  'https://endasenglishnotes.com/2026/04/14/hunt-for-the-wilderpeople-chapter-one-a-real-bad-egg/',
  'https://endasenglishnotes.com/2026/04/14/road-not-taken-junior-cycle/',
  'https://endasenglishnotes.com/2026/04/14/hunt-for-the-wilderpeople-2/',
  'https://endasenglishnotes.com/2026/04/14/hunt-for-the-wilderpeople-revision/',
  'https://endasenglishnotes.com/2026/04/15/leaving-cert-blog/',
  'https://endasenglishnotes.com/2026/04/15/get-a-h1-in-question-b/',
  'https://endasenglishnotes.com/2021/11/01/elements-of-speech-writing/',
  'https://endasenglishnotes.com/2022/09/28/leaving-cert-speech-2022-exam-paper/',
  'https://endasenglishnotes.com/2026/04/15/summary-hunt-for-the-wilderpeople/',
  'https://endasenglishnotes.com/2026/04/15/goodbye-ricky-baker/',
  'https://endasenglishnotes.com/2026/04/15/master-macbeth/',
  'https://endasenglishnotes.com/2026/04/15/leaving-cert-revision/',
  'https://endasenglishnotes.com/2026/04/15/merchant-of-venice-notes/',
  'https://endasenglishnotes.com/2026/04/15/of-mice-and-men-summaries/',
  'https://endasenglishnotes.com/2026/04/16/broken-foot-camp/',
  'https://endasenglishnotes.com/2026/04/16/chapter-five-famous/',
  'https://endasenglishnotes.com/2026/04/16/the-shawshank-redemptio/',
  'https://endasenglishnotes.com/2026/04/16/cultural-context-the-shawshank-redemption/',
  'https://endasenglishnotes.com/2026/04/16/the-shawshank-redemption-2/',
  'https://endasenglishnotes.com/2026/04/16/the-shawshank-redemption-3/',
  'https://endasenglishnotes.com/2026/04/16/shawshank-notes/',
  'https://endasenglishnotes.com/2026/04/17/street-poetry-lc/',
  'https://endasenglishnotes.com/2026/04/17/the-shawshank-redemption-notes/',
  'https://endasenglishnotes.com/2026/04/17/filling-station/',
  'https://endasenglishnotes.com/2026/04/17/the-prodigal-2/',
  'https://endasenglishnotes.com/2026/04/17/ordinary-level-poems/',
  'https://endasenglishnotes.com/2026/04/17/of-mice-and-men/',
  'https://endasenglishnotes.com/2026/04/18/of-mice-and-men-revision/',
  'https://endasenglishnotes.com/2026/04/18/of-mice-and-men-chapter-four/',
  'https://endasenglishnotes.com/2026/04/18/of-mice-and-men-chapter-five-video-notes/',
  'https://endasenglishnotes.com/2026/04/18/of-mice-and-men-chapter-six-video/',
  'https://endasenglishnotes.com/2026/04/18/video-revision-chapter-summaries-of-mice-and-men/',
  'https://endasenglishnotes.com/2026/04/19/chapter-one-video-revision/',
  'https://endasenglishnotes.com/2026/04/19/video-revision-chapter-summaries-of-the-outsiders/',
  'https://endasenglishnotes.com/2026/04/20/chapter-two-revision-video/',
  'https://endasenglishnotes.com/2026/04/20/chapter-three-video-revision/',
  'https://endasenglishnotes.com/2026/04/20/chapter-four-video-revision/',
  'https://endasenglishnotes.com/2026/04/20/chapter-five-video-revision/',
  'https://endasenglishnotes.com/2026/04/20/chapter-six-video-revision-the-outsiders/',
  'https://endasenglishnotes.com/2026/04/20/chapter-seven-revision-the-outsiders/',
  'https://endasenglishnotes.com/2026/04/20/chapter-eight-revision-video-the-outsiders/',
  'https://endasenglishnotes.com/2026/04/20/segment-six-summary-shawshank/',
  'https://endasenglishnotes.com/2026/04/20/chapter-seven-summary/',
  'https://endasenglishnotes.com/2026/04/20/chapter-eight-summary-revision/',
  'https://endasenglishnotes.com/2026/04/20/chapter-nine-revision-hunt-for-the/',
  'https://endasenglishnotes.com/2026/04/20/chapter-ten-revision-hunt-wilderpeople/',
  'https://endasenglishnotes.com/2026/04/20/but-you-didnt-notes/',
  'https://endasenglishnotes.com/2026/04/20/revision-video-dulce-et-decorum-est/',
  'https://endasenglishnotes.com/2026/04/20/back-in-the-playground-blues-revision-video/',
  'https://endasenglishnotes.com/2026/04/20/chapter-six-summary/',
  'https://endasenglishnotes.com/2026/04/21/chapter-nine-revision-video/',
  'https://endasenglishnotes.com/2026/04/21/epilogue-summary/',
  'https://endasenglishnotes.com/2026/04/21/chapter-eleven-revision-video/',
  'https://endasenglishnotes.com/2026/04/22/chapter-twelve-revision-video/',
  'https://endasenglishnotes.com/2026/04/22/chapter-twelve-video-revision/',
  'https://endasenglishnotes.com/2026/04/22/segment-seven-notes/',
  'https://endasenglishnotes.com/2026/04/22/segment-eight-shawshank/',
  'https://endasenglishnotes.com/2026/04/13/revision-notes-2026-english/',
  'https://endasenglishnotes.com/2026/05/05/key-quotes-in-the-trial-scene/',
  'https://endasenglishnotes.com/2026/05/05/key-quotes-in-the-casket-scene/',
  'https://endasenglishnotes.com/2026/05/05/key-quotes-the-outsiders/',
  'https://endasenglishnotes.com/2026/05/05/key-quotes-of-mice-and-men/',
  'https://endasenglishnotes.com/2021/09/19/of-mice-and-men-section-summaries-and-questions/',
  'https://endasenglishnotes.com/2026/05/06/key-quotes-bishop-poems/',
  'https://endasenglishnotes.com/2026/05/07/key-quotes-the-temptation-scene/',
  'https://endasenglishnotes.com/2026/05/12/sample-bishop-essay/',
  'https://endasenglishnotes.com/2025/11/05/elizabeth-bishop/',
  'https://endasenglishnotes.com/2026/05/13/sample-answer-the-outsiders/',
  'https://endasenglishnotes.com/2021/09/22/othello/',
  'https://endasenglishnotes.com/2026/05/13/trash-key-moment/',
  'https://endasenglishnotes.com/2020/10/28/blood-brothers/',
];

// ── Keyword-based section detector ───────────────────────────────────────────
function detectSection(title, url) {
  const t = (title + ' ' + url).toLowerCase();
  const jcKeywords = ['buddy', 'check-mate', 'trash', 'outsider', 'junior cycle', 'junior cert',
    'jc', 'road not taken', 'dulce', 'back in the playground', 'hunt for the wilder',
    'rockmount', 'firework', 'speech-talk', 'podcast', 'blog-writing', 'diary-entri',
    'open-letter', 'short-film', 'speech-on', 'speech-addr', 'debate-we', 'writing-tasks-for-junior',
    'of-mice-and-men', 'blood-brothers-part', 'chapter-one-video', 'chapter-two-revision',
    'chapter-three-video', 'chapter-four-video', 'chapter-five-video', 'chapter-six-video',
    'chapter-seven-revision', 'chapter-eight-revision', 'chapter-nine-revision-video',
    'chapter-eleven-revision', 'chapter-twelve-revision-video', 'chapter-twelve-video',
    'video-revision-chapter-summaries-of-the-outsiders', 'epilogue-summary',
    'broken-foot-camp', 'chapter-five-famous', 'goodbye-ricky-baker', 'chapter-seven-summary',
    'chapter-eight-summary-revision', 'chapter-six-summary', 'but-you-didnt',
    'the-fish', 'the-prodigal', 'living-in-sin', 'storm-warnings', 'power',
    'aunt-jennifer', 'uncle-speaks', 'firework', 'blackberry'];
  if (jcKeywords.some(k => t.includes(k))) return 'junior-cycle';
  return 'leaving-cert';
}

// ── Pick an appropriate emoji icon ───────────────────────────────────────────
function pickIcon(title) {
  const t = title.toLowerCase();
  if (t.includes('king lear') || t.includes('shakespeare') || t.includes('othello') ||
      t.includes('hamlet') || t.includes('macbeth') || t.includes('merchant')) return '🎭';
  if (t.includes('poem') || t.includes('poetry') || t.includes('bishop') ||
      t.includes('rich') || t.includes('heaney') || t.includes('yeats') ||
      t.includes('plath') || t.includes('fish') || t.includes('prodigal') ||
      t.includes('filling station') || t.includes('storm') || t.includes('power') ||
      t.includes('aunt jennifer') || t.includes('living in sin') || t.includes('road not taken') ||
      t.includes('dulce') || t.includes('playground blues') || t.includes('but you didn')) return '🖋️';
  if (t.includes('essay') || t.includes('sample') || t.includes('answer')) return '📝';
  if (t.includes('speech') || t.includes('talk') || t.includes('debate')) return '🎤';
  if (t.includes('blood brothers') || t.includes('philadelphia') || t.includes('sive') ||
      t.includes('drama')) return '🎭';
  if (t.includes('comparative') || t.includes('cultural context') ||
      t.includes('general vision') || t.includes('theme or issue')) return '⚖️';
  if (t.includes('blog') || t.includes('article') || t.includes('opinion') ||
      t.includes('letter') || t.includes('podcast')) return '📰';
  if (t.includes('chapter') || t.includes('summary') || t.includes('scene') ||
      t.includes('act ') || t.includes('section')) return '📖';
  if (t.includes('quote')) return '💬';
  if (t.includes('revision') || t.includes('notes') || t.includes('tips') ||
      t.includes('how to') || t.includes('guide')) return '📚';
  if (t.includes('shawshank') || t.includes('film') || t.includes('movie') ||
      t.includes('wilderpeople') || t.includes('winter') || t.includes('handmaid')) return '🎬';
  return '📄';
}

// ── Extract slug from URL ─────────────────────────────────────────────────────
function urlToSlug(url) {
  const u = new URL(url);
  const parts = u.pathname.replace(/\/$/, '').split('/');
  return parts[parts.length - 1] || 'page';
}

// ── Convert HTML to text blocks ───────────────────────────────────────────────
function htmlToBlocks(html) {
  const blocks = [];
  let bid = 1;

  // Clean up the HTML — remove scripts, styles, nav, header, footer, aside, ads
  html = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<nav[\s\S]*?<\/nav>/gi, '')
    .replace(/<header[\s\S]*?<\/header>/gi, '')
    .replace(/<footer[\s\S]*?<\/footer>/gi, '')
    .replace(/<aside[\s\S]*?<\/aside>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<ins[\s\S]*?<\/ins>/gi, ''); // AdSense

  // Extract the post content area
  const contentMatch = html.match(/<article[\s\S]*?<\/article>/i) ||
                       html.match(/<div[^>]+class="[^"]*entry-content[^"]*"[\s\S]*?<\/div>/i) ||
                       html.match(/<div[^>]+class="[^"]*post-content[^"]*"[\s\S]*?<\/div>/i);

  const content = contentMatch ? contentMatch[0] : html;

  function stripTags(s) {
    return s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
      .replace(/&#8217;/g, "'").replace(/&#8216;/g, "'").replace(/&#8220;/g, '"')
      .replace(/&#8221;/g, '"').replace(/&#8211;/g, '–').replace(/&#8212;/g, '—')
      .replace(/\s+/g, ' ').trim();
  }

  // Extract H2s
  const h2Matches = content.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi);
  for (const m of h2Matches) {
    const text = stripTags(m[1]);
    if (text.length > 2 && text.length < 200) {
      blocks.push({ id: `b${bid++}`, type: 'heading', level: 2, content: text });
    }
  }

  // Extract H3s
  const h3Matches = content.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/gi);
  for (const m of h3Matches) {
    const text = stripTags(m[1]);
    if (text.length > 2 && text.length < 200) {
      blocks.push({ id: `b${bid++}`, type: 'heading', level: 3, content: text });
    }
  }

  // Extract paragraphs
  const pMatches = content.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi);
  for (const m of pMatches) {
    const text = stripTags(m[1]);
    if (text.length > 30) {
      blocks.push({ id: `b${bid++}`, type: 'paragraph', content: text });
    }
  }

  // Extract blockquotes
  const bqMatches = content.matchAll(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi);
  for (const m of bqMatches) {
    const text = stripTags(m[1]);
    if (text.length > 10) {
      blocks.push({ id: `b${bid++}`, type: 'quote', content: text, attribution: 'Enda\'s English Notes' });
    }
  }

  // Extract ULs / OLs as list blocks
  const ulMatches = content.matchAll(/<(?:ul|ol)[^>]*>([\s\S]*?)<\/(?:ul|ol)>/gi);
  for (const m of ulMatches) {
    const liMatches = [...m[1].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)];
    const items = liMatches.map(li => stripTags(li[1])).filter(t => t.length > 2);
    if (items.length > 0) {
      blocks.push({ id: `b${bid++}`, type: 'list', items });
    }
  }

  // If nothing was extracted, add a placeholder
  if (blocks.length === 0) {
    blocks.push({
      id: 'b1',
      type: 'paragraph',
      content: 'Content from the original site. This page covers notes and resources from Enda\'s English Notes.'
    });
  }

  // Sort: headings first conceptually (keep order but limit to 40 blocks max)
  // Actually keep insertion order, just trim
  return blocks.slice(0, 40);
}

// ── Fetch a page and extract metadata + blocks ────────────────────────────────
async function scrapePage(url) {
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; StudyBot/1.0)',
        'Accept': 'text/html',
      },
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      console.warn(`  ✗ HTTP ${res.status} for ${url}`);
      return null;
    }

    const html = await res.text();

    // Extract title
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i) ||
                       html.match(/<h1[^>]*>([^<]+)<\/h1>/i);
    let title = titleMatch ? titleMatch[1]
      .replace(/\s*[-|–]\s*.*$/, '') // remove site name suffix
      .replace(/&amp;/g, '&').replace(/&#8217;/g, "'").trim()
      : url.split('/').filter(Boolean).pop().replace(/-/g, ' ');

    // Capitalise properly
    title = title.charAt(0).toUpperCase() + title.slice(1);

    // Extract meta description
    const descMatch = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ||
                      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i);
    const description = descMatch ? descMatch[1].trim() : `Notes and resources: ${title}`;

    // Extract date from URL
    const dateMatch = url.match(/\/(\d{4})\/(\d{2})\/(\d{2})\//);
    const updatedAt = dateMatch ? `${dateMatch[1]}-${dateMatch[2]}-${dateMatch[3]}` : '2026-01-01';

    const slug = urlToSlug(url);
    const section = detectSection(title, url);
    const icon = pickIcon(title);
    const blocks = htmlToBlocks(html);

    return {
      slug,
      title,
      section,
      description: description.slice(0, 200),
      icon,
      published: true,
      updatedAt,
      blocks,
    };
  } catch (err) {
    console.warn(`  ✗ Error fetching ${url}: ${err.message}`);
    return null;
  }
}

// ── Main ──────────────────────────────────────────────────────────────────────
async function main() {
  mkdirSync(PAGES_DIR, { recursive: true });

  // Deduplicate URLs by slug
  const seenSlugs = new Set();
  const uniqueUrls = [];
  for (const url of URLS) {
    const slug = urlToSlug(url);
    if (!seenSlugs.has(slug)) {
      seenSlugs.add(slug);
      uniqueUrls.push(url);
    }
  }

  console.log(`\n🚀 Scraping ${uniqueUrls.length} unique pages from endasenglishnotes.com...\n`);

  const pageMetas = [];
  let ok = 0, fail = 0;
  const CONCURRENCY = 5;

  for (let i = 0; i < uniqueUrls.length; i += CONCURRENCY) {
    const batch = uniqueUrls.slice(i, i + CONCURRENCY);
    const results = await Promise.all(batch.map(scrapePage));

    for (const page of results) {
      if (!page) { fail++; continue; }

      // Write individual page file
      const outPath = join(PAGES_DIR, `${page.slug}.json`);
      const { blocks, ...meta } = page;
      writeFileSync(outPath, JSON.stringify(page, null, 2), 'utf8');

      // Add to index (without blocks)
      pageMetas.push(meta);
      ok++;
      console.log(`  ✓ [${ok}/${uniqueUrls.length}] ${page.title} → ${page.slug}.json`);
    }

    // Polite delay between batches
    if (i + CONCURRENCY < uniqueUrls.length) {
      await new Promise(r => setTimeout(r, 300));
    }
  }

  // Also keep the existing manually-crafted pages (don't overwrite them if already have good content)
  // Merge with existing index
  let existingMetas = [];
  try {
    const { readFileSync } = await import('fs');
    existingMetas = JSON.parse(readFileSync(INDEX_FILE, 'utf8'));
  } catch { /* no existing index */ }

  // Merge: scraped pages take priority but preserve manual ones that aren't in scraped
  const allSlugs = new Set(pageMetas.map(p => p.slug));
  const merged = [
    ...pageMetas,
    ...existingMetas.filter(p => !allSlugs.has(p.slug)),
  ];

  // Sort alphabetically by section then title
  merged.sort((a, b) => a.section.localeCompare(b.section) || a.title.localeCompare(b.title));

  writeFileSync(INDEX_FILE, JSON.stringify(merged, null, 2), 'utf8');

  console.log(`\n✅ Done! ${ok} pages scraped, ${fail} failed.`);
  console.log(`📄 Index written to content/pages.json (${merged.length} total pages)`);
}

main().catch(err => { console.error(err); process.exit(1); });
