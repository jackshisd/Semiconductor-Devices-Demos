// Preserve the archived Midterm 2 PDF; style its content for the final edition.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import katex from 'katex';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { styleFinalHtml } from './style-final-equations.mjs';
import { highlightedFinalEquations, usedFinalEquations } from './final-equation-usage.mjs';

const temp = resolve('tmp/pdfs'),
  output = resolve('output/pdf'),
  publicDir = resolve('public/guides');
for (const dir of [temp, output, publicDir]) mkdirSync(dir, { recursive: true });
const core = resolve(publicDir, 'ece121b-eight-page-cheat-sheet.pdf');
const template = resolve(temp, 'ece121b-eight-page-1.html');
if (!existsSync(template))
  throw Error('Run the Midterm 2 cheat-sheet builder before this supplement builder.');
const coreMap = JSON.parse(readFileSync(resolve(temp, 'chronological-equation-map.json'), 'utf8'));
const ref = (key) =>
  `(${
    coreMap[key] ??
    (() => {
      throw Error('Unknown core equation ' + key);
    })()
  })`;
const mosCrossReferences = new Map([
  ['(138)', 'One-sided critical-field estimate. Full two-sided breakdown: (309), below.'],
  [
    ref('22d'),
    `Signed sheet charge. Use W from ${ref('22c')}, or ${ref('23e')} at threshold. Acceptors are negative and donors positive.`,
  ],
  [
    ref('22k'),
    `N-substrate threshold. Use VFB ${ref('21d')}, φF ${ref('22j')}, positive depletion charge ${ref('23f')}, and Cox′ ${ref('21a')}.`,
  ],
  [
    ref('23e'),
    `Max. depletion width WT ≡ Wmax. Use φF ${ref('23a')} to find WT for ${ref('23f')}.`,
  ],
  [
    ref('23f'),
    `Signed depletion charge (C/cm²). Use WT ${ref('23e')}. N type: positive Qd,max⁽ⁿ⁾ in ${ref('22k')}. P type: use the magnitude in ${ref('23g')}.`,
  ],
  [
    ref('23g'),
    `P-body threshold. VFB ${ref('21d')}, φF ${ref('23a')}, |Qdep,T′| ${ref('23f')}, Cox′ ${ref('21a')}.`,
  ],
  [
    ref('24c'),
    `Depletion capacitance per area. Use W ${ref('22c')}, or WT ${ref('23e')} at threshold.`,
  ],
  [ref('15j'), 'A depleted gate adds a series capacitance. For (a), use ℰox = Vox/tox.'],
]);
const squareLawReferences = new Map([
  [
    ref('25a'),
    'Triode: use (253), p. 9, with m = 1. Gate overdrive must be positive and drain-bias magnitude must be below the knee.',
  ],
  [
    ref('25b'),
    'Saturation: use (254)–(255), p. 9, with m = 1. Gate overdrive must be positive and drain-bias magnitude must reach the knee.',
  ],
]);
let number = Math.max(...Object.values(coreMap).map(Number));
if (number !== 242)
  throw Error('Final sheet must start with the preserved 242-equation Midterm 2 edition.');
const math = (tex) => katex.renderToString(tex, { throwOnError: true, strict: 'ignore' });
const codes = new Map();
const retired = new Set([163, 164, 165, 166]);
const retire = (...keys) => {
  for (const key of keys) {
    retired.add(++number);
    codes.set(key, number);
  }
  return '';
};
const eq = (key, tex, purpose, compact = false, category = 'mosfet') => {
  if (codes.has(key)) throw Error('Duplicate final equation ' + key);
  const code = ++number;
  codes.set(key, code);
  const display = tex ? `<div class="math">${math(tex)}</div>` : '';
  return `<div class="formula${compact ? ' compact' : ''}" data-category="${category}">${display}<div class="purpose"><span class="eq-number">(${code})</span>${purpose}</div></div>`;
};
const topic = (title, source) =>
  `<div class="topic" data-category="mosfet"><strong>${title}</strong><span>${source}</span></div>`;
