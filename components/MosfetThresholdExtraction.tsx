'use client';

import { useState } from 'react';
import { mosfetOutput } from '../lib/mosfet-output';
import { Controls, Toggle } from './Controls';
import { Calculation, DemoLayout, fmt, Metric, Metrics, useParams } from './Demos';
import Plot, { type Series } from './Plot';

const beta = 1; // mA/V² for the illustrative long-channel device.
const gateSweep = Array.from({ length: 151 }, (_, index) => index / 100);
const lowColor = '#2672d9';
const referenceColor = '#b65132';
const fitColor = '#21816a';

export default function MosfetThresholdExtraction() {
  const { v, set, reset } = useParams({ drain: 0.05, threshold: 0.45, gate: 0.9 });
  const [compare, setCompare] = useState(false);
  const offset = v.drain / 2;
  const intercept = v.threshold + offset;
  const triodeStart = v.threshold + v.drain;
  const fitEnd = triodeStart + 0.28;
  const currentAt = (gate: number, drain: number) =>
    mosfetOutput(gate, drain, v.threshold, beta, 0).drainCurrent;
  const selected = mosfetOutput(v.gate, v.drain, v.threshold, beta, 0);

  const series: Series[] = [
    {
      name: `VDS = ${fmt(v.drain * 1000, 0)} mV`,
      color: lowColor,
      points: gateSweep.map((gate) => [gate, currentAt(gate, v.drain)]),
    },
    {
      name: 'Triode line extrapolated to zero',
      color: fitColor,
      dash: true,
      points: [
        [intercept, 0],
        [fitEnd, currentAt(fitEnd, v.drain)],
      ],
    },
  ];
  if (compare) {
    series.unshift({
      name: 'VDS = 1 V comparison',
      color: referenceColor,
      points: gateSweep.map((gate) => [gate, currentAt(gate, 1)]),
    });
  }

  return (
    <DemoLayout
      controls={
        <Controls
          values={v}
          set={set}
          reset={() => {
            reset();
            setCompare(false);
          }}
          items={[
            {
              key: 'drain',
              label: 'Fixed drain voltage VDS',
              min: 0.01,
              max: 0.3,
              step: 0.01,
              unit: 'V',
            },
            {
              key: 'threshold',
              label: 'Device threshold VT',
              min: 0.2,
              max: 0.8,
              step: 0.01,
              unit: 'V',
            },
            {
              key: 'gate',
              label: 'Inspect gate voltage VGS',
              min: 0,
              max: 1.5,
              step: 0.01,
              unit: 'V',
            },
          ]}
        >
          <Toggle label="Compare with VDS = 1 V" checked={compare} onChange={setCompare} />
        </Controls>
      }
      calculation={
        <Calculation
          title="Find threshold from the gate-voltage intercept"
          forms={[
            {
              label: 'Triode current at fixed drain bias (slide model, m = 1)',
              formula: String.raw`I_{DS}=\beta V_{DS}\left(V_{GS}-V_T-\frac{V_{DS}}2\right)`,
            },
            {
              label: 'Set the extrapolated current to zero',
              formula: String.raw`V_{\mathrm{intercept}}=V_T+\frac{V_{DS}}2,\qquad V_T=V_{\mathrm{intercept}}-\frac{V_{DS}}2`,
            },
          ]}
          substitution={String.raw`V_T=${fmt(intercept, 3)}-\frac{${fmt(v.drain, 2)}}2=${fmt(intercept - offset, 3)}\,\mathrm V`}
        />
      }
    >
      <p className="carrier-motion-summary">
        At fixed low drain voltage, raising the gate voltage adds channel charge at nearly the same
        rate per volt. Extend the straight triode portion back to zero current to estimate
        threshold.
      </p>
      <Plot
        title="NMOS transfer characteristic"
        xLabel="Gate voltage VGS (V)"
        yLabel="Drain current IDS (mA)"
        xDomain={[0, 1.5]}
        yDomain={[0, currentAt(1.5, compare ? 1 : v.drain) * 1.16]}
        height={300}
        series={series}
        markers={[{ x: v.threshold, label: 'Device VT' }]}
        points={[
          { x: intercept, y: 0, label: 'Extrapolated intercept', color: fitColor },
          { x: v.gate, y: selected.drainCurrent, label: 'Selected bias', color: lowColor },
        ]}
      />
      <Metrics>
        <Metric label="Extrapolated intercept" value={fmt(intercept, 3)} unit="V" />
        <Metric label="Finite drain bias offset" value={fmt(offset * 1000, 0)} unit="mV" />
        <Metric label="Corrected threshold" value={fmt(intercept - offset, 3)} unit="V" />
        <Metric
          label={`Current · ${selected.region === 'linear' ? 'triode' : selected.region}`}
          value={fmt(selected.drainCurrent, 3)}
          unit="mA"
        />
      </Metrics>
    </DemoLayout>
  );
}
