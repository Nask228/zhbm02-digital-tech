import '@fontsource-variable/unbounded';
import '@fontsource-variable/golos-text';
import './style.css';
import catalog from './data/catalog.json';
import { icon } from './icons.js';

const { course, modules, sections, topics, extra } = catalog;
const $ = (sel, el = document) => el.querySelector(sel);
const main = $('#main');
const sidebar = $('#sidebar');
const nameBox = $('#nameBox');

const TYPES = {
  video: { label: 'Бейне', plural: 'Бейнесабақтар' },
  lecture: { label: 'Дәріс', plural: 'Дәрістер' },
  pdf: { label: 'PDF', plural: 'PDF құжаттар' },
  pptx: { label: 'Презентация', plural: 'Презентациялар' },
};

// Курс картасы: бөлімдер — бағандар (A, B, C…), тақырыптар — жолдар (1, 2, 3…)
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
sections.forEach((s, i) => (s.letter = LETTERS[i]));
const sectionById = Object.fromEntries(sections.map((s) => [s.id, s]));
const topicsOf = (id) => topics.filter((t) => t.section === id);
topics.forEach((t) => {
  const s = sectionById[t.section];
  t.row = topicsOf(s.id).indexOf(t) + 1;
  t.addr = `${s.letter}${t.row}`;
});
const topicBySlug = Object.fromEntries(topics.map((t) => [t.slug, t]));
const sectionsOf = (id) => sections.filter((s) => s.module === id);
const moduleOf = (s) => modules.find((m) => m.id === s.module);
const range = (m) => sectionsOf(m.id).map((s) => s.letter).filter((_, i, a) => !i || i === a.length - 1).join('–');

const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fold = (s = '') => s.normalize('NFC').toLowerCase().replace(/ё/g, 'е');
const reEsc = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const countType = (type) => topics.reduce((n, t) => n + t.items.filter((i) => i.type === type).length, 0);
const hasType = (t, type) => t.items.some((i) => i.type === type);
const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
const isPublicHost = () => !/^(localhost|127\.|\[::1\]|0\.0\.0\.0)/.test(location.hostname) && location.protocol.startsWith('http');
const officeViewer = (url) => `https://view.officeapps.live.com/op/view.aspx?src=${encodeURIComponent(new URL(url, location.href).href)}`;

$('#menuBtn').innerHTML = icon('menu');
$('#fxIcon').innerHTML = icon('search') + '<span class="sr-only">Іздеу</span>';

function setPage({ title, addr = '', mode = '' }) {
  document.title = title ? `${title} — ${course.title}` : course.title;
  nameBox.textContent = addr;
  nameBox.dataset.addr = addr;
  document.body.dataset.page = mode;
}

// ───────────────── Бүйір мәзірі
function renderSidebar() {
  sidebar.innerHTML = `
    <div class="side-links">
      <a href="#/" data-nav="home">${icon('home')} Курс картасы</a>
      <a href="#/materials" data-nav="materials">${icon('folder')} Барлық файлдар</a>
    </div>
    ${modules
      .map(
        (m) => `<p class="side-module">${esc(m.title)}</p>${sectionsOf(m.id)
      .map(
        (s) => `
      <details class="side-group" open>
        <summary><span class="col-letter">${s.letter}</span><span class="side-title">${esc(s.title)}</span></summary>
        <ol>${topicsOf(s.id)
          .map((t) => `<li><a href="#/topic/${t.slug}" data-nav="topic:${t.slug}"><span class="addr">${t.addr}</span><span>${esc(t.title)}</span></a></li>`)
          .join('')}</ol>
      </details>`,
      )
      .join('')}`,
      )
      .join('')}`;
}

