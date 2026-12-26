import * as T from "three";
import { projects } from "@/content/projects";
import { services, type ServiceId } from "@/content/services";
import { fold } from "@/lib/fold";
import { studioHidden } from "@/lib/entrance";
import { nightAt, sky as time } from "@/lib/sky";
import { brandName } from "@/lib/brand";
import { drawing } from "@/lib/drawing";
import { found, near, type StarId } from "@/lib/stars";
import { drawWall, screen } from "./screens";
import { after, archShape, counter, INK, arch, ball, box, letters, logo, mat, finished, models, orTheirs, sheet, stages, star, type Load, type Toy, type Zone, viewer } from "./parts";
import { roll, teachFold } from "./fold";
import { createHalo } from "./halo";
import { air, createSky } from "@/lib/story/air";
import { createTraveller } from "@/lib/story/traveller";
import { lite } from "@/lib/stage";
import { createShine } from "./shine";
import { GATE, MARK, LAY, type Pose } from "./stops";

export type View = Pose & { /** Slides the picture within the window, so the subject leaves room for words. */ shift: [number, number] };
export type Hit = { kind: "work" | "toy" | "star" | "sky"; id: string } | null;
type Rising = { z: number; y: number; group: T.Group | null; up: number; lines: [wide: string[], tall: string[]] };
type Loose = { m: T.Mesh; r: number; vx: number; vz: number; vy: number; home: number; floor: number };

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (v: number) => { const k = clamp(v); return k * k * (3 - 2 * k); };

