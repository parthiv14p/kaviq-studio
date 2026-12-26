import * as T from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { arch, logo, star } from "@/lib/world/parts";
import { air, createHills, createMist, createSky, createWater } from "./air";
import { lite } from "@/lib/stage";
import { createTraveller } from "./traveller";

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a: number, b: number, k: number) => a + (b - a) * k, span = (v: number, a: number, b: number) => clamp((v - a) / (b - a)), ease = (k: number) => k * k * k * (k * (k * 6 - 15) + 10);
const PACE = 1.35, FAR = 42, TALL = 10, STEP = 0.73;

export type Beat = { /** Seconds since the last frame. */ dt: number; /** The visitor may enter: leave the walk and show the horizon. */ enter: boolean; /** Progress of the journey, 0 to 1. */ story: number; night: number };

/**
 * One short film. A traveller carries a star over still water. At the end of the way stands the KAVIQ mark, and only its star is missing.
 * While the site loads they walk and the visitor catches lights; scrolling walks them to the mark, the star flies home, and the sun behind it becomes the way in.
 */
export function createStory(canvas: HTMLCanvasElement, night0: number, works: string[], caught: (n: number) => void) {
  let gl: T.WebGLRenderer; try { gl = new T.WebGLRenderer({ canvas, powerPreference: "high-performance" }); } catch { return null; }
  gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production"; gl.toneMapping = T.NeutralToneMapping; gl.toneMappingExposure = 1; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; const small = innerWidth < 760, light = lite();
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(35, 1, 0.1, 1400);
  const sky = createSky(), hills = createHills(), mist = createMist(), water = createWater(light ? 320 : 512, light); scene.add(sky, hills, mist.group, water.mesh);
  air.night.value = night0;

  // The sky lights everything, so metal and wool pick up its colours.
  const pm = new T.PMREMGenerator(gl), envScene = new T.Scene(), envSky = createSky(); envScene.add(envSky); let env: T.WebGLRenderTarget | null = null, envNight = -1;
  const relight = () => { envNight = air.night.value; env?.dispose(); env = pm.fromScene(envScene, 0, 0.1, 1000); scene.environment = env.texture; };
  const back = new T.DirectionalLight("#fff0d2", 3.2), fill = new T.DirectionalLight("#cfdaf0", 1.5); back.castShadow = true; back.shadow.mapSize.set(light ? 512 : 1024, light ? 512 : 1024); Object.assign(back.shadow.camera, { left: -2, right: 2, top: 2.5, bottom: -1, near: 1, far: 24 }); back.shadow.bias = -0.0006; back.shadow.normalBias = 0.02; scene.add(back, back.target, fill, fill.target);

  const starInk = new T.MeshStandardMaterial({ color: "#fff6e2", emissive: "#ffe2a6", emissiveIntensity: 2.4, roughness: 0.35 });
  const hero = createTraveller(star(starInk), starInk); scene.add(hero.root, hero.scarf);

  // The mark: polished like dark lacquer, standing in the water without its star.
  const lacquer = new T.MeshPhysicalMaterial({ color: "#16213a", metalness: 0.55, roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 1.1 }), /* The star cools into the same lacquer once it is home. */ gemInk = lacquer.clone(), mark = new T.Group(), body = logo(TALL, lacquer, ["wing", "sweep"], 90), gem = logo(TALL, gemInk, ["star"], 60); mark.add(body, gem); mark.visible = false; scene.add(mark);
  const socket = new T.Vector3(), box = new T.Box3().setFromObject(gem), size = box.getSize(new T.Vector3()); box.getCenter(socket); const flying = star(starInk); flying.castShadow = false; flying.visible = false; scene.add(flying); const unit = new T.Box3().setFromObject(flying).getSize(new T.Vector3()).y, home = size.y / unit;
  const halo = new T.Mesh(new T.RingGeometry(0.985, 1, 128), new T.MeshBasicMaterial({ color: new T.Color("#fff0cc").multiplyScalar(1.6), transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide })); scene.add(halo);

  // Work of the studio, standing in the water along the way. It surfaces as the traveller comes near.
  const blank = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); blank.colorSpace = T.SRGBColorSpace; blank.needsUpdate = true; const plaster = new T.MeshStandardMaterial({ color: "#ece4d1", roughness: 0.8 }), frame = arch(3.9, 4.5, 1.62, 2.35, 0.45), loader = new T.TextureLoader(), gates = works.map((src, i) => {
    const g = new T.Group(), a = new T.Mesh(frame, plaster), pic = new T.MeshBasicMaterial({ color: "#a6aec0", map: blank }); a.castShadow = false; g.add(a);
    const shape = new T.Shape(); shape.moveTo(-1.62, 0.02); shape.lineTo(1.62, 0.02); shape.lineTo(1.62, 2.35); shape.absarc(0, 2.35, 1.62, 0, Math.PI, false); shape.closePath(); const p = new T.ShapeGeometry(shape, 40), at = p.getAttribute("position"), uv = p.getAttribute("uv") as T.BufferAttribute; for (let n = 0; n < at.count; n++) uv.setXY(n, at.getX(n) / 3.97 + 0.5, at.getY(n) / 3.97);
    loader.load(src, (t) => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const r = (t.image as HTMLImageElement).width / (t.image as HTMLImageElement).height; t.repeat.set(Math.min(1, 1 / r), Math.min(1, r)); t.offset.set((1 - t.repeat.x) / 2, (1 - t.repeat.y) / 2); pic.map = t; pic.color.set("#ffffff"); });
    const m = new T.Mesh(p, pic); m.position.z = 0.05; g.add(m); const s = i % 2 ? 1 : -1; g.position.x = s * (small ? 4.5 : 6.6 + i * 0.7); g.rotation.y = -s * 0.42; g.visible = false; scene.add(g); return { g, off: 9 + i * 7, up: 0 };
  });

  // Lights: loose in the air, some to be caught, the rest only drifting.
  const spark = new T.SphereGeometry(0.045, 16, 12), glow = new T.MeshBasicMaterial({ color: new T.Color("#ffe6b0").multiplyScalar(2.6) }), lights = Array.from({ length: 5 }, (_, i) => { const m = new T.Mesh(spark, glow); scene.add(m); return { m, z: -3 - i * 2.3, y: 1.62 + (i % 3) * 0.13, x: 0, fly: -1, from: new T.Vector3(), seed: i * 1.7 }; });
  const N = small ? 60 : 130, dust = new T.InstancedMesh(new T.SphereGeometry(0.012, 6, 5), glow, N), seeds = Array.from({ length: N }, () => [Math.random(), Math.random(), Math.random()]), o = new T.Object3D(); dust.frustumCulled = false; scene.add(dust);
  for (const [z, w, h] of [[-18, 60, 2.4], [-34, 90, 3.6], [-62, 150, 7], [-110, 240, 13]] as const) mist.add(z, w, h);

  const composer = new EffectComposer(gl, new T.WebGLRenderTarget(8, 8, { type: T.HalfFloatType, samples: 2 })), bloom = new UnrealBloomPass(new T.Vector2(8, 8), 0.42, 0.6, 1.02); const wide = bloom.setSize.bind(bloom); bloom.setSize = (w, h) => wide(w / (light ? 3 : 2), h / (light ? 3 : 2)); composer.addPass(new RenderPass(scene, cam)); composer.addPass(bloom); composer.addPass(new OutputPass());

  // The mirror leaves out what nobody would miss: mist and dust.
  water.mesh.getReflectionCamera(cam); cam.layers.enable(1); dust.layers.set(1); mist.group.children.forEach((m) => m.layers.set(1));

  let W = 1, H = 1, tall = false, z = 0, base = 0, entered = false, shown = 0, story = 0, walked = 0, foot = 1, starFly = 0, flare = 0, tally = 0, burst = 0, lastRing = 0, first = true, jumped = false;
  const pointer = new T.Vector2(0, 0), soft = new T.Vector2(), ray = new T.Raycaster(), floor = new T.Plane(new T.Vector3(0, 1, 0), 0), hit = new T.Vector3(), at = new T.Vector3(), eye = new T.Vector3(), aim = new T.Vector3(), v = new T.Vector3(), q = new T.Vector3(); let over = false;

  const take = (l: (typeof lights)[number]) => { if (l.fly >= 0) return; l.fly = 0; l.from.copy(l.m.position); caught(++tally); burst = Math.min(1.4, burst + 0.45); };
  return {
    /** Everything heavy happens here, away from the main thread where the browser can. */
    async prepare() { mark.visible = true; gates.forEach((g) => { g.g.visible = true; }); relight(); gl.setRenderTarget(composer.renderTarget1); const c = gl.compileAsync(scene, cam); gl.setRenderTarget(null); await Promise.race([c, new Promise((r) => setTimeout(r, 4000))]); mark.visible = false; gates.forEach((g) => { g.g.visible = false; }); },
    /** Built-in graphics get a tighter budget of pixels. */
    modest: (() => { const g = gl.getContext(), e = g.getExtension("WEBGL_debug_renderer_info"); return !e || /intel|swiftshader|llvmpipe|basic render/i.test(String(g.getParameter(e.UNMASKED_RENDERER_WEBGL))); })(),
    /** The opening move has ended and the horizon stands still. */
    ready: () => shown >= 1,
    resize(w: number, h: number, dpr: number) { W = w; H = h; tall = w / h < 0.85; gl.setPixelRatio(dpr); gl.setSize(w, h, false); composer.setPixelRatio(dpr); composer.setSize(w, h); cam.aspect = w / h; },
    move(x: number, y: number) { pointer.set((x / W) * 2 - 1, 1 - (y / H) * 2); over = true; },
    /** A press: the traveller jumps, and a ring spreads where the water was touched. */
    tap(x: number, y: number) { pointer.set((x / W) * 2 - 1, 1 - (y / H) * 2); ray.setFromCamera(pointer, cam); if (ray.ray.intersectPlane(floor, hit) && hit.distanceTo(cam.position) < 40) water.touch(hit.x, hit.z, 1.5); return hero.jump(); },
    jump: () => hero.jump(),
    /** Goes straight to where the journey should be, without walking there. */
    skip(to: number) { story = to; jumped = true; },
    render({ dt, enter, story: want, night }: Beat) {
      const t = (air.t.value += dt); air.night.value += (night - air.night.value) * (first ? 1 : 1 - Math.exp(-dt * 3)); const dark = air.night.value; if (first || Math.abs(dark - envNight) > 0.12) relight(); first = false;
      if (enter && !entered) { entered = true; base = z; mark.visible = true; mark.position.set(0, TALL * 0.5 - 0.35, base - FAR); gates.forEach((g) => { g.g.position.z = base - g.off; }); }
      if (entered) shown = Math.min(1, shown + dt / 2.6); const r = ease(shown);
      story += clamp(want - story, -dt * 0.75, dt * 0.55) * (1 - Math.exp(-dt * 60)); const go = ease(span(story, 0, 0.56)), was = z;

      // Where the traveller is.
      if (!entered) z -= PACE * dt; else { const goal = base - 1.6 - go * (FAR - 7.5); if (jumped) { z = goal; walked = 0; } else z += clamp(goal - z, -dt * 13, dt * 13) * Math.min(1, dt * 5 + (shown < 1 ? 0 : 0.02)); }
      const vz = jumped ? 0 : (z - was) / Math.max(dt, 0.001); jumped = false; const speed = Math.abs(vz); walked += Math.abs(vz) * dt; hero.root.position.set(0, 0, z);
      if (walked > STEP) { walked = 0; foot = -foot; if (!hero.height()) water.touch(foot * 0.06, z - 0.1, 0.55); }
      soft.lerp(pointer, 1 - Math.exp(-dt * 4)); const watching = entered ? clamp(1 - speed) : 0;
      hero.tick(dt, t, Math.min(speed, 3.2), vz > 0.4 ? Math.PI : 0, entered ? soft.x * watching * 0.9 : 0.25, entered ? -soft.y * watching * 0.5 : -0.1, 0.35 + Math.sin(t * 0.35) * 0.25); if (hero.landed) water.touch(0, z, 1.7);

      // Camera: beside the traveller, then round behind them, then along the way and into the sun.
      const near = tall ? 6.4 : 5, turn = mix(1.72, tall ? 0.1 : 0.2, r), dist = mix(near, (tall ? 9 : 7.4) + go * 3.2, r), up = mix(1.02, 1.45, r), sway = r * (1 - go), lift = go * 1.1, enterSun = ease(span(story, 0.78, 0.97)); cam.fov = mix(tall ? 34 : 30, tall ? 60 : 35, r);
      eye.set(Math.sin(turn + soft.x * 0.05 * sway) * dist, up + lift + soft.y * 0.14 * sway, z + Math.cos(turn) * dist); aim.set(0, mix(0.98 + hero.height() * 0.3, 2.6 + go * 1.1, r), z - r * 16);
      if (entered) { v.set(0, mark.position.y, mark.position.z + 0.4); eye.lerp(v, enterSun); aim.lerp(q.set(0, mark.position.y, mark.position.z - 30), enterSun); }
      cam.position.copy(eye); cam.lookAt(aim); const side = tall ? 0 : r * (1 - ease(span(story, 0.02, 0.3))) * 0.17, rise = tall ? r * (1 - go) * 0.13 : 0; cam.setViewOffset(W, H, -side * W, rise * H, W, H); cam.updateMatrixWorld();

      // The sun stands behind the mark and grows with it, so the mark is always seen against its light.
      if (entered) { v.copy(mark.position).sub(cam.position); const d = Math.max(0.05, -v.z); air.sun.value.copy(v).normalize(); air.disk.value = Math.atan((TALL * 0.84) / d); } else { air.sun.value.set(0, 0.07, -1).normalize(); air.disk.value = 0.165; }
      sky.position.copy(cam.position); envSky.position.set(0, 0, 0); hills.position.set(cam.position.x, 0, cam.position.z); water.mesh.position.set(cam.position.x, 0, cam.position.z); mist.group.position.set(Math.sin(t * 0.05) * 3, 0, entered ? Math.max(z, base - 14) : z); mist.group.visible = enterSun < 0.5; hills.visible = enterSun < 0.92; if (entered) mark.visible = enterSun < 0.86;
      back.target.position.set(0, 0.6, z); back.position.set(2.2, 5, z - 9); back.intensity = mix(3.4, 1.5, dark); back.color.set(dark > 0.5 ? "#dfe6f5" : "#fff0d2"); fill.target.position.set(0, 0.8, z); fill.position.set(cam.position.x + 3, 4.5, cam.position.z + 2); fill.intensity = mix(1.7, 1.0, dark); scene.environmentIntensity = mix(0.95, 1.5, dark); plaster.emissive.set("#1b2740"); plaster.emissiveIntensity = dark * 0.35; bloom.strength = mix(0.3, 0.34, dark);

      // The star goes home.
      const leave = ease(span(story, 0.56, 0.69)), flown = leave > 0; hero.star.visible = !flown; flying.visible = flown && leave < 1; gem.visible = leave >= 1; hero.lamp.intensity = flown ? 0.2 : 2.2 + burst * 3; burst *= Math.exp(-dt * 2.4); hero.star.scale.setScalar(0.215 * (1 + Math.min(tally, 12) * 0.018 + burst * 0.35)); hero.star.rotation.y = Math.sin(t * 0.7) * 0.5;
      if (flown) { hero.starAt(at); v.copy(socket).add(mark.position); const k = leave; flying.position.lerpVectors(at, v, k); flying.position.y += Math.sin(k * Math.PI) * 1.7; flying.position.x += Math.sin(k * Math.PI) * 1.6; flying.scale.setScalar(mix(0.215, home, k * k)); flying.rotation.y = (1 - k) * Math.PI * 4; }
      if (leave >= 1 && starFly < 1) flare = 1; starFly = leave; flare = Math.max(0, flare - dt * 0.55); halo.visible = flare > 0.01; if (halo.visible) { halo.position.copy(socket).add(mark.position); halo.scale.setScalar(1 + (1 - flare) * 16); (halo.material as T.MeshBasicMaterial).opacity = flare * flare; } lacquer.emissive.set("#64738d"); lacquer.emissiveIntensity = flare * 0.7; gemInk.emissive.set("#ffe2a6"); gemInk.emissiveIntensity = flare * flare * 3;

      for (const g of gates) { const k = entered ? span(z - g.g.position.z, 15, 6) * (story > 0.01 ? 1 : 0) : 0; g.up += (k - g.up) * (1 - Math.exp(-dt * 3)); g.g.visible = g.up > 0.005 && enterSun < 0.7; g.g.position.y = -5 * (1 - ease(clamp(g.up))); }

      // Lights to catch.
      hero.starAt(at); for (const l of lights) {
        const m = l.m; if (l.fly >= 0) { l.fly += dt / 0.42; const k = ease(clamp(l.fly)); m.position.lerpVectors(l.from, at, k); m.scale.setScalar(1.2 - k * 0.8); if (l.fly >= 1) { l.fly = -1; l.z = Math.min(...lights.map((x) => x.z), z - 4) - 2.1; l.y = 1.55 + Math.random() * 0.35; } continue; }
        if (l.z > z + 4) l.z = Math.min(...lights.map((x) => x.z), z - 3) - 2.1; m.position.set(l.x + Math.sin(t * 0.8 + l.seed) * 0.06, l.y + Math.sin(t * 1.6 + l.seed) * 0.07, l.z); m.scale.setScalar(1 + Math.sin(t * 5 + l.seed) * 0.14); m.visible = !entered || shown < 0.4;
        if (m.visible && !entered) { if (hero.height() > 0.28 && Math.abs(l.z - z) < 0.5) take(l); else if (over) { v.copy(m.position).project(cam); if (Math.hypot((v.x - pointer.x) * W, (v.y - pointer.y) * H) < 80) take(l); } }
      }
      seeds.forEach(([a, b, c], i) => { const zz = z - 9 + ((((c * 24 - z * 0 + t * 0.12 * (a + 0.3) + z) % 24) + 24) % 24) - 12; o.position.set((a - 0.5) * 16 + Math.sin(t * 0.3 + i) * 0.4, 0.1 + b * 3.6 + Math.sin(t * 0.5 + i * 2) * 0.15, zz); o.scale.setScalar((0.5 + 0.5 * Math.sin(t * 1.3 + i * 3)) * mix(0.5, 1, dark)); o.updateMatrix(); dust.setMatrixAt(i, o.matrix); }); dust.instanceMatrix.needsUpdate = true;
      if (over && entered && story < 0.6 && t - lastRing > 0.14 && soft.distanceTo(pointer) > 0.035) { lastRing = t; ray.setFromCamera(pointer, cam); if (ray.ray.intersectPlane(floor, hit) && hit.distanceTo(cam.position) < 30) water.touch(hit.x, hit.z, 0.45); }

      cam.updateProjectionMatrix(); composer.render(dt); return { night: dark, story, sun: enterSun };
    },
    dispose() { hero.dispose(); env?.dispose(); pm.dispose(); composer.dispose(); water.mesh.dispose(); gl.dispose(); },
  };
}
