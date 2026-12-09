import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emphasizeInputs, styleFinalHtml } from './style-final-equations.mjs';
import katex from 'katex';

test('inputs are bold, physical constants are gray, outputs and units stay regular', () => {
  const tex = String.raw`N_{inv}=\frac{C_{ox}(V_{GS}-V_T)}q\;\mathrm{cm^{-2}}`;
  const out = emphasizeInputs(tex);
  assert.ok(out.startsWith('N_{inv}='));
  assert.ok(out.includes(String.raw`{\boldsymbol{C}}_{ox}`));
  assert.ok(out.includes(String.raw`{\boldsymbol{V}}_{GS}`));
  assert.ok(out.includes(String.raw`{\textcolor{#73808b}{q}}`));
  assert.ok(out.endsWith(String.raw`\mathrm{cm^{-2}}`));
});

test('styling preserves source algebra, including implicit fraction arguments', () => {
  const examples = [
    String.raw`I=\mu C\frac WL[(V_G-V_T)V_D-\tfrac12V_D^2]`,
    String.raw`\begin{aligned}n:\ I&=qN\\p:\ I&=\frac{Q}{\tau}\end{aligned}`,
    String.raw`n=N_C\exp[-(E_C-E_F)/(k_BT)]`,
    String.raw`C=\frac{\varepsilon_{ox}A}{t_{ox}}`,
    String.raw`D\frac{d^2\delta}{dx^2}-\frac\delta\tau=0`,
  ];
  for (const tex of examples) {
    const styled = emphasizeInputs(tex);
    const restored = styled
      .replace(/\{\\boldsymbol\{([^{}]*)\}\}/g, '$1')
      .replace(/\{\\textcolor\{#73808b\}\{([^{}]*)\}\}/g, '$1');
    assert.equal(restored, tex);
  }
});

test('scaling k remains a variable, not Boltzmann constant', () => {
  assert.ok(emphasizeInputs('N=kN_0', { scaling: true }).includes(String.raw`\boldsymbol{k}`));
  assert.ok(emphasizeInputs('E=kT').includes(String.raw`\textcolor{#73808b}{k}`));
});

test('nested KaTeX markup and original annotation survive HTML styling', () => {
  const math = katex.renderToString(String.raw`I=\frac{qN}{\tau}`);
  const result = styleFinalHtml(
    `<html><head></head><body><header></header>${math}<footer>1/8</footer></body></html>`,
    1,
  );
  assert.ok(result.includes('<footer>1/12</footer>'));
  assert.ok(result.includes('Gray: fixed constants'));
  assert.ok(
    result.includes(
      String.raw`<annotation encoding="application/x-tex">I=\frac{qN}{\tau}</annotation>`,
    ),
  );
});

test('updating final page counts never rewrites embedded image bytes', () => {
  const math = katex.renderToString('C=Q/V');
  const uri = 'data:image/png;base64,AB7/8CD7/8EF';
  const result = styleFinalHtml(
    `<head></head><header></header>${math}<img src="${uri}"><footer>7/8</footer>`,
    7,
  );
  assert.ok(result.includes(`src="${uri}"`));
  assert.ok(result.includes('<footer>7/12</footer>'));
});

test('stars mark reviewed equation labels without marking cross-references', () => {
  const html = `<head></head><header></header>${katex.renderToString('C=Q/V')}
    <span class="eq-number">(244)</span> See (244).
    <span class="eq-number">(252)</span>
    <span class="eq-number">(259)</span>
    <span class="eq-number">(316)</span>`;
  const result = styleFinalHtml(html, 9);
  assert.match(result, /\(244\)<\/span><span class="use-star"[^>]*>⭐<\/span> See \(244\)\./);
  assert.match(result, /\(252\)<\/span><span class="use-star" data-highlight/);
  assert.match(result, /\(259\)<\/span><span class="use-star" role=/);
  assert.doesNotMatch(result, /\(316\)<\/span><span class="use-star"/);
  assert.equal(result.match(/⭐/gu)?.length, 4);
});

test('reading-order numbers update references and preserve stars on the original equation', () => {
  const html = `<head></head><body><style>.column:nth-child(2){color:red}</style><header></header>
    ${katex.renderToString('I(2)=3')}
    <span class="eq-number">(252)</span> See (250)–(252).</body>`;
  const result = styleFinalHtml(html, 9, 321, new Map([[250, 2], [251, 8], [252, 9]]));
  assert.match(result, /class="eq-number">\(9\)<\/span><span class="use-star" data-highlight/);
  assert.ok(result.includes('See (2), (8)–(9).'));
  assert.ok(result.includes('nth-child(2)'));
  assert.ok(result.includes('>I(2)=3</annotation>'));
});
