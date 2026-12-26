import * as T from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import type { ServiceId } from "@/content/services";
import { brandName } from "@/lib/brand";
import { build, look } from "@/lib/build";
import { LOGO_STAR, LOGO_SWEEP, LOGO_WING } from "@/lib/logo";
import { drawing, sketching, type Stroke } from "@/lib/drawing";
import { board } from "@/lib/orders";
import { INK } from "./ink";
import { LAY } from "./stops";
import { drawBoard, drawPart, drawPhone, drawSite, screen, type Part } from "./screens";

export { INK };
const plaster = (color: string, roughness = 0.86) => new T.MeshStandardMaterial({ color, roughness });
export const mat = { /* Fully matte: any shine turns the navy grey. */ navy: new T.MeshLambertMaterial({ color: INK.navy }), cream: plaster(INK.cream), mist: plaster(INK.mist), steel: plaster(INK.steel, 0.7), light: plaster(INK.light) };

const cast = <M extends T.Mesh>(m: M) => { m.castShadow = m.receiveShadow = true; return m; };
export const box = (w: number, h: number, d: number, m: T.Material, x = 0, y = 0, z = 0) => { const b = cast(new T.Mesh(new T.BoxGeometry(w, h, d), m)); b.position.set(x, y, z); return b; };
export const ball = (r: number, m: T.Material, x = 0, y = 0, z = 0) => { const b = cast(new T.Mesh(new T.SphereGeometry(r, 36, 24), m)); b.position.set(x, y, z); return b; };

/** A wall with an arched opening, standing on y = 0. */
export function archShape(w: number, h: number, r: number, foot: number) {
  const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath();
  const p = new T.Path(); p.moveTo(-r, 0); p.lineTo(-r, foot); p.absarc(0, foot, r, Math.PI, 0, true); p.lineTo(r, 0); p.closePath(); s.holes.push(p);
  return s;
}
export const arch = (w: number, h: number, r: number, foot: number, depth: number) => { const g = new T.ExtrudeGeometry(archShape(w, h, r, foot), { depth, bevelEnabled: false, curveSegments: 30 }); /* Just under the floor, so the sill never flickers through it. */ g.translate(0, -0.03, -depth / 2); return g; };

// The mark, extruded from the supplied logo paths. Never redrawn, only given depth.
const shapes = new Map<string, T.Shape[]>();
const shapesOf = (d: string) => { let s = shapes.get(d); if (!s) { s = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths.flatMap((p) => p.toShapes()); shapes.set(d, s); } return s; };
const PIECES = { wing: LOGO_WING, sweep: LOGO_SWEEP, star: LOGO_STAR };
export type Piece = keyof typeof PIECES;

/** Any pieces of the mark at the height the whole logo would have, centred on the whole logo. */
export function logo(h: number, m: T.Material, pieces: Piece[] = ["wing", "sweep", "star"], depth = 66) {
  const g = new T.Group(), k = h / 850;
  for (const n of pieces) {
    const geo = new T.ExtrudeGeometry(shapesOf(PIECES[n]), { depth, bevelSize: n === "star" ? 2 : 5, bevelThickness: 8, bevelSegments: 3, curveSegments: 18 });
    geo.translate(-523, -425, -depth / 2); geo.scale(k, -k, k); flip(geo);
    const mesh = cast(new T.Mesh(geo, m)); mesh.name = n; g.add(mesh);
  }
  return g;
}
/** Mirroring y turned the faces inside out; turn them back. */
function flip(geo: T.BufferGeometry) {
  const p = geo.getAttribute("position") as T.BufferAttribute, uv = geo.getAttribute("uv") as T.BufferAttribute;
  for (const a of [p, uv]) for (let i = 0; i < a.count; i += 3) for (let c = 0; c < a.itemSize; c++) { const v = a.array[(i + 1) * a.itemSize + c]; a.array[(i + 1) * a.itemSize + c] = a.array[(i + 2) * a.itemSize + c]; a.array[(i + 2) * a.itemSize + c] = v; }
  geo.computeVertexNormals();
}
/** How dark it is, shared with the shaders below. */
export const after = { value: 0 };
/**
 * Counterchange: a navy thing seen partly against light and partly against navy turns cream wherever it would vanish.
 * `light` is GLSL for the bright shape behind it. It gets `look`, which finds where this pixel's line of sight meets the
 * plane at a given z, and returns a distance that is negative over the bright shape.
 */
