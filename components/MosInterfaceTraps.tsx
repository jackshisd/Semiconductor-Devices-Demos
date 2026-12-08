'use client';

import { useMemo } from 'react';
import { donorTrapAtGate, donorTrapAtIdealGate } from '../lib/mos-lecture-thirteen';
import { Controls } from './Controls';
import { Calculation, DemoLayout, fmt, Metric, Metrics, useParams } from './Demos';
import Plot from './Plot';

const gateRange: [number, number] = [-2.2, 1.6];
const gateSweep = Array.from({ length: 191 }, (_, i) => gateRange[0] + i * 0.02);
const positions = Array.from({ length: 51 }, (_, i) => i / 50);
const siliconGap = 1.12; // eV
const trapColor = '#9f482b';
const idealColor = '#41637a';

export default function MosInterfaceTraps() {
  const { v, set, reset } = useParams({ gate: 0.25, density: 8, depth: 0.562 });
  const params = { density: v.density * 1e11, depth: v.depth };
  const selected = donorTrapAtGate(v.gate, params);
  const idealSweep = useMemo(
    () => gateSweep.map((gate) => donorTrapAtIdealGate(gate, { density: 0, depth: 0 })),
    [],
  );
  const trappedSweep = useMemo(() => {
    const trapParams = { density: v.density * 1e11, depth: v.depth };
    const start = donorTrapAtGate(gateRange[0], trapParams).idealGate;
    const end = donorTrapAtGate(gateRange[1], trapParams).idealGate;
    return gateSweep.map((_, index) =>
      donorTrapAtIdealGate(start + ((end - start) * index) / (gateSweep.length - 1), trapParams),
    );
  }, [v.density, v.depth]);
  const bands = positions.map(
    (x) => selected.bulkConductionEnergy - selected.surfacePotential * (1 - x) ** 2,
  );
  const region =
    Math.abs(selected.surfacePotential) < 0.005
      ? 'Flat band'
      : selected.surfacePotential > 0
        ? 'Accumulation'
        : selected.surfacePotential < -2 * selected.fermiPotential
          ? 'Inversion'
          : 'Depletion';
  const occupancy =
    selected.filledFraction > 0.65
      ? 'Mostly filled'
      : selected.filledFraction < 0.35
        ? 'Mostly empty'
        : 'Partly filled';

  return (
    <DemoLayout
      controls={
        <Controls
          values={v}
          set={set}
          reset={reset}
          items={[
            {
              key: 'gate',
              label: 'Gate voltage VG',
              min: gateRange[0],
              max: gateRange[1],
              step: 0.01,
              unit: 'V',
            },
            {
              key: 'depth',
              label: 'Trap depth below EC',
              min: 0.001,
              max: 0.85,
              step: 0.001,
              unit: 'eV',
            },
            {
              key: 'density',
              label: 'Donor-like trap density',
              min: 0,
              max: 15,
              step: 0.1,
              unit: '×10¹¹ cm⁻²',
            },
          ]}
        >
          <div className="chips" role="group" aria-label="Trap energy presets">
            <button type="button" onClick={() => set('depth', 0.562)}>
              Near midgap
            </button>
            <button type="button" onClick={() => set('depth', 0.001)}>
              Near conduction band
            </button>
          </div>
        </Controls>
      }
      calculation={
        <Calculation
          title="From trap energy to gate-voltage shift"
          forms={[
            {
              label: 'The trap follows the silicon bands at the surface',
              formula: String.raw`E_{IT}=E_C(0)-(E_C-E_{IT}),\qquad f=\frac{1}{1+e^{(E_{IT}-E_F)/(k_BT)}}`,
            },
            {
              label: 'Empty donor-like traps are positive',
              formula: String.raw`Q'_{IT}=qN_{IT}(1-f),\qquad\left.\Delta V_G\right|_{\psi_s}=-\frac{Q'_{IT}}{C'_{ox}}`,
            },
          ]}
          substitution={String.raw`E_{IT}-E_F=${fmt(selected.trapEnergy, 3)}\,\mathrm{eV},\quad \Delta V_G=${fmt(selected.shift, 3)}\,\mathrm{V}`}
        />
      }
    >
      <p className="carrier-motion-summary">
        On this n-type MOS capacitor, move the gate voltage from positive to negative. The surface
        bands rise, lifting the donor-like trap above the Fermi level. A filled trap is neutral. An
        empty trap is positive.
      </p>
      <Metrics>
        <Metric label="Surface regime" value={region} />
        <Metric
          label="Trap occupancy"
          value={fmt(100 * selected.filledFraction, 1)}
          unit="% filled"
        />
        <Metric
          label="Trap charge per area"
          value={fmt(selected.trapCharge * 1e6, 3)}
          unit="µC/cm²"
        />
        <Metric
          label="Gate shift at same surface potential"
          value={fmt(selected.shift, 3)}
          unit="V"
        />
      </Metrics>
      <Plot
        title="Band bending and the surface trap"
        xLabel="Normalized silicon depth (0 = surface, 1 = bulk)"
        yLabel="Energy relative to EF (eV)"
        xDomain={[0, 1]}
        yDomain={[-1.45, 1.2]}
        height={275}
        series={[
          {
            name: 'Conduction band EC',
            color: '#176e9b',
            points: positions.map((x, i) => [x, bands[i]]),
          },
          {
            name: 'Valence band EV',
            color: '#6f509e',
            points: positions.map((x, i) => [x, bands[i] - siliconGap]),
          },
          {
            name: 'Fermi level EF',
            color: idealColor,
            dash: true,
            points: [
              [0, 0],
              [1, 0],
            ],
          },
        ]}
        points={[
          {
            x: 0,
            y: selected.trapEnergy,
            label: v.density ? `EIT · ${occupancy}` : 'Trap energy (zero density)',
            color: trapColor,
            dy: -16,
          },
        ]}
      />
      <Plot
        title="High-frequency C–V before and after trap charge"
        xLabel="Gate voltage VG (V)"
        yLabel="Capacitance per area (µF/cm²)"
        xDomain={gateRange}
        yDomain={[0, 0.39]}
        height={275}
        series={[
          {
            name: 'Ideal n-type capacitor',
            color: idealColor,
            dash: true,
            points: idealSweep.map((p) => [p.gate, p.capacitance * 1e6]),
          },
          {
            name: 'With donor-like traps',
            color: trapColor,
            points: trappedSweep.map((p) => [p.gate, p.capacitance * 1e6]),
          },
        ]}
        points={[
          {
            x: selected.gate,
            y: selected.capacitance * 1e6,
            label: 'Selected gate bias',
            color: trapColor,
          },
        ]}
      />
      <p className="carrier-motion-summary">
        The traps equilibrate as the DC gate bias changes. During the fast capacitance measurement
        they are treated as frozen, so their charge shifts the gate voltage needed for a given
        capacitance.
      </p>
    </DemoLayout>
  );
}
