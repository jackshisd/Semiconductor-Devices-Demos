'use client';
import { Component, Suspense, lazy, type ReactNode, type ComponentType } from 'react';
import CourseNotes from './CourseNotes';
import { InlineControlsContext } from './DemoPresentation';
import type { ExperimentSlug } from '../lib/experiments';
import type { MosInitial } from '../lib/slide-demo-assignments';
const loading = (
  <div className="experiment-loading" role="status">
    Preparing experiment…
  </div>
);
const demos: Record<ExperimentSlug, ComponentType<{ initialMos?: MosInitial }>> = {
  'matthiessen-rule': lazy(() => import('./MatthiessenDemo')),
  'screening-effect': lazy(() => import('./ScreeningEffect')),
  'thermal-drift': lazy(() =>
    import('./LectureThreeDemos').then((m) => ({ default: m.ThermalDrift })),
  ),
  'velocity-saturation': lazy(() =>
    import('./LectureThreeDemos').then((m) => ({ default: m.VelocitySaturation })),
  ),
  'momentum-collisions': lazy(() =>
    import('./LectureThreeDemos').then((m) => ({ default: m.MomentumCollisions })),
  ),
  'phonon-scattering': lazy(() =>
    import('./ScatteringDemos').then((m) => ({ default: m.PhononScattering })),
  ),
  'impurity-scattering': lazy(() =>
    import('./ScatteringDemos').then((m) => ({ default: m.ImpurityScattering })),
  ),
  'electron-hole-motion': lazy(() =>
    import('./ElectronHoleMotion').then((m) => ({ default: m.ElectronHoleMotion })),
  ),
  'band-formation': lazy(() =>
    import('./LectureTwoDemos').then((m) => ({ default: m.BandFormation })),
  ),
  'electrostatic-potential': lazy(() =>
    import('./ElectrostaticBandDemos').then((m) => ({ default: m.ElectrostaticPotential })),
  ),
  'material-band-comparison': lazy(() =>
    import('./ElectrostaticBandDemos').then((m) => ({ default: m.MaterialBandComparison })),
  ),
  'carrier-temperature-regions': lazy(() =>
    import('./CarrierConcentrationTemperature').then((m) => ({
      default: m.CarrierConcentrationTemperature,
    })),
  ),
  'doping-carriers': lazy(() =>
    import('./LectureTwoDemos').then((m) => ({ default: m.DopingCarriers })),
  ),
  'thermal-equilibrium': lazy(() =>
    import('./LectureTwoDemos').then((m) => ({ default: m.ThermalEquilibrium })),
  ),
  'boltzmann-approximation': lazy(() =>
    import('./LectureTwoDemos').then((m) => ({ default: m.BoltzmannApproximation })),
  ),
  'intrinsic-carriers': lazy(() =>
    import('./IntrinsicCarriers').then((m) => ({ default: m.IntrinsicCarriers })),
  ),
  doping: lazy(() => import('./Demos').then((m) => ({ default: m.Doping }))),
  'pn-depletion': lazy(() => import('./Demos').then((m) => ({ default: m.PNDepletion }))),
  'built-in-potential': lazy(() => import('./Demos').then((m) => ({ default: m.BuiltIn }))),
  'drift-diffusion': lazy(() =>
    import('./TransportDemos').then((m) => ({ default: m.DriftDiffusion })),
  ),
  'conductivity-resistivity': lazy(() =>
    import('./ConductivityResistivity').then((m) => ({ default: m.ConductivityResistivity })),
  ),
  'einstein-relation': lazy(() =>
    import('./EinsteinRelation').then((m) => ({ default: m.EinsteinRelation })),
  ),
  'generation-processes': lazy(() =>
    import('./GenerationBandGapDemos').then((m) => ({ default: m.GenerationProcesses })),
  ),
  'recombination-processes': lazy(() =>
    import('./GenerationBandGapDemos').then((m) => ({ default: m.RecombinationProcesses })),
  ),
  'direct-indirect-bandgap': lazy(() =>
    import('./GenerationBandGapDemos').then((m) => ({ default: m.DirectIndirectBandGap })),
  ),
  'minority-diffusion': lazy(() =>
    import('./TransportDemos').then((m) => ({ default: m.MinorityDiffusion })),
  ),
  continuity: lazy(() =>
    import('./TransportDemos').then((m) => ({ default: m.ContinuityEquation })),
  ),
  'ideal-diode': lazy(() => import('./CourseDemos').then((m) => ({ default: m.CourseIdealDiode }))),
  'high-level-injection': lazy(() => import('./HighLevelInjection')),
  'minority-charge-storage': lazy(() => import('./MinorityChargeStorage')),
  'long-base-charge-control': lazy(() => import('./LongBaseChargeControl')),
  'small-signal-diode': lazy(() => import('./SmallSignalDiode')),
  'diode-capacitances': lazy(() => import('./DiodeCapacitanceComparison')),
  'cv-doping-from-data': lazy(() => import('./CvDopingFromData')),
  'diode-turnoff': lazy(() => import('./DiodeTurnOff')),
  'diode-temperature-sensor': lazy(() => import('./DiodeTemperatureSensor')),
  'varactor-diode': lazy(() => import('./VaractorDiode')),
  'solar-cell-ocv': lazy(() => import('./SolarCellOcv')),
  'solar-cell-structure': lazy(() => import('./SolarCellStructure')),
  'led-structure': lazy(() => import('./LedStructure')),
  'mos-band-diagrams': lazy(() => import('./MosBandDiagrams')),
  'mos-charge-cv': lazy(() => import('./MosChargeCv')),
  'mos-surface-width': lazy(() => import('./MosSurfaceWidth')),
  'mos-deep-depletion': lazy(() => import('./MosDeepDepletion')),
  'mos-oxide-charge': lazy(() => import('./MosOxideCharge')),
  'mos-interface-traps': lazy(() => import('./MosInterfaceTraps')),
  'mos-gate-stack': lazy(() => import('./MosGateStack')),
  'mosfet-threshold-extraction': lazy(() => import('./MosfetThresholdExtraction')),
  'mosfet-pinch-off': lazy(() =>
    import('./MosfetPinchOff').then((m) => ({ default: m.PinchOffDemo })),
  ),
  'channel-length-modulation': lazy(() =>
    import('./MosfetPinchOff').then((m) => ({ default: m.ChannelLengthModulationDemo })),
  ),
  'avalanche-breakdown': lazy(() =>
    import('./BreakdownDemos').then((m) => ({ default: m.AvalancheBreakdown })),
  ),
  'zener-breakdown': lazy(() =>
    import('./BreakdownDemos').then((m) => ({ default: m.ZenerBreakdown })),
  ),
  'quasi-fermi': lazy(() => import('./CourseDemos').then((m) => ({ default: m.CourseQuasiFermi }))),
  'hole-distribution': lazy(() =>
    import('./HoleDistributionDemo').then((m) => ({ default: m.HoleDistributionDemo })),
  ),
  'degenerate-doping': lazy(() =>
    import('./CourseDemos').then((m) => ({ default: m.CourseDegenerate })),
  ),
  'degenerate-junctions': lazy(() =>
    import('./Demos').then((m) => ({ default: m.DegenerateJunctions })),
  ),
  schottky: lazy(() => import('./Demos').then((m) => ({ default: m.Schottky }))),
  'schottky-bias': lazy(() => import('./Demos').then((m) => ({ default: m.SchottkyBias }))),
  capacitance: lazy(() => import('./Demos').then((m) => ({ default: m.Capacitance }))),
};

class ExperimentBoundary extends Component<
  { children: ReactNode },
  { failed: boolean; revision: number }
> {
  state = { failed: false, revision: 0 };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed)
      return (
        <div className="error-box" role="alert">
          <h2>This experiment could not render</h2>
          <p>Restore the default settings to continue.</p>
          <button
            className="reset-button"
            onClick={() =>
              this.setState((state) => ({ failed: false, revision: state.revision + 1 }))
            }
          >
            Restart experiment
          </button>
        </div>
      );
    return <div key={this.state.revision}>{this.props.children}</div>;
  }
}

export default function ExperimentView({
  slug,
  embedded = false,
  initialMos,
}: {
  slug: ExperimentSlug;
  embedded?: boolean;
  initialMos?: MosInitial;
}) {
  const Demo = demos[slug];
  return (
    <InlineControlsContext.Provider value={embedded}>
      <ExperimentBoundary key={slug}>
        <Suspense fallback={loading}>
          <div className="experiment-content" data-experiment={slug}>
            <Demo initialMos={slug === 'mos-band-diagrams' ? initialMos : undefined} />
            <CourseNotes slug={slug} />
          </div>
        </Suspense>
      </ExperimentBoundary>
    </InlineControlsContext.Provider>
  );
}
