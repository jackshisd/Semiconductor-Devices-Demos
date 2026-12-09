import katex from 'katex';
import { highlightedFinalEquations, usedFinalEquations } from './final-equation-usage.mjs';

// Use KaTeX's parsed source locations so fractions, subscripts, units and text
// are never mistaken for standalone variables by a text replacement.
export function emphasizeInputs(tex, { scaling = false } = {}) {
  const edits = new Map();
  const constants = new Set(['q', 'k', '\\hbar', 'h', 'c', '\\pi', '\\varepsilon', '\\epsilon']);
  const coordinates = new Set(['x', 'y', 'z', 't', 'd', 'e']);
  function sequence(nodes, rhs = false) {
    for (const node of nodes ?? []) {
      if (node.type === 'atom' && ['=', '\\approx', '\\equiv', '\\propto'].includes(node.text))
        rhs = true;
      if (node.type === 'atom' && [',', ';'].includes(node.text)) rhs = false;
      walk(node, rhs);
    }
  }
  function walk(node, rhs) {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'font' && ['mathrm', 'mathsf', 'mathtt'].includes(node.font)) return;
    if (node.type === 'text') return;
    if (node.type === 'array') {
      for (const row of node.body) sequence(row, rhs);
      return;
    }
    if (node.type === 'supsub') {
      walk(node.base, rhs);
      // Subscripts identify the quantity; they aren't separate prerequisite inputs.
      // Superscripts may contain independent quantities, as in exp(qV/kT).
      walk(node.sup, rhs);
      return;
    }
    if (node.type === 'mathord' && node.loc?.start != null) {
      const constant = constants.has(node.text) && !(scaling && node.text === 'k');
      if (constant || (rhs && !coordinates.has(node.text))) {
        const { start, end } = node.loc;
        const raw = tex.slice(start, end);
        edits.set(start, {
          end,
          replacement: constant ? `{\\textcolor{#73808b}{${raw}}}` : `{\\boldsymbol{${raw}}}`,
        });
      }
      return;
    }
    if (Array.isArray(node.body)) sequence(node.body, rhs);
    else if (node.body) walk(node.body, rhs);
    for (const key of ['numer', 'denom', 'index']) walk(node[key], rhs);
  }
  sequence(katex.__parse(tex), scaling);
  for (const [start, edit] of [...edits].sort((a, b) => b[0] - a[0])) {
    tex = tex.slice(0, start) + edit.replacement + tex.slice(edit.end);
  }
  // Render now to catch malformed styles before printing any PDFs.
  katex.renderToString(tex, { throwOnError: true, strict: 'ignore' });
  return tex;
}

const decode = (s) =>
  s
    .replace(/&#(x[0-9a-f]+|\d+);/gi, (_, code) =>
      String.fromCodePoint(code[0].toLowerCase() === 'x' ? parseInt(code.slice(1), 16) : +code),
    )
    .replace(
      /&(amp|lt|gt|quot|apos);/g,
      (_, k) => ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" })[k],
    );

export function renumberReferences(text, order) {
  if (!order.size) return text;
  return text.replace(/\((\d+)\)(?:[–−-]\((\d+)\))?/g, (original, first, last) => {
    const start = Number(first);
    if (!last) return order.has(start) ? `(${order.get(start)})` : original;
    const end = Number(last);
    if (end < start || !order.has(start) || !order.has(end)) return original;
    const mapped = Array.from({ length: end - start + 1 }, (_, i) => order.get(start + i));
    if (mapped.some((value) => value === undefined)) return original;
    mapped.sort((a, b) => a - b);
    const ranges = [];
    let low = mapped[0];
    let high = low;
    for (const value of mapped.slice(1)) {
      if (value === high + 1) {
        high = value;
      } else {
        ranges.push(low === high ? `(${low})` : `(${low})–(${high})`);
        low = high = value;
      }
    }
    ranges.push(low === high ? `(${low})` : `(${low})–(${high})`);
    return ranges.join(', ');
  });
}

