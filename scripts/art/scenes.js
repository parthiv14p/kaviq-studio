// Still-life renders. Each frame is the average of many jittered passes, which gives real
// area-light shadows and ambient occlusion, then a two-colour grade between navy and cream.
import * as THREE from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";

const LOGO = await (await fetch("./logo-source.json")).text();
const q = new URLSearchParams(location.search);
const W = innerWidth, H = innerHeight, N = +(q.get("n") || 72);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const mat = (albedo, rough = 0.8, extra = {}) =>
  new THREE.MeshPhysicalMaterial({ color: new THREE.Color(albedo, albedo, albedo), roughness: rough, side: 2, ...extra });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const loadTex = (src) => new Promise((ok, no) => new THREE.TextureLoader().load(src, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; ok(t); }, undefined, no));
const cam = (pos, look, fov = 30) => { const c = new THREE.PerspectiveCamera(fov, W / H, 0.1, 200); c.position.copy(pos); c.lookAt(look); c.userData.look = look; return c; };

/** The logo itself, cut from thick stock with a soft rolled edge. Never bent or stretched. */
function logoGroup(albedo) {
  const parts = JSON.parse(LOGO), grp = new THREE.Group(), k = 2 / 1040;
  parts.forEach((d, i) => {
    const shapes = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths.flatMap((p) => SVGLoader.createShapes(p));
    const g = new THREE.ExtrudeGeometry(shapes, { depth: 26, bevelEnabled: true, bevelSize: 2, bevelThickness: 14, bevelOffset: 0, bevelSegments: 14, curveSegments: 40 });
    g.translate(-520, -421, 0);
    const m = mesh(g, mat(albedo, 0.42, { clearcoat: 0.5, clearcoatRoughness: 0.3 }), 0, 0, i === 0 ? 0.24 : 0); m.scale.set(k, -k, k); grp.add(m);
  });
  return grp;
}