export type Zone = { z: number; light: string; /** Only from this close, so zones don't reach into each other. */ near: number };
export function counter(m: T.MeshLambertMaterial | T.MeshStandardMaterial, ...zones: Zone[]) {
  const own = m.clone(), ink = (c: string) => `vec3(${new T.Color(c).toArray().map((n) => n.toFixed(4)).join(",")})`;
  own.onBeforeCompile = (s) => {
    s.uniforms.uNight = after;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vSeen;").replace("#include <project_vertex>", "#include <project_vertex>\nvSeen = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vSeen;\nuniform float uNight;\nvec2 look(float z) { vec3 r = vSeen - cameraPosition; return cameraPosition.xy + r.xy * ((z - cameraPosition.z) / r.z); }\n${zones.map((o, i) => `float light${i}() { ${o.light} }`).join("\n")}`)
      .replace("#include <color_fragment>", `#include <color_fragment>\n${zones.map(({ z, near }, i) => `if (cameraPosition.z > ${z.toFixed(2)} && cameraPosition.z < ${(z + near).toFixed(2)} && vSeen.z > ${z.toFixed(2)}) { float d = light${i}(), e = max(fwidth(d), 1e-4); diffuseColor.rgb = mix(${ink(INK.navy)}, ${ink(INK.cream)}, smoothstep(-e, e, d)); }`).join("\n")}`);
  };
  own.customProgramCacheKey = () => JSON.stringify(zones);
  return own;
}
/** The logo's star on its own: 1 unit tall, centred, with a raised centre. */
export function star(m: T.Material) {
  const geo = new T.ExtrudeGeometry(shapesOf(LOGO_STAR), { depth: 10, bevelSize: -14, bevelOffset: 0, bevelThickness: 22, bevelSegments: 1, curveSegments: 10 });
  geo.center(); const k = 1 / 138; geo.scale(k, -k, k); flip(geo);
  return cast(new T.Mesh(geo, m));
}

/** Loads project images at a sensible size, a few at a time. */
export type Load = (path: string, onto: T.MeshBasicMaterial) => void;
const print = (load: Load, path: string) => { const m = new T.MeshBasicMaterial({ color: INK.mist }); load(path, m); return m; };
/** A printed sheet: picture on the front, solid edges and back. */
export function sheet(load: Load, path: string, w: number, h: number, d = 0.05, edge: T.Material = mat.light) {
  const side = [edge, edge, edge, edge]; return cast(new T.Mesh(new T.BoxGeometry(w, h, d), [...side, print(load, path), edge]));
}

/** A screen that shows a drawn picture. */
const lit = (map: T.Texture, w: number, h: number, d: number) => { const e = mat.navy; return cast(new T.Mesh(new T.BoxGeometry(w, h, d), [e, e, e, e, new T.MeshBasicMaterial({ map }), e])); };

export type Toy = { group: T.Group; tick: (t: number) => void };
const toy = (build: (g: T.Group) => (t: number) => void): Toy => { const group = new T.Group(); return { group, tick: build(group) }; };

