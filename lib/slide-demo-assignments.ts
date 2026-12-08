import type { ExperimentSlug } from './experiments';

// One-based PDF pages, checked against the supplied lecture decks.
// The first page in each group is the destination when its demo is selected.
export const lectureAssociations: Record<string, Partial<Record<ExperimentSlug, number[]>>> = {
  'lecture-1': {},
  'lecture-2': {
    'intrinsic-carriers': [7, 8, 4],
    'band-formation': [10, 9, 11],
    'electron-hole-motion': [12],
    'electrostatic-potential': [13],
    'material-band-comparison': [16],
    'carrier-temperature-regions': [26],
    'doping-carriers': [17, 18, 19, 21, 22, 23, 24, 25, 27],
    'thermal-equilibrium': [29, 28],
    'boltzmann-approximation': [30, 31, 32],
  },
  'lecture-3': {
    'boltzmann-approximation': [5],
    'hole-distribution': [6, 4, 7, 8, 9],
    'intrinsic-carriers': [10, 11, 12],
    'doping-carriers': [18, 14, 15, 16],
    'degenerate-doping': [17, 20],
    'thermal-drift': [25, 23, 24],
    'drift-diffusion': [26, 27],
    'velocity-saturation': [28],
    'momentum-collisions': [29, 30, 31, 32],
    'matthiessen-rule': [35],
    'screening-effect': [36],
    'conductivity-resistivity': [39],
  },
  'lecture-4': {
    'phonon-scattering': [4],
    'impurity-scattering': [5],
    'matthiessen-rule': [6, 8],
    'screening-effect': [7],
    'drift-diffusion': [18, 9, 16, 17, 19, 20, 21, 24],
    'conductivity-resistivity': [10],
    'einstein-relation': [22, 23],
    'generation-processes': [26, 25],
    'recombination-processes': [27],
    'direct-indirect-bandgap': [28],
  },
  'lecture-5': {
    continuity: [12, 11, 13, 14, 16, 20],
    'minority-diffusion': [17, 6, 18, 19],
    'quasi-fermi': [21, 8, 9, 10, 22, 23],
    schottky: [29, 26, 27, 28, 31, 32, 33, 37, 38, 40],
    'schottky-bias': [39, 30],
  },
  'lecture-6': {
    schottky: [4, 5, 6],
    'schottky-bias': [7, 8],
    capacitance: [11, 9, 10],
    doping: [13, 12, 14],
    'built-in-potential': [17],
    'degenerate-junctions': [18, 27],
    'pn-depletion': [20, 15, 16, 19, 21, 22, 23, 24, 25, 26, 28, 29, 30],
  },
  'lecture-7': {
    'ideal-diode': [17, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 16, 18, 19, 20, 21],
    'minority-diffusion': [14, 15],
  },
  'lecture-8': {
    'pn-depletion': [5],
    'high-level-injection': [15],
    'avalanche-breakdown': [7, 4, 6, 9, 10, 17],
    'zener-breakdown': [8],
  },
  'lecture-9': {
    'minority-charge-storage': [4, 9],
    'long-base-charge-control': [6, 5, 7],
    'small-signal-diode': [8],
    'diode-capacitances': [10, 11, 12],
    'cv-doping-from-data': [13, 14],
    'diode-turnoff': [17, 16, 18, 19, 20],
  },
  'lecture-10': {
    'diode-temperature-sensor': [7],
    'varactor-diode': [8],
    'solar-cell-ocv': [11],
    'solar-cell-structure': [12],
    'led-structure': [14],
  },
  'lecture-11': {
    'mos-band-diagrams': [9, 5, 6, 7, 8, 10, 11, 12, 13],
  },
  'lecture-12': {
    'mos-charge-cv': [6, 7, 9, 11, 12, 15, 17, 18, 19, 21, 22, 23, 24, 25, 26, 27, 28, 29],
    'mos-surface-width': [20],
  },
  'lecture-13': {
    'mos-charge-cv': [7, 4, 5, 6, 8, 12, 13],
    'mos-deep-depletion': [9, 11],
    'mos-band-diagrams': [10],
    'mos-oxide-charge': [17, 14, 15, 16, 18, 19, 21],
    'mos-interface-traps': [20],
    'mos-gate-stack': [24, 22, 23, 25, 26, 27, 28, 29],
  },
  'lecture-14': {
    'mos-band-diagrams': [5],
    'mosfet-pinch-off': [13, 14],
    'channel-length-modulation': [15],
  },
  'lecture-15': {
    'mosfet-threshold-extraction': [12],
    'mosfet-pinch-off': [7, 6, 13, 14, 15],
  },
  'lecture-16': {
    'velocity-saturation': [9, 10, 11, 12, 13, 14],
    'channel-length-modulation': [15],
  },
  'lecture-bjt': {
    'pn-depletion': [12, 13],
    'minority-diffusion': [20, 21, 22, 23, 26],
  },
};

