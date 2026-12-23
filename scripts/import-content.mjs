// Бастапқы «ЖБМ 02» және «Графика» папкаларынан материалдарды сайтқа импорттау.
// Іске қосу (тек жергілікті компьютерде): npm run import
// Нәтиже: public/files/**, public/content/*.json, public/search-index.json, src/data/catalog.json, CONTENT-REPORT.md
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import mammoth from 'mammoth';
import JSZip from 'jszip';
import { COURSE, MODULES, SECTIONS, TOPICS, EXTRA } from './manifest.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.resolve(ROOT, process.env.SRC || '..');
const DIRS = {
  L: 'ЖБМ 02/лекция', P: 'ЖБМ 02/презентация', V: 'ЖБМ 02/ии видео',
  GL: 'Графика/лекция', GP: 'Графика/презентация', GV: 'Графика/видео',
};
const PUB = path.join(ROOT, 'public');
const OUT_FILES = path.join(PUB, 'files');
const OUT_CONTENT = path.join(PUB, 'content');

const lost = Object.values(DIRS).filter((d) => !fs.existsSync(path.join(SRC, d)));
if (lost.length) {
  console.error(`Бастапқы папкалар табылмады: ${lost.join(', ')} (${SRC})\nSRC айнымалысымен жолды көрсетіңіз.`);
  process.exit(1);
}

const norm = (s) => s.normalize('NFC').replace(/\s+/g, ' ').trim().toLowerCase();
const listings = Object.fromEntries(
  Object.entries(DIRS).map(([k, d]) => [k, fs.readdirSync(path.join(SRC, d))]),
);

function resolveSrc(ref) {
  const [k, ...rest] = ref.split('/');
  const want = norm(rest.join('/'));
  const hit = listings[k].find((f) => norm(f) === want);
  if (!hit) throw new Error(`Файл табылмады: ${ref}`);
  return { abs: path.join(SRC, DIRS[k], hit), name: hit, rel: `${DIRS[k]}/${hit}` };
}

const md5 = (p) => crypto.createHash('md5').update(fs.readFileSync(p)).digest('hex');
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const stripTags = (h) =>
  h.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();

// ── DOCX → HTML
async function docxToHtml(abs, imgDir, imgUrl) {
  let n = 0;
  const result = await mammoth.convertToHtml(
    { buffer: fs.readFileSync(abs) },
    {
      styleMap: ["p[style-name='Title'] => h1:fresh", "p[style-name='Subtitle'] => h2:fresh"],
      convertImage: mammoth.images.imgElement(async (image) => {
        const ext = (image.contentType.split('/')[1] || 'png').replace('jpeg', 'jpg').replace('x-emf', 'emf');
        const file = `img-${++n}.${ext}`;
        fs.mkdirSync(imgDir, { recursive: true });
        fs.writeFileSync(path.join(imgDir, file), await image.readAsBuffer());
        return { src: `${imgUrl}/${file}`, alt: image.altText || 'Сурет', loading: 'lazy' };
      }),
    },
  );
  const html = result.value
    .replace(/<table>/g, '<div class="table-wrap"><table>')
    .replace(/<\/table>/g, '</table></div>')
    .replace(/<a id="[^"]*"><\/a>/g, '')
    // Толығымен қалың қаріппен жазылған қысқа абзац — бөлім тақырыбы
    .replace(/<p><strong>([^<]{2,140})<\/strong><\/p>/g, '<h3>$1</h3>')
    // Word-тың бет нөмірлі мазмұны керек емес: сайт мазмұнды өзі құрады
    .replace(/<h3>МАЗМҰНЫ<\/h3>(?:<(p|h3)>[^<]*\t\d{1,3}<\/\1>)+/g, '')
    // Excel формулалары (=B2*C2, =СУММ(A1:A5)) — код ретінде
    .replace(/([\s>(«])(=[A-ZА-Я$][A-ZА-Я0-9$:;,.*+\/()-]{1,60})(?=[\s<,.;)»]|$)/g, '$1<code>$2</code>')
    .replace(/<p>(=[^<\s][^<]{0,80})<\/p>/g, '<p><code>$1</code></p>');
  return html;
}

// ── PPTX → слайд мәтіндері
async function pptxSlides(abs) {
  const zip = await JSZip.loadAsync(fs.readFileSync(abs));
  const names = Object.keys(zip.files)
    .filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))
    .sort((a, b) => parseInt(a.match(/\d+/)[0]) - parseInt(b.match(/\d+/)[0]));
  const slides = [];
  for (const n of names) {
    const xml = await zip.file(n).async('string');
    const paras = [...xml.matchAll(/<a:p>([\s\S]*?)<\/a:p>/g)]
      .map((m) => [...m[1].matchAll(/<a:t>([^<]*)<\/a:t>/g)].map((t) => t[1]).join(''))
      .map((t) => t.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").trim())
      .filter(Boolean);
    slides.push(paras);
  }
  return slides;
}

// ── PDF → мәтін (іздеу үшін)
let pdfjs = null;
async function pdfText(abs) {
  try {
    pdfjs ??= await import('pdfjs-dist/legacy/build/pdf.mjs');
    const doc = await pdfjs.getDocument({ data: new Uint8Array(fs.readFileSync(abs)), useSystemFonts: true, verbosity: 0 }).promise;
    const pages = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const tc = await page.getTextContent();
      pages.push(tc.items.map((it) => it.str).join(' '));
    }
    return { pages: doc.numPages, text: pages.join('\n').replace(/[ \t]+/g, ' ').trim() };
  } catch (e) {
    console.warn('  PDF мәтіні алынбады:', path.basename(abs), e.message);
    return { pages: null, text: '' };
  }
}