const note = (text) => `<div class="note">${text}</div>`;
const trendTable = (headers, rows) =>
  `<table class="mosfet-trends"><thead><tr>${headers.map((header) => `<th scope="col">${header}</th>`).join('')}</tr></thead><tbody>${rows.map(([change, ...effects]) => `<tr><th scope="row">${change}</th>${effects.map((effect) => `<td>${effect}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const trendCss =
  '<style>.mosfet-trends{border-collapse:collapse;width:100%;font-size:7.2pt;line-height:1.15;margin:3px 0 5px}.mosfet-trends th,.mosfet-trends td{border-bottom:.5pt solid #cbd8e0;padding:2px 3px;text-align:left;vertical-align:top}.mosfet-trends thead th{background:#eaf1f7}.mosfet-trends tbody th{font-weight:600}</style>';
const mosPlotCss = `<style>
  .column:nth-child(2){zoom:.94}
  .mos-slide-pair{display:grid;grid-template-columns:1fr 1fr;gap:6px}
  .mos-slide-pair figure,.mos-lecture-plots figure{margin:0}
  .mos-slide-pair img,.mos-lecture-plots img{display:block;width:100%;height:auto}
  .mos-slide-pair figcaption,.mos-lecture-plots figcaption{font-size:7pt;line-height:1.15}
  .mos-lecture-12-plots{display:grid;grid-template-columns:1.15fr 1fr;gap:6px;align-items:start}
  .mos-lecture-plots .mos-extraction-slide{margin-top:8px}
</style>`;
const mosPlot = (filename, alt) =>
  `<img src="data:image/png;base64,${readFileSync(resolve(publicDir, filename)).toString('base64')}" alt="${alt}">`;
const lectureFigure = (filename, alt, caption, width) =>
  `<figure class="exam-lecture-figure" style="max-width:${width}pt">${mosPlot(filename, alt)}${caption ? `<figcaption>${caption}</figcaption>` : ''}</figure>`;
const lectureFigureCss = `<style>
  .exam-lecture-figure{margin:4px auto 5px;width:100%;break-inside:avoid}
  .exam-lecture-figure img{display:block;width:100%;height:auto}
  .exam-lecture-figure figcaption{font-size:7.2pt;line-height:1.18;color:#35434d;margin-top:2px}
</style>`;
const addPnStepProfiles = (html) => {
  const start = html.indexOf('<div class="flow-unit "><div data-category="storage" class="topic"><strong>PN junction as temperature sensor');
  const end = html.indexOf('</div></div><footer>', start);
  if (start < 0 || end < 0) throw Error('Missing PN profile insertion point.');
  const profiles = `<div class="topic" data-category="junctions"><strong>PN step junction profiles</strong><span>Lecture 6 slide 15 · equilibrium</span></div>
    <div class="pn-profile-panel">${lectureFigure('lecture6-pn-step-profiles.png', 'Equilibrium potential, electric field and space charge aligned across the PN junction', '', 96)}
    <div class="note"><b>Top: potential.</b> It rises from p to n by Vbi.<br><b>Middle: field.</b> It points toward p, with maximum magnitude at x = 0. The area under |E| gives Vbi − VA.<br><b>Bottom: charge density.</b> The areas of the negative p-side and positive n-side charge cancel. Use (95), (98), (102)–(104).</div></div>`;
  return (html.slice(0, start) + profiles + html.slice(end)).replace('</head>', `${lectureFigureCss}<style>.pn-profile-panel{display:grid;grid-template-columns:96pt 1fr;gap:6px;align-items:start}.pn-profile-panel .note{margin:4px 0}.pn-profile-panel figure{margin:0}</style></head>`);
};
const addSchottkyLectureDiagrams = (html) => {
  const diagramSection = `<div class="schottky-diagrams" data-category="junctions">
    <div class="topic" data-category="junctions"><strong>Equilibrium Schottky band diagrams</strong><span>Lecture 5 slides 29 and 38</span></div>
    <figure>${mosPlot('lecture5-schottky-n-type.png', 'Rectifying metal contact on n-type silicon with upward band bending and electron barrier ΦBn')}
    <figcaption>n-type Si · electron barrier ΦBn</figcaption></figure>
    <figure>${mosPlot('lecture5-schottky-p-type.png', 'Rectifying metal contact on p-type silicon with downward band bending and hole barrier ΦBp')}
    <figcaption>p-type Si · hole barrier ΦBp</figcaption></figure>
  </div>`;
  const anchor = /<span class="eq-number">\(85\)<\/span>[^<]*<\/div><\/div>/;
  if (!anchor.test(html)) throw Error('Missing Schottky band diagram insertion point.');
  const pairs = new Set([72, 73, 74, 75, 83, 84]);
  const css = `<style>
    .page.eight .column:first-child{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:7px;align-content:start}
    .page.eight .column:first-child > .flow-unit{display:contents}
    .page.eight .column:first-child > .flow-unit > *{grid-column:1/-1}
    .page.eight .column:first-child > .flow-unit > .schottky-pair-formula{grid-column:auto}
    .page.eight .column:first-child .formula{margin-bottom:4px}
    .page.eight .column:first-child .schottky-pair-formula .math{font-size:8pt}
    .schottky-diagrams{display:grid;grid-template-columns:1fr 1fr;gap:3px 7px;margin-top:2px}
    .schottky-diagrams .topic{grid-column:1/-1;margin-bottom:0}
    .schottky-diagrams figure{margin:0}
    .schottky-diagrams img{display:block;width:100%;height:auto}
    .schottky-diagrams figcaption{font-size:7pt;line-height:1.1}
  </style>`;
  return html.replace(anchor, (label) => label + diagramSection).replace(
    /<div [^>]*class="formula( compact)?"[^>]*><div class="math">(?:(?!<\/div>)[\s\S])*<\/div><div class="purpose"><span class="eq-number">\((\d+)\)<\/span>/g,
    (match, compact, code) => pairs.has(Number(code))
      ? match.replace(`class="formula${compact ?? ''}"`, `class="formula${compact ?? ''} schottky-pair-formula"`)
      : match,
  ).replace('</head>', `${css}</head>`);
};
const addSchottkyCvSteps = (html) => {
  const marker = '</div></div><footer>';
  if (!html.includes(marker)) throw Error('Missing Schottky C–V checklist insertion point.');
  const steps = `<div class="topic" data-category="junctions"><strong>Schottky C–V extraction</strong><span>Abrupt, uniformly doped n-type contact · use total C and area A</span></div>
    <div class="schottky-cv-extraction">
      <div class="note">
        <b>1. Fit</b> 1/C² vs. V<sub>A</sub> on the linear depletion branch. Forward bias is positive.<br>
        <b>2. Doping</b>: N<sub>D</sub> = 2/(qε<sub>Si</sub>A²|slope|), (109)–(111). Use C in F and A in cm².<br>
        <b>3. Intercept</b>: V<sub>bi</sub>, (114). On a V<sub>R</sub> = −V<sub>A</sub> axis, slope is positive and intercept is −V<sub>bi</sub>.<br>
        <b>4. Barrier and width</b>: Φ<sub>Bn</sub> = qV<sub>bi</sub> + kT ln(N<sub>C</sub>/N<sub>D</sub>), (91). Ideal Φ<sub>M</sub> = Φ<sub>Bn</sub> + χ, (81). W = ε<sub>Si</sub>A/C, (107).
      </div>
      <figure>${mosPlot('lecture6-schottky-cv.png', 'Schottky inverse-square capacitance versus applied voltage with a negative slope and a voltage-axis intercept at the built-in voltage')}
      <figcaption>Lecture 6 slide 11</figcaption></figure>
    </div>`;
  return html.replace(marker, () => steps + marker).replace(
    '</head>',
    `<style>
      .page.eight .column:nth-child(2) .formula{margin-bottom:0}
      .schottky-cv-extraction{display:grid;grid-template-columns:minmax(0,1fr) 84pt;gap:5px;align-items:start}
      .schottky-cv-extraction .note,.schottky-cv-extraction figure{margin:0}
      .schottky-cv-extraction img{display:block;width:100%;height:auto}
      .schottky-cv-extraction figcaption{font-size:7pt;text-align:center}
    </style></head>`,
  );
};
const addMosLecturePlots = (html) => {
  const operatingSlides = /<div class="flow-unit mos"><div data-category="mos" class="topic"><strong>Lecture 11 slide 12:[\s\S]*?(<img [^>]+>)<div class="xref">[^<]+<\/div><\/div><\/div><div class="flow-unit mos"><div data-category="mos" class="topic"><strong>Lecture 11 slide 13:[\s\S]*?(<img [^>]+>)<\/div><\/div>/;
  if (!operatingSlides.test(html)) throw Error('Missing MOS operating-region slides on page 7.');
  return html.replace(operatingSlides, (_, pType, nType) => `
    <div class="topic" data-category="mos"><strong>MOS operating regions</strong><span>Lecture 11 slides 12–13</span></div>
    <div class="mos-slide-pair">
      <figure>${pType}<figcaption>P-type Si. Slide assumes VFB = 0.</figcaption></figure>
      <figure>${nType}<figcaption>N-type Si.</figcaption></figure>
    </div>
    <div class="mos-lecture-plots">
      <div class="topic" data-category="mos"><strong>MOS electrostatics and ideal C–V</strong><span>Lecture 12 slides 20 and 24 · p-type Si</span></div>
      <div class="mos-lecture-12-plots">
        <figure>
          ${mosPlot('lecture12-surface-potential.png', 'Surface potential versus gate voltage, approaching 2φF at threshold')}
          ${mosPlot('lecture12-depletion-width.png', 'Depletion width versus gate voltage, approaching WT at threshold')}
          <figcaption>Direct formulas (${codes.get('mosSurfacePotentialFromGate')}) and (${codes.get('mosDepletionWidthFromGate')}).</figcaption>
        </figure>
        <figure>
          ${mosPlot('lecture12-mos-cv.png', 'MOS capacitance versus gate voltage in accumulation, depletion, and low-frequency inversion')}
          <figcaption>Low frequency. At high frequency, inversion stays near Cmin ${ref('24d')}.</figcaption>
        </figure>
      </div>
      <figure class="mos-extraction-slide">
        ${mosPlot('lecture13-cv-parameter-extraction.png', 'Original slide showing how to extract oxide thickness, substrate doping, flat-band capacitance, flat-band voltage, and fixed oxide charge from MOS C–V data')}
        <figcaption>Lecture 13 slide 17 · Extraction equations on p. 8.</figcaption>
      </figure>
    </div>`).replace('</head>', `${mosPlotCss}</head>`);
};
const trapSlideCss = `<style>
  .column.mos-cv-compact{zoom:.85;display:grid;grid-template-columns:1fr 1fr;column-gap:9px;align-content:start}
  .page.eight .mos-cv-compact > .flow-unit{display:contents}
  .mos-cv-compact > .flow-unit > *{grid-column:1/-1}
  .mos-cv-compact > .flow-unit > .cv-pair-formula{grid-column:auto}
  .page.eight.mos .mos-cv-compact .formula{margin:1px 0 2px}
  .page.eight.mos .mos-cv-compact .topic{margin:2px 0 1px}
  .page.eight.mos .mos-cv-compact .note{margin:1px 0 2px}
  .mos-cv-compact figure{margin:3px auto 2px;width:88%}
  .mos-cv-compact figure img{display:block;width:100%;height:auto}
  .mos-cv-compact figcaption{font-size:7pt;line-height:1.15}
</style>`;
const fitMosTrapSlide = (html) => {
  const pairedCodes = new Set([
    ref('15g'), '(314)', ref('15h'), ref('15i'), ref('15j'),
    `(${codes.get('polyGateVoltage')})`, ref('15k'), ref('15l'), ref('25a'), ref('25b'),
  ]);
  return html.replace(
    /<div class="column">(?=<div class="flow-unit mos"><div data-category="mos" class="topic"><strong>MOS C–V: read the measured curve)/,
    '<div class="column mos-cv-compact">',
  ).replace(
    /<div [^>]*class="formula( compact)?"[^>]*>(?:<div class="math">((?:(?!<\/div>)[\s\S])*)<\/div>)?<div class="purpose"><span class="eq-number">(\(\d+\))<\/span>/g,
    (match, compact, oldMath, code) => {
      if (pairedCodes.has(code)) {
        return match.replace(`class="formula${compact ?? ''}"`, `class="formula${compact ?? ''} cv-pair-formula"`);
      }
      if (code === '(236)' && oldMath) {
        const inlineImplant = String.raw`\Delta V_{th}\simeq\frac{q(N_{A,I}-N_{D,I})}{C_{ox}'},\quad N_I=\frac{C_{ox}'|V_{th,new}-V_{th,old}|}{q}`;
        return match.replace(oldMath, () => math(inlineImplant));
      }
      return match;
    },
  ).replace(
    /<div class="note">Shallow, fully ionized implant[^<]*<\/div>/,
    '<div class="note">Shallow, fully ionized sheet implant in depletion. Choose the signed target shift first.</div>',
  ).replace(
    /<div class="note"><b>NMOS:<\/b> p substrate,[\s\S]*?<\/div>/,
    '<div class="note"><b>NMOS:</b> p body, use VGS and VDS. <b>PMOS:</b> n body, use positive VSG and VSD with |VTP| and |ID|. Enhancement VTP &lt; 0.</div>',
  ).replace('</head>', `${trapSlideCss}</head>`);
};
const longChannelTrends = [
  topic(
    'MOSFET trends: long-channel model',
    'Increase one variable at a time · PMOS values are magnitudes',
  ),
  trendTable(
    ['Increase', 'What changes', 'Knee and current'],
    [
      ['Body doping N', '|Vth| ↑, WT ↓, m ↑, μeff usually ↓', 'Knee ↓, plateau ↓'],
      ['Oxide thickness Toxe', 'Coxe′ ↓, m ↑ at fixed WT and Vth', 'Knee ↓, plateau ↓'],
      ['Gate bias VGS or VSG', 'Overdrive ↑', 'Knee ↑, plateau ↑'],
      ['Threshold magnitude', 'Overdrive ↓', 'Knee ↓, plateau ↓'],
      ['Width W', 'More channel area across the flow', 'Knee same, plateau ↑'],
      ['Length L', 'Field VDS/L ↓ at the same bias', 'Knee same, plateau ↓'],
      ['Reverse body bias', '|Vth| ↑, overdrive ↓', 'Drive current ↓'],
      ['Mobility μeff', 'On-resistance ↓', 'Knee same, plateau ↑'],
      ['Modulation λ', 'Saturation slope ↑, ro ↓', 'Same knee, more current past it'],
    ],
  ),
  note(
    'Use (214), (221) for threshold, (219), (251) for body charge, (253)–(257) for I–V and body bias. Doping trends assume fixed gate work function. For velocity saturation, see the trend table on p. 12.',
  ),
].join('');
const scalingFactors = (rows) =>
  `<p class="scaling-factors" data-category="mosfet"><strong>Generalized scaling (new/old)</strong> ${rows
    .map(([key, label, factor]) => {
      const code = ++number;
      codes.set(key, code);
      return `<span class="scaling-factor"><span class="eq-number">(${code})</span>${label} ${math(factor)}</span>`;
    })
    .join(' · ')}</p>`;
const pages = [
  {
    title: 'Lecture 15 · Channel charge, resistance and long-channel current',
    left: [
      topic(
        'Gate control and the MOSFET as a resistor',
        'L14 p10–12; L15 p4–7 · effective mobility, low drain bias',
      ),
      note(
        `Voltage notation: G = gate, D = drain, S = source, B = body. ${math(String.raw`V_{AB}=V_A-V_B`)} for any two terminals.<br>${math(String.raw`V_{GS}`)} is gate to source, ${math(String.raw`V_{DS}`)} is drain to source, and ${math(String.raw`V_{GD}=V_{GS}-V_{DS}`)} is gate to drain. ${math(String.raw`V_{TN}`)} and ${math(String.raw`V_{TP}`)} are NMOS and PMOS threshold voltages.`,
      ),
      eq(
        'cox',
        String.raw`C_{oxe}'=\frac{\varepsilon_{ox}}{T_{oxe}},\qquad \beta_{n,p}=\mu_{eff,n,p}C_{oxe}'\frac WL`,
        'Toxe is effective oxide thickness, Coxe′ is oxide capacitance per area, and μeff is channel mobility. W is width and L is length. β is in A/V².',
      ),
      eq(
        'ron',
        String.raw`\begin{aligned}R_{DS}&=V_{DS}/I_{DS}\\n:\ R_{on}&\simeq\tfrac{L}{W\mu_{\mathrm{eff},n}C_{oxe}'(V_{GS}-V_{TN})}\\p:\ R_{on}&\simeq\tfrac{L}{W\mu_{\mathrm{eff},p}C_{oxe}'(V_{SG}-|V_{TP}|)}\end{aligned}`,
        'Resistor approximation above threshold: VDS ≪ VGS − VTN for NMOS. For PMOS use VSD ≪ VSG − |VTP|.',
        true,
      ),
      eq(
        'lowDrainCurrent',
        String.raw`\begin{aligned}n:\ I_{DS}&\simeq W|Q_{inv,n}'|v_n\simeq W|Q_{inv,n}'|\mu_{eff,n}\tfrac{V_{DS}}L\\p:\ |I_{DS}|&\simeq W|Q_{inv,p}'|v_p\simeq W|Q_{inv,p}'|\mu_{eff,p}\tfrac{V_{SD}}L\end{aligned}`,
        'L14 p11. For small drain bias, v ≈ μeffℰ∥ and ℰ∥ ≈ |VDS|/L in magnitude. Use sheet charge from (247). Full triode: (253).',
        true,
      ),
      eq(
        'requiredGate',
        String.raw`\begin{aligned}n:\ V_{GS}&=V_{TN}+\frac1{R_{on}\mu_nC_{oxe}'(W/L)}\\p:\ V_{SG}&=|V_{TP}|+\frac1{R_{on}\mu_pC_{oxe}'(W/L)}\end{aligned}`,
        'Find gate bias for a target resistance. If μeff depends on the vertical field, iterate guess μ → gate bias → field → read μ again.',
        true,
      ),
      eq(
        'sheet',
        String.raw`\begin{aligned}n_{sheet}&=\frac{|Q_{inv,n}'(0)|}{q}=\frac{\varepsilon_{ox}(V_{GS}-V_{TN})}{qT_{oxe}}\\p_{sheet}&=\frac{|Q_{inv,p}'(0)|}{q}=\frac{C_{oxe}'(V_{SG}-|V_{TP}|)}{q}\end{aligned}`,
        `Mobile carriers per cm² at the source. Get NMOS charge from (252) at y = 0. For signed MOS sheet charge see ${ref('23h')}.`,
        true,
      ),
      eq(
        'resistanceSheetShortcut',
        String.raw`\begin{aligned}R_{DS}&\approx\frac1{\mu_{eff}(W/L)|Q_{inv}'|}\\N_{inv}&=\frac{|Q_{inv}'|}{q}=\frac1{qR_{DS}\mu_{eff}(W/L)}\end{aligned}`,
        'Direct charge/density shortcut for either channel carrier type; Ninv is a positive count per area. Use the appropriate electron or hole mobility.',
        true,
      ),
      eq(
        'electronField',
        String.raw`\mathcal E_{eff,n}\simeq\frac{|Q_{dep}'|+|Q_{inv}'|/2}{\varepsilon_{Si}}\approx\frac{V_{GS}+V_{TN}+0.2\,\mathrm V}{6T_{oxe}}`,
        'NMOS vertical-field estimate for the lecture mobility curve. Thickness in cm gives V/cm; divide by 10⁶ for MV/cm. This is not the lateral field VDS/L.',
        true,
      ),
      eq(
        'holeField',
        String.raw`\mathcal E_{eff,p}\simeq\frac{|Q_{dep}'|+|Q_{inv}'|/3}{\varepsilon_{Si}}\approx\frac{V_{SG}+1.5|V_{TP}|+0.25\,\mathrm V}{6T_{oxe}}`,
        'PMOS hole-curve estimate, expressed with positive VSG and |VTP| for an enhancement PMOS. Use effective channel mobility, not bulk mobility.',
        true,
      ),
      note(
        'Stronger vertical field generally reduces mobility on the high-field side of the universal mobility curve. A larger gate voltage adds channel charge but also changes scattering. Mobilities explicitly supplied by a problem do not need iteration.',
      ),
    ].join(''),
    right: [
      topic(
        'Bulk charge and pinch-off',
        'L15 p4–10, 13–15 · use m = 1 for the simpler square-law model',
      ),
      `<div class="xref">Maximum depletion width ${ref('23e')} · depletion capacitance per area ${ref('24c')}, p. 8.</div>`,
      eq(
        'm',
        String.raw`m=1+\frac{C_{dep,T}'}{C_{oxe}'}=1+\frac{\varepsilon_{Si}T_{oxe}}{\varepsilon_{ox}W_T}\approx1+\frac{3T_{oxe}}{W_T}`,
        'm is the bulk charge factor. It accounts for extra depletion charge toward the drain.',
        true,
      ),
      eq(
        'local',
        String.raw`Q_{inv,n}'(y)\approx-C_{oxe}'[V_{GS}-V_{TN}-mV(y)]`,
        'y is channel position. Before pinch-off, V(y) rises from 0 at the source to VDS at the drain. Qinv,n′ is electron charge per area.',
        true,
      ),
      eq(
        'triode',
        String.raw`\begin{aligned}n:\ I_D&=\mu_nC_{oxe}'\frac WL[(V_{GS}-V_{TN})V_{DS}-\tfrac m2V_{DS}^2]\\p:\ |I_D|&=\mu_pC_{oxe}'\frac WL[(V_{SG}-|V_{TP}|)V_{SD}-\tfrac m2V_{SD}^2]\end{aligned}`,
        'Triode below the knee. Set m = 1 for the simple model.',
        true,
      ),
      eq(
        'satVoltage',
        String.raw`\begin{aligned}
n:\ V_{DS,sat}&=V_{ov,n}/m=\sqrt{2I_{D,sat}/(m\beta_n)}\\
p:\ V_{SD,sat}&=V_{ov,p}/m=\sqrt{2|I_{D,sat}|/(m\beta_p)}\\
n:\ V_{DS}&=[V_{ov,n}-\sqrt{V_{ov,n}^2-2mI_D/\beta_n}]/m\\
p:\ V_{SD}&=[V_{ov,p}-\sqrt{V_{ov,p}^2-2m|I_D|/\beta_p}]/m
\end{aligned}`,
        'First pair: knee (255). Second pair: invert triode (253) using the lower root. Vov,n = VGS − VTN, Vov,p = VSG − |VTP|. Use βn,p from (243).',
        true,
      ),
      eq(
        'satCurrent',
        String.raw`\begin{aligned}n:\ I_{D,sat}&=\frac{\mu_nC_{oxe}'W}{2mL}(V_{GS}-V_{TN})^2\\p:\ |I_{D,sat}|&=\frac{\mu_pC_{oxe}'W}{2mL}(V_{SG}-|V_{TP}|)^2\end{aligned}`,
        'Use the saturation plateau beyond pinch-off.',
        true,
      ),
      eq(
        'clm',
        String.raw`\begin{aligned}n:\ I_D&\simeq I_{D,sat,0}[1+\lambda_n(V_{DS}-V_{DS,sat})]\\p:\ |I_D|&\simeq |I_{D,sat,0}|[1+\lambda_p(V_{SD}-V_{SD,sat})]\end{aligned}`,
        `λ (V⁻¹) sets the slope beyond the knee. PMOS signed VDS = −VSD and ID = −|ID|. Alternate convention ${ref('25c')}.`,
        true,
      ),
      topic('Body effect', 'L15 p10–11 · reverse source/body bias increases |threshold|'),
      eq(
        'body',
        String.raw`\begin{aligned}V_{TN}&=V_{TN0}+\gamma_n[\sqrt{2\phi_F+V_{SB}}-\sqrt{2\phi_F}]\\|V_{TP}|&=|V_{TP0}|+\gamma_p[\sqrt{2\phi_F+V_{BS}}-\sqrt{2\phi_F}]\end{aligned}`,
        'NMOS uses reverse bias VSB ≥ 0; enhancement PMOS uses VBS ≥ 0. At fixed gate-to-source bias, larger threshold magnitude reduces current.',
        true,
      ),
      eq(
        'gamma',
        String.raw`\gamma_n=\frac{\sqrt{2q\varepsilon_{Si}N_A}}{C_{ox}'},\qquad\gamma_p=\frac{\sqrt{2q\varepsilon_{Si}N_D}}{C_{ox}'}`,
        'γ has units √V. Source tied to body gives zero body-bias threshold shift. Keep gate/source/body voltage references consistent.',
        true,
      ),
      topic(
        'HW6 Q1: threshold and work function',
        'Illustration at 300 K · values depend on the supplied mobility curve',
      ),
      eq(
        'hw6Q1Setup',
        String.raw`\begin{aligned}\Phi_M&=4.1\,\mathrm{eV},\quad\phi_F\approx0.479\,\mathrm V\\C_{oxe}'&\approx1.727\!\times\!10^{-6}\,\mathrm{F/cm^2}\\V_{FB}&\approx-0.989\,\mathrm V,\quad V_{TN}\approx0.295\,\mathrm V\end{aligned}`,
        'For 2 nm, NA = 10¹⁸ cm⁻³, ni = 10¹⁰ cm⁻³, ideal oxide, zero body bias. |Qdep,T′| ≈ 5.64×10⁻⁷ C/cm². ΦM = 4.05 eV would lower VTN by 0.05 V.',
        true,
      ),
    ].join(''),
  },
  {
    title: 'Lectures 14–15 · MOSFET output curves and subthreshold leakage',
    left: [
      topic(
        'Barrier control and subthreshold swing',
        'L15 p16–19 · current below strong inversion is diffusion-limited',
      ),
      eq(
        'divider',
        String.raw`\frac{d\psi_s}{dV_{GS}}\approx\frac1m=\frac{C_{oxe}'}{C_{oxe}'+C_{dep}'}`,
        'Only part of a gate-voltage change lowers the source injection barrier. Smaller m means stronger gate control.',
      ),
      eq(
        'subthreshold',
        String.raw`I_D\propto\exp\!\left(\frac{V_{GS}}{mV_{thermal}}\right),\qquad V_{thermal}=\frac{kT}{q}`,
        'Approximate exponential dependence at fixed drain/body bias and roughly constant m. For PMOS, use current magnitude and VSG.',
        true,
      ),
      eq(
        'swing',
        String.raw`\begin{aligned}S&=\frac{dV_{GS}}{d\log_{10}|I_D|}=m\frac{kT}{q}\ln 10\\&=\frac{kT}{q}\ln 10\left(1+\frac{C_{\mathrm{dep},T}'}{C_{\mathrm{oxe}}'}\right)\\&=\frac{kT}{q}\ln 10\left(1+\frac{\varepsilon_{Si}T_{\mathrm{oxe}}}{\varepsilon_{ox}W_T}\right)\end{aligned}`,
        `S is gate voltage per tenfold current change. Use threshold depletion capacitance ${ref('24c')} and effective oxide capacitance (243). Multiply V/dec by 1000 for mV/dec.`,
      ),
      eq(
        'swing300',
        String.raw`S\approx m(59.6\,\mathrm{mV/dec})\quad(300\,\mathrm K)`,
        'Ideal conventional thermal limit: about 60 mV/dec at m = 1. Lower temperature or smaller Cdep′/Coxe′ improves swing.',
      ),
      eq(
        'currentRatio',
        String.raw`\begin{aligned}n:\ \frac{I_D}{I_{ref}}&=10^{(V_{GS}-V_{ref})/S}\\p:\ \frac{|I_D|}{|I_{ref}|}&=10^{(V_{SG}-V_{ref,SG})/S}\end{aligned}`,
        'Use S in V/dec when voltage is in V. Reference and target currents must have the same W/L normalization and drain bias.',
        true,
      ),
      eq(
        'decades',
        String.raw`N_{dec}=\log_{10}\!\frac{I_{high}}{I_{low}},\qquad |\Delta V_G|=SN_{dec}`,
        'Example: 100 nA → 10 pA is four decades, so gate bias must decrease by 4S for NMOS.',
      ),
      eq(
        'minThreshold',
        String.raw`\begin{aligned}V_{TN,min}&=V_{GS,off}+S\log_{10}\!\frac{I_{crit}}{I_{off,max}}\\|V_{TP}|_{min}&=V_{SG,off}+S\log_{10}\!\frac{|I_{crit}|}{|I_{off,max}|}\end{aligned}`,
        'If the problem defines threshold at Icrit. This current-defined threshold need not equal the electrostatic 2φF threshold exactly.',
        true,
      ),
      note(
        'For Toxe = 2 nm and WT = 35 nm: m ≈ 1.17, S ≈ 70 mV/dec. With Icrit = 100 nA and Ioff ≤ 10 pA at zero gate bias, the minimum current-defined threshold is about 0.28 V. If the allowed leakage equals Icrit, this ideal criterion permits threshold at zero gate bias.',
      ),
      note(
        'Lower threshold increases drive current at a fixed supply, but increases off-current exponentially. Smaller swing allows a lower threshold for the same leakage target. Thinner or higher-k oxide increases gate coupling; lower body doping reduces depletion capacitance.',
      ),
      note(
        'Leakage trends at fixed off-state bias: |Vth| ↑ reduces off current by (264)–(266). Body doping ↑ tends to raise S, while Toxe ↓ lowers S through (262). A higher VDS can raise leakage through DIBL (305)–(306).',
      ),
    ].join(''),
    right: [
      topic(
        'Threshold extraction from a transfer curve',
        'L15 p12 · small drain bias',
      ),
      eq(
        'extractThreshold',
        String.raw`I_D\approx\mu_nC_{oxe}'\frac WL V_{DS}[V_{GS}-V_{TN}-mV_{DS}/2]`,
        'At fixed small VDS, extrapolate the linear ID–VGS portion. Its voltage-axis intercept is VTN + mVDS/2, approximately VTN as VDS → 0.',
        true,
      ),
      retire('linearize', 'gm', 'gmRatio', 'gds', 'gateCap', 'gain', 'ft'),
      topic('Ideal NMOS output family', 'Lecture 14 slide 14 · read a knee and plateau from each trace'),
      lectureFigure('lecture14-nmos-output-family.png', 'Several ideal NMOS drain current curves with the linear and saturation regions separated by a dashed knee locus', 'Read the knee VDS,sat and plateau ID,sat. See (254)–(255).', 235),
      topic('Read subthreshold swing', 'Lecture 15 slide 17 · semilog transfer characteristic'),
      lectureFigure('lecture15-subthreshold-swing.png', 'Semilog drain current versus gate voltage showing the inverse slope in subthreshold', 'Gate swing per decade: (262).', 135),
      topic(
        'HW6 Q1: mobility iteration check',
        'Continue the numerical setup on page 9; verify μeff against the electron curve',
      ),
      eq(
        'hw6Q1Iteration',
        String.raw`\begin{aligned}V_{GS}&\approx0.295+\frac{57.9}{\mu_{eff}}\quad[\mathrm V]\\\mu_{eff}\approx340&\Rightarrow V_{GS}\approx0.465\,\mathrm V\\|Q_{inv}'|&\approx2.94\!\times\!10^{-7}\,\mathrm{C/cm^2}\\N_{inv}&\approx1.84\!\times\!10^{12}\,\mathrm{cm^{-2}}\end{aligned}`,
        'RDS = 1000 Ω, W/L = 10, μeff in cm²/(V·s). Charge-based field ≈ 0.686 MV/cm: read the electron mobility curve and repeat until consistent. μeff ≈ 340 is an illustrative estimate, not a universal constant.',
        true,
      ),
    ].join(''),
  },
  {
    title: 'Lecture 16 · Constant-field and generalized scaling',
    left: [
      topic(
        'Which column should I use?',
        'L16 p4–8 · multiply the old quantity by the table entry',
      ),
      eq(
        'scaleLengths',
        String.raw`L,W,T_{ox},x_j\ \longrightarrow\ \frac{L,W,T_{ox},x_j}{k},\qquad k>1`,
        'k = old size ÷ new size. For k = 2, channel length, width, oxide thickness, and junction depth all halve.',
      ),
      eq(
        'scaleVoltage',
        String.raw`V_{new}=\frac{a}{k}V_{old},\qquad\mathcal E_{new}=a\mathcal E_{old}`,
        'a = new field ÷ old field = k × (new voltage ÷ old voltage). Constant-field scaling uses a = 1.',
      ),
      note(
        'Example, k = 2. If voltage halves, a = 1 and doping doubles. If voltage stays fixed, the field doubles, a = 2, and doping quadruples (278).',
      ),
      `<figure class="lecture-scaling-slide">${mosPlot('lecture16-constant-field-scaling.png', 'Original Lecture 16 table of constant-field scaling assumptions and their device and circuit consequences')}<figcaption>Lecture 16 slide 6 · The slide’s κ is k in (276)–(277).</figcaption></figure>`,
      scalingFactors([
        ['scaleN', 'Body doping', String.raw`ak`],
        ['scaleArea', 'WL', String.raw`k^{-2}`],
        ['scaleDensity', 'Device density', String.raw`k^2`],
        ['scaleCox', 'Cox′', String.raw`k`],
        ['scaleC', 'Total C', String.raw`k^{-1}`],
        ['scaleQsheet', '|Qinv′|', String.raw`a`],
        ['scaleQtotal', 'Total Q', String.raw`a/k^2`],
        ['scaleI', 'Drive current', String.raw`a^2/k`],
        ['scaleR', 'On-resistance', String.raw`a^{-1}`],
      ]),
      note(
        'Assume similar devices, fixed mobility and permittivity, and long-channel operation. As dimensions shrink, capacitance per area rises and total capacitance falls.',
      ),
      eq(
        'scaleW',
        String.raw`W_{dep}\propto\sqrt{\frac{V}{N}}\quad\Rightarrow\quad\frac{W_{dep,new}}{W_{dep,old}}=\sqrt{\frac{a/k}{ak}}=\frac1k`,
        'Depletion widths must shrink with channel length to preserve electrostatic control. This motivates Nnew/Nold = ak.',
        true,
      ),
      topic('Short- and long-channel output curves', 'Lecture 16 slide 15 · compare the knee and plateau spacing'),
      lectureFigure('lecture16-short-long-channel-output.png', 'Measured short and long-channel NMOS output families comparing linear and quadratic saturation-current scaling', 'Short channels reach saturation sooner. Compare the spacing as VGS increases. Equations (300)–(303), p. 12.', 254),
    ].join(''),
    right: [
      topic('Delay, energy and power', 'L16 p4–8 · switching estimates, not static leakage power'),
      eq(
        'delay',
        String.raw`t_d\propto\frac{C_{load}V_{DD}}{I_{eff}}`,
        'Switching delay is the time needed to move capacitor charge using the available drive current.',
      ),
      eq(
        'switchEnergy',
        String.raw`E_{switch}\propto CV_{DD}^2`,
        'Charging energy scale; exact factors depend on whether stored energy or supply energy per transition is being counted.',
      ),
      eq(
        'dynamicPower',
        String.raw`P_{dyn}\approx\alpha_{sw}CV_{DD}^2f`,
        'αsw is switching activity, not the field-scaling factor a. At a proportionally scaled operating frequency this agrees with the VI scaling below.',
      ),
      scalingFactors([
        ['scaleDelay', 'Delay', String.raw`(ak)^{-1}`],
        ['scaleFrequency', 'Speed', String.raw`ak`],
        ['scaleEnergy', 'Energy per switch', String.raw`a^2/k^3`],
        [
          'scalePower',
          'Power per function at scaled speed',
          String.raw`a^3/k^2`,
        ],
        ['scalePowerDensity', 'Power density', String.raw`a^3`],
      ]),
      note(
        'Constant-field scaling improves speed at fixed power density. Generalized scaling raises field and power density. Velocity saturation can invalidate square-law scaling.',
      ),
      topic('Why actual voltage scaling is limited', 'L15 p18–19; L16 p7–8'),
      eq(
        'thresholdLeakTradeoff',
        String.raw`\frac{I_{off,new}}{I_{off,old}}\approx10^{-\Delta V_{TN}/S}\quad(\text{same gate/drain bias})`,
        'Lowering NMOS threshold by S increases off-current tenfold. PMOS uses the change in threshold magnitude. S must use the same voltage units.',
      ),
      note(
        'Leakage limits threshold and supply-voltage scaling. Shrinking geometry faster than supply voltage raises field, stress and power density.',
      ),
      `<figure class="effective-oxide-slide">${mosPlot('lecture13-effective-oxide-capacitance.png', 'Effective oxide capacitance slide with measured and modeled MOS C–V curves, including polysilicon depletion and finite carrier-layer thickness')}<figcaption>Lecture 13 slide 29 · Poly-depletion equations (237)–(239), p. 8.</figcaption></figure>`,
      topic('Practice final: equation finder', 'Winter 2024 example'),
      note(
        'Q1: scaling (276)–(295), diode (117)–(119), LED (186), swing (262), shifts (236), (305).<br>Q2: (243), (253)–(255). Q3: (298)–(303).<br>Q4: (213), (219), (251), (253)–(255).<br>Q5: (309), p. 5. Q6: (310)–(311), p. 8. Q7: (312), p. 9.',
      ),
    ].join(''),
  },
  {
    title: 'Lecture 16 · Velocity saturation and short-channel effects',
    left: [
      topic(
        'Lateral field and carrier speed',
        'L16 p9–16 · distinguish vertical-field mobility from lateral transport',
      ),
      eq(
        'lateralField',
        String.raw`\mathcal E_{lat}\sim\frac{V_{DS}}L,\qquad v\approx\mu_{eff}\mathcal E_{lat}\quad(\text{low field})`,
        'ℰlat is the field along the channel, v is drift speed, and μeff is effective mobility. A shorter L gives a stronger lateral field at the same VDS.',
        true,
      ),
      eq(
        'esat',
        String.raw`\mathcal E_{sat}=\frac{2v_{sat}}{\mu_{eff}}`,
        'ℰsat is the field scale for velocity saturation. Drift-speed limits: vsat,n = 8×10⁶ cm/s and vsat,p ≈ 6×10⁶ cm/s. Use L in cm with ℰsat in V/cm.',
      ),
      eq(
        'velocityLaw',
        String.raw`v\simeq\begin{cases}\dfrac{\mu_{eff}\mathcal E}{1+\mathcal E/\mathcal E_{sat}}&\mathcal E<\mathcal E_{sat}\\v_{sat}&\mathcal E\ge\mathcal E_{sat}\end{cases}`,
        'This piecewise law joins at v = vsat because Esat = 2vsat/μ. Do not mix Esat definitions from different empirical models.',
      ),
      eq(
        'velocityVds',
        String.raw`\begin{aligned}n:\ V_{DS,sat}&=\left[\frac m{V_{GS}-V_{TN}}+\frac1{\mathcal E_{sat,n}L}\right]^{-1}\\p:\ V_{SD,sat}&=\left[\frac m{V_{SG}-|V_{TP}|}+\frac1{\mathcal E_{sat,p}L}\right]^{-1}\end{aligned}`,
        'Combines pinch-off and velocity-saturation voltage scales. Use m from the Lecture 15 supplement.',
        true,
      ),
      eq(
        'velocityLinear',
        String.raw`\begin{aligned}n:\ I_{D,lin}&=\frac{\beta_n[V_{ov,n}V_{DS}-mV_{DS}^2/2]}{1+V_{DS}/(\mathcal E_{sat,n}L)}\\p:\ |I_{D,lin}|&=\frac{\beta_p[V_{ov,p}V_{SD}-mV_{SD}^2/2]}{1+V_{SD}/(\mathcal E_{sat,p}L)}\end{aligned}`,
        'Below the knee. Vov,n = VGS − VTN and Vov,p = VSG − |VTP|. Use βn,p from (243).',
        true,
      ),
      eq(
        'velocityCurrent',
        String.raw`\begin{aligned}n:\ I_{D,sat}&\approx\frac{\beta_nV_{ov,n}^2}{2m[1+V_{ov,n}/(m\mathcal E_{sat,n}L)]}\\p:\ |I_{D,sat}|&\approx\frac{\beta_pV_{ov,p}^2}{2m[1+V_{ov,p}/(m\mathcal E_{sat,p}L)]}\end{aligned}`,
        'Saturation-current approximation. Use the knee in (300) to select the region.',
        true,
      ),
      eq(
        'velocityLimit',
        String.raw`\begin{aligned}n:\ I_{D,sat}&\approx WC_{oxe}'v_{sat,n}(V_{GS}-V_{TN})\\p:\ |I_{D,sat}|&\approx WC_{oxe}'v_{sat,p}(V_{SG}-|V_{TP}|)\end{aligned}`,
        'Strong velocity-saturation limit: linear in overdrive and approximately independent of L, unlike long-channel square law.',
        true,
      ),
      topic('Velocity overshoot', 'L16 p16 · beyond a local steady-state velocity model'),
      note(
        'When L approaches a mean free path, carriers cross with few scattering events. In velocity overshoot or quasi-ballistic transport, their average speed can exceed bulk vsat and local drift models lose accuracy.',
      ),
      note(
        'Pinch-off depletes the drain end, channel length modulation shortens the conducting channel, and velocity saturation limits speed. DIBL lowers the source barrier. Punchthrough creates a deep leakage path.',
      ),
      topic(
        'MOSFET trends: velocity saturation',
        'Example final Q3 · use (300) for voltage and (302) for current',
      ),
      trendTable(
        ['Increase', 'Knee voltage', 'Plateau current'],
        [
          ['Oxide thickness Toxe', '↓ (m rises)', '↓ (Coxe′ falls)'],
          ['Width W', 'Same', '↑'],
          ['Length L', '↑', '↓, nearly flat in the limit'],
          ['Threshold magnitude', '↓', '↓'],
          ['Gate bias VGS or VSG', '↑', '↑'],
        ],
      ),
      note(
        'Hold mobility, WT and other inputs fixed. In limit (303), plateau current is nearly independent of L.',
      ),
    ].join(''),
    right: [
      topic(
        'Decide which saturation mechanism matters',
        'L16 p11–15 · same physical length can behave differently at different bias',
      ),
      eq(
        'channelCompare',
        String.raw`\mathcal E_{sat}L\ \gg\ \frac{V_{GS}-V_{TN}}m\quad\Rightarrow\quad\text{long-channel-like}`,
        'Pinch-off occurs before strong velocity saturation. Comparable or smaller Esat L means the speed limit matters. PMOS uses VSG−|VTP|.',
        true,
      ),
      note(
        'At fixed threshold and gate bias, decreasing Toxe reduces m and raises the pinch-off voltage scale. The stronger vertical field may lower μeff, raising Esat as well. Decreasing gate overdrive lowers the drain voltage needed for saturation. Re-evaluate mobility if the problem requires it.',
      ),
      topic(
        'Threshold roll-off, DIBL and punchthrough',
        'L16 p17–21 · electrostatic effects, not the carrier speed limit',
      ),
      eq(
        'dibldef',
        String.raw`\eta_{DIBL}=-\frac{\Delta V_{TN}}{\Delta V_{DS}},\qquad\Delta V_{TN}\approx-\eta_{DIBL}\Delta V_{DS}`,
        'Positive η means drain voltage lowers NMOS threshold. Units are V/V, often reported in mV/V. More drain bias lowers the source injection barrier.',
        true,
      ),
      eq(
        'diblLeak',
        String.raw`\frac{I_{off,2}}{I_{off,1}}\approx\exp\!\left(\frac{\eta_{DIBL}\Delta V_{DS}}{mV_{thermal}}\right)=10^{\eta_{DIBL}\Delta V_{DS}/S}`,
        'Approximate leakage increase from the DIBL threshold shift when the reverse-drain current factor is already near saturation.',
        true,
      ),
      retire('chargeShare', 'punchthrough'),
      lectureFigure('lecture16-dibl-transfer.png', 'Long and short-channel source barriers alongside a semilog plot of drain current versus gate voltage at two drain biases', 'Lecture 16 slide 20 · Higher VDS lowers the source barrier and shifts the transfer curve left.', 257),
      note('Charge sharing lowers threshold as L shrinks. Punchthrough occurs when source and drain depletion regions meet below the gate.'),
      longChannelTrends,
    ].join(''),
  },
];

