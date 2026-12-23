// PDF-дәрісті кәдімгі HTML мәтінге айналдыру: тақырыптар, абзацтар, тізімдер, кестелер, код.
// Мәтіннің бірде-бір әрпі жоғалмауы тиіс — соңында бастапқы мәтінмен салыстырылады.
import fs from 'node:fs';

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const mode = (list) => {
  const m = new Map();
  for (const [v, w] of list) m.set(v, (m.get(v) || 0) + w);
  return [...m].sort((a, b) => b[1] - a[1])[0]?.[0];
};
const squash = (s) => s.replace(/[\s•]+/g, '');
const MAIN_HEADS = /^(Кіріспе|Қорытынды|Дәрістің мақсаты|Дәрістің жоспары|Күтілетін оқу нәтижелері|Негізгі терминдер|Бақылау сұрақтары|Ұсынылатын әдебиеттер|ТЕСТ)$/i;

// Маркерді («•», «1.») алып тастау; маркердің өзі ғана қалың болса, тегімен бірге
const unmark = (h) => h.replace(/^<strong>(?:•|\d{1,2}\.?)<\/strong>\s*/, '').replace(/^(<strong>)?(?:•|\d{1,2}\.?(?=\s))\s*/, '$1');

async function readLines(abs) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: new Uint8Array(fs.readFileSync(abs)), verbosity: 0, fontExtraProperties: true }).promise;
  const lines = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    await page.getOperatorList();
    const height = page.view[3];
    const rows = [];
    for (const it of (await page.getTextContent()).items) {
      if (!it.str.trim()) continue;
      const x = it.transform[4];
      const y = it.transform[5];
      const font = page.commonObjs.get(it.fontName)?.name || '';
      const part = { x, end: x + it.width, size: Math.round(Math.hypot(it.transform[2], it.transform[3]) * 10) / 10, bold: /bold/i.test(font), mono: /mono/i.test(font), text: it.str };
      let row = rows.find((r) => Math.abs(r.y - y) <= 2);
      if (!row) rows.push((row = { y, page: p, parts: [] }));
      row.parts.push(part);
    }
    rows.sort((a, b) => b.y - a.y);
    for (const r of rows) {
      r.parts.sort((a, b) => a.x - b.x);
      r.x = r.parts[0].x;
      r.size = mode(r.parts.map((q) => [q.size, q.text.length]));
      r.text = join(r.parts).replace(/<[^>]+>/g, '');
      r.bold = r.parts.every((q) => q.bold || !/[\p{L}\d]/u.test(q.text));
      r.mono = r.parts.every((q) => q.mono);
      // Колонтитулдар мен бет нөмірлері
      if (r.y < 35 || r.y > height - 36) continue;
      lines.push(r);
    }
  }
  return { lines, pages: doc.numPages };
}

// Жол бөліктерін бос орын мен қалың қаріпті сақтап біріктіру (тек < > таңбалары кейін экрандалады)
function join(parts, rich = false) {
  let out = '';
  let end = null;
  let bold = false;
  for (const q of parts) {
    const gap = end !== null && q.x - end > 1 ? ' ' : '';
    if (rich && q.bold !== bold) {
      out += bold ? '</strong>' + gap : gap + '<strong>';
      bold = q.bold;
    } else out += gap;
    out += rich ? esc(q.text) : q.text;
    end = q.end;
  }
  if (rich && bold) out += '</strong>';
  return out.replace(/\s+/g, ' ').trim();
}
// Келесі жолды жалғау: «веб-» + «сайт», «6–» + «8» бос орынсыз
const glue = (a, b) => (/(\p{L}-|\d–)$/u.test(a.replace(/<[^>]+>/g, '')) ? a + b : `${a} ${b}`).replace(/<\/strong> <strong>/g, ' ');

