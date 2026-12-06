'use client';

import { useEffect, useId, useMemo, useState } from 'react';
import { Controls, Toggle } from './Controls';
import { Calculation, DemoLayout, fmt, Metric, Metrics, useParams } from './Demos';
import Plot from './Plot';
import { mosfetOutput, mosfetChannelProfile } from '../lib/mosfet-output';

const threshold = 0.8;
const beta = 1; // Illustrative mA/V².
const maxDrainVoltage = 5;

function ChannelScene({
  gateVoltage,
  drainVoltage,
  lambda,
  playing,
}: {
  gateVoltage: number;
  drainVoltage: number;
  lambda: number;
  playing: boolean;
}) {
  const [phase, setPhase] = useState(0);
  const bodyClip = useId();
  const state = mosfetOutput(gateVoltage, drainVoltage, threshold, beta, lambda);
  const on = state.region !== 'off';
  const profile = useMemo(
    () => mosfetChannelProfile(gateVoltage, drainVoltage, threshold, lambda),
    [gateVoltage, drainVoltage, lambda],
  );
  useEffect(() => {
    if (!playing || !on || drainVoltage === 0) return;
    const timer = window.setInterval(() => setPhase((old) => (old + 0.009) % 1), 40);
    return () => window.clearInterval(timer);
  }, [playing, on, drainVoltage]);

  const left = 132,
    right = 628,
    surface = 150;
  const x = (fraction: number) => left + fraction * (right - left);
  const thickness = Math.min(38, 12 + 10 * state.overdrive);
  const channelEnd = x(state.effectiveLengthRatio);
  const depth = (potential: number) =>
    38 + 45 * Math.min(1, gateVoltage / threshold) * Math.sqrt(1 + potential / 0.9);
  const depletionBottom = profile.map((p) => `${x(p.position)},${surface + depth(p.potential)}`);
  const depletionPath = `M${left},${surface} H${right} L${[...depletionBottom].reverse().join(' L')} Z`;
  const channelPoints = profile.filter((p) => p.inChannel);
  const channelPath = `M${left},${surface} H${channelEnd} L${[...channelPoints]
    .reverse()
    .map((p) => `${x(p.position)},${surface + thickness * p.relativeElectronDensity}`)
    .join(' L')} Z`;
  // Constant-current particles spend more time where sheet charge is higher.
  const distribution = useMemo(() => {
    let total = 0;
    const bins = profile.map((p, i) => {
      if (i)
        total +=
          ((p.position - profile[i - 1].position) *
            (Math.max(0.018, p.relativeElectronDensity) +
              Math.max(0.018, profile[i - 1].relativeElectronDensity))) /
          2;
      return { ...p, cumulative: total };
    });
    return bins.map((p) => ({ ...p, cumulative: p.cumulative / Math.max(total, 1e-9) }));
  }, [profile]);
  const relativeStoredCharge = profile.reduce(
    (total, p, i) =>
      i === 0
        ? 0
        : total +
          ((p.position - profile[i - 1].position) *
            (p.relativeElectronDensity + profile[i - 1].relativeElectronDensity)) /
            2,
    0,
  );
  const particleCount = Math.max(6, Math.round((32 + 14 * state.overdrive) * relativeStoredCharge));
  const shortened = state.effectiveLengthRatio < 0.999;
  return (
    <div className="plot-card mosfet-scene">
      <div className="plot-title">
        <b>Inside the NMOS</b>
        <span>Source and body at 0 V</span>
      </div>
      <svg
        viewBox="0 0 760 452"
        role="img"
        aria-label={`NMOS cross-section at VDS ${fmt(drainVoltage, 2)} volts: ${state.region}. Blue electrons occupy the surface channel; orange depletion regions expose fixed negative acceptors.`}
      >
        <defs>
          <clipPath id={bodyClip}>
            <rect x="18" y={surface} width="724" height="185" rx="8" />
          </clipPath>
        </defs>
        <rect x="18" y={surface} width="724" height="185" rx="8" fill="#f5e9df" />
        <ellipse
          cx="91"
          cy="185"
          rx="73"
          ry="85"
          fill="#f5ce8a"
          opacity="0.8"
          clipPath={`url(#${bodyClip})`}
        />
        <ellipse
          cx="675"
          cy="190"
          rx={60 + 11 * Math.sqrt(drainVoltage)}
          ry={80 + 10 * Math.sqrt(drainVoltage)}
          fill="#f5ce8a"
          opacity="0.8"
          clipPath={`url(#${bodyClip})`}
        />
        <path
          d={depletionPath}
          fill="#f5ce8a"
          opacity="0.9"
          stroke="#b47b26"
          strokeDasharray="5 4"
        />
        {Array.from({ length: 16 }, (_, i) =>
          Array.from({ length: 5 }, (_, j) => {
            const position = (i + 0.5) / 16;
            const sample = profile[Math.round(position * (profile.length - 1))];
            const py = 192 + j * 25;
            return py < surface + depth(sample.potential) - 8 ? (
              <text
                key={`${i}-${j}`}
                x={x(position)}
                y={py}
                textAnchor="middle"
                fill="#95611b"
                fontSize="15"
              >
                −
              </text>
            ) : null;
          }),
        )}
        <rect x="49" y={surface} width="83" height="65" rx="5" fill="#91bbe4" stroke="#4c80ad" />
        <rect x={right} y={surface} width="83" height="65" rx="5" fill="#91bbe4" stroke="#4c80ad" />
        <text x="90" y="182" textAnchor="middle" fill="#163b63" fontWeight="700">
          n⁺ source
        </text>
        <text x="670" y="182" textAnchor="middle" fill="#163b63" fontWeight="700">
          n⁺ drain
        </text>
        <path d="M90,150 V132 M670,150 V132" stroke="#596f7c" strokeWidth="3" />
        <text x="90" y="116" textAnchor="middle" fill="#334f60" fontSize="14">
          VS = 0 V
        </text>
        <text x="670" y="116" textAnchor="middle" fill="#334f60" fontSize="14">
          VD = {fmt(drainVoltage, 2)} V
        </text>
        <rect x={left} y="125" width={right - left} height="25" fill="#d8ecec" stroke="#a5c5c7" />
        <text x="380" y="142" textAnchor="middle" fill="#365c62" fontSize="12">
          Insulating oxide · electrons do not cross here
        </text>
        <rect x={left} y="78" width={right - left} height="47" rx="4" fill="#65758c" />
        <text x="380" y="107" textAnchor="middle" fill="white" fontSize="16" fontWeight="700">
          Gate · VGS = {fmt(gateVoltage, 2)} V
        </text>
        {on && <path d={channelPath} fill="#539ee1" opacity="0.8" />}
        {shortened && (
          <path
            d={`M${channelEnd},150 H${right} V198 H${channelEnd} Z`}
            fill="#edaa55"
            opacity="0.55"
          />
        )}
        {on &&
          Array.from({ length: particleCount }, (_, i) => {
            const progress = (i / particleCount + phase) % 1;
            let k = 1;
            while (k < distribution.length - 1 && distribution[k].cumulative < progress) k++;
            const a = distribution[k - 1],
              b = distribution[k];
            const fraction =
              (progress - a.cumulative) / Math.max(b.cumulative - a.cumulative, 1e-9);
            const position = a.position + fraction * (b.position - a.position);
            const density =
              a.relativeElectronDensity +
              fraction * (b.relativeElectronDensity - a.relativeElectronDensity);
            const py =
              position <= state.effectiveLengthRatio
                ? surface + 3 + (thickness * density - 3) * (0.2 + (i % 4) * 0.19)
                : surface +
                  3 +
                  (14 * (position - state.effectiveLengthRatio)) / (1 - state.effectiveLengthRatio);
            return (
              <circle
                key={i}
                cx={x(position)}
                cy={py}
                r="2.9"
                fill="#114e92"
                stroke="#fff"
                strokeWidth="0.6"
              />
            );
          })}
        {on && (
          <text x="380" y="48" textAnchor="middle" fill="#165d9e" fontSize="13">
            Blue sheet: channel electrons directly beneath the oxide
          </text>
        )}
        <rect x="207" y="218" width="346" height="48" rx="6" fill="#fff6e6" opacity="0.95" />
        <text x="380" y="235" textAnchor="middle" fill="#80551b" fontSize="14">
          Depletion region: mobile holes removed
        </text>
        <text x="380" y="255" textAnchor="middle" fill="#80551b" fontSize="13">
          − symbols are fixed acceptor ions, not electrons
        </text>
        <text x="380" y="318" textAnchor="middle" fill="#7e604d" fontSize="14">
          p-type silicon body · VB = VS = 0 V
        </text>
        {state.region === 'saturation' && (
          <>
            <line
              x1={channelEnd}
              x2={channelEnd}
              y1="151"
              y2="351"
              stroke="#a96314"
              strokeDasharray="5 4"
            />
            <text
              x={Math.min(channelEnd - 7, 621)}
              y="349"
              textAnchor="end"
              fill="#9a5914"
              fontSize="13"
            >
              Pinch-off point
            </text>
          </>
        )}
        <path
          d={`M${left},358 V369 M${left},364 H${channelEnd} M${channelEnd},358 V369`}
          fill="none"
          stroke="#176db5"
          strokeWidth="1.5"
        />
        <text x={(left + channelEnd) / 2} y="387" textAnchor="middle" fill="#176db5" fontSize="13">
          Conducting length{' '}
          {shortened ? `Leff = ${fmt(state.effectiveLengthRatio * 100, 0)}% of L` : 'L'}
        </text>
        {shortened && (
          <text x="380" y="408" textAnchor="middle" fill="#9a5914" fontSize="13">
            Orange drain-end gap: electrons are swept through; current continues
          </text>
        )}
        <text x="380" y="438" textAnchor="middle" fill="#334f60" fontSize="13">
          {!on
            ? 'Below threshold: no strong inversion channel'
            : drainVoltage === 0
              ? 'Channel is present, but VDS = 0: no net electron drift'
              : 'Electron drift: source → drain     |     Conventional current: drain → source'}
        </text>
      </svg>
      <div className="mosfet-scene-key">
        <span>
          <i style={{ background: '#539ee1' }} />
          Mobile channel electrons
        </span>
        <span>
          <i style={{ background: '#f5ce8a' }} />
          Depletion and fixed ions
        </span>
        <span>Channel thickness and depletion depth are schematic.</span>
      </div>
    </div>
  );
}