// Keep established exam equation numbers while placing formulas with their topics.
const topicalAdditions = [
  [
    5,
    '(138)',
    eq(
      'examBreakdown',
      String.raw`V_{R,\mathrm{BR}}=\frac{\varepsilon_{Si}\mathcal E_{\mathrm{crit}}^2}{2q}\left(\frac1{N_A}+\frac1{N_D}\right)-V_{bi}`,
      'Q5: reverse breakdown magnitude. Use (92) for Vbi and (96), (107) for W and C.',
      true,
      'diodes',
    ),
  ],
  [
    8,
    ref('15i'),
    eq(
      'examTrapCharge',
      String.raw`E_{IT}=E_{IT,FB}-q\psi_s,\quad Q_{it}'=qN_{it}[1-f(E_{IT})]`,
      'Interface traps (L13 p20, Q6). For n-body depletion ψs &lt; 0, so EIT rises. Use (7) to find occupancy. Donor traps are neutral when filled and positive when empty.',
      true,
      'mos',
    ) +
      eq(
        'examTrapCv',
        String.raw`V_G=V_{FB,0}+\psi_s-\frac{Q_s'+Q_{it}'}{C_{ox}'},\quad\Delta V_G\big|_{\psi_s}=-\frac{Q_{it}'}{C_{ox}'}`,
        'High-frequency C–V: trap charge is fixed during the AC probe but can change with DC bias. Shift the ideal curve left where donor traps are positively charged.',
        true,
        'mos',
      ) +
      `<figure>${mosPlot('lecture13-interface-trap-charge.png', 'Interface trap charge slide showing C–V stretch-out and donor-like trap occupancy at three gate biases')}<figcaption>Lecture 13 slide 20 · Donor-like traps on n-type silicon.</figcaption></figure>`,
  ],
  [
    9,
    '(245)',
    eq(
      'examDrainGateBattery',
      String.raw`V_{GS}=V_G,\quad V_{DS}=V_G-V_B,\quad V_{B,\mathrm{knee}}=V_{TN}\ (m=1)`,
      'Q7: source grounded and battery positive at gate. Check cutoff first, then use (240)–(241) to select triode or saturation.',
      true,
    ),
  ],
  [
    2,
    '(36)',
    eq(
      'thermalSpeed',
      String.raw`v_{\mathrm{th,rms}}=\sqrt{\frac{3k_BT}{m^*}}`,
      'L3 p25: thermal RMS speed. Use the electron or hole effective mass in SI units.',
      true,
      'transport',
    ),
  ],
  [
    8,
    ref('15g'),
    eq(
      'quasiStaticCv',
      String.raw`C=\frac{I_G}{dV_G/dt}`,
      'L13 p8: quasi-static C–V from the gate current during a slow voltage ramp.',
      true,
      'mos',
    ),
  ],
  [
    8,
    ref('15i'),
    eq(
      'oxideChargeEffects',
      String.raw`\begin{aligned}\Delta V_{FB}&=-Q_F'/C_{ox}',\quad |Q_M'|=C_{ox}'|\Delta V_{FB}|\\\Delta V_{th}&=-\frac{1}{\varepsilon_{ox}}\int_0^{T_{ox}}x\,\rho_{ox}(x)\,dx\end{aligned}`,
      'L13 p15–19: fixed interface charge, mobile-charge stress shift, and distributed oxide charge. x starts at the gate.',
      true,
      'mos',
    ),
  ],
  [
    11,
    '(287)',
    retire('bjtGain', 'bjtTerminal'),
  ],
  [
    7,
    ref('22o'),
    eq(
      'mosSurfacePotentialFromGate',
      String.raw`\psi_s=\frac{qN_A\varepsilon_{Si}}{2(C_{ox}')^2}\left[\sqrt{1+\frac{2(C_{ox}')^2(V_G-V_{FB})}{qN_A\varepsilon_{Si}}}-1\right]^2`,
      `L12 p20. P-type depletion: VFB < VG < Vth. Surface potential at threshold: ${ref('23b')}.`,
      true,
      'mos',
    ),
  ],
  [
    7,
    ref('22c'),
    eq(
      'mosDepletionWidthFromGate',
      String.raw`W=\frac{\varepsilon_{Si}}{C_{ox}'}\left[\sqrt{1+\frac{2(C_{ox}')^2(V_G-V_{FB})}{qN_A\varepsilon_{Si}}}-1\right]`,
      `L12 p20. P-type depletion: VFB < VG < Vth. Maximum width: ${ref('23e')}.`,
      true,
      'mos',
    ),
  ],
  [
    8,
    ref('15j'),
    eq(
      'polyGateVoltage',
      String.raw`\begin{aligned}V_{poly}&=qN_{poly}W_{poly}^2/(2\varepsilon_{Si})\\V_{th}&=V_{FB}+2\phi_F+V_{ox}+V_{poly}\end{aligned}`,
      `L13 p25–26, (b)–(c). For n⁺ poly use ΦM ≈ χ in ${ref('21d')}. Find φF with ${ref('23a')}. Slide 29 on p. 11.`,
      true,
      'mos',
    ),
  ],
  [
    9,
    '(252)',
    `<div class="mosfet-region-boundaries">${topic('MOSFET operating-region boundaries', 'Long-channel NMOS and enhancement PMOS')}${eq(
      'mosfetRegionBoundaries',
      String.raw`\begin{array}{lcc}
\text{Region} & \text{NMOS} & \text{PMOS}\\
\text{Cutoff} & V_{GS}\le V_{TN} & V_{SG}\le |V_{TP}|\\
\text{Triode} & V_{DS}<(V_{GS}-V_{TN})/m & V_{SD}<(V_{SG}-|V_{TP}|)/m\\
\text{Saturation} & V_{DS}\ge(V_{GS}-V_{TN})/m & V_{SD}\ge(V_{SG}-|V_{TP}|)/m
\end{array}`,
      'Check cutoff first. Use nonnegative VDS or VSD. Set m = 1 for the simplest model.',
      true,
    )}</div>`,
  ],
];