const humanSize = (b) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} МБ` : `${Math.max(1, Math.round(b / 1024))} КБ`);

// ── Негізгі цикл
fs.rmSync(OUT_FILES, { recursive: true, force: true });
fs.rmSync(OUT_CONTENT, { recursive: true, force: true });
fs.mkdirSync(OUT_CONTENT, { recursive: true });

const usedHashes = new Map(); // md5 → сайттағы файл
const usedTextHashes = new Map(); // docx мәтінінің хэші → сайттағы файл
const docxTextHash = async (abs) =>
  crypto.createHash('md5').update((await mammoth.extractRawText({ path: abs })).value.replace(/\s+/g, ' ').trim()).digest('hex');
const catalog = { course: COURSE, modules: MODULES, sections: SECTIONS, topics: [], extra: [] };
const searchIndex = [];

async function processItem(item, slug, section, idx, content, textParts) {
  const src = resolveSrc(item.src);
  const ext = path.extname(src.name).toLowerCase();
  const dirRel = `files/${section}/${slug}`;
  const fileName = `${item.type}-${idx + 1}${ext}`;
  fs.mkdirSync(path.join(PUB, dirRel), { recursive: true });
  fs.copyFileSync(src.abs, path.join(PUB, dirRel, fileName));
  const size = fs.statSync(src.abs).size;
  usedHashes.set(md5(src.abs), `${dirRel}/${fileName}`);

  const meta = {
    type: item.type,
    title: item.title,
    url: `${dirRel}/${fileName}`,
    name: item.name || src.name,
    size: humanSize(size),
    ext: ext.slice(1),
  };

  if (item.type === 'lecture') {
    usedTextHashes.set(await docxTextHash(src.abs), `${dirRel}/${fileName}`);
    const html = await docxToHtml(src.abs, path.join(PUB, dirRel, `img-${idx + 1}`), `${dirRel}/img-${idx + 1}`);
    content.lectures.push({ id: idx, title: item.title, html });
    textParts.push(stripTags(html));
  } else if (item.type === 'pptx') {
    const slides = await pptxSlides(src.abs);
    meta.slides = slides.length;
    content.slides.push({ id: idx, title: item.title, slides });
    textParts.push(slides.flat().join(' '));
  } else if (item.type === 'pdf') {
    const { pages, text } = await pdfText(src.abs);
    meta.pages = pages;
    textParts.push(text);
  }
  return meta;
}

for (const t of TOPICS) {
  console.log('•', t.title);
  const content = { lectures: [], slides: [] };
  const textParts = [];
  const items = [];
  for (const [i, item] of t.items.entries()) items.push(await processItem(item, t.slug, t.section, i, content, textParts));
  fs.writeFileSync(path.join(OUT_CONTENT, `${t.slug}.json`), JSON.stringify(content));
  const lectureText = content.lectures.map((l) => stripTags(l.html)).join(' ');
  catalog.topics.push({
    slug: t.slug,
    section: t.section,
    title: t.title,
    summary: lectureText.slice(0, 220).replace(/\s\S*$/, '') + (lectureText.length > 220 ? '…' : ''),
    items,
  });
  searchIndex.push({ slug: t.slug, text: textParts.join(' ').replace(/\s+/g, ' ') });
}

for (const [i, item] of EXTRA.entries()) catalog.extra.push(await processItem(item, 'extra', 'extra', i, { lectures: [], slides: [] }, []));

fs.mkdirSync(path.join(ROOT, 'src', 'data'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'src', 'data', 'catalog.json'), JSON.stringify(catalog, null, 1));
fs.writeFileSync(path.join(PUB, 'search-index.json'), JSON.stringify(searchIndex));

// ── Толықтық есебі: әр бастапқы файл сайтта бар ма (немесе оның дәл көшірмесі)
const rows = [];
let missing = 0;
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const known = new Set(Object.entries(DIRS).flatMap(([k, d]) => listings[k].map((f) => path.join(SRC, d, f))));
for (const top of new Set(Object.values(DIRS).map((d) => d.split('/')[0]))) {
  for (const f of walk(path.join(SRC, top))) {
    if (known.has(f)) continue;
    rows.push(`| ${path.relative(SRC, f)} | ❌ САЙТҚА ҚОСЫЛМАҒАН (белгісіз ішкі папка) |`);
    missing++;
  }
}
for (const [k, d] of Object.entries(DIRS)) {
  for (const f of listings[k]) {
    const abs = path.join(SRC, d, f);
    let status;
    if (f.startsWith('~$')) status = '⏭ Word уақытша файлы (мазмұны жоқ)';
    else {
      const site = usedHashes.get(md5(abs));
      const twin = !site && f.endsWith('.docx') ? usedTextHashes.get(await docxTextHash(abs)) : null;
      if (site) status = `✅ ${site}`;
      else if (twin) status = `✅ мәтіні бірдей → ${twin}`;
      else {
        status = '❌ САЙТҚА ҚОСЫЛМАҒАН';
        missing++;
      }
    }
    rows.push(`| ${d}/${f.replace(/\|/g, '\\|')} | ${status} |`);
  }
}
const report = `# Материалдардың толықтық есебі

Бастапқы папкалар: \`ЖБМ 02\`, \`Графика\`. Әр файл үшін сайттағы орны көрсетілген.
Бірдей файлдар (MD5 хэші сәйкес) сайтқа бір рет қана қосылады.

Қосылмаған файлдар саны: **${missing}**

| Бастапқы файл | Сайттағы файл |
|---|---|
${rows.join('\n')}
`;
fs.writeFileSync(path.join(ROOT, 'CONTENT-REPORT.md'), report);
console.log(`\nДайын: ${catalog.topics.length} тақырып. Қосылмаған файлдар: ${missing}. Есеп: CONTENT-REPORT.md`);
if (missing) process.exitCode = 2;