/** One working model per service. Each stands on y = 0, about two units tall. */
export const models: Record<ServiceId, (load: Load) => Toy> = {
  "brand-identity": () => toy((g) => {
    const l = logo(1.75, mat.navy); l.position.y = 1.1; g.add(l);
    const ring = cast(new T.Mesh(new T.TorusGeometry(1.35, 0.045, 12, 90), mat.steel)); ring.position.y = 1.1; g.add(ring);
    const dots = [0, 1, 2].map(() => { const b = ball(0.12, mat.mist); g.add(b); return b; });
    return (t) => { l.rotation.y = Math.sin(t * 0.8) * 0.5; ring.rotation.set(1.15, Math.sin(t * 0.5) * 0.3, 0); dots.forEach((b, i) => { const a = t * 0.9 + i * 2.1; b.position.set(Math.cos(a) * 1.35, Math.sin(a) * 1.35, 0).applyEuler(ring.rotation); b.position.y += 1.1; }); };
  }),
  "graphic-design": (load) => toy((g) => {
    const s = [1, 2, 3].map((n) => { const p = sheet(load, `monsoon-sessions/poster-${n}`, 1.25, 1.75); p.geometry.translate(0, 0.875, 0); g.add(p); return p; });
    return (t) => s.forEach((p, i) => { p.position.set((i - 1) * 0.86, 0.12, i === 1 ? 0.35 : 0); p.rotation.set(-0.06, (1 - i) * 0.3, (1 - i) * 0.1 + Math.sin(t * 1.3 + i) * 0.035); });
  }),
  "social-media": (load) => toy((g) => {
    const s = ["kora/vessel", "pahar/post", "monsoon-sessions/poster-3", "kora/grid", "halflight/poster", "pahar/label"].map((n) => { const p = sheet(load, n, 0.95, 1.25, 0.06); g.add(p); return p; });
    return (t) => s.forEach((p, i) => { const a = t * 0.45 + (i / s.length) * Math.PI * 2; p.position.set(Math.sin(a) * 1.2, 1.05 + Math.sin(a * 2 + t) * 0.12, Math.cos(a) * 1.2); p.rotation.y = a; });
  }),
  "motion-graphics": () => toy((g) => {
    for (const z of [-0.55, 0.55]) { g.add(box(2.5, 0.07, 0.07, mat.navy, 0, 2.05, z)); for (const x of [-1.22, 1.22]) g.add(box(0.07, 2.05, 0.07, mat.navy, x, 1.02, z)); }
    const arms = [-2, -1, 0, 1, 2].map((i) => {
      const a = new T.Group(); a.position.set(i * 0.4, 2.05, 0); a.add(ball(0.2, i % 2 ? mat.steel : mat.navy, 0, -1.45, 0));
      for (const z of [-1, 1]) { const w = cast(new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 1.55), mat.steel)); w.position.set(0, -0.72, z * 0.27); w.rotation.x = -z * 0.36; a.add(w); }
      g.add(a); return a;
    });
    return (t) => { const s = Math.sin(t * 3.1); arms[0].rotation.z = s < 0 ? s * 0.75 : 0; arms[4].rotation.z = s > 0 ? s * 0.75 : 0; };
  }),
  "reels-video": (load) => toy((g) => {
    const s = new T.Shape(); s.absarc(0, 0, 0.72, 0, Math.PI * 2); for (let i = 0; i < 5; i++) { const h = new T.Path(), a = (i / 5) * Math.PI * 2; h.absarc(Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0.17, 0, Math.PI * 2, true); s.holes.push(h); }
    const geo = new T.ExtrudeGeometry(s, { depth: 0.16, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 30 });
    const a = cast(new T.Mesh(geo, mat.navy)), b = cast(new T.Mesh(geo, mat.steel)); a.position.set(-0.72, 0.76, -0.1); b.position.set(-0.35, 1.72, -0.42); b.scale.setScalar(0.72); g.add(a, b);
    const phone = sheet(load, "pahar/reel", 0.98, 1.74, 0.1, mat.navy); g.add(phone);
    return (t) => { a.rotation.z = t * 1.1; b.rotation.z = -t * 1.5; phone.position.set(0.68, 0.98 + Math.sin(t * 1.4) * 0.06, 0.3); phone.rotation.set(0, -0.22 + Math.sin(t * 0.7) * 0.12, -0.06); };
  }),
  // A website that is only as finished as the visitor has scrolled. See src/lib/build.ts.
  "digital-experiences": () => toy((g) => {
    const main = screen(1024, 666, 0.8), small = screen(300, 645), page = lit(main.map, 2.75, 1.79, 0.08), phone = lit(small.map, 0.56, 1.204, 0.07);
    page.position.set(0, 1.2, 0); g.add(page, phone); let drawn = "", at = 0, phoneFor = "", style = look.get(), changed = -9, layersFor = "";
    const sheetGeo = new T.PlaneGeometry(2.75, 1.79), rim = new T.EdgesGeometry(sheetGeo);
    // The page comes apart into the layers it is made of, then closes up again.
    const layers = (["art", "type", "button"] as Part[]).map((part, i) => { const s = screen(1024, 666, 0.7), m = new T.Mesh(sheetGeo, new T.MeshBasicMaterial({ map: s.map, transparent: true, side: T.DoubleSide })); m.renderOrder = i * 2 + 2; page.add(m); const glass = new T.Mesh(sheetGeo, new T.MeshBasicMaterial({ color: INK.navy, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false })); glass.position.z = -0.01; glass.renderOrder = i * 2 + 1; m.add(glass, new T.LineSegments(rim, new T.LineBasicMaterial({ color: INK.navy }))); return { part, s, m, glass }; });
    const ease = (v: number) => { const k = Math.max(0, Math.min(1, v)); return k * k * (3 - 2 * k); };
    return (t) => {
      const k = build.get(), name = brandName(), now = look.get(); if (now !== style) { style = now; changed = t; }
      const since = t - changed, open = Math.max(ease((k - 0.6) / 0.07) * (1 - ease((k - 0.77) / 0.07)), k > 0.5 ? ease(since / 0.22) * (1 - ease((since - 0.6) / 0.55)) : 0), apart = open > 0.002;
      const live = k > 0.75 && !apart, key = `${name}${style}${apart ? "apart" : k}`;
      if ((key !== drawn && (t - at > 0.03 || apart)) || (live && t - at > 0.066) || !drawn) { if (apart) drawPart(main.x, "ground", style, name); else drawSite(main.x, k, t, name, style); main.map.needsUpdate = true; drawn = key; at = t; }
      if (apart && layersFor !== name + style) { layersFor = name + style; for (const l of layers) { l.s.x.clearRect(0, 0, 1024, 666); drawPart(l.s.x, l.part, style, name); l.s.map.needsUpdate = true; } }
      if (phoneFor !== `${name}/${style}`) { phoneFor = `${name}/${style}`; drawPhone(small.x, name, style); small.map.needsUpdate = true; }
      layers.forEach((l, i) => { l.m.visible = apart; l.m.position.z = 0.046 + open * (0.4 + i * 0.42); l.glass.material.opacity = open * 0.3; });
      const out = Math.max(0, Math.min(1, (k - 0.86) / 0.12)), e = 1 - Math.pow(1 - out, 3); phone.visible = e > 0.01; phone.scale.setScalar(Math.max(0.01, e));
      phone.position.set(1.18, 0.68, 0.15 + e * 0.6 + open * 0.5); page.rotation.y = Math.sin(t * 0.5) * 0.1 - open * 0.95; page.rotation.x = open * 0.12; page.position.z = -open * 0.3; phone.rotation.y = Math.sin(t * 0.5) * 0.1;
    };
  }),
  // The owner's dashboard, live, with one block for every finished order. Eight make a crate, and the crate leaves. See src/lib/orders.ts.
  "web-apps": () => toy((g) => {
    const face = screen(1024, 666), panel = lit(face.map, 2.5, 1.626, 0.08); panel.position.set(0, 1.84, -0.55); g.add(panel);
    const tones = [mat.cream, mat.steel, mat.mist, mat.light], TALL = 8, level = (n: number) => (n ? ((n - 1) % TALL) + 1 : 0);
    const stacks = tones.map((m, i) => {
      const x = (i - 1.5) * 0.6; g.add(box(0.5, 0.05, 0.62, mat.steel, x, 0.025, 0.42)); const crate = box(0.5, 1.1, 0.56, m, x, 0.6, 0.42), band = box(0.515, 0.1, 0.575, mat.navy); crate.add(band); crate.visible = false; g.add(crate);
      return { crate, up: 0, n: -1, blocks: Array.from({ length: TALL }, (_, n) => { const b = box(0.44, 0.125, 0.5, m, x, 0, 0.42), rest = 0.115 + n * 0.135; b.position.y = rest; b.rotation.y = Math.sin(n * 5 + i) * 0.09; g.add(b); return { b, rest, v: 0, on: true }; }) };
    });
    let drawn: unknown = null, called = "", was = 0, first = true; const bars = [...board.get().done];
    return (t) => {
      const b = board.get(), name = brandName(), dt = Math.min(0.05, Math.max(0, t - was)); was = t; let moving = false;
      b.done.forEach((n, i) => { const d = n - bars[i]; if (Math.abs(d) > 0.01) { bars[i] += d * (1 - Math.exp(-dt * 9)); moving = true; } else bars[i] = n; });
      if (b !== drawn || name !== called || moving) { drawn = b; called = name; drawBoard(face.x, b, name, bars); face.map.needsUpdate = true; }
      stacks.forEach((s, i) => {
        const n = b.done[i], full = level(n);
        if (s.n >= 0 && n > s.n && Math.ceil(n / TALL) > Math.ceil(s.n / TALL)) { s.crate.visible = true; s.crate.position.y = 0.6; s.crate.rotation.y = 0; s.up = 1.5; for (const o of s.blocks) o.on = false; }
        s.n = n;
        if (s.crate.visible) { s.up += dt * 9; s.crate.position.y += s.up * dt; s.crate.rotation.y += dt * 2.4; if (s.crate.position.y > 9) s.crate.visible = false; }
        s.blocks.forEach((o, j) => {
          const on = j < full; if (on && !o.on && !first) { o.b.position.y = o.rest + 2.6; o.v = 0; } o.on = on; o.b.visible = on;
          if (o.b.position.y > o.rest || o.v) { o.v -= dt * 15; o.b.position.y += o.v * dt; if (o.b.position.y <= o.rest) { o.b.position.y = o.rest; o.v = o.v < -1 ? -o.v * 0.32 : 0; } }
        });
      }); first = false;
    };
  }),
};