const outputCurveShortcuts = '<div class="output-shortcuts">' + topic('Output-curve shortcuts', 'Long-channel square law · Vsat = knee voltage · Isat = plateau current') + eq(
  'outputCurveShortcuts',
  String.raw`\begin{aligned}
V_T&=V_{GS}-mV_{sat},\quad m=V_{ov}/V_{sat}\\
r&=\tfrac{V_{sat,2}}{V_{sat,1}}=\sqrt{I_{sat,2}/I_{sat,1}},\quad V_T=\tfrac{rV_{GS,1}-V_{GS,2}}{r-1}\\
a&=V_{ov,new}/V_{ov,old}:\quad V_{sat}\to aV_{sat},\quad I_{sat}\to a^2 I_{sat}\\
I_D/I_{sat}&=2x-x^2,\quad x=V_{DS}/V_{sat}\quad(0\le x\le 1)\\
I_D(V_{sat}/2)&=\tfrac34 I_{sat},\quad\mu_{eff}=\tfrac{2mI_{sat}}{C_{oxe}'(W/L)V_{ov}^2}
\end{aligned}`,
  'Vov = VGS − VT. Knee ratios require fixed m. Plateau ratios also require fixed mobility. Sketch triode using the half-knee point.',
  true,
) + '</div>';
const sourceHtml = readFileSync(template, 'utf8');
const activeCount = number - retired.size;
if (highlightedFinalEquations.size * 2 > activeCount)
  throw Error('Yellow highlights may cover at most half of the final sheet equations.');
