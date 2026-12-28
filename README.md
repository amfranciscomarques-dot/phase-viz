# Phase Cancellation Visualizer (`phase-viz`)

Interactive zero-install browser visualizer for psytrance / darkpsy kick + bass low-end phase relationships, serving as the web companion demo for [`fase-do-tono`](https://github.com/amfranciscomarques-dot/fase-do-tono).

**Live demo (GitHub Pages):** https://amfranciscomarques-dot.github.io/phase-viz/

## Features
- **Persistent Web Audio graph**: click-free polarity inversion, fractional bass time offset (`0–40 ms`), and an analytically tuned 2nd-order all-pass phase rotator (`0°–360°` at the selected bass fundamental).
- **Post-processing live analysis**: sample-aligned `2048`-point kick, processed bass, and mono sum waveforms, `20 Hz – 2 kHz` spectrum with low-end notch detector, ring-buffered Lissajous phase scope, zero-lag Pearson correlation meter, and Hann-windowed single-bin DFT fundamental phase readout.
- **Auto-Align**: searches lag + polarity on live kick/bass buffers to maximize low-end phase coherence (mirroring `fase-do-tono`).
- **Groove & character modes**: direct overlap (`K+B`) or classic psy `K-B-B-B` groove, `Darkpsy` / `Full-on` / `+ hi-hat` kicks, and `FM` / `Saw` / `Sub` basslines.

## Usage
Open `index.html` directly in any modern browser, or serve locally:

```bash
python3 -m http.server 8080
```

## Verification

```bash
node test-math.mjs
```