function MosfetOutputDemo({ modulation }: { modulation: boolean }) {
  const { v, set, reset } = useParams({ VGS: 2.2, VDS: modulation ? 3.2 : 0.1, lambda: 0.12 });
  const [playing, setPlaying] = useState(true);
  const [sweeping, setSweeping] = useState(false);
  const [includeModulation, setIncludeModulation] = useState(true);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(false);
  }, []);
  useEffect(() => {
    if (!sweeping) return;
    if (v.VDS >= maxDrainVoltage) {
      setSweeping(false);
      return;
    }
    const timer = window.setTimeout(() => set('VDS', Math.min(maxDrainVoltage, v.VDS + 0.04)), 100);
    return () => window.clearTimeout(timer);
  }, [sweeping, v.VDS, set]);
  const lambda = includeModulation ? v.lambda : 0;
  const selected = mosfetOutput(v.VGS, v.VDS, threshold, beta, lambda);
  const profile = mosfetChannelProfile(v.VGS, v.VDS, threshold, lambda);
  const stage =
    selected.region === 'off'
      ? 'Cutoff'
      : v.VDS <= selected.overdrive * 0.1
        ? 'Resistor operation · low VDS'
        : selected.region === 'linear'
          ? 'Triode · channel tapering'
          : v.VDS <= selected.saturationVoltage + 0.001
            ? 'Pinch-off onset'
            : includeModulation && lambda > 0
              ? 'Saturation · channel-length modulation'
              : 'Saturation · ideal constant current';
  const status =
    selected.region === 'off'
      ? 'The gate is below threshold. Raising drain voltage alone does not create a gate-controlled electron channel in this ideal model.'
      : v.VDS === 0
        ? 'The gate has created an electron channel. With no drain-to-source voltage there is no net drift current.'
        : v.VDS <= selected.overdrive * 0.1
          ? 'The electron sheet is nearly uniform. A small drain voltage pushes electrons along it: the MOSFET behaves approximately like a resistor.'
          : selected.region === 'linear'
            ? 'The drain raises the local channel potential, reducing gate-to-channel voltage. Electron density falls toward the drain and the channel tapers. This is not channel-length modulation yet.'
            : includeModulation && lambda > 0 && v.VDS > selected.saturationVoltage + 0.001
              ? 'Beyond pinch-off, the drain-end depleted gap grows toward the source. The conducting channel gets shorter, and current rises slightly. Electrons still cross the gap.'
              : 'The drain-end inversion charge has reached zero. Additional drain voltage falls across the high-field drain-end region; it does not turn the transistor off.';
  const curve = (coefficient: number) =>
    Array.from({ length: 151 }, (_, i) => {
      const voltage = (i * maxDrainVoltage) / 150;
      return [voltage, mosfetOutput(v.VGS, voltage, threshold, beta, coefficient).drainCurrent] as [
        number,
        number,
      ];
    });
  const preset = (mode: 'off' | 'resistor' | 'triode' | 'pinch' | 'shorten') => {
    setSweeping(false);
    if (mode === 'off') {
      set('VGS', 0.45);
      set('VDS', 0.5);
      return;
    }
    const gate = Math.max(1.4, v.VGS),
      overdrive = gate - threshold;
    set('VGS', gate);
    set(
      'VDS',
      mode === 'resistor'
        ? overdrive * 0.05
        : mode === 'triode'
          ? overdrive * 0.6
          : mode === 'pinch'
            ? overdrive
            : Math.min(maxDrainVoltage, overdrive + 1.8),
    );
    if (mode === 'shorten') {
      setIncludeModulation(true);
      if (v.lambda === 0) set('lambda', 0.12);
    }
  };
  return (
    <DemoLayout
      controls={
        <Controls
          values={v}
          set={(key, value) => {
            setSweeping(false);
            set(key, value);
          }}
          reset={() => {
            reset();
            setPlaying(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
            setSweeping(false);
            setIncludeModulation(true);
          }}
          items={[
            {
              key: 'VDS',
              label: 'Drain-to-source voltage VDS',
              min: 0,
              max: maxDrainVoltage,
              step: 0.01,
              unit: 'V',
            },
            {
              key: 'VGS',
              label: 'Gate-to-source voltage VGS',
              min: 0,
              max: 3.6,
              step: 0.05,
              unit: 'V',
            },
            ...(includeModulation
              ? [
                  {
                    key: 'lambda',
                    label: 'Channel-length modulation λ',
                    min: 0,
                    max: 0.3,
                    step: 0.01,
                    unit: 'V⁻¹',
                  },
                ]
              : []),
          ]}
        >
          <Toggle
            label="Include channel-length modulation"
            checked={includeModulation}
            onChange={setIncludeModulation}
          />
          <div className="chips" role="group" aria-label="Operating region presets">
            <button type="button" onClick={() => preset('off')}>
              Cutoff
            </button>
            <button type="button" onClick={() => preset('resistor')}>
              Resistor
            </button>
            <button type="button" onClick={() => preset('triode')}>
              Triode
            </button>
            <button type="button" onClick={() => preset('pinch')}>
              At pinch-off
            </button>
            <button type="button" onClick={() => preset('shorten')}>
              Channel shortening
            </button>
          </div>
          <div className="chips" role="group" aria-label="Animation controls">
            <button
              type="button"
              className={playing ? 'active' : undefined}
              onClick={() => setPlaying((old) => !old)}
            >
              {playing ? 'Pause electrons' : 'Play electrons'}
            </button>
            <button
              type="button"
              className={sweeping ? 'active' : undefined}
              onClick={() => {
                if (!sweeping && v.VDS >= maxDrainVoltage) set('VDS', 0);
                setSweeping((old) => !old);
              }}
            >
              {sweeping ? 'Stop voltage sweep' : 'Sweep VDS upward'}
            </button>
          </div>
        </Controls>
      }
      calculation={
        <Calculation
          title="Connect the channel to the equations"
          forms={[
            {
              label: 'Local inversion sheet charge · before pinch-off',
              formula: String.raw`Q_n'(x)=-C_{ox}'[V_{GS}-V_T-V(x)]`,
            },
            {
              label: 'Triode current · small VDS gives resistor behavior',
              formula: String.raw`I_D=\beta[(V_{GS}-V_T)V_{DS}-V_{DS}^2/2]`,
            },
            { label: 'Pinch-off condition', formula: String.raw`V_{DS,sat}=V_{GS}-V_T` },
            {
              label: includeModulation
                ? 'Saturation with channel shortening'
                : 'Ideal saturation current',
              formula: includeModulation
                ? String.raw`I_D=\frac{\beta}{2}(V_{GS}-V_T)^2[1+\lambda(V_{DS}-V_{DS,sat})]`
                : String.raw`I_{D,sat}=\frac{\beta}{2}(V_{GS}-V_T)^2`,
            },
          ]}
          substitution={String.raw`V_{DS,sat}=${fmt(selected.saturationVoltage, 2)}\,\mathrm{V},\quad I_D=${fmt(selected.drainCurrent, 3)}\,\mathrm{mA}`}
        />
      }
    >
      <div className="mosfet-region-guide" role="status">
        <b>{stage}</b>
        <p>{status}</p>
      </div>
      <ChannelScene gateVoltage={v.VGS} drainVoltage={v.VDS} lambda={lambda} playing={playing} />
      <Metrics>
        <Metric label="Gate overdrive VGS − VT" value={fmt(selected.overdrive, 2)} unit="V" />
        <Metric label="Pinch-off voltage" value={fmt(selected.saturationVoltage, 2)} unit="V" />
        <Metric label="Drain current ID" value={fmt(selected.drainCurrent, 3)} unit="mA" />
        <Metric
          label="Drain-end electron density"
          value={fmt((profile.at(-1)?.relativeElectronDensity ?? 0) * 100, 0)}
          unit="% of source end"
        />
      </Metrics>
      <Plot
        title="Electron distribution along the silicon surface"
        xLabel="Position x/L · source → drain"
        yLabel="Relative electron sheet density"
        xDomain={[0, 1]}
        yDomain={[0, 1.12]}
        markers={
          selected.region === 'saturation'
            ? [{ x: selected.effectiveLengthRatio, label: 'Pinch-off' }]
            : []
        }
        series={[
          {
            name: 'At zero drain bias (same gate)',
            color: '#9eb5c5',
            dash: true,
            points: [
              [0, selected.overdrive > 0 ? 1 : 0],
              [1, selected.overdrive > 0 ? 1 : 0],
            ],
          },
          {
            name: 'Selected drain bias',
            color: '#176db5',
            points: profile.map((p) => [p.position, p.relativeElectronDensity]),
          },
        ]}
      />
      <p className="carrier-motion-summary">
        Density is normalized to the source end. A falling blue curve means fewer electrons per
        area, not a physically thick channel. The inversion layer stays close to the oxide. At
        pinch-off, low density and fast transit allow current to continue.
      </p>
      <Plot
        title="Drain current versus drain voltage"
        xLabel="VDS (V)"
        yLabel="ID (mA)"
        xDomain={[0, maxDrainVoltage]}
        yDomain={[
          0,
          Math.max(
            0.4,
            mosfetOutput(v.VGS, maxDrainVoltage, threshold, beta, lambda).drainCurrent * 1.15,
          ),
        ]}
        markers={[
          { x: selected.saturationVoltage, label: 'Pinch-off onset' },
          { x: v.VDS, label: 'Selected VDS' },
        ]}
        points={[
          {
            x: v.VDS,
            y: selected.drainCurrent,
            label: `${fmt(selected.drainCurrent, 2)} mA`,
            color: '#0b578e',
          },
        ]}
        series={[
          {
            name: includeModulation ? 'With channel-length modulation' : 'Ideal long-channel',
            color: '#176db5',
            points: curve(lambda),
          },
          ...(includeModulation
            ? [{ name: 'Ideal saturation', color: '#939eaa', dash: true, points: curve(0) }]
            : []),
        ]}
      />
      <p className="carrier-motion-summary">
        Illustrative long-channel NMOS: VT = 0.8 V, β = 1 mA/V², source and body grounded. Resistor
        operation is the low-VDS part of triode. Cutoff omits subthreshold leakage. Depletion shapes
        and particle speeds illustrate the mechanisms; they are not a two-dimensional electrostatic
        calculation. With λ = 0 the model neglects channel shortening.
      </p>
    </DemoLayout>
  );
}

export function PinchOffDemo() {
  return <MosfetOutputDemo modulation={false} />;
}
export function ChannelLengthModulationDemo() {
  return <MosfetOutputDemo modulation />;
}