for (const highlighted of highlightedFinalEquations) {
  if (!usedFinalEquations.has(highlighted)) throw Error(`Highlighted equation (${highlighted}) lacks a usage record.`);
}
const head = sourceHtml.slice(0, sourceHtml.indexOf('</head>'));
const legend = sourceHtml.match(/<div class="category-key">[\s\S]*?<\/div>/)?.[0];
if (!legend) throw Error('Missing shared color legend.');
const css = `<style>.page.eight.final-supp header{height:.62in;margin-bottom:.13in}.page.eight.final-supp .topic{margin:5px 0 3px;padding-bottom:3px}.page.eight.final-supp .topic strong{font-size:10pt}.page.eight.final-supp .topic span{font-size:7pt}.page.eight.final-supp .formula{margin:5px 0 7px}.page.eight.final-supp .formula .math{font-size:10.5pt;line-height:1.2}.page.eight.final-supp .formula.compact .math{font-size:9.2pt;line-height:1.15}.page.eight.final-supp .formula .purpose{font-size:8pt;line-height:1.2}.page.eight.final-supp .note{font-size:8pt;line-height:1.3;margin:6px 0}.scaling-table{width:100%;border-collapse:collapse;font-size:9pt;margin:7px 0}.scaling-table th,.scaling-table td{border:1px solid #d1dee5;padding:7px 5px}.scaling-table th{background:#eaf1f7;text-align:left}.scaling-table td:not(:first-child){text-align:center}.scaling-table .katex{font-size:1.08em}.final-supp footer{font-size:6.8pt}</style>`;
const chrome = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const python =
  process.env.PYTHON ||
  resolve(
    process.env.USERPROFILE ?? '',
    '.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe',
  );
