'use client';
import Link from 'next/link';
import type { ExperimentSlug } from '../lib/experiments';
import { lectureAssociations } from '../lib/slide-demo-assignments';

const notes: Record<ExperimentSlug, string> = {
  'matthiessen-rule':
    'For independent mechanisms, inverse mean scattering times add. With the same conductivity effective mass, inverse mobilities add as well: 1/μ = 1/μphonon + 1/μimpurity. The lower individual mobility sets the dominant limitation. The demo uses the lecture temperature/doping proportionalities with explicitly illustrative reference constants.',
  'screening-effect':
    'Lecture 4 slide 7 marks screening as significant on the mobility-versus-doping plot. Mobile carriers rearrange around an ionized dopant and reduce its electric field at a distance. The demo uses a linearized, nondegenerate Debye model for one positive ion in silicon. More mobile carriers shorten the screening length, while more ionized dopants also create more scattering centers; the single-ion model does not calculate total mobility.',
  'thermal-drift':
    'Lecture 3 distinguishes random thermal motion from average field-driven drift. The thermal speed uses vth = √(3kBT/m*) with Si conductivity masses 0.26m0 and 0.39m0. The drift comparison holds the tabulated 300 K mobilities fixed to isolate motion; displayed trajectories are schematic.',
  'velocity-saturation':
    'Lecture 3 gives silicon saturation speeds of 8 × 10⁶ cm/s for electrons and 6 × 10⁶ cm/s for holes. The low-field law is |vd| = μ|E|. A capped straight-line illustration connects these two limits; it is not a fitted high-field transport law.',
  'momentum-collisions':
    'Between scattering events, the field changes carrier momentum at rate q|E|. Average momentum balance gives μ = qτ/m*. Mean free path is thermal speed times mean scattering time. Scattering randomizes momentum without removing all thermal kinetic energy.',
  'phonon-scattering':
    'Phonons describe lattice vibrations. Increasing temperature increases lattice scattering and reduces phonon-limited mobility, with μphonon proportional to T⁻³ᐟ² in the course model. Individual electron paths are schematic, not a microscopic quantum simulation.',
  'impurity-scattering':
    'Ionized dopants deflect mobile electrons through Coulomb forces. Faster electrons change direction less when passing an ion. The course scaling is μimpurity proportional to T³ᐟ²/(ND + NA). The animation isolates this mechanism and uses illustrative screened trajectories.',
  'electron-hole-motion':
    'Conduction electrons are mobile negative charge. A valence-band hole is an unoccupied state: when a neighboring electron fills it, the vacancy moves in the opposite direction. Under an electric field electrons drift opposite the field and holes drift with it; both contribute conventional current along the field. Lecture 2 introduces the two carriers; Lecture 3 develops drift current.',
  'band-formation':
    'Silicon’s isolated 3s and 3p states become closely spaced bands in a crystal. N atoms contribute 4N valence states and 4N conduction states. Near each band edge, the three-dimensional density of states grows as the square root of the energy measured from that edge.',
  'electrostatic-potential':
    'Lecture 2 slide 13 relates the electrostatic potential to band-edge energy: Ec(x) = Ec,reference − qV(x), and the electric field is −dV/dx. The demo uses an illustrative uniform 10 µm silicon slab. Electrons drift opposite the field, while holes drift with it; the displayed motion is slowed and schematic.',
  'material-band-comparison':
    'Lecture 2 slide 16 compares SiO₂ with a roughly 9 eV gap, silicon with a 1.12 eV gap, and metal with no band gap and a partially filled band. A filled band has no nearby empty states for current flow. The moving dots illustrate accessible carriers under an applied field; their counts and speeds are schematic.',
  'carrier-temperature-regions':
    'Lecture 2 slide 26 shows donor freeze-out, an extrinsic region with n close to ND, and an intrinsic region where thermal generation dominates. The demo extends this qualitative figure with an uncompensated donor ionization model using a 54 meV donor level and nondegenerate carrier statistics. At very low temperature this is an illustration rather than a calibrated material fit.',
  'doping-carriers':
    'Donors supply electrons and acceptors supply holes. With complete ionization, charge neutrality and np = ni² determine the equilibrium carrier concentrations. The slides give donor and acceptor energies of 54 meV for As and 45 meV for B.',
  'thermal-equilibrium':
    'At thermal equilibrium, inverse processes balance on average and carriers continue to exchange energy. The sand dish on a vibrating table is the analogy on Lecture 2, slide 29.',
  'boltzmann-approximation':
    'Use the electron Boltzmann tail when E − EF exceeds 3kT, and the hole tail when EF − E exceeds 3kT. The exact occupation function remains the Fermi–Dirac function.',
  'intrinsic-carriers':
    'Intrinsic silicon has n = p = ni. The temperature curve uses the carrier-density equation in Lecture 3 with the slides’ fixed Si gap of 1.12 eV, Nc(300 K) = 2.82 × 10¹⁹ cm⁻³ and Nv(300 K) = 1.83 × 10¹⁹ cm⁻³. Nc and Nv scale as T³ᐟ². Lecture 1 introduces the concentration and its temperature trend.',
  doping:
    'The metallurgical junction occurs where the net donor-minus-acceptor concentration changes sign. The adjustable spatial profile is a schematic illustration of the doped regions in Lecture 6.',
  'pn-depletion':
    'The depletion approximation retains fixed ionized dopant charge and neglects mobile charge inside the depletion region. Integrating Poisson’s equation gives the electric field and potential. Charge neutrality requires NA xp = ND xn.',
  'built-in-potential':
    'In a nondegenerate PN junction at equilibrium, the Fermi level is flat and Vbi = VT ln(NA ND / ni²). Heavily doped junction approximations are treated separately on the following slide.',
  'drift-diffusion':
    'Total carrier current combines drift in an electric field and diffusion down a concentration gradient. Electron and hole diffusion terms have opposite signs. The Einstein relation is D/μ = kT/q.',
  'conductivity-resistivity':
    'Lecture 3 slide 39 adds electron and hole drift currents: J = q(nμn + pμp)E = σE. Both carrier types contribute conventional current in the field direction, even though electrons move against the field. Resistivity is ρ = 1/σ, with units Ω·cm when conductivity is in S/cm. This demo holds mobilities fixed while varying the selected carrier densities and field.',
  'einstein-relation':
    'Lecture 4 slide 22 derives Dn/μn = Dp/μp = kT/q by requiring drift and diffusion current to cancel at equilibrium. Slide 23 gives Dp ≈ 11 cm²/s for μp = 410 cm²/(V·s) at room temperature. The demo uses an illustrative local carrier density and opposite electron and hole gradients; its Einstein relation assumes nondegenerate carrier statistics.',
  'generation-processes':
    'Lecture 4 slide 26 illustrates band-to-band generation by light or heat, trap-assisted generation through an R–G center, and impact ionization driven by energetic carriers under a high electric field. Each event creates one electron–hole pair; the animation shows the sequence qualitatively.',
  'recombination-processes':
    'Lecture 4 slide 27 compares direct radiative recombination, trap-assisted recombination through an R–G center, and Auger recombination that transfers energy to another carrier. The slide notes that R–G centers are important in silicon, while Auger recombination matters in heavily doped material. Animation timing is illustrative.',
  'direct-indirect-bandgap':
    'Lecture 4 slide 28 compares E–k diagrams. In direct-gap materials such as GaAs and InP, conduction-band minima and valence-band maxima align in momentum, permitting photon emission with little momentum change. In indirect-gap Si and Ge, a phonon is needed to conserve crystal momentum along with photon emission. The drawn paths are schematic.',
  'minority-diffusion':
    'For a steady, low-level excess minority population in a field-free neutral region, recombination and diffusion give an exponential spatial decay with diffusion length L = √(Dτ).',
  continuity:
    'Continuity counts carrier accumulation, current entering and leaving, generation, and recombination. Electron and hole current-divergence terms have opposite signs because their charges differ.',
  'ideal-diode':
    'The ideal diode derivation assumes steady state, low-level injection, nondegenerate neutral regions, and no generation or recombination in the depletion region. Reverse saturation and forward injection follow from the minority-carrier boundary conditions. Lecture 8 adds a qualitative breakdown curve.',
  'high-level-injection':
    'Lecture 8 slide 15 shows that a strongly forward-biased p⁺n or pn⁺ junction reaches high-level injection first on its lightly doped side. When injected minority carriers become comparable with the dopant density, charge neutrality makes the majority concentration rise near the depletion edge. The majority gradient produces a diffusion-current contribution that changes the ideal low-level diode result. This demo calculates edge concentrations from a quasi-equilibrium carrier product and local neutrality; its spatial exponential is a schematic profile, not a solved high-level transport equation.',
  'minority-charge-storage':
    'Lecture 9 slide 4 shows minority electrons in the p region and minority holes in the n region of a biased pn junction. At either depletion edge the low-level boundary concentration is its equilibrium value times exp(VA/VT). The actual concentration stays nonnegative; reverse bias produces a negative excess relative to equilibrium. Exponential spatial relaxation assumes field-free neutral regions long compared with the diffusion lengths. Integrating the excess profiles gives stored charge, while the depletion strip in the graphs is schematic.',
  'long-base-charge-control':
    'Lecture 9 slides 5–7 integrate the hole continuity equation over a long n-type quasi-neutral region. With negligible electric field and optical generation, the inlet hole current Iₚ(xₙ) either increases stored excess-hole charge Qₚ or replaces holes lost to recombination Qₚ/τₚ. The far-end current Jₚ(∞) is zero in the long-base approximation. The beaker water is a charge analogy, and its drain represents recombination distributed through the base.',
  'small-signal-diode':
    'Lecture 9 slide 8 linearizes the forward-biased diode around a DC operating point. The differential conductance is G = dI/dV = I₀ exp(VDC/VT)/VT, approximately IDC/VT in strong forward bias, and the small-signal resistance is its reciprocal. The parallel capacitor carries C dv/dt, a current that leads sinusoidal voltage by 90 degrees. The demo uses an adjustable lumped capacitance and ideal diode law; its AC playback is slowed for visibility.',
  'diode-capacitances':
    'Lecture 9 slides 10–12 distinguish depletion capacitance from changing ionized-dopant charge and diffusion capacitance from changing stored minority charge. The model uses Cj = εsA/W and, for a one-sided p⁺n junction with a long n base, Cd = τp dI/dV. Reverse bias widens W and reduces Cj; forward bias increases injected minority charge and Cd exponentially. The graph assumes quasi-static low-level injection and clips extremely small values at its display floor.',
  'cv-doping-from-data':
    'Lecture 9 slides 13–14 use reverse-bias capacitance to infer doping for a one-sided abrupt pn junction. Plotting 1/Cj² against applied voltage gives a negative slope m = −2/(q εs A² Nlight), so its magnitude determines the lightly doped side. The line extrapolates to zero at Vbi. A second estimate for the heavily doped side uses Vbi = VT ln(Nlight Nheavy/ni²) and assumes nondegenerate statistics. The demo creates repeatable synthetic capacitance readings and shows how small measurement errors perturb the fit.',
  'diode-turnoff':
    'Lecture 9 slides 16–20 explain reverse recovery after a forward-biased diode is switched to a reverse drive. A p⁺n approximation stores Qp(0) = IF τp, then charge control gives dQp/dt = −IR − Qp/τp until the excess charge vanishes. Integrating yields storage delay ts = τp ln(1 + IF/IR). The current tail and reverse-voltage approach after storage are schematic because the slide does not supply a circuit-specific recovery law.',
  'diode-temperature-sensor':
    'Lecture 10 slide 7 shows measured pn diode I–V curves at −25, 25, and 75 °C. At a fixed forward current, increasing temperature shifts the curve toward lower forward voltage. This demo uses the ideal diode relation with thermal voltage kT/q and an illustrative silicon saturation-current law proportional to T³exp(−Eg/kT). Its numerical voltage and sensitivity depend on the chosen reference saturation current and ideality assumption; a real diode temperature sensor must be calibrated at its operating current.',
  'varactor-diode':
    'Lecture 10 slide 8 uses the voltage-dependent depletion capacitance of a reverse-biased pn junction to tune an oscillator. For the slide’s graded doping law N(x) = Gx^m on the n side, the high-reverse-bias relation is Cj proportional to Vr raised to −n, with n = 1/(m+2). The demo uses the practical offset form Cj = C0(1+Vr/Vbi)^(−n), so capacitance remains finite at zero bias. Linearly graded, abrupt, and hyperabrupt profiles have n = 1/3, 1/2, and 2 respectively. The LC frequency rises as capacitance falls; this model omits breakdown and circuit losses.',
  'solar-cell-ocv':
    'Lecture 10 slide 11 sets the illuminated solar-cell terminal current to zero to find open-circuit voltage. With the diode-current sign convention, J(V) = J0[exp(V/VT) − 1] − JL, so Voc = VT ln(1 + JL/J0). At short circuit, J(0) = −JL. In the power-producing quadrant, positive voltage and negative terminal current give output power density −VJ; the maximum-power point is inside the interval from zero to Voc. The interactive model uses the slide’s illustrative 50 mA/cm² per sun at 300 K and an adjustable dark saturation current density, omitting series resistance, shunts, and nonideal recombination.',
  'solar-cell-structure':
    'Lecture 10 slide 12 shows a textured, antireflection-coated silicon solar cell with front contacts, a thin n emitter, a p base, and a rear aluminum contact. Photons absorbed in the p base create electron–hole pairs. A minority electron must diffuse back to the junction to be collected; a simple long-base survival factor exp(−d/Ln) makes the effect of absorption distance and diffusion length visible. The coating transmission values in the demo are illustrative rather than measured for this structure. Carrier collection is probabilistic, and the diagram does not simulate wavelength-dependent optical absorption, surface recombination, or the full drift–diffusion equations.',
  'led-structure':
    'Lecture 10 slide 14 depicts a forward-biased direct-band-gap LED. Electrons injected from n and holes injected from p can recombine radiatively, releasing a photon with energy approximately Eg and wavelength about 1.24/Eg micrometers. Changing band gap changes the photon color; changing current changes the injection rate. The demo estimates an internal generated-photon rate as radiative fraction times I/q. The moving carriers are slowed for teaching, and the estimate excludes extraction losses, carrier leakage, and device heating.',
  'mos-band-diagrams':
    'Lecture 11 slides 5–13 compare the gate, oxide, and silicon energy bands, work-function offset, and p-type versus n-type surface regimes; Lecture 14 slide 5 reviews the p-type case. Adjust VFB to see why flat band need not occur at zero gate bias. For p-type silicon, negative gate bias relative to flat band accumulates holes and bends silicon bands upward; positive bias first depletes holes, then creates electron inversion and bends bands downward. For n-type silicon the voltage polarities and carriers reverse. EC, Ei, and EV move together by −qψs while EF stays flat within silicon in the static equilibrium picture. The vacuum level Evac is shown continuously across the metal, oxide, and silicon; it is straight in the charge-free oxide and bends with the silicon bands. The metal Fermi level EFM shifts by −qVG relative to silicon EF. The blue EC,M line is a schematic metal conduction level below EFM; real metals do not have a universal semiconductor-style conduction-band edge. The drawing uses schematic band offsets and an illustrative surface-potential response rather than solving Poisson’s equation or including fixed oxide charge.',
  'mos-charge-cv':
    'Lecture 12 slides 6–7 and 21–29 connect the p-type MOS surface charge to the C–V curve. Negative gate bias accumulates mobile holes, producing positive silicon charge and capacitance near Cox. Positive bias first repels holes, leaving negatively charged acceptor ions in a depletion layer whose increasing width lowers capacitance. In the depletion approximation Cdep = εSi A/W, and the oxide and depleted silicon act in series: 1/C = 1/Cox + 1/Cdep. Thus a wider W makes the overall capacitance smaller than either contribution. Once surface potential approaches 2φF, minority electrons form an inversion layer. A slow AC probe lets those electrons follow the voltage, so capacitance rises toward Cox; a fast probe leaves depletion charge as the main AC response and capacitance near its minimum. The carrier animation slows the AC motion for visibility and the selected-frequency curve uses an illustrative 1 kHz crossover between ideal low- and high-frequency limits. It is a teaching interpolation, not a measured frequency law. The DC charge plots use an ideal equilibrium charge model and omit interface states, fixed oxide charge, and transient carrier generation.',
  'mos-surface-width':
    'Lecture 12 slide 20 plots the p-type MOS surface potential φs and depletion width W against gate voltage. In the depletion approximation, VG − VFB = φs + qNAW/Cox and W = sqrt(2 εSi φs/(qNA)). Both quantities start at zero at flat band and grow in depletion. Threshold is defined by φs ≈ 2φF, giving WT = sqrt(4 εSi φF/(qNA)); the idealized curves then plateau because additional gate voltage primarily adds inversion electrons. The accumulation baseline indicates zero depletion width, not literally zero surface potential: the physical surface potential becomes negative in accumulation. The model neglects oxide and interface charge, quantum confinement, and the gradual onset of real inversion.',
  'mos-deep-depletion':
    'Lecture 13 slide 9 shows deep depletion after a p-type MOS capacitor is swept rapidly into inversion. Without minority electrons ready to balance the extra gate charge, the ionized-acceptor depletion region widens beyond its equilibrium threshold width WT. Its larger series separation lowers capacitance below the ordinary high-frequency minimum. As minority carriers are generated, W returns toward WT; source and drain contacts can supply carriers more rapidly. The voltage-balance and series-capacitance formulas are depletion-approximation results. The exponential recovery time in the demo is an illustrative control, not a measured generation law.',
  'mos-oxide-charge':
    'Lecture 13 slides 14–21 separate fixed oxide charge, mobile ions, interface traps, and surface implants. Positive fixed charge shifts VFB negative by QF/Cox; mobile-ion weighting grows as the ions approach the silicon interface. Plotting VFB versus oxide thickness separates the ideal work-function intercept from a fixed-charge slope when samples have comparable interfaces. Interface traps change occupancy with gate bias, stretching the C–V transition rather than merely translating it. A boron acceptor implant raises the illustrated p-substrate NMOS threshold. The trap stretch and implant curve shape are schematic; the fixed and mobile sheet-charge shifts use an ideal electrostatic model.',
  'mos-interface-traps':
    'Lecture 13 slide 20 follows a donor-like interface trap as the gate bends the silicon bands. Below the Fermi level it tends to be filled and neutral. Above the Fermi level it tends to be empty and positive. As the charge changes with DC bias, different portions of the high-frequency C–V curve shift left by different amounts.',
  'mos-gate-stack':
    'Lecture 13 slides 22–29 show that doped poly-Si is not an ideal metal. Under strong inversion it can deplete near the oxide interface, creating a voltage drop and an additional separation between gate charge and inversion charge. Gauss’s law gives Wpoly = εox Eox/(qNpoly), so more active gate doping reduces Wpoly. The lecture approximates effective oxide thickness as tox + Wpoly/3 + Tinv/3, where Tinv represents finite inversion-layer depth; both additions lower effective gate capacitance. The geometric layer widths in the SVG are schematic, and the formula is the course approximation rather than a full quantum charge-distribution calculation.',
  'mosfet-threshold-extraction':
    'Lecture 15 slide 12 extracts threshold from a transfer curve. At low fixed drain bias, extrapolate the straight triode trace back to zero current. In the slide’s m = 1 model, the intercept is VT + VDS/2; subtract VDS/2 for the corrected threshold. The high-drain-bias trace bends in saturation.',
  'mosfet-pinch-off':
    'Lecture 14 slides 13–14 show an NMOS electron inversion channel tapering from source to drain as VDS rises. Its drain-end sheet charge approaches zero when VDS ≈ VGS − VT. Electrons do not stop at pinch-off: they cross the depleted drain-side region under its strong field. In the ideal long-channel square-law model, ID rises in the linear region and levels off at β(VGS − VT)²/2 after pinch-off. The animation is schematic and the chosen VT and β are illustrative.',
  'channel-length-modulation':
    'Lecture 14 slide 15 explains why real drain current can continue rising beyond ideal saturation. Increasing VDS expands the drain-side depletion region, moving the pinch-off point toward the source and reducing effective channel length. The simple model ID ≈ ID,sat[1 + λ(VDS − VDS,sat)] illustrates the output slope; λ is an adjustable teaching parameter, not a value extracted from the lecture. The geometric channel shortening and particles are schematic.',
  'avalanche-breakdown':
    'An energetic carrier gains enough energy between collisions to create an electron–hole pair. The additional carriers can cause further impact ionization. The slides estimate breakdown from the maximum junction field reaching a critical field; they do not specify a multiplication-current law.',
  'zener-breakdown':
    'Heavy doping makes the depletion region narrow. Occupied valence states can align with available conduction states across the junction, allowing tunneling. The slides describe widths around or below 10 nm, critical fields around 10⁶ V/cm, and breakdown typically below 5 V.',
  'quasi-fermi':
    'Outside equilibrium, electron and hole concentrations can be described by separate quasi-Fermi levels. Optical pair generation adds equal excess electron and hole concentrations. At equilibrium the two levels coincide.',
  'hole-distribution':
    'Multiply the conduction-band density of states by f(E) for the electron spectrum, and the valence-band density of states by 1 − f(E) for the hole spectrum. Integrating each spectrum gives its carrier concentration.',
  'degenerate-doping':
    'Boltzmann statistics apply when EF is at least 3kT from both band edges. Lecture 3 quotes 300 K degeneracy thresholds of ND > 1.6 × 10¹⁸ cm⁻³ or NA > 9.1 × 10¹⁷ cm⁻³. In heavily doped material EF approaches or enters a band.',
  'degenerate-junctions':
    'Lecture 6 approximates the heavily doped side’s Fermi level at a band edge. This gives qVbi ≈ Eg/2 + kT ln(Nlight/ni), provided the other side remains nondegenerate.',
  schottky:
    'The ideal electron barrier is ΦBn = ΦM − χ. The measured barrier tables in Lecture 5 account for interface effects. Its NiSi row lists ΦM = 4.65 eV, ΦBn = 0.65 eV and ΦBp = 0.47 eV.',
  'schottky-bias':
    'Applied bias changes the potential drop and depletion width while the interface barrier is held fixed in the course model. The NiSi values come from Lecture 5’s silicide table: ΦBn = 0.65 eV and ΦBp = 0.47 eV.',
  capacitance:
    'Depletion capacitance is C = εs A/W. The slope of 1/C² against bias determines the dopant density, and the intercept determines the built-in potential under the depletion approximation.',
};
export default function CourseNotes({ slug }: { slug: ExperimentSlug }) {
  const sources = Object.entries(lectureAssociations).flatMap(([id, associations]) =>
    associations[slug] ? [{ id, page: associations[slug]![0] }] : [],
  );
  if (slug === 'ideal-diode') sources.push({ id: 'lecture-8', page: 4 });
  if (slug === 'electron-hole-motion') sources.push({ id: 'lecture-3', page: 26 });
  return (
    <section className="course-notes">
      <h2>From the lecture slides</h2>
      <p>{notes[slug]}</p>
      <nav aria-label="Source slides">
        {sources.map(({ id, page }) => (
          <Link key={`${id}-${page}`} href={`/lectures/${id}#slide=${page}`}>
            Lecture {id.split('-')[1]} · slide {page} →
          </Link>
        ))}
      </nav>
    </section>
  );
}
