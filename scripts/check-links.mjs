// dist/ ішіндегі сілтемелерді тексеру: npm run check-links (алдымен npm run build)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const errors = [];
let checked = 0;

const exists = (rel, from) => {
  checked++;
  const clean = decodeURIComponent(rel.split('#')[0].split('?')[0]);
  if (!clean) return;
  if (!fs.existsSync(path.join(DIST, clean))) errors.push(`${from}: табылмады → ${rel}`);
};

if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  console.error('dist/index.html жоқ. Алдымен: npm run build');
  process.exit(1);
}

// 1. index.html, CSS, JS ішіндегі жолдар
const html = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
  const u = m[1];
  if (/^(#|https?:|mailto:|data:)/.test(u)) continue;
  if (u.startsWith('/')) errors.push(`index.html: абсолют жол (салыстырмалы болуы керек) → ${u}`);
  exists(u.replace(/^\.\//, ''), 'index.html');
}
const assets = fs.readdirSync(path.join(DIST, 'assets'));
for (const f of assets.filter((f) => /\.(js|css)$/.test(f))) {
  const code = fs.readFileSync(path.join(DIST, 'assets', f), 'utf8');
  for (const bad of ['localhost:', 'C:\\', 'C:/', 'file://', '/Users/']) {
    if (code.includes(bad)) errors.push(`assets/${f}: жергілікті жол табылды → ${bad}`);
  }
  for (const m of code.matchAll(/url\(([^)]+)\)/g)) {
    const u = m[1].replace(/['"]/g, '');
    if (!/^(data:|https?:|#)/.test(u)) exists(path.posix.join('assets', u), `assets/${f}`);
  }
}

// 2. Каталогтағы барлық файлдар, мазмұн JSON және іздеу индексі
const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/catalog.json'), 'utf8'));
exists('search-index.json', 'main.js');
const slugs = new Set(catalog.topics.map((t) => t.slug));
for (const t of catalog.topics) {
  exists(`content/${t.slug}.json`, `тақырып ${t.slug}`);
  if (!catalog.sections.some((s) => s.id === t.section)) errors.push(`тақырып ${t.slug}: бөлім жоқ → ${t.section}`);
  for (const i of t.items) exists(i.url, `тақырып ${t.slug}`);
  // Дәріс ішіндегі суреттер мен сілтемелер
  const content = JSON.parse(fs.readFileSync(path.join(DIST, 'content', `${t.slug}.json`), 'utf8'));
  for (const l of content.lectures) {
    for (const m of l.html.matchAll(/<img[^>]+src="([^"]+)"/g)) exists(m[1], `дәріс ${t.slug}`);
    for (const m of l.html.matchAll(/<a[^>]+href="([^"]+)"/g)) {
      const u = m[1];
      if (u.startsWith('#/topic/') && !slugs.has(u.split('/')[2])) errors.push(`дәріс ${t.slug}: жоқ тақырып → ${u}`);
    }
  }
}
for (const i of catalog.extra) exists(i.url, 'қосымша');

// 3. Тақырыпқа қатысы жоқ артық файлдар (ескерту)
const listed = new Set([...catalog.topics.flatMap((t) => t.items.map((i) => i.url)), ...catalog.extra.map((i) => i.url)].map((u) => u.split('?')[0]));
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const orphans = walk(path.join(DIST, 'files'))
  .map((f) => path.relative(DIST, f).split(path.sep).join('/'))
  .filter((f) => !listed.has(f) && !/\/img-\d+\//.test(f));
orphans.forEach((o) => console.warn('ескерту: каталогта жоқ файл →', o));

if (errors.length) {
  console.error(`\n✖ Қателер: ${errors.length}`);
  errors.forEach((e) => console.error('  ' + e));
  process.exit(1);
}
console.log(`✔ Сілтемелер тексерілді: ${checked}. Бұзылған сілтеме жоқ.`);