/** A visitor's drawing at one of the four moments, about two units across and standing over y = 0. */
function sculpt(strokes: Stroke[], stage: number, /** Keep the pad's own framing, so nothing shifts while a line is being drawn. */ steady = false) {
  const all = strokes.flat(), xs = all.map((p) => p[0]), ys = all.map((p) => p[1]); let l = Math.min(...xs), r = Math.max(...xs), t = Math.min(...ys), b = Math.max(...ys);
  if (steady) { l = 0; r = 300; t = 0; b = 200; }
  const k = Math.min((steady ? 3 : 2.3) / Math.max(30, r - l), (steady ? 2.2 : 1.75) / Math.max(30, b - t)), g = new T.Group(), up = new T.Vector3(0, 1, 0), thick = [0.032, 0.026, 0.1, 0.115][stage];
  strokes.forEach((s, i) => {
    const ink = stage === 2 ? [mat.navy, mat.steel, mat.mist][i % 3] : mat.navy, piece = new T.Group(), pts = s.map(([x, y]) => new T.Vector3((x - (l + r) / 2) * k, ((t + b) / 2 - y) * k, 0)); g.add(piece);
    if (pts.length < 2) { piece.add(ball(thick * 1.6, ink, pts[0].x, pts[0].y, 0)); return; }
    if (stage === 1) {
      const gap = Math.max(1, Math.ceil(pts.length / 9)), knots = pts.filter((_, n) => n % gap === 0 || n === pts.length - 1);
      // A box of rods: the line twice, front and back, tied together at every knot.
      const rod = (a: T.Vector3, z: T.Vector3) => { const m = cast(new T.Mesh(new T.CylinderGeometry(thick, thick, a.distanceTo(z), 8), mat.navy)); m.position.copy(a).add(z).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(up, z.clone().sub(a).normalize()); piece.add(m); };
      const set = (z: number) => knots.map((p) => new T.Vector3(p.x, p.y, z)), f = set(0.2), h = set(-0.2);
      f.forEach((p, n) => { rod(p, h[n]); if (n) { rod(f[n - 1], p); rod(h[n - 1], h[n]); } for (const q of [p, h[n]]) piece.add(ball(0.06, mat.steel, q.x, q.y, q.z)); }); return;
    }
    const curve = new T.CatmullRomCurve3(pts, false, "centripetal");
    if (stage === 3) {
      // A thin tube that can be blown up: the fat one is stored beside it as a second shape.
      let soft = pts; if (pts.length > 2) for (let c = 0; c < 2; c++) soft = [soft[0], ...soft.slice(1).flatMap((p, q) => [soft[q].clone().lerp(p, 0.25), soft[q].clone().lerp(p, 0.75)]), soft[soft.length - 1]];
      const bend = new T.CatmullRomCurve3(soft, false, "centripetal"), wide = new T.Box3().setFromPoints(pts).getSize(new T.Vector3()).length(), FAT = Math.max(0.055, Math.min(0.135, wide * 0.13)), n = Math.min(220, Math.max(48, soft.length * 4)), tone = [mat.navy, mat.steel, mat.mist, mat.light][i % 4], shine = new T.MeshPhongMaterial({ color: tone.color, specular: INK.steel, shininess: 46 }), slim = new T.TubeGeometry(bend, n, 0.03, 16), fat = new T.TubeGeometry(bend, n, FAT, 16);
      slim.morphAttributes.position = [fat.getAttribute("position")]; const m = cast(new T.Mesh(slim, shine)); m.morphTargetInfluences = [0]; m.userData.air = true; piece.add(m);
      for (const e of [pts[0], pts[pts.length - 1]]) { const b = ball(FAT, shine, e.x, e.y, 0); b.userData.cap = 0.03 / FAT; piece.add(b); }
      piece.position.z = ((i % 3) - 1) * 0.1; return;
    }
    const layers = stage === 0 ? [0] : [-0.12, 0, 0.12];
    for (const z of layers) { const m = cast(new T.Mesh(new T.TubeGeometry(curve, Math.min(160, pts.length * 4), thick, stage ? 12 : 7), ink)); m.position.z = z; piece.add(m); for (const e of [pts[0], pts[pts.length - 1]]) piece.add(ball(thick, ink, e.x, e.y, z)); }
  });
  g.position.y = 1.2; return g;
}
/** Blows the last stage up. 0 is a wire, 1 is full of air. */
export function inflate(g: T.Object3D, k: number) { g.traverse((o) => { if (o instanceof T.Mesh) { if (o.userData.air) o.morphTargetInfluences![0] = k; if (o.userData.cap) o.scale.setScalar(o.userData.cap + (1 - o.userData.cap) * k); } }); }
/** The finished sculpture on its own, for the poster. */
export const finished = () => { const g = sculpt(drawing.get(), 3); inflate(g, 1); return g; };
const scrap = (g: T.Group) => g.traverse((o) => { if (o instanceof T.Mesh) { o.geometry.dispose(); if (o.userData.air) (o.material as T.Material).dispose(); } });
/** Where the camera is along the building. */
export const viewer = { z: 0 };
/** Swaps a stage of the stairs for the visitor's own drawing as soon as there is one. */
export const orTheirs = (stage: number, make: () => Toy) => () => {
  const ours = make(), group = new T.Group(); group.add(ours.group); let seen: Stroke[] = [], theirs: T.Group | null = null, born = 0, fresh = true, was = 0, air = 0, blow = 0;
  return { group, tick: (t: number) => {
    const pen = stage ? null : sketching.get(), now = pen ?? drawing.get(), dt = Math.min(0.04, Math.max(0, t - was)); was = t;
    if (now !== seen || fresh) {
      // Growing by one line at a time shouldn't make the whole thing pop again.
      const first = !theirs || !now.length || (stage > 0 && now.length <= seen.length); fresh = false; seen = now; if (theirs) { group.remove(theirs); scrap(theirs); }
      theirs = now.length ? sculpt(now, stage, !!pen || !stage) : null; if (theirs) { group.add(theirs); if (first) born = t; inflate(theirs, air); } ours.group.visible = !theirs;
    }
    if (!theirs) { ours.tick(t); return; }
    const e = Math.min(1, (t - born) / 0.7), pop = 1 + 2.2 * Math.pow(e - 1, 3) + 1.2 * Math.pow(e - 1, 2); theirs.scale.setScalar(Math.max(0.01, pop) * (stage === 3 ? 1.22 : 1)); theirs.rotation.y = pen ? 0 : Math.sin(t * 0.7) * 0.5;
    if (stage === 2) { const k = 0.5 + 0.5 * Math.sin(t * 0.8); theirs.children.forEach((c, i) => c.position.set(Math.sin(i * 2.4) * 0.12 * k, Math.cos(i * 1.7) * 0.1 * k, ((i % 3) - 1) * 0.42 * k)); }
    if (stage === 3) {
      // Air goes in when the visitor steps onto the last landing, with a wobble once it is full.
      const goal = viewer.z - LAY.landing(3).z < 9.5 ? 1 : 0; blow += ((goal - air) * 34 - blow * 4.6) * dt; air = Math.max(0, air + blow * dt); inflate(theirs, air); theirs.position.y = 1.42 + Math.sin(t * 1.3) * 0.07;
    }
  } };
};