function markActive(key) {
  sidebar.querySelectorAll('[data-nav]').forEach((a) => {
    const on = a.dataset.nav === key;
    a.classList.toggle('active', on);
    if (on) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  const cur = sidebar.querySelector('.active');
  if (cur) {
    const r = cur.getBoundingClientRect();
    const s = sidebar.getBoundingClientRect();
    if (r.top < s.top || r.bottom > s.bottom) sidebar.scrollTop += r.top - s.top - s.height / 3;
  }
}

const menuBtn = $('#menuBtn');
const scrim = $('#scrim');
function setMenu(open) {
  document.body.classList.toggle('menu-open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.innerHTML = icon(open ? 'close' : 'menu');
  scrim.hidden = !open;
}
menuBtn.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
scrim.addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));

// ───────────────── Ортақ бөлшектер
const ORDER = ['video', 'lecture', 'pdf', 'pptx'];
const typeMarks = (t) =>
  `<span class="marks">${ORDER.map((k) => {
    const n = t.items.filter((i) => i.type === k).length;
    return n ? `<span class="mark mark-${k}" title="${TYPES[k].plural}: ${n}">${icon(k)}${n > 1 ? `<small>${n}</small>` : ''}</span>` : '';
  }).join('')}</span>`;

const fileBtn = (i, label = 'Жүктеу') =>
  `<a class="btn" href="${i.url}" download="${esc(i.name)}">${icon('download')}${label}<small>${i.ext.toUpperCase()}, ${i.size}</small></a>`;

const topicRow = (t, body = '', hl = '') => `
  <li class="row">
    <a href="#/topic/${t.slug}${hl}">
      <span class="row-addr">${t.addr}</span>
      <span class="row-main">
        <span class="row-title">${esc(t.title)}</span>
        ${body}
      </span>
      ${typeMarks(t)}
    </a>
  </li>`;

// ───────────────── Басты бет: курс картасы
function courseMap(m) {
  const cols = sectionsOf(m.id);
  const maxRows = Math.max(...cols.map((s) => topicsOf(s.id).length));
  const cells = [`<div class="cell corner" style="grid-column:1;grid-row:1" aria-hidden="true"></div>`];
  for (let r = 1; r <= maxRows; r++) cells.push(`<div class="cell rowno" style="grid-column:1;grid-row:${r + 1}" aria-hidden="true">${r}</div>`);
  cols.forEach((s, c) => {
    cells.push(`<a class="cell colhead" href="#/section/${s.id}" style="grid-column:${c + 2};grid-row:1" data-addr="${s.letter}">
      <span class="col-letter">${s.letter}</span><span class="colhead-title">${esc(s.title)}</span></a>`);
    const list = topicsOf(s.id);
    for (let r = 1; r <= maxRows; r++) {
      const t = list[r - 1];
      cells.push(
        t
          ? `<a class="cell topic" href="#/topic/${t.slug}" style="grid-column:${c + 2};grid-row:${r + 1};--i:${c + r}" data-addr="${t.addr}">
              <span class="cell-addr">${t.addr}</span>
              <span class="cell-title">${esc(t.title)}</span>
              ${typeMarks(t)}
            </a>`
          : `<div class="cell blank" style="grid-column:${c + 2};grid-row:${r + 1}" aria-hidden="true"></div>`,
      );
    }
  });
  const count = cols.reduce((n, s) => n + topicsOf(s.id).length, 0);
  return `<section class="map-wrap" id="map-${m.id}" aria-labelledby="mapTitle-${m.id}">
      <div class="map-head">
        <h2 id="mapTitle-${m.id}">${esc(m.title)}</h2>
        <p>${range(m)} бағандары, ${count} тақырып</p>
      </div>
      <div class="map-scroll">
        <div class="map" style="--cols:${cols.length};--rows:${maxRows}">${cells.join('')}</div>
      </div>
    </section>`;
}

function renderHome() {
  setPage({ addr: 'A1', mode: 'home' });
  markActive('home');

  main.innerHTML = `
    <section class="masthead">
      <h1><span class="mast-code">ЖБМ 02</span><span class="mast-title">Цифрлық технологиялар және графика</span></h1>
      <div class="mast-side">
        <p class="lead">${esc(course.subtitle)}</p>
        <p class="tally">${topics.length} тақырып, ${countType('lecture') + countType('pdf')} дәріс пен құжат, ${countType('video') + extra.length} бейнесабақ және ${countType('pptx')} презентация.</p>
        <p class="mast-jump">${modules.map((m) => `<button class="btn" type="button" data-map="${m.id}">${esc(m.short)}<small>${range(m)}</small></button>`).join('')}</p>
      </div>
    </section>

    <p class="map-note">Әр бөлім — жеке баған, әр тақырыптың өз мекенжайы бар: <b>B5</b> — екінші бөлімнің бесінші тақырыбы.</p>
    ${modules.map(courseMap).join('')}

    <section class="howto" aria-labelledby="howTitle">
      <h2 id="howTitle">Тақырыпты қалай оқимыз</h2>
      <ol>
        <li><b>Бейнесабақты көріңіз.</b> Бейнесі бар тақырып содан басталады.</li>
        <li><b>Дәрісті оқыңыз.</b> Ұзын дәрістің сол жағында мазмұны тұрады.</li>
        <li><b>Презентацияны қараңыз.</b> Слайд мәтіндері бетте, файлы жүктеуге дайын.</li>
        <li><b>Өзіңізді тексеріңіз.</b> Кей дәрістердің соңында сұрақтар мен тест бар.</li>
      </ol>
    </section>`;

  main.querySelectorAll('[data-map]').forEach((b) =>
    b.addEventListener('click', () => document.getElementById(`map-${b.dataset.map}`).scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' })),
  );
  const showAddr = (e) => {
    const c = e.target.closest('[data-addr]');
    if (c) nameBox.textContent = c.dataset.addr;
  };
  main.querySelectorAll('.map').forEach((map) => {
    map.addEventListener('pointerover', showAddr);
    map.addEventListener('pointerleave', () => (nameBox.textContent = nameBox.dataset.addr));
    map.addEventListener('focusin', showAddr);
  });
}

// ───────────────── Бөлім беті
function renderSection(id) {
  const s = sectionById[id];
  if (!s) return renderNotFound();
  setPage({ title: s.title, addr: `${s.letter}:${s.letter}`, mode: 'section' });
  markActive('');
  main.innerHTML = `
    <nav class="crumbs" aria-label="Жол"><a href="#/">Курс картасы</a>${icon('right')}<span>${s.letter} бағаны</span></nav>
    <header class="page-head">
      <span class="big-addr" aria-hidden="true">${s.letter}</span>
      <div><h1>${esc(s.title)}</h1><p class="lead">${esc(s.desc)}</p></div>
    </header>
    <ol class="rows">${topicsOf(id).map((t) => topicRow(t, t.summary ? `<span class="row-text">${esc(t.summary)}</span>` : '')).join('')}</ol>`;
}

// ───────────────── Тақырып беті
const contentCache = new Map();
function loadContent(slug) {
  if (!contentCache.has(slug)) {
    contentCache.set(
      slug,
      fetch(`content/${slug}.json`).then((r) => {
        if (!r.ok) throw new Error(r.status);
        return r.json();
      }),
    );
  }
  return contentCache.get(slug);
}

async function renderTopic(slug, anchor) {
  const t = topicBySlug[slug];
  if (!t) return renderNotFound();
  const s = sectionById[t.section];
  setPage({ title: t.title, addr: t.addr, mode: 'topic' });
  markActive(`topic:${slug}`);
  const idx = topics.indexOf(t);
  const prev = topics[idx - 1];
  const next = topics[idx + 1];

  const withIdx = t.items.map((i, n) => ({ ...i, n }));
  const videos = withIdx.filter((i) => i.type === 'video');
  const lectures = withIdx.filter((i) => i.type === 'lecture');
  const pdfs = withIdx.filter((i) => i.type === 'pdf');
  const pptxs = withIdx.filter((i) => i.type === 'pptx');

  const parts = [];
  if (videos.length) parts.push(['videos', 'video', 'Бейнесабақ']);
  if (lectures.length) parts.push(['lecture', 'lecture', 'Дәріс']);
  if (pdfs.length) parts.push(['pdfs', 'pdf', 'PDF']);
  if (pptxs.length) parts.push(['slides', 'pptx', 'Презентация']);
  parts.push(['files', 'download', 'Файлдар']);

  const blockHead = (iconName, title, extraHtml = '') => `<div class="block-head"><h2>${icon(iconName)}${title}</h2>${extraHtml}</div>`;

  main.innerHTML = `
    <nav class="crumbs" aria-label="Жол"><a href="#/">Курс картасы</a>${icon('right')}<a href="#/section/${s.id}">${esc(s.title)}</a>${icon('right')}<span>${t.addr}</span></nav>
    <header class="page-head topic-head">
      <span class="big-addr" aria-hidden="true">${t.addr}</span>
      <div>
        <p class="kicker">${esc(moduleOf(s).short)}. ${esc(s.title)}, ${t.row}-тақырып</p>
        <h1>${esc(t.title)}</h1>
      </div>
    </header>
    <nav class="sheet-tabs" aria-label="Тақырып бөліктері">${parts
      .map(([id, ic, l]) => `<a href="#/topic/${slug}/${id}" data-jump="${id}">${icon(ic)}${l}</a>`)
      .join('')}</nav>

    ${
      videos.length
        ? `<section class="block" id="videos">${blockHead('video', 'Бейнесабақ')}
        <div class="video-grid ${videos.length > 1 ? 'multi' : ''}">
          ${videos
            .map(
              (v) => `<figure class="video">
                <video controls preload="metadata" playsinline src="${v.url}"></video>
                <figcaption><span>${esc(v.title)}</span><a href="${v.url}" download="${esc(v.name)}">${icon('download')}MP4, ${v.size}</a></figcaption>
              </figure>`,
            )
            .join('')}
        </div></section>`
        : ''
    }

    ${
      lectures.length
        ? `<section class="block" id="lecture">
        ${blockHead(
          'lecture',
          'Дәріс',
          lectures.length > 1
            ? `<div class="tabs" role="tablist" aria-label="Дәріс нұсқалары">${lectures.map((l, k) => `<button role="tab" class="tab" type="button" data-lec="${k}" aria-selected="${k === 0}">${esc(l.title)}</button>`).join('')}</div>`
            : '',
        )}
        <div class="lecture-layout">
          <aside class="toc" id="toc" aria-label="Дәріс мазмұны"></aside>
          <article class="prose" id="lectureBody"><p class="muted">Дәріс жүктелуде…</p></article>
        </div></section>`
        : ''
    }

    ${
      pdfs.length
        ? `<section class="block" id="pdfs">${blockHead('pdf', 'PDF құжаттар')}
        ${pdfs
          .map(
            (p) => `<div class="doc">
              <div class="doc-bar"><b>${esc(p.title)}</b>${p.pages ? `<span class="muted">${p.pages} бет</span>` : ''}
                <span class="spacer"></span>
                <a class="btn" href="${p.url}" target="_blank" rel="noopener">${icon('external')}Жаңа бетте ашу</a>
                ${fileBtn(p)}
              </div>
              ${
                isMobile
                  ? `<a class="pdf-tile" href="${p.url}" target="_blank" rel="noopener">${icon('pdf')}<b>PDF-ті ашу</b><small>${esc(p.name)}</small></a>`
                  : `<iframe class="pdf-frame" src="${p.url}#view=FitH" title="${esc(p.title)}" loading="lazy"></iframe>`
              }
            </div>`,
          )
          .join('')}
      </section>`
        : ''
    }

    ${pptxs.length ? `<section class="block" id="slides">${blockHead('pptx', 'Презентация')}<div id="slidesBody"><p class="muted">Слайдтар жүктелуде…</p></div></section>` : ''}

    <section class="block" id="files">${blockHead('download', 'Файлдарды жүктеу')}
      <table class="files">
        <tbody>${t.items
          .map(
            (i) => `<tr>
              <td class="f-ico">${icon(i.type)}</td>
              <td class="f-name"><b>${esc(i.title)}</b><small>${esc(i.name)}</small></td>
              <td class="f-size">${i.ext.toUpperCase()}, ${i.size}</td>
              <td class="f-act"><a class="btn" href="${i.url}" download="${esc(i.name)}">${icon('download')}Жүктеу</a></td>
            </tr>`,
          )
          .join('')}</tbody>
      </table>
    </section>

    <nav class="pager" aria-label="Тақырыптар бойынша жылжу">
      ${prev ? `<a href="#/topic/${prev.slug}" class="prev"><small>${icon('left')}Алдыңғы, ${prev.addr}</small><span>${esc(prev.title)}</span></a>` : '<span></span>'}
      ${next ? `<a href="#/topic/${next.slug}" class="next"><small>Келесі, ${next.addr}${icon('right')}</small><span>${esc(next.title)}</span></a>` : '<span></span>'}
    </nav>`;

  main.querySelectorAll('[data-jump]').forEach((a) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      history.replaceState(null, '', a.getAttribute('href'));
      document.getElementById(a.dataset.jump)?.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
    }),
  );

  try {
    const content = await loadContent(slug);
    if (!decodeURIComponent(location.hash).startsWith(`#/topic/${slug}`)) return;
    if (lectures.length) setupLectures(content, lectures);
    if (pptxs.length) renderSlides(content, pptxs);
  } catch {
    const body = $('#lectureBody');
    if (body) body.innerHTML = '<p class="muted">Дәріс жүктелмеді. Бетті жаңартып көріңіз немесе файлды төмендегі тізімнен жүктеп алыңыз.</p>';
  }
  applyHighlight();
  if (anchor) document.getElementById(anchor)?.scrollIntoView({ block: 'start' });
}

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let tocObserver = null;
function setupLectures(content, lectures) {
  const body = $('#lectureBody');
  const toc = $('#toc');
  const show = (k) => {
    const item = lectures[k];
    const lec = content.lectures.find((l) => l.id === item.n);
    body.innerHTML =
      `<div class="lecture-tools">${fileBtn(item, 'Дәрісті жүктеу')}<button class="btn" id="printBtn" type="button">${icon('print')}Басып шығару</button></div>` +
      (lec ? lec.html : '<p class="muted">Бұл дәрістің мәтіні табылмады. Файлды жүктеп алыңыз.</p>');
    $('#printBtn').addEventListener('click', () => window.print());
    const heads = [...body.querySelectorAll('h1, h2, h3')];
    heads.forEach((h, n) => (h.id = `h-${k}-${n}`));
    toc.hidden = heads.length <= 2;
    toc.innerHTML = toc.hidden
      ? ''
      : `<p class="toc-title">Мазмұны</p><ol>${heads.map((h) => `<li class="lvl-${h.tagName[1]}"><a href="#" data-target="${h.id}">${esc(h.textContent)}</a></li>`).join('')}</ol>`;
    toc.querySelectorAll('a').forEach((a) =>
      a.addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById(a.dataset.target)?.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
      }),
    );
    main.querySelectorAll('.tab').forEach((b) => b.setAttribute('aria-selected', String(Number(b.dataset.lec) === k)));
    // Оқып отырған бөлімді мазмұнда белгілеу
    tocObserver?.disconnect();
    if (!toc.hidden && 'IntersectionObserver' in window) {
      tocObserver = new IntersectionObserver(
        (entries) => {
          const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
          if (!vis) return;
          toc.querySelectorAll('a').forEach((a) => a.classList.toggle('here', a.dataset.target === vis.target.id));
          const here = toc.querySelector('.here');
          if (here && getComputedStyle(toc).position === 'sticky') {
            const r = here.getBoundingClientRect();
            const t = toc.getBoundingClientRect();
            if (r.top < t.top + 30 || r.bottom > t.bottom - 10) toc.scrollTop += r.top - t.top - t.height / 3;
          }
        },
        { rootMargin: '-15% 0px -70% 0px' },
      );
      heads.forEach((h) => tocObserver.observe(h));
    }
  };
  main.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => (show(Number(b.dataset.lec)), applyHighlight())));
  show(0);
}