const pdfs = [];
const finalPages = [];
const order = new Map();
const equationPages = new Map();
for (let pageNo = 1; pageNo <= 12; pageNo++) {
  const page = pages[pageNo - 9] ?? { title: '', left: '', right: '' };
  const markup = `<section class="page eight final-supp"><header><h1>ECE 121B &nbsp; Final exam formula reference</h1><div class="meta"><strong>${pageNo} / 12 &nbsp; ${page.title}</strong></div><div class="route">${legend}</div></header><div class="columns"><div class="column">${page.left}</div><div class="column">${page.right}</div></div><footer><span>Final exam reference · read left column, then right</span><span>${pageNo}/12</span></footer></section>`;
  const html = resolve(temp, `ece121b-final-page-${pageNo}.html`),
    pdf = resolve(temp, `ece121b-final-page-${pageNo}.pdf`);
  const pageCss =
    pageNo === 9
      ? '<style>.page.final-supp .column .formula{margin:3px 0 1px}.page.final-supp .column:nth-child(2){zoom:.91}.mosfet-region-boundaries{border-left:2px solid #355a85;background:#edf3fa;padding:2px 5px;margin:4px 0;break-inside:avoid}.page.final-supp .mosfet-region-boundaries .topic{margin:0 0 2px}.page.final-supp .mosfet-region-boundaries .formula.compact .math{font-size:8pt}</style>'
      : pageNo === 11
        ? '<style>.page.final-supp .column:first-child .formula{margin-bottom:2px}.scaling-factors{font-size:7.5pt;line-height:1.32;margin:5px 0}.scaling-factor{white-space:nowrap}.effective-oxide-slide,.lecture-scaling-slide{margin:3px 0 0}.effective-oxide-slide img,.lecture-scaling-slide img{display:block;width:91%;margin:0 auto}.lecture-scaling-slide img{width:100%}.effective-oxide-slide figcaption,.lecture-scaling-slide figcaption{font-size:7pt}</style>'
        : '';
  let unstyled =
    pageNo <= 8
      ? readFileSync(resolve(temp, `ece121b-eight-page-${pageNo}.html`), 'utf8')
          .replace(/(<span class="eq-number">(\(\d+\))<\/span>)([^<]*)/g, (match, label, code) =>
            mosCrossReferences.has(code) ? label + mosCrossReferences.get(code) : match,
          )
          .replace(
            /<div class="math">(?:(?!<\/div>)[\s\S])*<\/div>(<div class="purpose"><span class="eq-number">(\(\d+\))<\/span>)[^<]*/g,
            (match, label, code) =>
              squareLawReferences.has(code) ? label + squareLawReferences.get(code) : match,
          )
      : `${head}${css}${pageCss}${lectureFigureCss}</head><body>${markup}</body></html>`;
  for (const [pageOfAddition, after, addition] of topicalAdditions) {
    if (pageOfAddition !== pageNo || !addition) continue;
    const anchor = new RegExp(
      `<span class="eq-number">\\(${after.slice(1, -1)}\\)</span>[^<]*</div></div>`,
    );
    if (!anchor.test(unstyled)) throw Error(`Missing insertion point ${after} on page ${pageNo}`);
    unstyled = unstyled.replace(anchor, (label) => label + addition);
  }
  if (pageNo === 3) unstyled = addSchottkyLectureDiagrams(unstyled);
  if (pageNo === 4) unstyled = addSchottkyCvSteps(unstyled);
  if (pageNo === 5) unstyled = addPnStepProfiles(unstyled);
  if (pageNo === 6) unstyled = unstyled.replace(
    /<div class="flow-unit "><div data-category="storage" class="topic"><strong>PN junction as temperature sensor · continued<\/strong>[\s\S]*?<span class="eq-number">\(166\)<\/span>[^<]*<\/div><\/div><\/div>/,
    '',
  );
  if (pageNo === 7) unstyled = addMosLecturePlots(unstyled);
  if (pageNo === 8) unstyled = fitMosTrapSlide(unstyled);
  if (pageNo === 10) {
    const swingHeading = '<div class="topic" data-category="mosfet"><strong>Read subthreshold swing';
    if (!unstyled.includes(swingHeading)) throw Error('Missing output-curve shortcut insertion point.');
    unstyled = unstyled.replace(swingHeading, () => outputCurveShortcuts + swingHeading).replace(
      '</head>',
      '<style>.page.final-supp .output-shortcuts .formula.compact .math{font-size:8.15pt}.page.final-supp .column:nth-child(2) .formula{margin:3px 0 4px}</style></head>',
    );
  }
  if (pageNo === 12) unstyled = unstyled.replace(
    '</head>',
    `${trendCss}<style>.page.final-supp .column:first-child{zoom:.93}.page.final-supp .column:first-child .formula{margin:3px 0}</style></head>`,
  );
  for (const match of unstyled.matchAll(/class="eq-number">\((\d+)\)/g)) {
    const previous = Number(match[1]);
    if (order.has(previous)) throw Error(`Duplicate final equation (${previous}).`);
    order.set(previous, order.size + 1);
    equationPages.set(previous, pageNo);
  }
  finalPages.push({ html, pdf, pageNo, unstyled });
}
if (order.size !== activeCount || [...order.keys()].some((id) => id < 1 || id > number || retired.has(id)))
  throw Error('Final equation references must be complete and unique.');
