import * as T from "three";

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const WIDE = 48, TALL = 22, LINKS = 26;

/** Woven cloth: a fine cross of threads, so light catches it like wool. */
function weave() {
  const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d")!; x.fillStyle = "#808080"; x.fillRect(0, 0, 128, 128);
  for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) { const v = (i + j) % 2 ? 150 : 96, r = Math.random() * 26; x.fillStyle = `rgb(${v + r},${v + r},${v + r})`; x.fillRect(i * 4, j * 4, 4, 4); }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(9, 7); return t;
}

/**
 * The one who carries the idea: a small figure in a long cloak, with a staff and a star hanging from it.
 * `simple` leaves out the fine cloth, for rooms where they are seen from further away.
 * One unit tall, facing -z. The cloak, the scarf and the lantern all follow the walk rather than being animated by hand.
 */
export function createTraveller(starShape: T.Mesh, starInk: T.MeshStandardMaterial, simple = false) {
  const root = new T.Group(), body = new T.Group(); root.add(body);
  const bump = weave(), wool = simple ? new T.MeshStandardMaterial({ color: "#223153", roughness: 0.86, side: T.DoubleSide }) : new T.MeshPhysicalMaterial({ color: "#1b2742", roughness: 0.86, sheen: 1, sheenRoughness: 0.42, sheenColor: new T.Color("#7f8fae"), bumpMap: bump, bumpScale: 0.9, side: T.DoubleSide });
  const linen = simple ? new T.MeshStandardMaterial({ color: "#cfc3a8", roughness: 0.8, side: T.DoubleSide }) : new T.MeshPhysicalMaterial({ color: "#cfc3a8", roughness: 0.78, sheen: 0.25, sheenColor: new T.Color("#ffffff"), bumpMap: bump, bumpScale: 0.5, side: T.DoubleSide }), wood = new T.MeshStandardMaterial({ color: "#64738d", roughness: 0.6 }), dark = new T.MeshStandardMaterial({ color: "#070b14", roughness: 1 }), brass = new T.MeshStandardMaterial({ color: "#e9dcc0", metalness: 1, roughness: 0.28 });
  const cast = <O extends T.Object3D>(o: O) => { o.traverse((c) => { c.castShadow = c.receiveShadow = true; }); return o; };

  // Cloak: a ring of cloth hung from the shoulders, folded, and swung every frame.
  const cloak = new T.BufferGeometry(), pos = new Float32Array((WIDE + 1) * (TALL + 1) * 3), uv = new Float32Array((WIDE + 1) * (TALL + 1) * 2), index: number[] = [];
  for (let j = 0; j <= TALL; j++) for (let i = 0; i <= WIDE; i++) { uv.set([i / WIDE, j / TALL], (j * (WIDE + 1) + i) * 2); if (j < TALL && i < WIDE) { const a = j * (WIDE + 1) + i, b = a + WIDE + 1; index.push(a, a + 1, b, a + 1, b + 1, b); } }
  cloak.setAttribute("position", new T.BufferAttribute(pos, 3)); cloak.setAttribute("uv", new T.BufferAttribute(uv, 2)); cloak.setIndex(index); const cloth = cast(new T.Mesh(cloak, wool)); cloth.frustumCulled = false; body.add(cloth);
  // A short cape over the shoulders breaks the outline.
  const cape = cast(new T.Mesh(new T.LatheGeometry([[0.075, 0.8], [0.12, 0.775], [0.165, 0.72], [0.195, 0.65], [0.212, 0.585], [0.204, 0.578]].map(([r, y]) => new T.Vector2(r, y)), 48), wool)); body.add(cape);

  const head = new T.Group(); head.position.set(0, 0.86, 0); body.add(head);
  const hood = new T.SphereGeometry(0.148, 48, 36), hp = hood.getAttribute("position") as T.BufferAttribute;
  for (let i = 0; i < hp.count; i++) { let x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i); const back = clamp(z / 0.148), up = clamp(y / 0.148); z += back * back * (0.05 + up * 0.1); y += back * up * 0.03 + (z < 0 ? up * 0.012 : 0); x *= 1 - back * 0.22 + (y < -0.06 ? 0.08 : 0); y *= 1.08; hp.setXYZ(i, x, y, z); }
  hood.computeVertexNormals(); head.add(cast(new T.Mesh(hood, wool)));
  const rim = cast(new T.Mesh(new T.TorusGeometry(0.103, 0.019, 14, 48), wool)); rim.scale.set(0.98, 1.16, 1); rim.position.set(0, -0.008, -0.112); rim.rotation.x = 0.1; head.add(rim);
  const face = new T.Mesh(new T.SphereGeometry(0.1, 32, 24), dark); face.scale.set(0.98, 1.14, 0.42); face.position.set(0, -0.008, -0.112); head.add(face);
  const eyeInk = new T.MeshBasicMaterial({ color: new T.Color("#fff3d6").multiplyScalar(1.7) }), eyes = [-1, 1].map((s) => { const e = new T.Mesh(new T.SphereGeometry(0.0155, 16, 12), eyeInk); e.scale.set(0.82, 1.35, 0.5); e.position.set(s * 0.037, -0.006, -0.155); head.add(e); return e; });

  const legs = [-1, 1].map((s) => { const g = new T.Group(); g.position.set(s * 0.058, 0.26, 0); const l = new T.Mesh(new T.CapsuleGeometry(0.03, 0.17, 6, 12), dark); l.position.y = -0.13; const f = new T.Mesh(new T.SphereGeometry(0.044, 16, 12), dark); f.scale.set(0.85, 0.62, 1.5); f.position.set(0, -0.232, -0.028); g.add(l, f); body.add(cast(g)); return g; });

  // Staff, sleeve and the star that hangs from the crook.
  const arm = new T.Group(); arm.position.set(0.15, 0.69, -0.02); body.add(arm); const sleeve = new T.Mesh(new T.CylinderGeometry(0.036, 0.064, 0.25, 20), wool); sleeve.position.set(0.055, -0.045, -0.095); sleeve.rotation.set(-1.15, 0, -0.45); const hand = new T.Mesh(new T.SphereGeometry(0.031, 16, 12), dark); hand.position.set(0.108, -0.09, -0.2);
  const staff = new T.Group(); staff.position.set(0.108, -0.09, -0.2); const crook = new T.CatmullRomCurve3([[0, -0.6, 0], [0.004, 0, 0], [-0.003, 0.5, 0], [0, 0.72, -0.004], [0.004, 0.815, -0.05], [0.002, 0.83, -0.125], [0, 0.775, -0.165]].map(([x, y, z]) => new T.Vector3(x, y, z))); staff.add(new T.Mesh(new T.TubeGeometry(crook, 70, 0.0125, 12), wood)); arm.add(cast(sleeve), cast(hand), cast(staff));
  const hang = new T.Group(); hang.position.set(0, 0.775, -0.165); staff.add(hang); const cord = new T.Mesh(new T.CylinderGeometry(0.003, 0.003, 0.085, 6), brass); cord.position.y = -0.042; const cap = new T.Mesh(new T.TorusGeometry(0.014, 0.004, 8, 20), brass); cap.position.y = -0.088; hang.add(cord, cap);
  const lantern = new T.Group(); lantern.position.y = -0.2; hang.add(lantern); const star = starShape; star.castShadow = false; star.scale.setScalar(0.215); lantern.add(star); const lamp = new T.PointLight("#ffe9bd", 2.2, 9, 1.7); lantern.add(lamp);

  // Scarf: a chain of points with weight, dressed as a ribbon.
  const p = Array.from({ length: LINKS }, () => new T.Vector3()), old = p.map((v) => v.clone()), rib = new T.BufferGeometry(), rp = new Float32Array(LINKS * 2 * 3), ru = new Float32Array(LINKS * 2 * 2), ri: number[] = [];
  for (let i = 0; i < LINKS; i++) { ru.set([0, i / 7, 0.35, i / 7], i * 4); if (i < LINKS - 1) { const a = i * 2; ri.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  rib.setAttribute("position", new T.BufferAttribute(rp, 3)); rib.setAttribute("uv", new T.BufferAttribute(ru, 2)); rib.setIndex(ri); const scarf = new T.Mesh(rib, linen); scarf.castShadow = true; scarf.frustumCulled = false;
  const wrap = cast(new T.Mesh(new T.TorusGeometry(0.088, 0.037, 16, 40), linen)); wrap.rotation.x = Math.PI / 2 + 0.12; wrap.position.set(0, 0.775, 0.006); wrap.scale.set(1.08, 1, 1); body.add(wrap);

  const at = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), s = new T.Vector3(); let phase = 0, stride = 0, hop = 0, vy = 0, squash = 0, swing = 0, vs = 0, blink = 2, started = false, face0 = 0, look = 0, nod = 0;
  const state = {
    root, scarf, star, lamp, hang, head,
    height: () => hop, landed: false,
    jump() { if (hop > 0.02) return false; vy = 4.3; squash = -0.12; return true; },
    /** World position of the star. */
    starAt: (v: T.Vector3) => lantern.getWorldPosition(v),
    /** `speed` in units a second, `turn` is where the body faces, `gx, gy` where the eyes look (-1..1). `wind` blows along +z. */
    tick(dt: number, t: number, speed: number, turn: number, gx: number, gy: number, wind: number) {
      stride += (clamp(speed / 1.5) - stride) * (1 - Math.exp(-dt * 7)); phase += speed * dt * 4.3; const air = hop > 0.01, walk = air ? 0.35 : stride;
      state.landed = false; if (vy || hop > 0) { vy -= 13.5 * dt; hop += vy * dt; if (hop <= 0) { hop = 0; vy = 0; squash = 0.16; state.landed = true; } } squash *= Math.exp(-dt * 8);
      face0 += (Math.atan2(Math.sin(turn - face0), Math.cos(turn - face0))) * (1 - Math.exp(-dt * 3.6)); const breath = Math.sin(t * 1.7) * 0.006 * (1 - stride), step = Math.sin(phase), bob = Math.abs(Math.cos(phase)) * 0.028 * walk;
      root.rotation.y = face0; body.position.y = hop + bob; body.scale.set(1 + squash * 0.5, 1 - squash + breath, 1 + squash * 0.5); body.rotation.set(-0.075 * walk - clamp(vy * 0.02, -0.08, 0.08), 0, step * 0.035 * walk);
      legs.forEach((l, i) => { l.rotation.x = air ? (i ? 0.5 : -0.35) : Math.sin(phase + i * Math.PI) * 0.62 * stride; });
      look += (gx - look) * (1 - Math.exp(-dt * 5)); nod += (gy - nod) * (1 - Math.exp(-dt * 5)); head.rotation.set(nod * 0.3 + bob * 0.8, -look * 0.75, step * -0.03 * walk);
      blink -= dt; const shut = blink < 0.13 ? 0.12 : 1; if (blink < 0) blink = 1.8 + Math.random() * 3.6; for (const e of eyes) e.scale.y = 1.35 * shut;
      arm.rotation.x = step * 0.07 * walk - squash * 0.4; staff.rotation.x = -0.05 - step * 0.05 * walk; vs += (-swing * 34 - vs * 1.5 + step * 9 * walk * 0.35 - vy * 0.8 + Math.sin(t * 0.9) * 0.35) * dt; swing += vs * dt; hang.rotation.set(clamp(swing, -0.8, 0.8) * 0.6, Math.sin(t * 0.6) * 0.5, clamp(swing, -0.8, 0.8) * 0.45);

      // Cloak.
      const blow = 0.035 + wind * 0.05 + stride * 0.075, lift = clamp(-vy * 0.05, -0.05, 0.2);
      for (let j = 0; j <= TALL; j++) {
        const k = j / TALL, y = 0.775 - k * 0.675, r = 0.075 + 0.105 * Math.sin(Math.min(1, k * 2.4) * Math.PI * 0.5) + 0.125 * k * k, loose = k * k;
        for (let i = 0; i <= WIDE; i++) {
          const g = (i / WIDE) * Math.PI * 2, fold = Math.sin(g * 9 + Math.sin(g * 2) * 1.3) * 0.02 * loose + Math.sin(g * 4 + 0.7) * 0.012 * k, back = Math.max(0, Math.cos(g)), flap = Math.sin(t * 5.2 - k * 5 + g * 2) * 0.014 * loose * (0.35 + wind + stride) + Math.sin(phase * 2 + g) * 0.012 * loose * stride, rr = r + fold + flap + lift * loose * 0.8;
          pos.set([Math.sin(g) * rr + Math.sin(phase) * 0.014 * loose * walk, y + lift * loose * 0.55 + back * loose * blow * 0.32 + Math.sin(g * 9) * 0.004 * loose, Math.cos(g) * rr * 0.94 + back * loose * blow * 1.5 + loose * blow * 0.2], (j * (WIDE + 1) + i) * 3);
        }
      }
      cloak.getAttribute("position").needsUpdate = true; cloak.computeVertexNormals();

      // Scarf, in world space.
      root.updateMatrixWorld(true); at.set(0.03, 0.775, 0.085); body.localToWorld(at); if (!started || p[0].distanceTo(at) > 3) { started = true; p.forEach((v, i) => { v.copy(at); v.z += i * 0.04; v.y -= i * 0.015; old[i].copy(v); }); }
      const h = Math.min(dt, 0.033); for (let i = 1; i < LINKS; i++) { const v = p[i], o = old[i], n = i / LINKS; a.copy(v).sub(o).multiplyScalar(0.955); o.copy(v); v.add(a); v.y += (-2.3 + Math.sin(t * 2.3 - i * 0.42) * (1.4 + wind * 1.6)) * h * h; v.z += (2.6 + wind * 3.2 + stride * 3.4) * h * h; v.x += (Math.sin(t * 1.55 - i * 0.33) * 2.5 + 0.5) * n * h * h; }
      p[0].copy(at); for (let n = 0; n < 5; n++) for (let i = 1; i < LINKS; i++) { b.copy(p[i]).sub(p[i - 1]); const d = b.length() || 0.001, off = (d - 0.044) / d; if (i === 1) p[i].addScaledVector(b, -off); else { p[i].addScaledVector(b, -off * 0.5); p[i - 1].addScaledVector(b, off * 0.5); } }
      for (let i = 0; i < LINKS; i++) { const q = p[Math.min(LINKS - 1, i + 1)], o = p[Math.max(0, i - 1)], n = i / (LINKS - 1); b.copy(q).sub(o).normalize(); s.set(0, 1, 0.12).cross(b); s.multiplyScalar(-Math.sin(t * 1.1 - i * 0.22) * 0.55); s.y += 1; s.normalize().multiplyScalar(0.04 + 0.022 * Math.sin(n * Math.PI)); rp.set([p[i].x + s.x, p[i].y + s.y, p[i].z + s.z, p[i].x - s.x, p[i].y - s.y, p[i].z - s.z], i * 6); }
      rib.getAttribute("position").needsUpdate = true; rib.computeVertexNormals(); starInk.emissiveIntensity = 2.4 + Math.sin(t * 2.6) * 0.25;
    },
    dispose() { cloak.dispose(); rib.dispose(); bump.dispose(); },
  };
  return state;
}
export type Traveller = ReturnType<typeof createTraveller>;
