"use client";

/**
 * The threads as an instrument. Everything is synthesised: plucked strings in one soft scale and a
 * low hum that opens up as you travel. Silent until the visitor turns it on.
 */
const SCALE = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24, 27];
let ctx: AudioContext | null = null, out: GainNode, filter: BiquadFilterNode, hum: GainNode;
let strings: AudioBuffer[] = [];
let on = false, last = -1e3;
const listeners = new Set<() => void>();

export const soundOn = () => on;
export const onSound = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };

/** Karplus-Strong: a burst of noise circulating in a short loop decays like a plucked string. */
function string(c: AudioContext, hz: number) {
  const len = Math.floor(c.sampleRate * 2.4), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0), n = Math.round(c.sampleRate / hz);
  let prev = 0;
  for (let i = 0; i < n; i++) { prev = prev * 0.55 + (Math.random() * 2 - 1) * 0.45; d[i] = prev; }
  for (let i = n; i < len; i++) d[i] = 0.4985 * (d[i - n] + d[i - n + 1 > i - 1 ? i - 1 : i - n + 1]);
  for (let i = 0; i < len; i++) d[i] *= 1 - i / len;
  return buf;
}

function build() {
  const c = new AudioContext(); ctx = c;
  out = c.createGain(); out.gain.value = 0;
  const soft = c.createDynamicsCompressor(); out.connect(soft).connect(c.destination);
  strings = SCALE.map((s) => string(c, 146.83 * 2 ** (s / 12)));
  hum = c.createGain(); hum.gain.value = 0.05; filter = c.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 180; filter.Q.value = 2;
  [73.42, 73.7, 110.1].forEach((f) => { const o = c.createOscillator(); o.type = "sawtooth"; o.frequency.value = f; o.connect(filter); o.start(); });
  filter.connect(hum).connect(out);
}

export function setSound(value: boolean) {
  if (value && !ctx) build();
  on = value;
  if (ctx) {
    // The greeting waits for the audio device, which can take a moment to wake.
    if (value) void ctx.resume().then(() => { if (on) [0, 3, 5, 7].forEach((n, i) => setTimeout(() => pluck(n, 0.5), i * 110)); });
    out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(value ? 0.55 : 0, ctx.currentTime, 0.18);
    if (!value) setTimeout(() => { if (!on) void ctx?.suspend(); }, 900);
  }
  listeners.forEach((f) => f());
}

/** Play string `n` (any whole number; it wraps) at a strength of 0 to 1, panned -1 to 1. */
export function pluck(n: number, strength = 0.5, pan = 0) {
  if (!on || ctx?.state !== "running") return;
  const t = performance.now();
  if (t - last < 45) return;
  last = t;
  const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner();
  s.buffer = strings[((n % SCALE.length) + SCALE.length) % SCALE.length]; g.gain.value = Math.min(1, strength) * 0.7; p.pan.value = Math.max(-1, Math.min(1, pan)) * 0.7;
  s.connect(g).connect(p).connect(out); s.start();
}

/** The hum brightens with speed, 0 at rest to 1 at full tilt. */
export function travel(v: number) {
  if (!on || !ctx) return;
  filter.frequency.setTargetAtTime(150 + v * 900, ctx.currentTime, 0.15); hum.gain.setTargetAtTime(0.045 + v * 0.09, ctx.currentTime, 0.15);
}