for (const used of usedFinalEquations) {
  if (!order.has(used)) throw Error(`Unknown reviewed equation (${used}).`);
}
for (const { html, pdf, pageNo, unstyled } of finalPages) {
  writeFileSync(html, styleFinalHtml(unstyled, pageNo, activeCount, order));
  const result = spawnSync(
    chrome,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--disable-extensions',
      '--no-pdf-header-footer',
      `--user-data-dir=${resolve(temp, 'chrome-final-' + pageNo)}`,
      `--print-to-pdf=${pdf}`,
      pathToFileURL(html).href,
    ],
    { encoding: 'utf8', timeout: 60000 },
  );
  if (result.status !== 0)
    throw Error('Failed to render final page ' + pageNo + ': ' + result.stderr);
  pdfs.push(pdf);
}
const target = resolve(output, 'ece121b-twelve-page-cheat-sheet.pdf');
const merge = spawnSync(
  python,
  [
    '-c',
    'from pypdf import PdfWriter; import sys; w=PdfWriter(); [w.append(p) for p in sys.argv[2:]]; w.write(sys.argv[1])',
    target,
    ...pdfs,
  ],
  { encoding: 'utf8', timeout: 60000 },
);
if (merge.status !== 0) throw Error(merge.stderr);
const task = getDocument({ data: new Uint8Array(readFileSync(target)), verbosity: 0 });
try {
  if ((await task.promise).numPages !== 12)
    throw Error('Final sheet must have exactly twelve pages.');
} finally {
  await task.destroy();
}
writeFileSync(
  resolve(temp, 'final-equation-map.json'),
  JSON.stringify(Object.fromEntries([...codes].map(([key, id]) => [key, order.get(id)])), null, 2),
);
writeFileSync(
  resolve(output, 'ece121b-final-equation-crosswalk.csv'),
  'Previous equation,Current equation,Page,Stable ID\n' +
    [...order].sort(([a], [b]) => a - b).map(([id, current]) => `${id > 320 ? '' : id},${current},${equationPages.get(id)},${id}`).join('\n') + '\n',
);
copyFileSync(target, resolve(publicDir, 'ece121b-twelve-page-cheat-sheet.pdf'));
console.log(
  `Built twelve-page final sheet with ${usedFinalEquations.size} starred entries; archived eight-page PDF unchanged; equations (1)–(${activeCount}).`,
);