const scenes = {
  logo() {
    const s = new THREE.Scene();
    s.add(mesh(new THREE.PlaneGeometry(40, 40), mat(0.14, 0.9), 0, 0, -0.42));
    const l = logoGroup(0.9); l.rotation.set(-0.2, +(q.get("ry") || 0.34), 0); l.position.set(+(q.get("x") || 0), +(q.get("y") || 0), 0.1); s.add(l);
    return { s, c: cam(V(0, -0.5, +(q.get("d") || 4)), V(0, 0, 0), 32), key: V(-5, 4, 2.6), size: 0.9, k: 2.3, dome: 0.62, ex: 1 };
  },
  async record() {
    const s = new THREE.Scene();
    s.add(mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), mat(0.24, 0.8)));
    const pts = [V(0.72, 0.03, 0)];
    for (let i = 0; i < 520; i++) { const r = 0.75 + (i / 520) * 2.2; const gap = [1.25, 1.8, 2.3].some((g) => Math.abs(r - g) < 0.02); pts.push(V(r, 0.03 + (gap ? 0 : (i % 2) * 0.0042), 0)); }
    pts.push(V(3, 0.03, 0), V(3.02, 0.015, 0), V(3, 0, 0));
    s.add(mesh(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p.x, p.y)), 400), mat(0.05, 0.3, { clearcoat: 0.3, clearcoatRoughness: 0.3 }), 0, 0.03, 0));
    const lab = await loadTex("/.art-cache/tex-label.png");
    const l = mesh(new THREE.CylinderGeometry(1, 1, 0.012, 160), [mat(0.9), new THREE.MeshPhysicalMaterial({ map: lab, roughness: 0.85 }), mat(0.9)], 0, 0.066, 0);
    l.scale.set(0.92, 1, 0.92); l.rotation.y = 0.5; s.add(l);
    const sl = await loadTex("/.art-cache/tex-sleeve.png");
    const sleeve = mesh(new THREE.BoxGeometry(6.1, 0.05, 6.1), [mat(0.9), mat(0.9), new THREE.MeshPhysicalMaterial({ map: sl, roughness: 0.9 }), mat(0.9), mat(0.9), mat(0.9)], -3.4, 0.09, -0.5);
    sleeve.rotation.y = 0.16; sleeve.position.y = 0.1; s.add(sleeve);
    return { s, c: cam(V(1.2, 6.3, 6.6), V(-0.6, 0, 0.2), 36), key: V(5, 4.2, -5), size: 1.2, k: 3.6, dome: 0.8, ex: 1.05 };
  },
  vessels() {
    const s = new THREE.Scene(); stage(s, 0.62);
    vessel(s, "tall", 0.75, -1.9, -0.5); vessel(s, "bowl", 0.1, 1.75, 0.55); vessel(s, "moon", 0.92, 0.35, -0.7); vessel(s, "cup", 0.09, -0.75, 1.0);
    return { s, c: cam(V(0, 2.3, 10), V(0, 1.15, 0), 27), key: V(-7, 5.2, 4.5), size: 0.9, k: 3.3, dome: 0.8, ex: 1 };
  },
  vessel() {
    const s = new THREE.Scene(); stage(s, 0.1);
    vessel(s, "moon", 0.95, 0, 0);
    return { s, c: cam(V(0, 1.9, 9), V(0, 1.55, 0), 27), key: V(-6, 4.5, 2.2), size: 0.7, k: 3.8, dome: 0.55, ex: 1 };
  },
  stepwell() {
    const s = new THREE.Scene(), m = mat(0.62, 0.95);
    const cell = 4, steps = 6, sh = 0.3, sd = 0.3, tierH = steps * sh, tierD = 1.75;
    // Tiers of paired stairs climbing to a shared landing, after the great Rajasthani stepwells.
    for (let t = 0; t < 8; t++) {
      const y = t * tierH, z = -t * tierD;
      s.add(mesh(new THREE.BoxGeometry(60, tierH, 40), m, 0, y - tierH / 2, z - 20));
      for (let c = -7; c < 8; c++) {
        const ox = c * cell + (t % 2 ? cell / 2 : 0);
        for (let k = 0; k < steps; k++) {
          const w = 0.7 + (steps - 1 - k) * sd * 2;
          s.add(mesh(new THREE.BoxGeometry(w, sh, 0.9), m, ox, y + k * sh + sh / 2, z + 0.45));
        }
      }
    }
    return { s, c: cam(V(-3.5, 17, 20), V(0, 6.6, -3.2), 25), key: V(-10, 9, 5), size: 0.4, k: 4.6, dome: 0.62, ex: 1.25 };
  },
  arches() {
    const s = new THREE.Scene(), m = mat(0.7, 0.95);
    s.add(mesh(new THREE.PlaneGeometry(80, 80).rotateX(-Math.PI / 2), mat(0.55, 0.9)));
    const arcade = (len, n) => {
      const sh = new THREE.Shape(); sh.moveTo(-len / 2, 0); sh.lineTo(len / 2, 0); sh.lineTo(len / 2, 7); sh.lineTo(-len / 2, 7);
      for (let i = 0; i < n; i++) {
        const x = -len / 2 + (len / n) * (i + 0.5), r = (len / n) * 0.37, h = new THREE.Path();
        h.moveTo(x - r, 0.001); h.lineTo(x - r, 3); h.absarc(x, 3, r, Math.PI, 0, true); h.lineTo(x + r, 0.001); h.closePath(); sh.holes.push(h);
      }
      return new THREE.ExtrudeGeometry(sh, { depth: 0.7, bevelEnabled: false, curveSegments: 60 });
    };
    for (let i = 0; i < 3; i++) s.add(mesh(arcade(24, 7), m, 0, 0, 1 - i * 4.2));
    s.add(mesh(new THREE.BoxGeometry(40, 14, 1), m, 0, 7, -13));
    s.add(mesh(new THREE.BoxGeometry(5, 0.5, 2.4), mat(0.15, 0.5), 1.6, 0.25, -5.2));
    return { s, c: cam(V(-0.2, 2.3, 13.5), V(0.4, 2.6, 0), 30), key: V(-7, 7.5, 9), size: 0.35, k: 3.8, dome: 0.6, ex: 1 };
  },
  weave() {
    const s = new THREE.Scene(); s.add(mesh(new THREE.PlaneGeometry(60, 60), mat(0.03), 0, 0, -0.5));
    const strip = (len, w, phase) => {
      const g = new THREE.BoxGeometry(len, w, 0.035, 700, 6, 1), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), e = Math.abs(p.getY(i)) / (w / 2); const c = Math.cos(Math.PI * x + phase); p.setZ(i, p.getZ(i) + 0.15 * Math.sign(c) * Math.pow(Math.abs(c), 0.6) - 0.025 * e * e); }
      g.computeVertexNormals(); return g;
    };
    const light = [mat(0.95, 0.7), mat(0.8, 0.7)], dark = [mat(0.1, 0.45), mat(0.045, 0.45)];
    for (let i = -10; i <= 10; i++) {
      s.add(mesh(strip(22, 0.86, i % 2 ? Math.PI : 0), light[((i % 5) + 5) % 5 === 2 ? 1 : 0], 0, i, 0));
      const v = mesh(strip(22, 0.86, i % 2 ? 0 : Math.PI), ((i % 4) + 4) % 4 === 1 ? light[1] : dark[((i % 3) + 3) % 3 ? 0 : 1], i, 0, 0); v.rotation.z = Math.PI / 2; s.add(v);
    }
    return { s, c: cam(V(-3.4, -6.2, 7.4), V(0, 0, 0), 32), key: V(-6, 5, 5), size: 1.1, k: 3.3, dome: 0.75, ex: 1 };
  },
  halflight() {
    const s = new THREE.Scene(); stage(s, 0.16);
    s.add(mesh(new THREE.SphereGeometry(1.75, 200, 140), mat(0.92, 0.75), 0.9, 1.75, 0));
    for (let i = 0; i < 26; i++) { const b = mesh(new THREE.BoxGeometry(30, 0.2, 0.02), mat(0.1), 0, 0, 0); b.position.set(-8 * 0.62 - 3, 0.2 + i * 0.4, 4.6); b.lookAt(0.9, 1.75, 0); b.material.colorWrite = false; b.material.depthWrite = false; s.add(b); }
    return { s, c: cam(V(0, 1.9, 11), V(0, 1.85, 0), 27), key: V(-9, 4.6, 7), size: 0.12, k: 4.4, dome: 0.3, ex: 1 };
  },
  // Printed pieces laid on a surface: boards rendered first, then lit as real paper.
  async flat() {
    const cfg = JSON.parse(q.get("cfg")), s = new THREE.Scene();
    const col = (h) => new THREE.MeshLambertMaterial({ color: h });
    s.add(mesh(new THREE.PlaneGeometry(80, 80), col(cfg.bg), 0, 0, 0));
    for (const it of cfg.items) {
      const t = await loadTex(`/${it.src}`), a = t.image.width / t.image.height, h = it.h, w = h * a, d = it.d ?? 0.02;
      const side = col(it.edge ?? "#F0EBD9");
      const b = mesh(new THREE.BoxGeometry(w, h, d), [side, side, side, side, new THREE.MeshLambertMaterial({ map: t }), side], it.x, it.y, (it.z ?? 0) + d / 2);
      b.rotation.z = it.r ?? 0; s.add(b);
    }
    if (cfg.gobo) for (let i = -8; i < 9; i++) { const b = mesh(new THREE.BoxGeometry(0.42, 26, 0.02), col("#000"), i * 1.5 - 5, 4, 5.5); b.rotation.z = -0.5; b.material.colorWrite = b.material.depthWrite = false; s.add(b); }
    const [cx, cy, cz] = cfg.cam ?? [0, 0, 12];
    return { s, c: cam(V(cx, cy, cz), V(cfg.look?.[0] ?? 0, cfg.look?.[1] ?? 0, 0), 30), key: V(-6, 7, 8), size: cfg.gobo ? 0.5 : 1.3, k: cfg.k ?? 2.1, dome: cfg.dome ?? 1.15, ex: cfg.ex ?? 1.16, raw: true };
  },
};