type SlideRef = readonly [lectureId: string, page: number];

// Repeated teaching pages across lecture PDFs share their demo assignment.
export const duplicateSlideGroups: readonly (readonly SlideRef[])[] = [
  [
    ['lecture-1', 23],
    ['lecture-2', 5],
  ],
  [
    ['lecture-1', 24],
    ['lecture-2', 6],
  ],
  [
    ['lecture-1', 25],
    ['lecture-2', 7],
  ],
  [
    ['lecture-1', 26],
    ['lecture-2', 8],
  ],
  [
    ['lecture-1', 27],
    ['lecture-2', 4],
  ],
  [
    ['lecture-2', 15],
    ['lecture-3', 4],
  ],
  [
    ['lecture-2', 32],
    ['lecture-3', 5],
  ],
  [
    ['lecture-3', 33],
    ['lecture-4', 4],
  ],
  [
    ['lecture-3', 34],
    ['lecture-4', 5],
  ],
  [
    ['lecture-3', 35],
    ['lecture-4', 6],
  ],
  [
    ['lecture-3', 36],
    ['lecture-4', 7],
  ],
  [
    ['lecture-3', 37],
    ['lecture-4', 8],
  ],
  [
    ['lecture-3', 38],
    ['lecture-4', 9],
  ],
  [
    ['lecture-3', 39],
    ['lecture-4', 10],
  ],
  [
    ['lecture-3', 40],
    ['lecture-4', 11],
  ],
  [
    ['lecture-3', 41],
    ['lecture-4', 12],
  ],
  [
    ['lecture-3', 42],
    ['lecture-4', 13],
  ],
  [
    ['lecture-3', 43],
    ['lecture-4', 14],
  ],
  [
    ['lecture-3', 44],
    ['lecture-4', 15],
  ],
  [
    ['lecture-3', 48],
    ['lecture-4', 31],
  ],
  [
    ['lecture-4', 30],
    ['lecture-5', 4],
  ],
  [
    ['lecture-5', 34],
    ['lecture-6', 4],
  ],
  [
    ['lecture-5', 35],
    ['lecture-6', 5],
  ],
  [
    ['lecture-5', 36],
    ['lecture-6', 6],
  ],
];

for (const group of duplicateSlideGroups) {
  const demos = new Set<ExperimentSlug>();
  for (const [lecture, page] of group) {
    for (const [slug, pages] of Object.entries(lectureAssociations[lecture] ?? {})) {
      if (pages?.includes(page)) demos.add(slug as ExperimentSlug);
    }
  }
  if (demos.size > 1)
    throw new Error(`Conflicting demos for duplicate slides: ${JSON.stringify(group)}`);
  const [demo] = demos;
  if (!demo) continue;
  for (const [lecture, page] of group) {
    const pages = ((lectureAssociations[lecture] ??= {})[demo] ??= []);
    if (!pages.includes(page)) pages.push(page);
  }
}

export const slideDemoAssignments: Record<string, Partial<Record<number, ExperimentSlug>>> = {};
export const lectureDemos: Record<string, ExperimentSlug[]> = {};
for (const [lecture, associations] of Object.entries(lectureAssociations)) {
  lectureDemos[lecture] = Object.keys(associations) as ExperimentSlug[];
  slideDemoAssignments[lecture] = {};
  for (const [slug, pages] of Object.entries(associations)) {
    for (const page of pages) slideDemoAssignments[lecture][page] = slug as ExperimentSlug;
  }
}

export function demoForSlide(lectureId: string, slide: number): ExperimentSlug | undefined {
  if (!Number.isInteger(slide) || slide < 1) return undefined;
  return slideDemoAssignments[lectureId]?.[slide];
}

export function slideForDemo(lectureId: string, slug: ExperimentSlug): number | undefined {
  return lectureAssociations[lectureId]?.[slug]?.[0];
}

export type MosInitial = { substrate: 'p' | 'n'; gate: number; flat: number };

export function mosInitialForSlide(lectureId: string, slide: number): MosInitial {
  if (lectureId === 'lecture-11') {
    if (slide === 13) return { substrate: 'n', gate: -0.65, flat: 0 };
    if (slide === 5) return { substrate: 'p', gate: 0, flat: 0 };
    if (slide === 10) return { substrate: 'p', gate: 0.4, flat: 0.4 };
    if (slide === 12) return { substrate: 'p', gate: 0.65, flat: 0 };
  }
  if (lectureId === 'lecture-14') return { substrate: 'p', gate: 0.65, flat: 0 };
  if (lectureId === 'lecture-13' && slide === 10) return { substrate: 'n', gate: -0.65, flat: 0 };
  return { substrate: 'p', gate: 0, flat: 0.4 };
}
