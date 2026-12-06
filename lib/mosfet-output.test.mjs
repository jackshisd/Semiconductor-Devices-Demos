import assert from 'node:assert/strict';
import test from 'node:test';
import { mosfetOutput, mosfetChannelProfile } from './mosfet-output.ts';

test('pinch-off joins the linear and ideal saturation currents continuously', () => {
  const before = mosfetOutput(2, 1.1999, 0.8, 1, 0);
  const at = mosfetOutput(2, 1.2, 0.8, 1, 0);
  const after = mosfetOutput(2, 3, 0.8, 1, 0);
  assert.equal(before.region, 'linear');
  assert.equal(at.region, 'saturation');
  assert.ok(Math.abs(before.drainCurrent - at.drainCurrent) < 1e-7);
  assert.equal(after.drainCurrent, at.drainCurrent);
});

test('zero drain bias leaves a uniform inversion sheet but no net drain current', () => {
  const profile = mosfetChannelProfile(2, 0, 0.8, 0.1);
  assert.ok(profile.every((p) => p.relativeElectronDensity === 1 && p.potential === 0));
  assert.equal(mosfetOutput(2, 0, 0.8, 1, 0.1).drainCurrent, 0);
  assert.ok(mosfetChannelProfile(0.5, 3, 0.8, 0.1).every((p) => p.relativeElectronDensity === 0));
});

test('triode profile follows the integrated drift relation and both contact potentials', () => {
  const profile = mosfetChannelProfile(2, 0.6, 0.8, 0.1);
  assert.equal(profile[0].potential, 0);
  assert.ok(Math.abs(profile.at(-1).potential - 0.6) < 1e-12);
  assert.ok(Math.abs(profile.at(-1).relativeElectronDensity - 0.5) < 1e-12);
  for (let i = 1; i < profile.length; i++) {
    const p = profile[i];
    assert.ok(p.relativeElectronDensity <= profile[i - 1].relativeElectronDensity);
    assert.ok(
      Math.abs(1.2 * p.potential - p.potential ** 2 / 2 - p.position * (1.2 * 0.6 - 0.6 ** 2 / 2)) <
        1e-12,
    );
  }
});

test('pinch-off and excess drain voltage occupy separate portions after channel shortening', () => {
  const state = mosfetOutput(2, 3.2, 0.8, 1, 0.1);
  const profile = mosfetChannelProfile(2, 3.2, 0.8, 0.1);
  const pinch = profile.find((p) => p.position === state.effectiveLengthRatio);
  assert.ok(pinch);
  assert.ok(Math.abs(pinch.potential - 1.2) < 1e-10);
  assert.ok(pinch.relativeElectronDensity < 1e-7);
  assert.equal(profile.at(-1).potential, 3.2);
  assert.ok(
    profile
      .filter((p) => p.position > state.effectiveLengthRatio)
      .every((p) => !p.inChannel && p.relativeElectronDensity === 0),
  );
});

test('channel-length modulation shortens effective length and raises saturation current', () => {
  const at = mosfetOutput(2, 1.2, 0.8, 1, 0.1);
  const beyond = mosfetOutput(2, 3.2, 0.8, 1, 0.1);
  assert.ok(beyond.effectiveLengthRatio < at.effectiveLengthRatio);
  assert.ok(beyond.drainCurrent > at.drainCurrent);
  assert.equal(beyond.drainCurrent / at.drainCurrent, 1.2);
  assert.equal(mosfetOutput(0.5, 4, 0.8, 1, 0.1).drainCurrent, 0);
});