/** The same idea at four moments: a scribble, a frame, loose pieces, the finished thing. */
export const stages: (() => Toy)[] = [
  () => toy((g) => {
    const pts = Array.from({ length: 46 }, (_, i) => { const a = i * 2.4, b = i * 1.37; return new T.Vector3(Math.sin(a) * Math.cos(b), Math.cos(a * 0.7 + b), Math.sin(b * 1.3) * Math.cos(a)).multiplyScalar(0.62 + 0.38 * Math.sin(i * 1.9)); });
    const m = cast(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 620, 0.03, 7, true), mat.navy)); m.position.y = 1.2; g.add(m);
    return (t) => { m.rotation.set(t * 0.3, t * 0.45, 0); };
  }),
  () => toy((g) => {
    const ico = new T.IcosahedronGeometry(1), e = new T.EdgesGeometry(ico), p = e.getAttribute("position"), body = new T.Group(), up = new T.Vector3(0, 1, 0), seen = new Set<string>();
    for (let i = 0; i < p.count; i += 2) {
      const a = new T.Vector3().fromBufferAttribute(p, i), b = new T.Vector3().fromBufferAttribute(p, i + 1), rod = cast(new T.Mesh(new T.CylinderGeometry(0.026, 0.026, a.distanceTo(b)), mat.navy));
      rod.position.copy(a).add(b).multiplyScalar(0.5); rod.quaternion.setFromUnitVectors(up, b.clone().sub(a).normalize()); body.add(rod);
      for (const v of [a, b]) { const k = v.toArray().map((n) => n.toFixed(2)).join(); if (!seen.has(k)) { seen.add(k); body.add(ball(0.085, mat.steel, v.x, v.y, v.z)); } }
    }
    body.position.y = 1.2; g.add(body); return (t) => { body.rotation.set(t * 0.25, t * 0.4, 0); };
  }),
  () => toy((g) => {
    const w = logo(1.95, mat.steel, ["wing"]), s = logo(1.95, mat.navy, ["sweep"]), st = logo(1.95, mat.mist, ["star"]); g.add(w, s, st);
    return (t) => { const k = 0.5 + 0.5 * Math.sin(t * 0.7); w.position.set(-0.25 * k, 1.25 + 0.3 * k, 0.45 * k); s.position.set(0, 1.2 - 0.14 * k, 0); st.position.set(0.3 * k, 1.25 + 0.2 * k, -0.4 * k); w.rotation.y = 0.5 * k; s.rotation.y = -0.25 * k; };
  }),
  () => toy((g) => { const l = logo(2.1, mat.navy); l.position.y = 1.25; g.add(l); return (t) => { l.rotation.y = Math.sin(t * 0.7) * 0.35; }; }),
];