/** Builds the studio. Returns null where WebGL is missing, and the page shows its still pictures instead. */
export function createWorld(canvas: HTMLCanvasElement, family: string) {
  teachFold();
  let gl: T.WebGLRenderer;
  try { gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); } catch { return null; }
  gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.toneMapping = T.NoToneMapping;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(45, 1, 0.1, 140);
  const day = new T.Color(INK.cream), haze = new T.Color("#dcd8cc"), hazeNight = new T.Color("#46567a"), dusk = new T.Color("#22304f"), sky = haze.clone();
  // The same sky as the opening film, drawn close enough for this camera.
  const heaven = createSky(); heaven.scale.setScalar(0.2); scene.add(heaven); const slim = lite(), reach = slim ? 52 : 72, fog = new T.Fog(sky, slim ? 16 : 20, slim ? 48 : 66); scene.fog = fog; let frame = 0;
  scene.add(new T.HemisphereLight("#f3f3f8", "#ece9e2", 2.12));
  const sun = new T.DirectionalLight("#fff8ec", 1.72); sun.castShadow = true; sun.shadow.mapSize.set(slim ? 1024 : 2048, slim ? 1024 : 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.035; sun.shadow.radius = 3;
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 60 }); scene.add(sun, sun.target);

  // Pictures arrive a few at a time, sized by the same image service as the pages.
  const files = new Map<string, Promise<T.Texture>>(), loader = new T.TextureLoader(); let lane: Promise<unknown>[] = [Promise.resolve(), Promise.resolve(), Promise.resolve()], turn = 0;
  // A white dot stands in until a picture arrives, so its arrival does not compile the material again.
  const blank = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); blank.colorSpace = T.SRGBColorSpace; blank.needsUpdate = true;
  const load: Load = (path, onto) => {
    onto.map ??= blank;
    let f = files.get(path);
    if (!f) {
      const n = turn++ % 3; f = lane[n].then(() => loader.loadAsync(`/media/world/${path}.webp`).catch(() => loader.loadAsync(`/_next/image?url=${encodeURIComponent(`/media/${path}.webp`)}&w=1080&q=75`))).then((t) => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; gl.initTexture(t); return t; });
      lane = lane.map((l, i) => (i === n ? f!.catch(() => {}) : l)); files.set(path, f);
    }
    f.then((t) => { onto.map = t; onto.color.set("#ffffff"); }, () => {});
  };

  /** Things far from the camera are switched off. */
  const parts: { o: T.Object3D; z: number }[] = [];
  const add = <O extends T.Object3D>(o: O, z = o.position.z) => { scene.add(o); parts.push({ o, z }); return o; };
  const targets: T.Object3D[] = [], hidden = new T.MeshBasicMaterial({ visible: false });

  // Floor, with joints that make walking pace readable.
  const tile = document.createElement("canvas"); tile.width = tile.height = 256; const tx = tile.getContext("2d")!; tx.fillStyle = "#fff"; tx.fillRect(0, 0, 256, 256); tx.fillStyle = "#cfd0d0"; tx.fillRect(0, 0, 256, 2); tx.fillRect(0, 0, 2, 256);
  const ground: T.MeshLambertMaterial[] = [];
  const floor = (w: number, d: number, y: number, z: number, color = INK.cream) => { const m = new T.CanvasTexture(tile); m.wrapS = m.wrapT = T.RepeatWrapping; m.repeat.set(w / 3, d / 3); m.anisotropy = 8; m.colorSpace = T.SRGBColorSpace; const f = new T.Mesh(/* Cut into strips, so the floor can roll up. */ new T.PlaneGeometry(w, d, 1, Math.round(d / 1.5)), new T.MeshLambertMaterial({ color, map: m })); ground.push(f.material); f.rotation.x = -Math.PI / 2; f.position.set(0, y, z); f.receiveShadow = true; scene.add(f); };
  floor(84, 276, 0, -94);
  const shine = createShine(cam, slim ? 256 : 448); scene.add(shine.mesh);

  // Colonnades either side of the long rooms.
  const zs: number[] = []; for (let z = -12; z > -188; z -= 6) zs.push(z); for (let z = -219; z > -229; z -= 6) zs.push(z);
  const wall = new T.InstancedMesh(arch(6, 7.6, 1.95, 3.9, 0.95), mat.cream, zs.length * 2), m4 = new T.Matrix4(), q = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI / 2), one = new T.Vector3(1, 1, 1);
  zs.forEach((z, i) => [-1, 1].forEach((s, j) => wall.setMatrixAt(i * 2 + j, m4.compose(new T.Vector3(s * 7.7, 0, z), q, one))));
  wall.castShadow = wall.receiveShadow = true; wall.frustumCulled = false; scene.add(wall);
  // After dark every window is lit, and the light falls across the floor.
  const glow = (top: number, foot: number) => { const c = document.createElement("canvas"); c.width = 4; c.height = 128; const g = c.getContext("2d")!, r = g.createLinearGradient(0, 0, 0, 128); r.addColorStop(0, `rgba(255,255,255,${top})`); r.addColorStop(1, `rgba(255,255,255,${foot})`); g.fillStyle = r; g.fillRect(0, 0, 4, 128); const t = new T.CanvasTexture(c); return t; };
  const lamp = (map: T.Texture | null) => new T.MeshBasicMaterial({ color: INK.cream, map, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false });
  const pane = lamp(null), pool = lamp(glow(0.75, 0)), doorway = lamp(null), lights: T.Object3D[] = [];
  const paneGeo = new T.PlaneGeometry(3.9, 5.9), poolGeo = new T.PlaneGeometry(3.7, 5.6); paneGeo.translate(0, 2.95, 0); poolGeo.rotateX(-Math.PI / 2); poolGeo.translate(0, 0.015, 2.8);
  const panes = new T.InstancedMesh(paneGeo, pane, zs.length * 2), pools = new T.InstancedMesh(poolGeo, pool, zs.length * 2);
  zs.forEach((z, i) => [-1, 1].forEach((s, j) => { const r = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), (-s * Math.PI) / 2); panes.setMatrixAt(i * 2 + j, m4.compose(new T.Vector3(s * 8.3, 0, z), r, one)); pools.setMatrixAt(i * 2 + j, m4.compose(new T.Vector3(s * 7.3, 0, z), r, one)); }));
  for (const o of [panes, pools]) { o.frustumCulled = false; scene.add(o); lights.push(o); }
  const door = new T.Mesh(new T.ShapeGeometry(archShape(12, 10, GATE.r + 0.1, GATE.foot).holes.map((h) => new T.Shape(h.getPoints(40)))), doorway); door.position.set(0, 0, LAY.gates[0] - 0.9); scene.add(door); lights.push(door);
  LAY.gates.forEach((z, i) => { const g = new T.Mesh(i ? arch(15, 11.4, 4.3, 4.4, 1.3) : arch(120, 34, GATE.r, GATE.foot, 1.6), i === 2 ? mat.mist : mat.navy); g.castShadow = g.receiveShadow = true; g.position.z = z; add(g); });

  // Courtyard: the mark, minus its star. The star is the guide.
  // Navy over the bright opening, cream over the navy wall. The wall has thickness, so both of its faces count; the floor is always bright.
  const [front, back] = [LAY.gates[0] + 0.8, LAY.gates[0] - 0.8].map((z) => z.toFixed(2));
  const FOOT = GATE.foot.toFixed(2);
  const gate: Zone = { z: LAY.gates[0] + 0.8, near: 60, light: `vec2 a = look(${front}), b = look(${back}); float f = a.y < ${FOOT} ? abs(a.x) - ${GATE.r.toFixed(2)} : length(a - vec2(0.0, ${FOOT})) - ${GATE.r.toFixed(2)}, g = b.y < ${FOOT} ? abs(b.x) - ${GATE.r.toFixed(2)} : length(b - vec2(0.0, ${FOOT})) - ${GATE.r.toFixed(2)}; return mix(min(max(f, g), a.y), max(max(f, g), -a.y), step(0.5, uNight));` };
  const moon: Zone = { z: LAY.end - 13, near: 44, light: `vec2 a = look(${(LAY.end - 13).toFixed(2)}); return max(length(a - vec2(0.0, 14.6)) - 9.5, ${LAY.roof.toFixed(2)} - a.y);` };
  const atGate = <M extends T.MeshLambertMaterial | T.MeshStandardMaterial>(m: M) => counter(m, gate) as M;
  const mark = add(logo(MARK.h, atGate(mat.navy), ["wing", "sweep"], 60)); mark.position.set(0, MARK.y, LAY.court); parts.at(-1)!.z = LAY.court;
  const nameSpots = [{ z: LAY.end + 9, y: LAY.roof, w: [7, 5] }] as const;
  let names: T.Group[] = [], name = "", nameUp = 0, tall = false;
  // Light opens across the wall around the gate.
  const halo = createHalo(GATE.r, GATE.foot); halo.mesh.position.z = LAY.gates[0] + 0.83; add(halo.mesh, LAY.gates[0]);

  // Gallery: one freestanding wall per project.
  const slabs = projects.map((p, i) => {
    const { x, z, turn: r } = LAY.slab(i), g = new T.Group(), w = 3 * (p.cover.w / p.cover.h), art = new T.Group();
    g.add(box(5.6, 4.7, 0.5, i % 3 === 1 ? mat.mist : mat.light, 0, 2.35, 0));
    const pic = sheet(load, p.cover.src.replace(/^\/media\/|\.webp$/g, ""), Math.min(w, 4.7), Math.min(3, 4.7 / (p.cover.w / p.cover.h)), 0.14, mat.navy); art.add(pic); art.position.set(0, 2.45, 0.34); g.add(art);
    g.position.set(x, 0, z); g.rotation.y = r; add(g); pic.userData.hit = { kind: "work", id: p.slug }; targets.push(pic);
    return { art, id: p.slug, k: 0 };
  });
  // The last wall waits for the visitor's own brand, and their drawing once there is one.
  const own = screen(1000, 640), ownWall = LAY.slab(projects.length); let ownFor: unknown[] = [];
  {
    const g = new T.Group(), art = new T.Group(); g.add(box(5.6, 4.7, 0.5, mat.mist, 0, 2.35, 0));
    const pic = new T.Mesh(new T.BoxGeometry(4.7, 3, 0.14), [mat.navy, mat.navy, mat.navy, mat.navy, new T.MeshBasicMaterial({ map: own.map }), mat.navy]); pic.castShadow = pic.receiveShadow = true; art.add(pic); art.position.set(0, 2.45, 0.34); g.add(art);
    g.position.set(ownWall.x, 0, ownWall.z); g.rotation.y = ownWall.turn; add(g); pic.userData.hit = { kind: "work", id: "next" }; targets.push(pic); slabs.push({ art, id: "next", k: 0 });
  }

  // Workshop, stairs and the table on the roof all hold working models.
  const toys: { toy: Toy; id: string; z: number; y: number; hop: number; v: number; spin: number; grow: number; ready?: boolean; show: () => boolean; slot?: [number, number, number] }[] = [];
  const place = (t: Toy, id: string, x: number, y: number, z: number, scale = 1, show = () => true) => {
    const holder = new T.Group(); holder.position.set(x, y, z); holder.scale.setScalar(scale); holder.add(t.group); add(holder);
    const hit = new T.Mesh(new T.BoxGeometry(2.6, 2.3, 1.6), hidden); hit.position.y = 1.1; hit.userData.hit = { kind: "toy", id }; holder.add(hit); targets.push(hit);
    toys.push({ toy: t, id, z, y, hop: 0, v: 0, spin: 0, grow: show() ? 1 : 0, show });
  };
  services.forEach((s, i) => { const { x, z } = LAY.plinth(i); add(box(2.7, 1, 2.2, i % 2 ? mat.navy : mat.light, x, 0.5, z)); place(models[s.id](load), s.id, x, 1, z); });

  // Tower: a ring of arches open to the sky.
  const ringArch = arch(5.9, 7.6, 1.95, 3.9, 1), ring = new T.InstancedMesh(ringArch, mat.light, 12), R = 11;
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; ring.setMatrixAt(i, m4.compose(new T.Vector3(Math.sin(a) * R, 0, LAY.tower + Math.cos(a) * R), q.setFromAxisAngle(new T.Vector3(0, 1, 0), a), one)); }
  ring.castShadow = ring.receiveShadow = true; add(ring, LAY.tower);
  const lid = new T.Shape(); lid.absarc(0, 0, R + 1.1, 0, Math.PI * 2); const eye = new T.Path(); eye.absarc(0, 0, R - 1.2, 0, Math.PI * 2, true); lid.holes.push(eye);
  const cap = new T.Mesh(new T.ExtrudeGeometry(lid, { depth: 0.9, bevelEnabled: false, curveSegments: 60 }), mat.mist); cap.rotation.x = -Math.PI / 2; cap.position.set(0, 7.6, LAY.tower); cap.castShadow = cap.receiveShadow = true; add(cap);
  const heartInk = mat.navy.clone(), halves = [logo(5, heartInk, ["wing"]), logo(5, heartInk, ["sweep"])]; const heart = new T.Group(); heart.add(...halves); heart.position.set(0, 5.6, LAY.tower); add(heart);

  // Stairs: four landings, each a stage of the work.
  for (let k = 0; k < 4; k++) {
    const { x, y, z } = LAY.landing(k);
    if (k) { const b = box(13, y + 0.02, 7, mat.cream, 0, y / 2, z + 1); b.castShadow = false; add(b); }
    for (let i = 1; i <= 6; i++) { const top = y + (2.2 / 6) * i, s = box(13, top, 0.7, i % 2 ? mat.light : mat.cream, 0, top / 2, z - 2.5 - 0.66 * i + 0.33); s.castShadow = false; add(s); }
    const g = new T.Mesh(arch(13, 7.4 + k * 0.7, 3.4, 3.4 + k * 0.5, 0.8), k % 2 ? mat.light : mat.mist); g.position.set(0, y, z - 3.2); g.castShadow = g.receiveShadow = true; add(g);
    add(box(2.5, 0.75, 2, k % 2 ? mat.navy : mat.light, x, y + 0.375, z)); place(orTheirs(k, stages[k])(), `stage-${k}`, x, y + 0.75, z);
  }

  // Roof: a table for the visitor's own project, then the horizon and the whole mark.
  add(box(30, LAY.roof, 70, mat.cream, 0, LAY.roof / 2 - 0.02, -279.6 - 35), -300).castShadow = false; floor(30, 70, LAY.roof, -314.6, INK.navy);
  for (const s of [-1, 1]) add(box(0.6, 0.9, 70, mat.navy, s * 14.7, LAY.roof + 0.45, -314.6), -300);
  const picked = new Set<string>();
  add(box(8.4, 0.9, 4.6, mat.light, 0, LAY.roof + 0.45, LAY.table));
  (["brand-identity", "digital-experiences", "web-apps", "social-media", "reels-video", "graphic-design"] as ServiceId[]).forEach((id, i) => place(models[id](load), `table-${id}`, ((i % 3) - 1) * 2.65, LAY.roof + 0.9, LAY.table + (i < 3 ? 1.05 : -1.15), 0.72, () => picked.has(id)));
  const disc = new T.Mesh(new T.CircleGeometry(9.5, 90), new T.MeshBasicMaterial({ color: INK.cream, fog: false })); disc.position.set(0, 14.6, LAY.end - 13); add(disc);
  const big = logo(9, counter(mat.navy, moon), ["wing", "sweep"], 60); big.position.set(0, 14.6, LAY.end); add(big);

  // Loose balls that roll away from the pointer.
  const loose: Loose[] = [];
  [[LAY.end + 9, LAY.roof]].forEach(([z, y]) => { for (let i = 0; i < 9; i++) { const r = 0.2 + ((i * 37) % 10) / 28, m = ball(r, [y ? mat.light : mat.navy, mat.mist, mat.steel, mat.light][i % 4], 0.8 + ((i * 53) % 100) / 100 * 5, y + r, z + (((i * 71) % 100) / 100 - 0.5) * 5); add(m, z); loose.push({ m, r, vx: 0, vz: 0, vy: 0, home: z, floor: y }); } });

  // The sky: a sun that becomes a moon, stars, and paper lanterns that rise through the rooms after dark.
  const orbInk = new T.MeshBasicMaterial({ color: INK.mist, fog: false }), moonInk = new T.MeshBasicMaterial({ color: INK.cream, fog: false, transparent: true, opacity: 0, depthWrite: false }), orb = new T.Group(), sunDisc = new T.Mesh(new T.CircleGeometry(2.6, 60), orbInk), crescent = new T.Shape();
  // The moon is the same disc with a second one cut out of it.
  { const R0 = 2.6, R1 = 2.3, cx = 1.15, cy = 0.65, ring = (r: number, ox: number, oy: number, keep: (x: number, y: number) => boolean) => { const n = 240, at = (i: number) => new T.Vector2(ox + Math.cos((i / n) * Math.PI * 2) * r, oy + Math.sin((i / n) * Math.PI * 2) * r), ok = (i: number) => { const p = at(i); return keep(p.x, p.y); }; let s = 0; while (s < n && !(ok(s) && !ok(s + n - 1))) s++; const out: T.Vector2[] = []; for (let i = s; ok(i) && out.length < n; i++) out.push(at(i)); return out; };
    crescent.setFromPoints([...ring(R0, 0, 0, (x, y) => Math.hypot(x - cx, y - cy) > R1), ...ring(R1, cx, cy, (x, y) => Math.hypot(x, y) < R0).reverse()]); }
  orb.add(sunDisc, new T.Mesh(new T.ShapeGeometry(crescent), moonInk)); orbInk.transparent = true; orbInk.depthWrite = false; scene.add(orb); sunDisc.userData.hit = { kind: "sky", id: "orb" }; targets.push(sunDisc);
  const LAMPS = 90, lampGeo = new T.SphereGeometry(0.2, 14, 10); lampGeo.scale(1, 1.25, 1); const lamps = new T.InstancedMesh(lampGeo, new T.MeshBasicMaterial({ color: INK.cream }), LAMPS); lamps.frustumCulled = false; scene.add(lamps);
  const lampAt = Array.from({ length: LAMPS }, (_, i) => ({ x: (((i * 0.618) % 1) - 0.5) * 12.4, z: -12 - (i / LAMPS) * 310, phase: (i * 0.377) % 1, pace: 0.035 + ((i * 0.29) % 1) * 0.03, size: 0.55 + ((i * 0.83) % 1) * 0.8 })), upright = new T.Quaternion(), lampSize = new T.Vector3();

  // Five hidden stars. Their hints are in src/lib/stars.ts, so change both together.
  const by = (id: string) => LAY.plinth(services.findIndex((s) => s.id === id)), bells = by("motion-graphics"), top = LAY.landing(3), kora = LAY.slab(Math.max(0, projects.findIndex((p) => p.slug === "kora"))), pale = new T.MeshStandardMaterial({ color: INK.light, roughness: 0.5 });
  const spots: Record<StarId, [number, number, number]> = { court: [-4.9, 7.35, LAY.gates[0] + 1.3], gallery: [kora.x + Math.cos(kora.turn) * 0.9 + Math.sin(kora.turn) * 0.62, 4.2, kora.z - Math.sin(kora.turn) * 0.9 + Math.cos(kora.turn) * 0.62], workshop: [bells.x + bells.side * 1.05, 1.32, bells.z + 0.85], tower: [1, 0.4, LAY.tower + 1.5], stairs: [top.x - top.side * 0.4, top.y + 4.3, top.z - 3.2] };
  const secrets = (Object.entries(spots) as [StarId, [number, number, number]][]).map(([id, at], i) => {
    const g = new T.Group(), s = star(id === "court" || id === "workshop" ? pale : heartInk); s.scale.setScalar(0.56); g.add(s); g.position.set(...at); add(g);
    const hit = new T.Mesh(new T.SphereGeometry(0.7), hidden); hit.userData.hit = { kind: "star", id }; g.add(hit); targets.push(hit);
    return { id, g, hit, y: at[1], k: found.get().includes(id) ? 0 : 1, i };
  });
  // The traveller from the opening walks through every room. Their star is the guide.
  const starInk = new T.MeshStandardMaterial({ color: "#fff6e2" }), who = createTraveller(star(starInk), starInk, true), WHO = 1.55; who.root.scale.setScalar(WHO); who.star.visible = who.lamp.visible = false; scene.add(who.root, who.scarf);
  { const h = new T.Mesh(new T.BoxGeometry(0.7, 1.3, 0.7), hidden); h.position.y = 0.6; h.userData.hit = { kind: "toy", id: "traveller" }; who.root.add(h); targets.push(h); }
  const whoAt = new T.Vector3(), whoWas = new T.Vector3(), inLantern = new T.Vector3(), gold = new T.Color("#fff3d9"); let whoIn = false, faceTo = 0;
  const guideInk = counter(mat.navy, gate, moon), inkDay = mat.navy.color.clone(), inkNight = new T.Color(INK.cream); const guide = star(guideInk); scene.add(guide); const tail: T.Mesh[] = Array.from({ length: 10 }, (_, i) => { const s = star(mat.steel); s.castShadow = false; s.scale.setScalar(0.3 - i * 0.025); scene.add(s); return s; }), trail: T.Vector3[] = tail.map(() => new T.Vector3());
  const tint = new T.Color(), guideAt = new T.Vector3(), before = new T.Vector3(), tmp = new T.Vector3(); let started = false, turnBy = 0;

  const words: Rising[] = [
    { z: LAY.words.works, y: 0, group: null, up: 0, lines: [["SELECTED WORKS."], ["SELECTED", "WORKS."]] },
    { z: LAY.words.create, y: 0, group: null, up: 0, lines: [["WHAT WE CREATE."], ["WHAT WE", "CREATE."]] },
    { z: LAY.words.purpose, y: 0, group: null, up: 0, lines: [["CREATIVITY", "WITH PURPOSE."], ["CREATIVITY", "WITH", "PURPOSE."]] },
    { z: LAY.words.process, y: 0, group: null, up: 0, lines: [["FROM IDEA", "TO IMPACT."], ["FROM", "IDEA TO", "IMPACT."]] },
  ];
  const swap = (old: T.Group | null) => { if (old) { scene.remove(old); (old.userData.free as () => void)(); } };
  const setWords = () => words.forEach((w) => { swap(w.group); const g = letters(w.lines[tall ? 1 : 0], tall ? 5.9 : 11.6, tall ? 5 : 4.2, INK.navy, INK.steel, family); g.position.set(0, w.y, w.z); scene.add(g); w.group = g; });
  const setName = (n: string) => { names.forEach(swap); name = n; names = n ? nameSpots.map((s) => { const g = letters([n], s.w[tall ? 1 : 0], 2.9, s.y ? INK.cream : INK.navy, INK.steel, family, s.y ? undefined : atGate); g.position.set(0, s.y, s.z); scene.add(g); return g; }) : []; nameUp = 0; };

  const ray = new T.Raycaster(), ndc = new T.Vector2(), plane = new T.Plane(new T.Vector3(0, 1, 0)), spot = new T.Vector3(), look = new T.Vector3();
  let nearby: StarId | null = null;
  let folded = 0, pace3 = 0, lens = 45;
  let over: Hit = null, dark = nightAt(time.get());
  // Each surface has a colour for the day and one for after dark. Navy things stay navy, so everything around them stays lighter.
  const tones = ([[mat.cream, INK.cream, "#66748f"], [mat.light, INK.light, INK.mist], [mat.mist, INK.mist, "#7d89a0"], [mat.steel, INK.steel, INK.cream], [ground[0], INK.cream, "#57657f"], [heartInk, INK.navy, INK.cream]] as const).map(([m, a, b]) => ({ m, a: new T.Color(a), b: new T.Color(b) }));
  const warm = sun.color.clone(), cool = new T.Color("#dfe4f0"), inkWord = new T.Color(INK.navy); let shaded = -1;
  const shade = () => {
    if (Math.abs(dark - shaded) < 0.001) return; shaded = dark; after.value = dark;
    for (const t of tones) t.m.color.copy(t.a).lerp(t.b, dark);
    sun.color.copy(warm).lerp(cool, dark); inkWord.set(INK.navy).lerp(inkNight, dark);
    pane.opacity = dark; pool.opacity = dark * 0.5; for (const l of lights) l.visible = dark > 0.01;
  };
  const aim = (x: number, y: number) => { ndc.set(x, y); ray.setFromCamera(ndc, cam); };

  return {
    resize(w: number, h: number, dpr: number) {
      gl.setPixelRatio(dpr); gl.setSize(w, h, false); cam.aspect = w / h; const t = w / h < 0.85; lens = t ? 62 : 45;
      if (t !== tall || !words[0].group) { tall = t; setWords(); setName(name); }
    },
    /** Draws every material once, two at a time, so the graphics card never holds up the film that plays meanwhile. */
    async warm() {
      const groups = new Map<T.Material, T.Mesh[]>(), beat = () => new Promise((r) => setTimeout(r, 34));
      scene.traverseVisible((o) => { if (!(o instanceof T.Mesh)) return; const m = Array.isArray(o.material) ? o.material[o.material.length - 1] : o.material; groups.set(m, [...(groups.get(m) ?? []), o]); });
      const all = [...groups.values()], masks = new Map(all.flat().map((o) => [o, [o.layers.mask, o.frustumCulled] as const])), hide = (o: T.Mesh) => { o.layers.mask = 0; }; all.flat().forEach(hide);
      const full = gl.getSize(new T.Vector2()); gl.setSize(64, 64, false); const mirror = new T.WebGLRenderTarget(64, 64, { type: T.HalfFloatType });
      for (let i = 0; i < all.length; i += 2) { const now = all.slice(i, i + 2).flat(); now.forEach((o) => { o.layers.mask = masks.get(o)![0]; o.frustumCulled = false; }); /* One object at a time: compiling the scene would take every material at once. */ for (const o of now.filter((o, n) => now.findIndex((x) => x.material === o.material) === n)) { await gl.compileAsync(o, cam, scene); /* The mirror in the floor needs its own version of everything. */ gl.setRenderTarget(mirror); const ready = gl.compileAsync(o, cam, scene); gl.setRenderTarget(null); await ready; } gl.render(scene, cam); gl.setRenderTarget(mirror); gl.render(scene, cam); gl.setRenderTarget(null); now.forEach(hide); await beat(); }
      masks.forEach(([mask, cull], o) => { o.layers.mask = mask; o.frustumCulled = cull; }); mirror.dispose(); gl.setSize(full.x, full.y, false); gl.render(scene, cam); /* From here on phones redraw the shadows every second frame. */ if (slim) gl.shadowMap.autoUpdate = false;
    },
    setName,
    /** Stands the chosen services on the table in two columns, so they stay together however many there are. */
    pick(ids: string[]) {
      picked.clear(); ids.forEach((i) => picked.add(i));
      const set = toys.filter((o) => o.id.startsWith("table-") && picked.has(o.id.slice(6))), rows = Math.ceil(set.length / 2);
      set.forEach((o, i) => { const alone = i === set.length - 1 && set.length % 2; o.slot = [alone ? 0 : i % 2 ? 0.98 : -0.98, LAY.table + (rows === 1 ? 0.7 : 1.3 - Math.floor(i / 2) * (rows === 2 ? 2 : 1.45)), set.length > 1 ? 0.52 : 0.72]; if (o.grow < 0.05) o.toy.group.parent!.position.set(o.slot[0], o.toy.group.parent!.position.y, o.slot[1]); });
    },
    /** What the pointer is over, in window coordinates from -1 to 1. */
    hit(x: number, y: number): Hit { aim(x, y); const f = ray.intersectObjects(targets, false).find((x) => { const h = x.object.userData.hit as Hit; return h?.kind === "sky" ? cam.position.z < 3 : h?.kind !== "star" || !found.get().includes(h.id as StarId); }); over = f && f.distance < ((f.object.userData.hit as Hit)?.kind === "star" ? 34 : (f.object.userData.hit as Hit)?.kind === "sky" ? 200 : 22) ? (f.object.userData.hit as Hit) : null; return over; },
    /** Sweeps the loose balls out of the way. */
    push(x: number, y: number, dx: number, dy: number) {
      const near = cam.position.z < -290 ? LAY.roof : -1; if (near < 0) return;
      aim(x, y); plane.constant = -near - 0.3; if (!ray.ray.intersectPlane(plane, spot)) return;
      for (const b of loose) { const ex = b.m.position.x - spot.x, ez = b.m.position.z - spot.z, d = Math.hypot(ex, ez); if (d < 1.3 && b.floor === near) { const k = (1.3 - d) * 5; b.vx += (ex / (d || 1)) * k + dx * 26; b.vz += (ez / (d || 1)) * k - dy * 26; b.vy = Math.max(b.vy, 1.5 + Math.hypot(dx, dy) * 40); } }
    },
    /** The visitor's sculpture in its own small room, 1080 pixels square. */
    photograph() {
      if (!drawing.get().length) return null;
      const room = new T.Scene(), eye = new T.PerspectiveCamera(30, 1, 0.1, 60), it = finished(), was = gl.getSize(new T.Vector2()), dpr = gl.getPixelRatio(), bend = roll.value.x, key = new T.DirectionalLight("#fff8ec", 1.9);
      room.background = day; key.position.set(4, 7, 6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.normalBias = 0.03; Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 }); room.add(new T.HemisphereLight("#f3f3f8", "#ece9e2", 1.9), key);
      const ground = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ color: INK.navy, opacity: 0.24 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.05; ground.receiveShadow = true;
      it.position.y = 1.35; it.rotation.y = -0.38; room.add(ground, it); eye.position.set(0, 2.3, 6.6); eye.lookAt(0, 1.15, 0);
      const c = document.createElement("canvas"); c.width = c.height = 1080; roll.value.x = 0; gl.shadowMap.needsUpdate = true; gl.setPixelRatio(1); gl.setSize(1080, 1080, false); gl.render(room, eye); c.getContext("2d")!.drawImage(gl.domElement, 0, 0, 1080, 1080);
      roll.value.x = bend; gl.setPixelRatio(dpr); gl.setSize(was.x, was.y, false); gl.shadowMap.needsUpdate = true; gl.render(scene, cam); room.traverse((o) => { if (o instanceof T.Mesh) o.geometry.dispose(); }); key.shadow.map?.dispose(); return c;
    },
    party() { who.jump(); toys.forEach((t, i) => { t.v = 5 + (i % 3); t.spin += Math.PI * 4; }); },
    hop(id: string) { if (id === "traveller") { who.jump(); return; } toys.forEach((t) => { if (t.id === id) { t.v = 5.2; t.spin += Math.PI * 2; } }); },
    /** Draws one frame. `v` is where to stand; `mx`, `my` are the pointer from -1 to 1. */
    render(v: View, t: number, dt: number, mx: number, my: number) {
      // A sprung value, so a released studio falls back with a little weight.
      const f = fold.get(), want = Math.max(f.scroll, f.held); pace3 += ((want - folded) * 46 - pace3 * 10.5) * dt; folded = clamp(folded + pace3 * dt, 0, 1.06); if (!want && folded < 0.002 && Math.abs(pace3) < 0.01) folded = pace3 = 0;
      if (ownFor[0] !== brandName() || ownFor[1] !== drawing.get()) { ownFor = [brandName(), drawing.get()]; drawWall(own.x, brandName(), drawing.get()); own.map.needsUpdate = true; }
      const back = tall ? 1.2 : 1, [px, py, pz] = v.p, [lx, ly, lz] = v.l;
      cam.position.set(lx + (px - lx) * back + mx * 0.55, ly + (py - ly) * back - my * 0.28, lz + (pz - lz) * back);
      cam.lookAt(look.set(lx + mx * 0.25, ly + folded * Math.abs(cam.position.z - lz) * 0.42, lz)); cam.fov = lens + folded * (tall ? 22 : 33); cam.updateProjectionMatrix();
      cam.projectionMatrix.elements[8] -= v.shift[0]; cam.projectionMatrix.elements[9] -= v.shift[1]; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      const z = viewer.z = cam.position.z;
      // A tight wheel in the long rooms, a wide one over the stairs and the roof.
      roll.value.set(folded / (12.5 + 34 * smooth((-206 - z) / 24)), Math.min(z - 4, LAY.gates[0] - 1.5));
      // A day passes between the courtyard and the roof.
      const hour = clamp((8 - z) / 310), late = smooth((-262 - z) / 26); const goal = nightAt(time.get()); dark += (goal - dark) * (1 - Math.exp(-dt * 5)); if (Math.abs(goal - dark) < 0.002) dark = goal; shade();
      sky.copy(haze).lerp(hazeNight, dark).lerp(dusk, late); fog.color.copy(sky);
      air.t.value += dt; air.night.value = Math.max(dark, late); air.disk.value = -1; air.glow.value = 0.8; heaven.position.copy(cam.position); shine.place(cam.position, folded, Math.max(dark, late)); doorway.opacity = dark * smooth((z - 1) / 7); door.visible = doorway.opacity > 0.01;
      sun.target.position.set(0, Math.max(0, cam.position.y - 3), z - 9); sun.position.copy(sun.target.position).add(tmp.set(13 - hour * 25 + (dark > 0.5 ? 0 : (12 - (time.get() ?? 12)) * 0.9), 17 - hour * 5, 9)); sun.intensity = 1.72 - late * 0.15 - dark * 0.35;
      for (const p of parts) p.o.visible = p.z < z + 14 && p.z > z - reach;

      // The orb keeps its distance, crosses the sky with the hours and steps aside while the studio is folded or the roof has its own moon.
      const h24 = time.get() ?? 12, across = ((h24 + (dark > 0.5 ? 12 : 0)) % 24 - 6) / 12, shy = (1 - folded) * /* gone before the big moon over the roof comes into view */ smooth((z + 226) / 14), up = tall ? 1.15 : 1; orb.visible = shy > 0.05 && z < LAY.gates[0] + 4;
      if (orb.visible) { orb.position.set((clamp(across) - 0.5) * 15, cam.position.y + (11 + Math.sin(clamp(across) * Math.PI) * 3.4) * up, z - 60); orb.scale.setScalar(shy * (over?.kind === "sky" ? 1.14 : 1)); orb.rotation.z = Math.sin(t * 0.5) * 0.04; orbInk.opacity = 1 - dark; moonInk.opacity = dark; }
      air.sun.value.set((clamp(across) - 0.5) * 15, 9, -60).normalize();
      const lampsOn = Math.max(dark, late); lamps.visible = lampsOn > 0.02;
      if (lamps.visible) { lampAt.forEach((l, i) => { const k = (l.phase + t * l.pace) % 1, base = l.z < -280 ? LAY.roof : 0; lamps.setMatrixAt(i, m4.compose(tmp.set(l.x + Math.sin(t * 0.5 + i) * 0.35, base + 0.5 + k * 8.5, l.z), upright, lampSize.setScalar(l.size * lampsOn * smooth((z - l.z - 3.5) / 3) * Math.min(1, Math.sin(k * Math.PI) * 2.5)))); }); lamps.instanceMatrix.needsUpdate = true; }
      const close = studioHidden() ? null : secrets.find((s) => !found.get().includes(s.id) && z - s.g.position.z > 3 && z - s.g.position.z < 11)?.id ?? null; if (close !== nearby) { nearby = close; near.set(close); }

      const ease = 1 - Math.exp(-dt * 7);
      if (z > -14) halo.tick(dt, t, mx);
      for (const w of words) { (w.group!.userData.front as T.MeshLambertMaterial).color.copy(inkWord); const d = z - w.z, goal = smooth((26 - d) / 9) * smooth((d - 3.6) / 4.5); w.up += (goal - w.up) * ease; w.group!.position.y = w.y - (w.group!.userData.h as number) * 1.1 * (1 - w.up); w.group!.visible = w.up > 0.01 && d < 40; w.group!.rotation.x = (1 - w.up) * -0.35; }
      nameUp += ((name ? 1 : 0) - nameUp) * (1 - Math.exp(-dt * 2.6)); /* It rises out of the way as you walk under it. */ mark.position.y = MARK.y + (tall ? nameUp * 0.45 : 0) + smooth((8.5 - z) / 7) * 6;
      names.forEach((g, i) => { const s = nameSpots[i]; g.position.y = s.y - (g.userData.h as number) * 1.1 * (1 - nameUp); g.visible = Math.abs(z - s.z) < 40; });

      slabs.forEach((s) => { const on = over?.kind === "work" && over.id === s.id; s.k += ((on ? 1 : 0) - s.k) * ease; s.art.position.z = 0.34 + s.k * 0.5; s.art.rotation.set(-my * 0.1 * s.k, mx * 0.28 * s.k, 0); s.art.scale.setScalar(1 + s.k * 0.04); });
      for (const o of toys) {
        const holder = o.toy.group.parent!; if (!holder.visible) continue;
        if (o.slot) { holder.position.x += (o.slot[0] - holder.position.x) * ease; holder.position.z += (o.slot[1] - holder.position.z) * ease; holder.scale.setScalar(holder.scale.x + (o.slot[2] - holder.scale.x) * ease); }
        o.grow += ((o.show() ? 1 : 0) - o.grow) * (1 - Math.exp(-dt * 6)); o.toy.group.visible = o.grow > 0.02;
        o.v -= dt * 17; o.hop += o.v * dt; if (o.hop < 0) { o.hop = 0; o.v = o.v < -1.5 ? -o.v * 0.38 : 0; }
        o.spin *= Math.exp(-dt * 2.6); const s = o.grow * (over?.kind === "toy" && over.id === o.id ? 1.06 : 1);
        o.toy.group.scale.set(s, s * (1 - Math.min(0.12, Math.max(0, -o.v) * 0.01)), s); o.toy.group.position.y = o.hop; o.toy.group.rotation.y = o.spin;
        // Only models that can be seen keep working. Each runs once at the start, so none is ever blank.
        if (!o.ready || (o.grow > 0.02 && Math.abs(holder.position.z - z) < 34)) { o.toy.tick(t); o.ready = true; }
      }
      for (const s of secrets) {
        const gone = found.get().includes(s.id); s.k += ((gone ? 0 : 1) - s.k) * (1 - Math.exp(-dt * 5)); s.g.visible = s.k > 0.02; s.hit.visible = !gone;
        s.g.scale.setScalar(s.k * (over?.kind === "star" && over.id === s.id ? 1.35 : 1)); s.g.position.y = s.y + (gone ? (1 - s.k) * 2.4 : Math.sin(t * 1.6 + s.i) * 0.05); s.g.rotation.y = Math.sin(t * 0.9 + s.i) * 0.5 + (gone ? (1 - s.k) * 9 : 0);
      }
      // The pieces in the tower draw together as you arrive under them.
      const apart = smooth((Math.abs(z - LAY.tower) - 13) / 16); heart.rotation.y = Math.sin(t * 0.4) * 0.07;
      halves[0].position.set(-2.4 * apart, 1.6 * apart, 2 * apart); halves[1].position.set(0, -1.1 * apart, 0); halves[0].rotation.z = 1.1 * apart; halves[1].rotation.x = 0.7 * apart;

      for (const b of loose) {
        if (tall) b.m.visible = false;
        if (!b.m.visible) continue; const p = b.m.position, f = Math.exp(-dt * 0.85); b.vx = clamp(b.vx * f, -9, 9); b.vz = clamp(b.vz * f, -9, 9); b.vy -= dt * 16;
        p.x += b.vx * dt; p.z += b.vz * dt; p.y += b.vy * dt; if (p.y < b.floor + b.r) { p.y = b.floor + b.r; b.vy = b.vy < -1.2 ? -b.vy * 0.5 : 0; }
        if (Math.abs(p.x) > 6.2) { p.x = Math.sign(p.x) * 6.2; b.vx *= -0.7; } if (Math.abs(p.z - b.home) > 4.6) { p.z = b.home + Math.sign(p.z - b.home) * 4.6; b.vz *= -0.7; }
        b.m.rotateOnWorldAxis(tmp.set(1, 0, 0), (b.vz * dt) / b.r); b.m.rotateOnWorldAxis(tmp.set(0, 0, 1), (-b.vx * dt) / b.r);
      }

      // The guide: at rest it faces you, on the move it spins and leaves a trail.
      tmp.set(...v.who); if (!whoIn || whoAt.distanceTo(tmp) > 40) { whoAt.copy(tmp); whoWas.copy(tmp); whoIn = true; } whoAt.lerp(tmp, 1 - Math.exp(-dt * 6));
      const vx = (whoAt.x - whoWas.x) / Math.max(dt, 0.001), vz = (whoAt.z - whoWas.z) / Math.max(dt, 0.001), go = Math.hypot(vx, vz); whoWas.copy(whoAt); who.root.position.copy(whoAt);
      // Walking, they look ahead. Standing, they look at the thing in the room, and now and then at you.
      const glance = go < 0.3 && Math.sin(t * 0.32) > 0.72; if (go > 0.5) faceTo = Math.atan2(-vx, -vz); else faceTo = glance ? Math.atan2(-(cam.position.x - whoAt.x), -(cam.position.z - whoAt.z)) : Math.atan2(-(lx - whoAt.x), -(lz - whoAt.z));
      who.tick(dt, t, Math.min(go / WHO, 3), faceTo, mx * 0.5, -my * 0.4, 0.25); who.starAt(inLantern);
      const [sx, sy, sz] = v.star, dock = smooth(v.dock); tmp.set(sx, sy, sz).lerp(inLantern, 1 - dock); if (!started || guideAt.distanceTo(tmp) > 60) { guideAt.copy(tmp); trail.forEach((p) => p.copy(tmp)); started = true; }
      before.copy(guideAt); guideAt.lerp(tmp, dock > 0.02 ? 1 - Math.exp(-dt * 7) : 1 - Math.exp(-dt * 30)); const pace = clamp(before.distanceTo(guideAt) / Math.max(dt, 0.001) / 14);
      guide.position.copy(guideAt); turnBy += pace * dt * 9; if (pace < 0.05) turnBy += (Math.round(turnBy / Math.PI) * Math.PI - turnBy) * ease;
      // Navy by day, cream by night.
      guideInk.color.copy(gold).lerp(tint.copy(inkDay).lerp(inkNight, Math.max(late, dark)), dock); guideInk.emissive.copy(gold).multiplyScalar(0.3 * (1 - dock));
      guide.rotation.y = turnBy; const wide = 0.215 * WHO * (1 - dock) + v.size * dock; guide.scale.setScalar(wide);
      trail.forEach((p, i) => { p.lerp(i ? trail[i - 1] : guide.position, 1 - Math.exp(-dt * 16)); const s = tail[i]; s.position.copy(p); s.rotation.y = turnBy + i * 0.5; s.visible = dock > 0.03 && dock < 0.97 && p.distanceTo(guide.position) > wide * 0.7; });
      if (slim && frame++ % 2 === 0) gl.shadowMap.needsUpdate = true;
      gl.render(scene, cam);
    },
    /** Drops the reflections, for graphics that struggle. */
    plain() { return shine.off(); },
    dispose() { who.dispose(); gl.dispose(); },
  };
}
export type World = NonNullable<ReturnType<typeof createWorld>>;