export async function pdfLectureHtml(abs, opt = {}) {
  const { lines, pages } = await readLines(abs);
  const body = mode(lines.map((l) => [l.size, l.text.length]));
  const margin = Math.min(...lines.filter((l) => l.size === body && !/^[•\d]/.test(l.text)).map((l) => l.x));
  const pitch = mode(lines.slice(1).map((l, i) => [l.page === lines[i].page ? Math.round(lines[i].y - l.y) : -1, l.size === body && lines[i].size === body ? 1 : 0]).filter(([g]) => g > 0 && g < body * 1.6));
  const titleSize = Math.max(...lines.map((l) => l.size));
  const subSizes = [...new Set(lines.map((l) => l.size))].filter((s) => s > body * 1.1 && s < titleSize).sort((a, b) => b - a);

  const blocks = [];
  let cur = null;
  let prev = null;
  const push = (b) => (blocks.push(b), (cur = b));

  for (const l of lines) {
    const gap = prev && prev.page === l.page ? prev.y - l.y : null;
    const rich = join(l.parts, true);
    const text = l.text;
    prev = l;

    if (l.mono) {
      const pad = ' '.repeat(Math.max(0, Math.round((l.x - (cur?.kind === 'pre' ? cur.x : l.x)) / 5)));
      if (cur?.kind === 'pre') cur.lines.push(pad + esc(text));
      else push({ kind: 'pre', x: l.x, lines: [esc(text)] });
      continue;
    }

    if (opt.table && l.size === opt.table) {
      const cells = [];
      for (const q of l.parts) {
        const last = cells.at(-1);
        if (last && q.x - last.at(-1).end <= 8) last.push(q);
        else cells.push([q]);
      }
      if (cur?.kind !== 'table') push({ kind: 'table', cols: cells.map((c) => c[0].x), rows: [] });
      const cont = gap !== null && cur.rows.length && gap <= opt.rowGap;
      if (!cont) {
        // Келесі бетте қайталанған кесте басы
        if (gap === null && cur.rows.length && join(l.parts) === cur.headText) continue;
        if (!cur.rows.length) cur.headText = join(l.parts);
        cur.rows.push(cur.cols.map(() => ''));
      }
      const row = cur.rows.at(-1);
      for (const c of cells) {
        const k = cur.cols.findLastIndex((x) => x <= c[0].x + 4);
        const t = join(c, true);
        row[k] = row[k] ? glue(row[k], t) : t;
      }
      continue;
    }

    const isHead = l.size > body * 1.1 || (l.bold && l.size === body);
    if (isHead) {
      const plain = text;
      if (cur?.kind === 'head' && cur.size === l.size && gap !== null && gap <= l.size * 1.5 && !/^\d+\./.test(plain)) {
        cur.text = glue(cur.text, esc(plain));
        continue;
      }
      if (/^ДӘРІС №/.test(plain)) {
        push({ kind: 'p', html: `<strong>${esc(plain)}</strong>` });
        continue;
      }
      let level = 3;
      if (MAIN_HEADS.test(plain)) level = 2;
      else if (!blocks.some((b) => b.kind === 'head') && !/^\d/.test(plain)) level = 1;
      else if (l.size === titleSize && l.size > body * 1.1) level = 1;
      else if (/^\d+\.\d+/.test(plain)) level = 3;
      else if (/^\d+\.\s/.test(plain) || l.size === subSizes[0]) level = 2;
      push({ kind: 'head', size: l.size, level, text: esc(plain) });
      continue;
    }

    // Тізім элементтері
    const bullet = /^•\s*/.exec(text);
    const num = /^(\d{1,2})(\.?)\s/.exec(text);
    const option = opt.quiz && /^[A-D]\)/.test(text);
    if (option && cur?.kind === 'list') {
      (cur.items.at(-1).opts ??= []).push(rich);
      continue;
    }
    if (bullet) {
      if (cur?.kind !== 'list' || cur.tag !== 'ul') push({ kind: 'list', tag: 'ul', items: [] });
      cur.items.push({ html: unmark(rich) });
      continue;
    }
    if (num && (num[2] || opt.bareNumbers)) {
      const n = Number(num[1]);
      const next = cur?.kind === 'list' && cur.tag === 'ol' ? cur.last + 1 : 1;
      if (n === next || n === 1) {
        if (n === 1 || cur?.kind !== 'list') push({ kind: 'list', tag: 'ol', items: [] });
        cur.last = n;
        cur.items.push({ html: unmark(rich) });
        continue;
      }
    }
    if (opt.plainList && Math.abs(l.x - opt.plainList.x) < 1.5) {
      const fresh = cur?.kind !== 'list' || (opt.plainList.gap ? gap !== null && gap > opt.plainList.gap : true);
      if (fresh) {
        if (cur?.kind !== 'list' || cur.last) push({ kind: 'list', tag: opt.plainList.tag, items: [] });
        cur.items.push({ html: rich });
        continue;
      }
    }
    if (cur?.kind === 'list' && (gap === null || gap <= l.size * 1.65) && l.x > margin + 5 && (l.x < margin + 26 || opt.quiz)) {
      const it = cur.items.at(-1);
      if (it.opts) it.opts[it.opts.length - 1] = glue(it.opts.at(-1), rich);
      else it.html = glue(it.html, rich);
      continue;
    }

    // Абзац
    const fresh = cur?.kind !== 'p' || l.x > margin + 20 || (gap !== null && gap > pitch + 2.5);
    if (fresh) push({ kind: 'p', html: rich });
    else cur.html = glue(cur.html, rich);
  }

  const html = blocks
    .map((b) => {
      if (b.kind === 'head') return `<h${b.level}>${b.text}</h${b.level}>`;
      if (b.kind === 'p') return `<p>${b.html}</p>`;
      if (b.kind === 'pre') return `<pre><code>${b.lines.join('\n')}</code></pre>`;
      if (b.kind === 'list')
        return `<${b.tag}>${b.items.map((i) => `<li>${i.html}${i.opts ? `<ul class="opts">${i.opts.map((o) => `<li>${o}</li>`).join('')}</ul>` : ''}</li>`).join('')}</${b.tag}>`;
      return `<div class="table-wrap"><table>${b.rows.map((r) => `<tr>${r.map((c) => `<td><p>${c}</p></td>`).join('')}</tr>`).join('')}</table></div>`;
    })
    .join('');

  // Тексеру: бастапқы әр жол HTML ішінде бар ма
  const decode = (h) => h.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  const flat = squash(decode(html));
  const lost = lines.filter((l) => l.size !== opt.table && !flat.includes(squash(l.text)) && !flat.includes(squash(l.text.replace(/^\d{1,2}\.?\s/, ''))));
  const lostCells = opt.table ? lines.filter((l) => l.size === opt.table).flatMap((l) => l.parts).filter((q) => !flat.includes(squash(q.text))) : [];
  if ((html.match(/<strong>/g) || []).length !== (html.match(/<\/strong>/g) || []).length) throw new Error(`Тегтер жабылмаған: ${abs}`);
  return { html, pages, lost: [...lost.map((l) => l.text), ...lostCells.map((q) => q.text)] };
}
