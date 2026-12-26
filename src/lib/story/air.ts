import * as T from "three";
import { Reflector } from "three/addons/objects/Reflector.js";

/*
 * Sky, haze and water. All three share one description of the light, so the horizon, the far hills and the reflections always agree.
 * `night` runs from 0 (sunrise) to 1 (moonlight).
 */
const c = (v: string) => ({ value: new T.Color(v) });
/** Cloudy noise, worked out once and tiled every 16 units. Looking it up costs a fraction of computing it for each pixel. */
function grain() {
  const N = 256, d = new Uint16Array(N * N), rnd = Array.from({ length: 4 }, (_, o) => { const n = 16 << o; return Float32Array.from({ length: n * n }, () => Math.random()); });
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let s = 0, a = 0.52; for (let o = 0; o < 4; o++) { const n = 16 << o, u = (x / N) * n, v = (y / N) * n, i = Math.floor(u), j = Math.floor(v); let f = u - i, g = v - j; f *= f * (3 - 2 * f); g *= g * (3 - 2 * g); const r = rnd[o], i1 = (i + 1) % n, j1 = ((j + 1) % n) * n, j0 = j * n; s += a * ((r[j0 + i] * (1 - f) + r[j0 + i1] * f) * (1 - g) + (r[j1 + i] * (1 - f) + r[j1 + i1] * f) * g); a *= 0.5; } d[y * N + x] = T.DataUtils.toHalfFloat(s); }
  const t = new T.DataTexture(d, N, N, T.RedFormat, T.HalfFloatType); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
export const air = {
  grain: { value: typeof document === "undefined" ? null : grain() },
  t: { value: 0 }, night: { value: 0 }, sun: { value: new T.Vector3(0, 0.1, -1) }, glow: { value: 1 }, disk: { value: 0.165 },
  top: c("#74839f"), mid: c("#a9b4c8"), low: c("#e6ddc9"), disc: c("#f8efdb"), topN: c("#0b1222"), midN: c("#1b2740"), lowN: c("#5d6d8b"), discN: c("#f4efe0"),
};
const NOISE = `
  uniform sampler2D grain;
  float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p) { return texture2D(grain, p * 0.0625).r; }`;
const LIGHT = `
  uniform float t, night, glow, disk; uniform vec3 sun, top, mid, low, disc, topN, midN, lowN, discN;
  vec3 heaven(vec3 d) {
    float h = max(d.y, 0.0), near = max(dot(normalize(d), sun), 0.0);
    vec3 a = mix(low, mid, smoothstep(0.0, 0.2, h)); a = mix(a, top, smoothstep(0.14, 0.75, h)); vec3 b = mix(lowN, midN, smoothstep(0.0, 0.24, h)); b = mix(b, topN, smoothstep(0.16, 0.7, h));
    vec3 s = mix(a, b, night); float wide = pow(near, 7.0), tight = pow(near, 60.0);
    return s + mix(vec3(0.2, 0.15, 0.07), vec3(0.05, 0.065, 0.10), night) * wide * glow + mix(vec3(0.10, 0.08, 0.04), vec3(0.06, 0.07, 0.09), night) * tight * glow;
  }`;

