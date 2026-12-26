import { gsap } from "./gsap";

const VERT = "attribute vec2 p; varying vec2 v; void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }";
const FRAG = `precision highp float;
varying vec2 v; uniform sampler2D a, b; uniform vec2 fa, fb, m, vel; uniform float asp, prog, time, hover;
vec2 fit(vec2 u, vec2 s){ return clamp((u - .5) * s + .5, 0., 1.); }
float n(vec2 p){ return sin(p.x * 7. + time) * sin(p.y * 9. - time * 1.3) * .5 + sin((p.x + p.y) * 15. + time * 1.7) * .25; }
void main(){
  vec2 q = vec2((v.x - m.x) * asp, v.y - m.y); float d = length(q);
  // Rings spreading from the pointer, plus the drag of its movement.
  vec2 ring = normalize(q + 1e-4) * sin(d * 42. - time * 9.) * exp(-d * 5.5) * .013 * hover;
  vec2 pull = -vel * exp(-d * d * 14.) * .55;
  float edge = prog * (1.6 + asp) - d - n(v * vec2(asp, 1.)) * .16 * step(.001, prog);
  float mixer = smoothstep(0., .16, edge);
  vec2 lens = normalize(q + 1e-4) * (1. - abs(mixer * 2. - 1.)) * .09;
  gl_FragColor = mix(texture2D(a, fit(v + ring + pull - lens, fa)), texture2D(b, fit(v + ring + pull + lens, fb)), mixer);
}`;

type Tex = { tex: WebGLTexture; w: number; h: number };

/** One WebGL canvas shared by every project image: it moves into whichever is being touched by the pointer. */
class Liquid {
  canvas = document.createElement("canvas");
  private gl = this.canvas.getContext("webgl", { alpha: false, antialias: false });
  private cache = new WeakMap<HTMLImageElement, Tex & { src: string }>();
  private u: Record<string, WebGLUniformLocation | null> = {};
  private host: HTMLElement | null = null;
  private s = { prog: 0, hover: 0, mx: 0.5, my: 0.5, tx: 0.5, ty: 0.5, vx: 0, vy: 0 };
  ready = false;

  constructor() {
    const gl = this.gl;
    if (!gl) return;
    const program = gl.createProgram()!;
    for (const [t, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const s = gl.createShader(t)!;
      gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(program, s);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(program)); return; }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(program, 0, "p");
    gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
    for (const n of ["a", "b", "fa", "fb", "m", "vel", "asp", "prog", "time", "hover"]) this.u[n] = gl.getUniformLocation(program, n);
    gl.uniform1i(this.u.a, 0); gl.uniform1i(this.u.b, 1);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    this.canvas.className = "absolute inset-0 size-full";
    this.canvas.setAttribute("aria-hidden", "true");
    this.ready = true;
  }

  private texture(img: HTMLImageElement): Tex | null {
    if (!img.complete || !img.naturalWidth) return null;
    const hit = this.cache.get(img);
    if (hit?.src === img.currentSrc) return hit;
    const gl = this.gl!, tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    const t = { tex, w: img.naturalWidth, h: img.naturalHeight, src: img.currentSrc };
    if (hit) gl.deleteTexture(hit.tex);
    this.cache.set(img, t);
    return t;
  }

  private draw = (time: number) => {
    const gl = this.gl!, s = this.s, host = this.host;
    if (!host?.isConnected) { this.release(); return; }
    const [one, two] = host.querySelectorAll("img");
    const a = this.texture(one);
    if (!a) return;
    const b = this.texture(two) ?? a;
    const W = host.offsetWidth, H = host.offsetHeight, k = Math.min(1.5, devicePixelRatio, 1400 / W);
    const w = Math.round(W * k), h = Math.round(H * k);
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
    const x = s.mx, y = s.my;
    s.mx += (s.tx - s.mx) * 0.14; s.my += (s.ty - s.my) * 0.14;
    s.vx += (s.mx - x - s.vx) * 0.25; s.vy += (s.my - y - s.vy) * 0.25;
    const cover = (t: Tex) => { const ra = W / H, rt = t.w / t.h; return rt > ra ? [ra / rt, 1] : [1, rt / ra]; };
    gl.viewport(0, 0, w, h);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b.tex);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a.tex);
    gl.uniform2f(this.u.fa, ...(cover(a) as [number, number])); gl.uniform2f(this.u.fb, ...(cover(b) as [number, number]));
    gl.uniform2f(this.u.m, s.mx, s.my); gl.uniform2f(this.u.vel, s.vx * 4, s.vy * 4);
    gl.uniform1f(this.u.asp, W / H); gl.uniform1f(this.u.prog, s.prog); gl.uniform1f(this.u.time, time); gl.uniform1f(this.u.hover, s.hover);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (this.canvas.parentElement !== host) host.append(this.canvas);
  };

  private release() {
    gsap.ticker.remove(this.draw);
    this.canvas.remove();
    this.host = null;
  }

  enter(host: HTMLElement, x: number, y: number) {
    if (!this.ready) return;
    gsap.killTweensOf(this.s);
    if (this.host !== host) {
      this.release();
      this.host = host;
      Object.assign(this.s, { prog: 0, hover: 0, mx: x, my: y, vx: 0, vy: 0 });
      gsap.ticker.add(this.draw);
    }
    Object.assign(this.s, { tx: x, ty: y });
    gsap.to(this.s, { hover: 1, duration: 0.5 });
    gsap.to(this.s, { prog: 1, duration: 1.5, delay: 0.22, ease: "power2.inOut" });
  }
  move(x: number, y: number) { this.s.tx = x; this.s.ty = y; }
  leave(host: HTMLElement) {
    if (this.host !== host) return;
    gsap.killTweensOf(this.s);
    gsap.to(this.s, { prog: 0, hover: 0, duration: 0.8, ease: "power2.inOut", onComplete: () => this.release() });
  }
}

let shared: Liquid | null = null;
export const liquid = () => (shared ??= new Liquid());