function stage(s, a) {
  const p = [new THREE.Vector2(-9, 0)]; for (let i = 0; i <= 30; i++) { const t = (i / 30) * Math.PI / 2; p.push(new THREE.Vector2(3 * Math.sin(t) + 0, 3 - 3 * Math.cos(t))); } p.push(new THREE.Vector2(3, 24));
  const g = new THREE.PlaneGeometry(80, 1, 1, p.length - 1), pos = g.attributes.position;
  for (let i = 0; i < p.length; i++) for (let j = 0; j < 2; j++) pos.setXYZ(i * 2 + j, j ? 40 : -40, p[i].y, -(p[i].x) - 0.4);
  g.computeVertexNormals(); s.add(mesh(g, mat(a, 0.95)));
}
const PROFILES = {
  tall: [[0, 0], [0.42, 0], [0.5, 0.06], [0.62, 0.7], [0.6, 1.4], [0.42, 2.0], [0.24, 2.35], [0.2, 2.75], [0.3, 3.05], [0.26, 3.05], [0.15, 2.75], [0.15, 2.4]],
  moon: [[0, 0], [0.5, 0], [0.62, 0.05], [1.15, 0.6], [1.32, 1.25], [1.12, 1.95], [0.62, 2.38], [0.46, 2.5], [0.48, 2.68], [0.42, 2.68], [0.38, 2.5], [0.5, 2.3]],
  bowl: [[0, 0], [0.36, 0], [0.42, 0.05], [0.44, 0.18], [0.85, 0.5], [1.1, 0.95], [1.14, 1.2], [1.08, 1.2], [1.02, 0.95], [0.78, 0.58], [0, 0.3]],
  cup: [[0, 0], [0.34, 0], [0.4, 0.05], [0.44, 0.4], [0.42, 0.85], [0.44, 0.98], [0.39, 0.98], [0.37, 0.85], [0.37, 0.4], [0, 0.12]],
};
function vessel(s, kind, a, x, z) {
  const curve = new THREE.SplineCurve(PROFILES[kind].map(([r, y]) => new THREE.Vector2(r, y)));
  const pts = curve.getPoints(220).map((p, i) => new THREE.Vector2(Math.max(0, p.x + (kind === "bowl" ? 0 : 0.0022 * Math.sin(i * 0.9))), Math.max(0, p.y)));
  s.add(mesh(new THREE.LatheGeometry(pts, 200), mat(a, 0.62, { clearcoat: a < 0.3 ? 0.35 : 0, clearcoatRoughness: 0.35 }), x, 0, z));
}