export function styleFinalHtml(html, pageNo, lastEquation, order = new Map()) {
  const bodyStart = html.indexOf('<body>');
  const head = bodyStart < 0 ? '' : html.slice(0, bodyStart);
  html = html.slice(head.length);
  if (pageNo <= 8 && lastEquation) {
    html = html.replace('Equations numbered continuously (1)–(242)', `Equation references 1–${lastEquation}`);
  }
  html = html.replace(/<span class="eq-number">\((\d+)\)<\/span>/g, (number, id) =>
    usedFinalEquations.has(Number(id))
      ? `${number}<span class="use-star"${highlightedFinalEquations.has(Number(id)) ? ' data-highlight' : ''} role="img" aria-label="Used in a worked or assigned problem">⭐</span>`
      : number,
  );
  const rewriteProse = (chunk) => chunk
    .split(/(<style\b[^>]*>[\s\S]*?<\/style>|<[^>]*>)/gi)
    .map((part, index) => index % 2 ? part : renumberReferences(part, order))
    .join('');
  let count = 0;
  let cursor = 0,
    result = head;
  while (true) {
    const start = html.indexOf('<span class="katex">', cursor);
    if (start < 0) {
      result += rewriteProse(html.slice(cursor));
      break;
    }
    const tags = /<span\b[^>]*>|<\/span>/g;
    tags.lastIndex = start;
    let depth = 0,
      end = start;
    for (let tag; (tag = tags.exec(html));) {
      depth += tag[0].startsWith('</') ? -1 : 1;
      if (!depth) {
        end = tags.lastIndex;
        break;
      }
    }
    if (end === start) throw Error('Unbalanced KaTeX markup');
    const old = html.slice(start, end);
    const annotation = old.match(
      /<annotation encoding="application\/x-tex">([\s\S]*?)<\/annotation>/,
    );
    if (!annotation) throw Error('Missing equation source');
    const tex = decode(annotation[1]);
    const styled = katex
      .renderToString(emphasizeInputs(tex, { scaling: pageNo === 11 }), {
        throwOnError: true,
        strict: 'ignore',
      })
      .replace(/<annotation encoding="application\/x-tex">[\s\S]*?<\/annotation>/, annotation[0]);
    result += rewriteProse(html.slice(cursor, start)) + styled;
    cursor = end;
    count++;
  }
  const legend =
    '<div class="input-key"><b>Bold</b>: prerequisite inputs · <span>Gray: fixed constants</span><br><span class="use-star" aria-hidden="true">⭐</span> Used before · <span class="highlight-key">Yellow: prioritize for review</span></div>';
  result = result.replace('<header>', '<header>' + legend);
  if (pageNo <= 8) {
    result = result
      .replace(/(\d\d) \/ 08/g, '$1 / 12')
      .replace(/<footer>[\s\S]*?<\/footer>/, (footer) =>
        footer.replace(`${pageNo}/8`, `${pageNo}/12`),
      );
  }
  result = result.replace(
    '</head>',
    `<style>
      header{position:relative}
      .input-key{position:absolute;right:0;top:-18px;font:6.4pt/1.15 Arial,sans-serif;text-align:right;color:#35434d}
      .input-key span{color:#73808b}
      .use-star{font-family:"Segoe UI Emoji","Segoe UI Symbol",sans-serif;font-size:.88em;line-height:0;margin-right:2px}
      .formula:has(> .purpose > [data-highlight]) > .math,
      .formula:not(:has(> .math)) > .purpose:has(> [data-highlight]),
      .scaling-factor:has(> [data-highlight]) > .katex,
      .case-list > div:has(> [data-highlight]) > .katex,
      .input-key .highlight-key{
        background-color:#fff4c9;
        border-radius:2px;
        print-color-adjust:exact;
      }
      .formula:has(> .purpose > [data-highlight]) > .math{width:fit-content;max-width:100%}
    </style></head>`,
  );
  if (pageNo === 5) {
    result = result.replace('</head>', '<style>.page.eight .formula{margin-bottom:4px}</style></head>');
  }
  if (!count) throw Error('No equations styled on page ' + pageNo);
  return result;
}