/** Standing letters, any script: a stack of thin cut-outs, so a visitor's own name can be built on the spot. */
export function letters(lines: string[], width: number, maxH: number, front: string, side: string, family: string, dress = (m: T.MeshLambertMaterial) => m) {
  const S = 220, c = document.createElement("canvas"), x = c.getContext("2d")!, font = `680 ${S}px ${family}`;
  x.font = font; const wide = Math.max(...lines.map((l) => x.measureText(l).width)), lead = S * 0.9;
  const k = Math.min(1, 2048 / wide); c.width = Math.ceil((wide + 20) * k); c.height = Math.ceil((lead * lines.length + S * 0.22) * k);
  x.scale(k, k); x.font = font; x.textAlign = "center"; x.textBaseline = "alphabetic"; x.fillStyle = "#fff"; lines.forEach((l, i) => x.fillText(l, (wide + 20) / 2, S * 0.8 + i * lead));
  const map = new T.CanvasTexture(c); map.anisotropy = 8;
  let w = width, h = (w * c.height) / c.width; if (h > maxH) { w *= maxH / h; h = maxH; }
  const g = new T.Group(), geo = new T.PlaneGeometry(w, h); geo.translate(0, h / 2 - h * 0.05, 0);
  const cut = (color: string) => dress(new T.MeshLambertMaterial({ alphaMap: map, alphaTest: 0.5, color, side: T.DoubleSide }));
  const f = cut(front), s = new T.MeshLambertMaterial({ alphaMap: map, alphaTest: 0.5, color: side, side: T.DoubleSide }), depth = Math.min(0.42, h * 0.12), n = 12;
  for (let i = 0; i < n; i++) { const m = new T.Mesh(geo, i === 0 ? f : s); m.position.z = -(i / (n - 1)) * depth; m.receiveShadow = i === 0; if (i === 0 || i === n - 1) { m.castShadow = true; } g.add(m); }
  g.userData.h = h; g.userData.front = f; g.userData.free = () => { map.dispose(); geo.dispose(); f.dispose(); s.dispose(); };
  return g;
}