function renderSlides(content, pptxs) {
  const online = isPublicHost();
  $('#slidesBody').innerHTML = pptxs
    .map((p) => {
      const deck = content.slides.find((d) => d.id === p.n);
      return `<div class="doc">
        <div class="doc-bar"><b>${esc(p.title)}</b><span class="muted">${p.slides || 0} слайд</span><span class="spacer"></span>
          ${online ? `<a class="btn" href="${officeViewer(p.url)}" target="_blank" rel="noopener">${icon('external')}Онлайн қарау</a>` : ''}
          ${fileBtn(p)}
        </div>
        <ol class="slides">${(deck?.slides || [])
          .map(
            (lines, n) => `<li class="slide"><span class="slide-no">${n + 1}</span><div>${
              lines.length
                ? `<h4>${esc(lines[0])}</h4>${lines.length > 1 ? `<ul>${lines.slice(1).map((l) => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}`
                : '<p class="muted">Бұл слайдта тек сурет немесе графика бар.</p>'
            }</div></li>`,
          )
          .join('')}</ol>
      </div>`;
    })
    .join('');
}

// Іздеуден келгенде сөздерді бөлектеу
let pendingHighlight = '';
function applyHighlight() {
  if (!pendingHighlight) return;
  const words = fold(pendingHighlight).split(/\s+/).filter((w) => w.length > 1);
  pendingHighlight = '';
  const root = $('#lectureBody');
  if (!root || !words.length) return;
  const re = new RegExp(`(${words.map(reEsc).join('|')})`, 'gi');
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) {
    re.lastIndex = 0;
    if (re.test(walker.currentNode.nodeValue)) nodes.push(walker.currentNode);
  }
  nodes.forEach((node) => {
    const span = document.createElement('span');
    span.innerHTML = esc(node.nodeValue).replace(re, '<mark>$1</mark>');
    node.replaceWith(...span.childNodes);
  });
  root.querySelector('mark')?.scrollIntoView({ block: 'center' });
}

// ───────────────── Іздеу
let indexPromise = null;
const loadIndex = () =>
  (indexPromise ??= fetch('search-index.json')
    .then((r) => r.json())
    .then((rows) => Object.fromEntries(rows.map((r) => [r.slug, { raw: r.text, folded: fold(r.text) }]))));

function snippet(raw, folded, words) {
  let pos = -1;
  for (const w of words) if ((pos = folded.indexOf(w)) >= 0) break;
  if (pos < 0) return '';
  const start = Math.max(0, folded.lastIndexOf(' ', Math.max(0, pos - 80)) + 1);
  const text = (start ? '…' : '') + raw.slice(start, pos + 170) + '…';
  const re = new RegExp(`(${words.map(reEsc).join('|')})`, 'gi');
  return esc(text).replace(re, '<mark>$1</mark>');
}

function renderSearch(params) {
  const q = params.get('q') || '';
  const sec = params.get('section') || '';
  const type = params.get('type') || '';
  setPage({ title: 'Іздеу', addr: 'Іздеу', mode: 'search' });
  markActive('');
  $('#searchInput').value = q;
  main.innerHTML = `
    <nav class="crumbs" aria-label="Жол"><a href="#/">Курс картасы</a>${icon('right')}<span>Іздеу</span></nav>
    <header class="page-head plain"><h1>Іздеу</h1></header>
    <form class="filters" id="filters">
      <label class="field grow"><span>Сөз немесе тіркес</span><input type="search" name="q" value="${esc(q)}" placeholder="Мысалы: ЭЦҚ, формула, нейрон" /></label>
      <label class="field"><span>Бөлім</span><select name="section"><option value="">Барлық бөлімдер</option>
        ${modules
          .map((m) => `<optgroup label="${esc(m.title)}">${sectionsOf(m.id).map((s) => `<option value="${s.id}" ${s.id === sec ? 'selected' : ''}>${s.letter}. ${esc(s.title)}</option>`).join('')}</optgroup>`)
          .join('')}</select></label>
      <label class="field"><span>Материал</span><select name="type"><option value="">Кез келген</option>
        ${Object.entries(TYPES).map(([k, v]) => `<option value="${k}" ${k === type ? 'selected' : ''}>${v.plural}</option>`).join('')}</select></label>
    </form>
    <p class="result-info" id="resultInfo" aria-live="polite">Іздеп жатырмыз…</p>
    <ol class="rows" id="results"></ol>`;

  const form = $('#filters');
  let timer;
  const update = () => {
    const fd = new FormData(form);
    const p = new URLSearchParams();
    for (const [k, v] of fd) if (v) p.set(k, v);
    history.replaceState(null, '', `#/search?${p}`);
    runSearch(fd.get('q'), fd.get('section'), fd.get('type'));
  };
  form.addEventListener('input', () => (clearTimeout(timer), (timer = setTimeout(update, 200))));
  form.addEventListener('submit', (e) => (e.preventDefault(), update()));
  runSearch(q, sec, type);
}

async function runSearch(q, sec, type) {
  const index = await loadIndex();
  const words = fold(q || '').split(/\s+/).filter(Boolean);
  const results = [];
  for (const t of topics) {
    if ((sec && t.section !== sec) || (type && !hasType(t, type))) continue;
    const doc = index[t.slug] || { raw: '', folded: '' };
    if (!words.length) {
      results.push({ t, score: 0, snip: '' });
      continue;
    }
    const title = fold(t.title);
    const files = fold(t.items.map((i) => `${i.name} ${i.title}`).join(' '));
    let score = 0;
    let ok = true;
    for (const w of words) {
      const a = title.includes(w);
      const b = files.includes(w);
      const c = doc.folded.includes(w);
      if (!a && !b && !c) {
        ok = false;
        break;
      }
      score += (a ? 10 : 0) + (b ? 3 : 0) + (c ? 1 + Math.min(5, doc.folded.split(w).length - 1) / 5 : 0);
    }
    if (ok) results.push({ t, score, snip: snippet(doc.raw, doc.folded, words) });
  }
  results.sort((a, b) => b.score - a.score);
  $('#resultInfo').textContent = words.length
    ? results.length
      ? `«${q}» сөзі ${results.length} тақырыпта кездеседі.`
      : `«${q}» табылмады. Сөздің түбірін ғана жазып көріңіз немесе сүзгілерді алып тастаңыз.`
    : `Барлығы ${results.length} тақырып. Іздеу үшін сөз жазыңыз.`;
  const hl = words.length ? `?hl=${encodeURIComponent(q)}` : '';
  $('#results').innerHTML = results
    .map(({ t, snip }) => topicRow(t, `<span class="row-text">${snip || esc(t.summary)}</span>`, hl))
    .join('');
}

$('#searchForm').addEventListener('submit', (e) => {
  e.preventDefault();
  go(`#/search?q=${encodeURIComponent($('#searchInput').value.trim())}`);
});

// ───────────────── Барлық файлдар
function renderMaterials(params) {
  setPage({ title: 'Барлық файлдар', addr: 'Файлдар', mode: 'materials' });
  markActive('materials');
  let cur = params.get('type') || '';
  const rows = [...topics.flatMap((t) => t.items.map((i) => ({ ...i, topic: t }))), ...extra.map((i) => ({ ...i, topic: null }))];
  main.innerHTML = `
    <nav class="crumbs" aria-label="Жол"><a href="#/">Курс картасы</a>${icon('right')}<span>Барлық файлдар</span></nav>
    <header class="page-head plain"><h1>Барлық файлдар</h1>
      <p class="lead">Курстың ${rows.length} файлы бір кестеде. Түрі бойынша сүзіңіз немесе атауын жазыңыз.</p></header>
    <div class="filters">
      <label class="field grow"><span>Атауы бойынша сүзу</span><input type="search" id="matQ" placeholder="Файл немесе тақырып атауы" /></label>
      <div class="seg" role="group" aria-label="Файл түрі">
        <button type="button" data-type="" aria-pressed="${!cur}">Барлығы <small>${rows.length}</small></button>
        ${ORDER.map((k) => `<button type="button" data-type="${k}" aria-pressed="${cur === k}">${icon(k)}${TYPES[k].plural} <small>${rows.filter((r) => r.type === k).length}</small></button>`).join('')}
      </div>
    </div>
    <div class="table-wrap sheet"><table class="mat-table">
      <thead><tr><th>Түрі</th><th>Файл</th><th>Тақырып</th><th>Көлемі</th><th><span class="sr-only">Жүктеу</span></th></tr></thead>
      <tbody id="matBody"></tbody>
    </table></div>
    <p class="result-info" id="matInfo" aria-live="polite"></p>
    ${
      extra.length
        ? `<section class="block" id="extra"><div class="block-head"><h2>${icon('video')}Қосымша бейнелер</h2></div>
          <div class="video-grid multi">${extra.map((v) => `<figure class="video"><video controls preload="metadata" playsinline src="${v.url}"></video><figcaption><span>${esc(v.title)}</span><a href="${v.url}" download="${esc(v.name)}">${icon('download')}${v.size}</a></figcaption></figure>`).join('')}</div></section>`
        : ''
    }`;
  const draw = () => {
    const q = fold($('#matQ').value.trim());
    const list = rows.filter((r) => (!cur || r.type === cur) && (!q || fold(`${r.title} ${r.name} ${r.topic?.title || ''}`).includes(q)));
    $('#matBody').innerHTML = list
      .map(
        (r) => `<tr>
          <td class="m-type">${icon(r.type)}<span>${TYPES[r.type].label}</span></td>
          <td class="m-name">${esc(r.name)}</td>
          <td class="m-topic">${r.topic ? `<a href="#/topic/${r.topic.slug}"><span class="addr">${r.topic.addr}</span>${esc(r.topic.title)}</a>` : 'Қосымша'}</td>
          <td class="m-size">${r.size}</td>
          <td class="m-act"><a class="btn btn-sm" href="${r.url}" download="${esc(r.name)}">${icon('download')}Жүктеу</a></td>
        </tr>`,
      )
      .join('');
    $('#matInfo').textContent = list.length ? `Көрсетілген файлдар: ${list.length}.` : 'Мұндай файл жоқ. Сүзгіні өзгертіп көріңіз.';
  };
  main.querySelectorAll('.seg button').forEach((b) =>
    b.addEventListener('click', () => {
      cur = b.dataset.type;
      main.querySelectorAll('.seg button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      history.replaceState(null, '', cur ? `#/materials?type=${cur}` : '#/materials');
      draw();
    }),
  );
  $('#matQ').addEventListener('input', draw);
  draw();
}

function renderNotFound() {
  setPage({ title: 'Бет табылмады', addr: '#REF!', mode: 'error' });
  markActive('');
  main.innerHTML = `<div class="empty"><p class="big-addr">#REF!</p><h1>Мұндай бет жоқ</h1><p>Сілтеме ескірген немесе қате жазылған. Тақырыпты курс картасынан табыңыз.</p><a class="btn btn-solid" href="#/">Курс картасына оралу</a></div>`;
}

// ───────────────── Маршрутизация (hash)
function go(hash) {
  if (location.hash === hash) route();
  else location.hash = hash;
}

function route() {
  setMenu(false);
  const raw = location.hash.slice(1) || '/';
  const [pathPart, query = ''] = raw.split('?');
  const params = new URLSearchParams(query);
  const seg = pathPart.split('/').filter(Boolean).map(decodeURIComponent);
  pendingHighlight = params.get('hl') || '';
  if (seg[0] !== 'search') $('#searchInput').value = '';
  const top = () => window.scrollTo(0, 0);

  if (!seg.length) renderHome(), top();
  else if (seg[0] === 'section') renderSection(seg[1]), top();
  else if (seg[0] === 'topic') {
    if (!seg[2]) top();
    renderTopic(seg[1], seg[2]);
  } else if (seg[0] === 'search') renderSearch(params), top();
  else if (seg[0] === 'materials') renderMaterials(params), top();
  else renderNotFound();
  main.focus({ preventScroll: true });
}

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
renderSidebar();
window.addEventListener('hashchange', route);
route();
