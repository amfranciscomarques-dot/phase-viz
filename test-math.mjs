import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

// Extract the pure DSP math helpers from index.html and verify them numerically.
const html = fs.readFileSync(new URL("./index.html", import.meta.url), "utf8");
const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
assert.ok(scriptMatch, "Expected inline <script> block");
const marker = "// ============================================================\n// APPLICATION STATE";
const pureSection = scriptMatch[1].split(marker)[0];
const sandbox = { Math };
vm.runInNewContext(
  `${pureSection}\nthis.exports = { solveAllpassForPhase, estimateFundamentalPhaseDeg, findBestLagAndPolarity, ALLPASS_Q };`,
  sandbox
);
const { solveAllpassForPhase, estimateFundamentalPhaseDeg, findBestLagAndPolarity } = sandbox.exports;

// 1. Verify 2nd-order all-pass phase formula matches target angle to <0.5 deg across 0..360
for (const deg of [30, 45, 90, 135, 180, 225, 270, 315]) {
  const f = 55;
  const ap = solveAllpassForPhase(f, deg, sandbox.exports.ALLPASS_Q, 48000);
  assert.equal(ap.active, true, `Expected active all-pass at ${deg} deg`);
  const r = f / ap.freq;
  // Exact continuous-time 2nd-order allpass phase: -2 * atan2(r/Q, 1 - r^2)
  let actualNegDeg = (2 * Math.atan2(r / ap.q, 1 - r * r) * 180) / Math.PI;
  if (actualNegDeg < 0) actualNegDeg += 360;
  assert.ok(
    Math.abs(actualNegDeg - deg) < 0.25,
    `Phase mismatch at ${deg} deg: got ${actualNegDeg.toFixed(3)} deg (f0=${ap.freq.toFixed(2)})`
  );
}
assert.equal(solveAllpassForPhase(55, 0).active, false);
assert.equal(solveAllpassForPhase(55, 360).active, false);

// 2. Verify single-bin DFT phase estimator recovers exact phase difference
const sr = 48000;
const N = 2048;
const freq = 55;
for (const expectedDeg of [-135, -90, -45, 0, 45, 90, 135, 180]) {
  const k = new Float32Array(N);
  const b = new Float32Array(N);
  const rad = (expectedDeg * Math.PI) / 180;
  for (let i = 0; i < N; i++) {
    const phi = (2 * Math.PI * freq * i) / sr;
    k[i] = Math.sin(phi);
    b[i] = Math.sin(phi + rad);
  }
  const got = estimateFundamentalPhaseDeg(k, b, freq, sr);
  assert.ok(got !== null);
  let err = Math.abs(got - expectedDeg);
  if (err > 180) err = 360 - err;
  assert.ok(err < 0.5, `DFT phase error for ${expectedDeg} deg: got ${got.toFixed(2)} deg`);
}

// 3. Verify findBestLagAndPolarity recovers known lag + polarity inversion
{
  const lagTrue = 120;
  const k = new Float32Array(N);
  const b = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const t = i / sr;
    const kickSig = Math.sin(2 * Math.PI * 55 * t) * Math.exp(-t * 10);
    k[i] = kickSig;
    const j = i + lagTrue;
    if (j < N) {
      b[i] = -Math.sin(2 * Math.PI * 55 * (j / sr)) * Math.exp(-(j / sr) * 10);
    }
  }
  const best = findBestLagAndPolarity(k, b, 300);
  assert.equal(best.polarity, -1, "Should detect inverted polarity");
  assert.ok(Math.abs(best.lagSamples - lagTrue) <= 2, `Expected lag ~${lagTrue}, got ${best.lagSamples}`);
}

console.log("phase-viz math tests passed (allpass, DFT phase estimator, lag/polarity alignment)");
