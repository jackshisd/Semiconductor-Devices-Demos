export type MosfetOutput = {
  overdrive: number;
  saturationVoltage: number;
  region: 'off' | 'linear' | 'saturation';
  drainCurrent: number;
  idealCurrent: number;
  effectiveLengthRatio: number;
};

// Long-channel square-law teaching model. beta is in mA/V²; currents are in mA.
export function mosfetOutput(
  gateVoltage: number,
  drainVoltage: number,
  thresholdVoltage: number,
  beta: number,
  lambda: number,
): MosfetOutput {
  const overdrive = Math.max(0, gateVoltage - thresholdVoltage);
  const saturationVoltage = overdrive;
  if (overdrive === 0)
    return {
      overdrive,
      saturationVoltage,
      region: 'off',
      drainCurrent: 0,
      idealCurrent: 0,
      effectiveLengthRatio: 1,
    };
  const saturated = drainVoltage >= saturationVoltage;
  const idealCurrent = saturated
    ? (beta * overdrive ** 2) / 2
    : beta * (overdrive * drainVoltage - drainVoltage ** 2 / 2);
  const excessVoltage = Math.max(0, drainVoltage - saturationVoltage);
  const lengthFactor = 1 + lambda * excessVoltage;
  return {
    overdrive,
    saturationVoltage,
    region: saturated ? 'saturation' : 'linear',
    idealCurrent,
    drainCurrent: idealCurrent * lengthFactor,
    effectiveLengthRatio: 1 / lengthFactor,
  };
}

export type MosfetChannelPoint = {
  position: number;
  potential: number;
  relativeElectronDensity: number;
  inChannel: boolean;
};

// Gradual-channel solution: integrating local sheet charge gives
// Vov*V(x) - V(x)^2/2 = (x/Leff)*(Vov*Vc - Vc^2/2).
// Density is normalized to the source-end strong-inversion sheet charge.
export function mosfetChannelProfile(
  gateVoltage: number,
  drainVoltage: number,
  thresholdVoltage: number,
  lambda: number,
  samples = 81,
): MosfetChannelPoint[] {
  const state = mosfetOutput(gateVoltage, drainVoltage, thresholdVoltage, 1, lambda);
  const end = state.effectiveLengthRatio;
  const channelDrop = Math.min(drainVoltage, state.overdrive);
  const positions = Array.from({ length: samples }, (_, i) => i / (samples - 1));
  if (end < 1 && !positions.includes(end)) positions.push(end);
  return positions
    .sort((a, b) => a - b)
    .map((position) => {
      if (state.region === 'off')
        return {
          position,
          potential: position * drainVoltage,
          relativeElectronDensity: 0,
          inChannel: false,
        };
      if (position > end) {
        const fraction = (position - end) / (1 - end);
        return {
          position,
          potential: state.overdrive + fraction * (drainVoltage - state.overdrive),
          relativeElectronDensity: 0,
          inChannel: false,
        };
      }
      const fraction = position / end;
      const remaining = Math.sqrt(
        Math.max(
          0,
          state.overdrive ** 2 - fraction * (2 * state.overdrive * channelDrop - channelDrop ** 2),
        ),
      );
      return {
        position,
        potential: state.overdrive - remaining,
        relativeElectronDensity: remaining / state.overdrive,
        inChannel: true,
      };
    });
}