const rnd = ((s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; })(7);
const FS = `varying vec2 v; uniform sampler2D t; uniform float w; uniform float ex; uniform int mode;
float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
vec3 enc(vec3 c){return mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));}
void main(){ vec4 c=texture2D(t,v); if(mode==0){gl_FragColor=vec4(c.rgb*w,1.);return;}
 float g=(h(gl_FragCoord.xy)-.5)*.022;
 if(mode==1){ vec3 o=enc(min(c.rgb*ex,1.)); gl_FragColor=vec4(min(o+g*.6,vec3(.965,.953,.914)),1.); return; }
 float l=dot(c.rgb,vec3(.2126,.7152,.0722))*ex; l=1.-exp(-l*1.35); l=pow(clamp(l,0.,1.),.62)+g;
 vec3 k=vec3(15.,22.,38.)/255.,b=vec3(32.,44.,70.)/255.,m=vec3(240.,235.,217.)/255.;
 vec3 o=l<.34?mix(k,b,clamp(l/.34,0.,1.)):mix(b,m,smoothstep(0.,1.,clamp((l-.34)/.56,0.,1.))); gl_FragColor=vec4(o,1.);} `;

(async () => {
  const d = await scenes[q.get("s")]();
  const r = new THREE.WebGLRenderer({ preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(W, H); document.body.append(r.domElement);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.autoClear = false;
  const mk = (int, sz) => { const l = new THREE.DirectionalLight(0xffffff, int); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -sz, right: sz, top: sz, bottom: -sz, near: 0.1, far: 90 }); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.012; d.s.add(l, l.target); return l; };
  const span = q.get("s") === "stepwell" ? 17 : q.get("s") === "arches" ? 14 : 9;
  const look = d.c.userData.look, key = mk(d.k, span), dome = mk(d.dome * Math.PI * 0.5, span);
  key.target.position.copy(look); dome.target.position.copy(look);
  const a = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType }), acc = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType });
  const qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const qm = new THREE.ShaderMaterial({ vertexShader: "varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: FS, uniforms: { t: { value: a.texture }, w: { value: 1 / N }, ex: { value: d.ex }, mode: { value: 0 } }, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false });
  qs.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), qm));
  r.setRenderTarget(acc); r.setClearColor(0, 1); r.clear();
  const dir = d.c.position.clone().sub(look).normalize();
  const up = q.get("s") === "flat" || q.get("s") === "logo" || q.get("s") === "weave" ? V(0, 0, 1) : V(0, 1, 0);
  const t1 = V(1, 0, 0), t2 = new THREE.Vector3().crossVectors(up, t1);
  for (let i = 0; i < N; i++) {
    const u = (i + rnd()) / N, p = rnd() * 6.2832;
    key.position.copy(look).add(d.key).add(V((rnd() - 0.5) * d.size * 2, (rnd() - 0.5) * d.size * 2, (rnd() - 0.5) * d.size * 2)).add(d.key.clone().normalize().multiplyScalar(14));
    const sr = Math.sqrt(u) * 0.985;
    dome.position.copy(look).addScaledVector(t1, Math.cos(p) * sr * 30).addScaledVector(t2, Math.sin(p) * sr * 30).addScaledVector(up, Math.sqrt(1 - sr * sr) * 30);
    d.c.setViewOffset(W, H, rnd() - 0.5, rnd() - 0.5, W, H);
    r.setRenderTarget(a); r.setClearColor(0, 1); r.clear(); r.render(d.s, d.c);
    r.setRenderTarget(acc); r.render(qs, qc);
    if (i % 24 === 23) await new Promise((f) => setTimeout(f));
  }
  qm.uniforms.t.value = acc.texture; qm.uniforms.mode.value = d.raw ? 1 : 2; qm.blending = THREE.NoBlending;
  r.setRenderTarget(null); r.clear(); r.render(qs, qc);
  document.title = "done";
})().catch((e) => { document.title = "error " + e.message; console.error(e); });