export function createSky() {
  const m = new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false, uniforms: air,
    vertexShader: "varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec3 d; ${LIGHT} ${NOISE}
      void main() {
        vec3 r = normalize(d), s = heaven(r); float h = max(r.y, 0.0), near = dot(r, sun);
        // Long thin cloud, lit from below on the side of the sun.
        vec2 q = r.xz / (h + 0.16); float cloud = smoothstep(0.5, 0.86, fbm(q * vec2(0.55, 1.5) + vec2(t * 0.012, 0.0))) * smoothstep(0.02, 0.14, h) * (1.0 - smoothstep(0.4, 0.9, h));
        s = mix(s, mix(mix(vec3(0.8, 0.8, 0.81), vec3(0.93, 0.86, 0.74), pow(max(near, 0.0), 3.0)), vec3(0.2, 0.25, 0.36), night), cloud * mix(0.62, 0.5, night));
        float big = smoothstep(disk + 0.0016, disk - 0.0016, acos(clamp(near, -1.0, 1.0))); s = mix(s, mix(disc, discN * 0.96, night), big * (1.0 - cloud * 0.55) * glow);
        vec2 g = vec2(atan(r.x, r.z) * 90.0, r.y * 110.0), cell = floor(g); float k = hash(cell); vec2 o = fract(g) - 0.5 - (vec2(hash(cell + 3.1), hash(cell + 7.7)) - 0.5) * 0.7;
        s += vec3(1.0, 0.96, 0.88) * step(0.9, k) * smoothstep(0.09, 0.0, length(o)) * (0.5 + 0.5 * sin(t * (1.0 + k * 2.0) + k * 90.0)) * night * smoothstep(0.08, 0.3, h) * (1.0 - big) * (1.0 - cloud);
        gl_FragColor = vec4(s, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const o = new T.Mesh(new T.SphereGeometry(600, 48, 32), m); o.frustumCulled = false; /* Drawn after everything solid, so hidden sky costs nothing. */ o.renderOrder = 10; return o;
}

/** Hills that ring the water, each range paler than the one before it. */
export function createHills() {
  const g = new T.Group();
  [[330, 46, 0.86, 3], [250, 30, 0.66, 11], [185, 15, 0.42, 23]].forEach(([r, h, haze, seed]) => {
    const m = new T.ShaderMaterial({
      side: T.DoubleSide, fog: false, uniforms: { ...air, r: { value: r }, tall: { value: h }, haze: { value: haze }, seed: { value: seed } },
      vertexShader: `uniform float tall, seed; uniform vec3 sun; varying vec3 w; varying float k; ${NOISE} void main() { float a = atan(position.x, position.z); vec2 p = vec2(sin(a), cos(a)) * 5.0 + seed; float n = pow(fbm(p), 1.8) * 1.9 + pow(abs(noise(p * 3.1) - 0.5) * 2.0, 1.4) * 0.16; vec3 q = position; k = uv.y; q.y = k * n * tall * mix(0.1, 1.0, smoothstep(0.985, 0.8, dot(vec2(sin(a), cos(a)), normalize(sun.xz)))) - 1.0; w = (modelMatrix * vec4(q, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
      fragmentShader: `uniform float haze; varying vec3 w; varying float k; ${LIGHT} void main() { vec3 d = normalize(w - cameraPosition), air = heaven(vec3(d.x, 0.015, d.z)), rock = mix(vec3(0.22, 0.29, 0.42), vec3(0.03, 0.045, 0.085), night); float mist = haze + (1.0 - haze) * smoothstep(0.55, 0.0, k) * 0.85; gl_FragColor = vec4(mix(rock, air, mist), 1.0); }`,
    });
    const o = new T.Mesh(new T.CylinderGeometry(r, r, 1, 420, 10, true), m); o.frustumCulled = false; o.renderOrder = 9; g.add(o);
  });
  return g;
}

/** Slow sheets of mist lying on the water. */
export function createMist() {
  const g = new T.Group();
  const m = new T.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, side: T.DoubleSide, uniforms: { ...air, seed: { value: 0 } },
    vertexShader: "varying vec2 q; varying vec3 w; void main() { q = uv; w = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }",
    fragmentShader: `uniform float seed; varying vec2 q; varying vec3 w; ${LIGHT} ${NOISE} void main() { vec3 d = normalize(w - cameraPosition); float n = fbm(vec2(w.x * 0.045 + t * 0.03, w.y * 0.22 + w.z)), a = smoothstep(0.32, 0.8, n) * smoothstep(0.0, 0.12, q.y) * smoothstep(1.0, 0.25, q.y) * smoothstep(0.0, 0.2, q.x) * smoothstep(1.0, 0.8, q.x); gl_FragColor = vec4(heaven(vec3(d.x, 0.03, d.z)) * mix(1.03, 1.12, night), a * 0.55); }`,
  });
  return { group: g, add(z: number, w = 90, h = 5) { const o = new T.Mesh(new T.PlaneGeometry(w, h), m); o.position.set(0, h / 2 - 0.25, z); o.renderOrder = 12; g.add(o); } };
}

/** Still water. It mirrors the world, and every touch leaves a ring that travels outward. */
export function createWater(size: number, light = false) {
  const RINGS = 6, rings = Array.from({ length: RINGS }, () => new T.Vector4(0, 0, -99, 0)); let next = 0;
  const w = new Reflector(new T.PlaneGeometry(900, 900), {
    textureWidth: size, textureHeight: size, multisample: 0,
    shader: {
      name: "Water", uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, rings: { value: null }, ...air },
      vertexShader: "uniform mat4 textureMatrix; varying vec4 m; varying vec3 w; void main() { m = textureMatrix * vec4(position, 1.0); w = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }",
      fragmentShader: `uniform sampler2D tDiffuse; uniform vec4 rings[${RINGS}]; varying vec4 m; varying vec3 w; ${LIGHT} ${NOISE}
        float waves(vec2 p) { return fbm(p * vec2(0.35, 1.1) + vec2(t * 0.10, t * 0.16)) + 0.45 * fbm(p * vec2(1.3, 3.4) - vec2(t * 0.22, t * 0.3)); }
        void main() {
          vec2 p = w.xz; float far = length(w - cameraPosition), e = 0.12, h = waves(p); vec2 n = vec2(waves(p + vec2(e, 0.0)) - h, waves(p + vec2(0.0, e)) - h) / e * 0.42;
          for (int i = 0; i < ${RINGS}; i++) { float age = t - rings[i].z; if (age < 0.0 || age > 5.0) continue; vec2 v = p - rings[i].xy; float d = length(v), x = d - age * 2.1; n += (v / max(d, 0.05)) * sin(x * 7.0) * exp(-x * x * 1.6) * exp(-age * 0.9) * rings[i].w; }
          vec3 look = normalize(cameraPosition - w), up = normalize(vec3(-n.x * 0.13, 1.0, -n.y * 0.13)); float still = 1.0 / (1.0 + far * 0.035);
          vec2 uv = m.xy / m.w + n * 0.022 * still; vec3 mirror = texture2D(tDiffuse, uv).rgb;
          float edge = 0.1 + 0.9 * pow(1.0 - max(dot(look, up), 0.0), 3.4); vec3 deep = mix(vec3(0.27, 0.34, 0.47), vec3(0.018, 0.028, 0.055), night); vec3 s = mix(deep, mirror, clamp(edge + 0.22, 0.0, 1.0));
          vec3 d = normalize(w - cameraPosition); s = mix(s, heaven(vec3(d.x, 0.012, d.z)), smoothstep(60.0, 300.0, far)); gl_FragColor = vec4(s, 1.0);
        }`,
    },
  });
  // The reflector copies its uniforms; these have to stay shared.
  const m = w.material as T.ShaderMaterial; Object.assign(m.uniforms, air); m.uniforms.rings = { value: rings }; w.rotation.x = -Math.PI / 2;
  // On phones the mirror is drawn every second frame. The waves hide the difference.
  if (light) { const draw = w.onBeforeRender; let beat = 0; w.onBeforeRender = function (...a) { if (beat++ % 2 === 0) draw.apply(this, a); }; }
  w.renderOrder = 8; w.frustumCulled = false;
  return { mesh: w, touch(x: number, z: number, force = 1) { rings[next++ % RINGS].set(x, z, air.t.value, force); } };
}
