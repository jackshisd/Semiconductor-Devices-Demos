const catalog = [
  {
    slug: 'matthiessen-rule',
    title: 'Matthiessen’s rule',
    subtitle: 'Combine phonon and impurity scattering rates and mobility limits',
    group: 'Carrier transport',
  },
  {
    slug: 'screening-effect',
    title: 'Screening effect',
    subtitle: 'See how mobile carriers weaken a dopant ion’s distant electric field',
    group: 'Carrier transport',
  },
  {
    slug: 'thermal-drift',
    title: 'Thermal motion and drift',
    subtitle: 'Compare random carrier motion with directed transport',
    group: 'Carrier transport',
  },
  {
    slug: 'velocity-saturation',
    title: 'Velocity saturation',
    subtitle: 'Watch carrier speeds reach their high-field limits',
    group: 'Carrier transport',
  },
  {
    slug: 'momentum-collisions',
    title: 'Momentum and mean free path',
    subtitle: 'Follow momentum gain, collisions and free-flight distance',
    group: 'Carrier transport',
  },
  {
    slug: 'phonon-scattering',
    title: 'Phonon scattering',
    subtitle: 'Watch vibrating lattice atoms interrupt electron motion',
    group: 'Carrier transport',
  },
  {
    slug: 'impurity-scattering',
    title: 'Ionized impurity scattering',
    subtitle: 'Watch charged dopants bend electron trajectories',
    group: 'Carrier transport',
  },
  {
    slug: 'electron-hole-motion',
    title: 'Electrons and holes carrying current',
    subtitle: 'Compare electron drift with the motion of a missing bond electron',
    group: 'Silicon fundamentals',
  },
  {
    slug: 'band-formation',
    title: 'From atoms to energy bands',
    subtitle: 'Watch discrete electron states build valence and conduction bands',
    group: 'Silicon fundamentals',
  },
  {
    slug: 'electrostatic-potential',
    title: 'Electrostatic potential and carrier drift',
    subtitle: 'Change voltage to tilt the bands and reverse electron and hole motion',
    group: 'Silicon fundamentals',
  },
  {
    slug: 'material-band-comparison',
    title: 'Insulator, silicon, and metal bands',
    subtitle: 'Compare moving carriers across large, small, and zero band gaps',
    group: 'Silicon fundamentals',
  },
  {
    slug: 'carrier-temperature-regions',
    title: 'Carrier concentration vs. temperature',
    subtitle: 'Watch donor freeze-out, the extrinsic plateau, and intrinsic rise',
    group: 'Silicon fundamentals',
  },
  {
    slug: 'doping-carriers',
    title: 'Donors, acceptors & carriers',
    subtitle: 'How doping changes electrons, holes, and charge neutrality',
    group: 'Silicon fundamentals',
  },
  {
    slug: 'thermal-equilibrium',
    title: 'Thermal equilibrium',
    subtitle: 'Sand on a vibrating table: motion continues while the distribution settles',
    group: 'Silicon fundamentals',
  },
  {
    slug: 'boltzmann-approximation',
    title: 'Boltzmann approximation',
    subtitle: 'Compare exact Fermi–Dirac probabilities with the Boltzmann tail',
    group: 'Silicon fundamentals',
  },
  {
    slug: 'intrinsic-carriers',
    title: 'Intrinsic carrier concentration',
    subtitle: 'How temperature changes the intrinsic carrier concentration in silicon',
    group: 'Silicon fundamentals',
  },
  {
    slug: 'doping',
    title: 'Doping profile',
    subtitle: 'Donors, acceptors, and the metallurgical junction',
    group: 'Doping & PN junctions',
  },
  {
    slug: 'pn-depletion',
    title: 'PN depletion',
    subtitle: 'Charge, electric field, and potential',
    group: 'Doping & PN junctions',
  },
  {
    slug: 'built-in-potential',
    title: 'Built-in potential',
    subtitle: 'Doping and equilibrium band bending',
    group: 'Doping & PN junctions',
  },
  {
    slug: 'drift-diffusion',
    title: 'Drift & diffusion',
    subtitle: 'Carrier current and the Einstein relation',
    group: 'Carrier transport',
  },
  {
    slug: 'conductivity-resistivity',
    title: 'Conductivity and resistivity',
    subtitle: 'Combine electron and hole drift contributions to current',
    group: 'Carrier transport',
  },
  {
    slug: 'einstein-relation',
    title: 'Einstein relation',
    subtitle: 'Connect diffusion, mobility, and current balance at equilibrium',
    group: 'Carrier transport',
  },
  {
    slug: 'generation-processes',
    title: 'Carrier generation processes',
    subtitle: 'Step through band-to-band, trap-assisted, and impact generation',
    group: 'Carrier transport',
  },
  {
    slug: 'recombination-processes',
    title: 'Carrier recombination processes',
    subtitle: 'Compare direct, trap-assisted, and Auger recombination',
    group: 'Carrier transport',
  },
  {
    slug: 'direct-indirect-bandgap',
    title: 'Direct and indirect band gaps',
    subtitle: 'See why indirect transitions need a phonon for momentum',
    group: 'Carrier transport',
  },
  {
    slug: 'minority-diffusion',
    title: 'Minority diffusion',
    subtitle: 'Recombination lifetime and diffusion length',
    group: 'Carrier transport',
  },
  {
    slug: 'continuity',
    title: 'Continuity equation',
    subtitle: 'Current divergence and carrier balance',
    group: 'Carrier transport',
  },
  {
    slug: 'ideal-diode',
    title: 'PN diode current',
    subtitle: 'Follow electron, hole, and total current density across a biased junction',
    group: 'Doping & PN junctions',
  },
  {
    slug: 'high-level-injection',
    title: 'High-level injection',
    subtitle: 'Watch the majority-carrier profile change under strong forward bias',
    group: 'Doping & PN junctions',
  },
  {
    slug: 'minority-charge-storage',
    title: 'Minority carriers under bias',
    subtitle: 'Compare actual and excess carrier profiles across a biased pn junction',
    group: 'Doping & PN junctions',
  },
  {
    slug: 'long-base-charge-control',
    title: 'Long-base charge control',
    subtitle: 'Fill and drain a beaker to derive stored-hole charge balance',
    group: 'Doping & PN junctions',
  },
  {
    slug: 'small-signal-diode',
    title: 'Small-signal diode model',
    subtitle: 'See the local diode resistance and parallel capacitor currents',
    group: 'Doping & PN junctions',
  },
  {
    slug: 'diode-capacitances',
    title: 'Depletion vs diffusion capacitance',
    subtitle: 'Compare charge stored in the junction and neutral regions',
    group: 'Doping & PN junctions',
  },
  {
    slug: 'cv-doping-from-data',
    title: 'Doping from C–V data',
    subtitle: 'Fit inverse-capacitance-squared measurements to extract junction doping',
    group: 'Doping & PN junctions',
  },
  {
    slug: 'diode-turnoff',
    title: 'Diode turn-off transient',
    subtitle: 'Watch stored charge, reverse current, and voltage during recovery',
    group: 'Doping & PN junctions',
  },
  {
    slug: 'diode-temperature-sensor',
    title: 'PN junction temperature sensor',
    subtitle: 'Read temperature from the forward voltage at constant current',
    group: 'Doping & PN junctions',
  },
  {
    slug: 'varactor-diode',
    title: 'Varactor diode',
    subtitle: 'Tune junction capacitance and LC frequency with reverse bias',
    group: 'Doping & PN junctions',
  },
  {
    slug: 'solar-cell-ocv',
    title: 'Solar-cell open-circuit voltage',
    subtitle: 'Balance photocurrent and diode current to find Voc and maximum power',
    group: 'Doping & PN junctions',
  },
  {
    slug: 'solar-cell-structure',
    title: 'Solar-cell structure',
    subtitle: 'Trace light and carrier collection through a silicon solar cell',
    group: 'Doping & PN junctions',
  },
  {
    slug: 'led-structure',
    title: 'LED band diagram',
    subtitle: 'Watch injection, recombination, and photon color change with band gap',
    group: 'Doping & PN junctions',
  },
  {
    slug: 'mos-band-diagrams',
    title: 'MOS capacitor band diagrams',
    subtitle: 'Compare p-type and n-type accumulation, depletion, inversion, and flat band',
    group: 'MOS capacitors',
  },
  {
    slug: 'mos-charge-cv',
    title: 'MOS charge density and C–V',
    subtitle:
      'Watch carriers respond as gate voltage and AC probe frequency shape the measured C–V curve',
    group: 'MOS capacitors',
  },
  {
    slug: 'mos-surface-width',
    title: 'MOS surface potential and depletion width',
    subtitle: 'See φs and W rise with gate voltage, then level off in inversion',
    group: 'MOS capacitors',
  },
  {
    slug: 'mos-deep-depletion',
    title: 'MOS deep depletion and carrier supply',
    subtitle: 'Watch a fast gate sweep widen depletion before inversion carriers recover',
    group: 'MOS capacitors',
  },
  {
    slug: 'mos-oxide-charge',
    title: 'MOS oxide charge and C–V shifts',
    subtitle: 'Separate fixed charge, mobile ions, interface traps, and threshold implants',
    group: 'MOS capacitors',
  },
  {
    slug: 'mos-interface-traps',
    title: 'MOS interface traps and C–V stretch-out',
    subtitle: 'Watch a donor-like trap fill or empty as the bands bend',
    group: 'MOS capacitors',
  },
  {
    slug: 'mos-gate-stack',
    title: 'Poly gate depletion and effective oxide thickness',
    subtitle: 'See gate depletion and inversion depth reduce effective capacitance',
    group: 'MOS capacitors',
  },
  {
    slug: 'mosfet-threshold-extraction',
    title: 'MOSFET threshold from an I–V curve',
    subtitle: 'Extrapolate a low-drain-bias transfer curve and measure the threshold offset',
    group: 'MOSFETs',
  },
  {
    slug: 'mosfet-pinch-off',
    title: 'MOSFET pinch-off',
    subtitle:
      'Sweep drain voltage through resistor operation, triode, pinch-off and channel shortening',
    group: 'MOSFETs',
  },
  {
    slug: 'channel-length-modulation',
    title: 'Channel-length modulation',
    subtitle: 'See a shorter channel raise drain current beyond pinch-off',
    group: 'MOSFETs',
  },
  {
    slug: 'avalanche-breakdown',
    title: 'Avalanche breakdown',
    subtitle: 'Inject an electron and watch impact ionization multiply carriers',
    group: 'Reverse breakdown',
  },
  {
    slug: 'zener-breakdown',
    title: 'Zener breakdown',
    subtitle: 'Explore interband quantum tunneling across a narrow junction',
    group: 'Reverse breakdown',
  },
  {
    slug: 'quasi-fermi',
    title: 'Fermi & quasi-Fermi levels',
    subtitle: 'Doping, injection, and energy levels',
    group: 'Carrier statistics',
  },
  {
    slug: 'hole-distribution',
    title: 'Electron & hole distributions',
    subtitle: 'Density of states × occupation = carrier spectra',
    group: 'Carrier statistics',
  },
  {
    slug: 'degenerate-doping',
    title: 'Degenerate doping',
    subtitle: 'Fermi level and carrier statistics',
    group: 'Carrier statistics',
  },
  {
    slug: 'degenerate-junctions',
    title: 'Degenerate junctions',
    subtitle: 'PN, P⁺N, and N⁺P contacts',
    group: 'Doping & PN junctions',
  },
  {
    slug: 'schottky',
    title: 'Schottky contact',
    subtitle: 'Metal–semiconductor barrier formation',
    group: 'Metal contacts',
  },
  {
    slug: 'schottky-bias',
    title: 'NiSi / Si bias cases',
    subtitle: 'Four contact and bias configurations',
    group: 'Metal contacts',
  },
  {
    slug: 'capacitance',
    title: 'C–V profiling',
    subtitle: 'Doping from depletion capacitance',
    group: 'Metal contacts',
  },
] as const;
const groupOrder: string[] = [
  'Silicon fundamentals',
  'Carrier statistics',
  'Carrier transport',
  'Metal contacts',
  'Doping & PN junctions',
  'MOS capacitors',
  'MOSFETs',
  'Reverse breakdown',
];
const fundamentalOrder: string[] = [
  'intrinsic-carriers',
  'band-formation',
  'electron-hole-motion',
  'electrostatic-potential',
  'material-band-comparison',
  'carrier-temperature-regions',
  'doping-carriers',
  'thermal-equilibrium',
  'boltzmann-approximation',
];
export const experiments = [...catalog].sort(
  (a, b) =>
    groupOrder.indexOf(a.group) - groupOrder.indexOf(b.group) ||
    (a.group === 'Silicon fundamentals'
      ? fundamentalOrder.indexOf(a.slug) - fundamentalOrder.indexOf(b.slug)
      : 0),
);
export type ExperimentSlug = (typeof experiments)[number]['slug'];

// Keep previously shared URLs usable without showing duplicate demo-library entries.
export const legacyExperimentAliases = {
  'mos-work-function': 'mos-band-diagrams',
  'mos-p-type-bands': 'mos-band-diagrams',
  'mos-n-type-bands': 'mos-band-diagrams',
} as const satisfies Record<string, ExperimentSlug>;
