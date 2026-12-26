import { SPARK } from "@/lib/logo";

/** The traveller as a small drawing, for the footer. 64 by 62 units, standing on the bottom edge, facing right. */
export const WALKER = `<g class="flip"><g fill="#4a5872"><ellipse class="f1" cx="27" cy="60" rx="4" ry="2"/><ellipse class="f2" cx="35" cy="60" rx="4" ry="2"/></g><g class="body"><path class="scarf" fill="none" stroke="#f0ebd9" stroke-width="4.4" stroke-linecap="round"/><path d="M31 19C24 21 20 40 17 58Q31 62 45 58C42 40 38 21 31 19Z" fill="#8792a9"/><path d="M31 21C34 30 37 46 38 59.4Q42 59 45 58C42 40 38 21 31 19Z" fill="#64738d"/><path d="M31 2C22 2 19.500 9 20.500 15C21.500 21 26 23 31 23C37 23 41 20 41.500 14C42 7 38 2 31 2Z" fill="#8792a9"/><ellipse cx="35.500" cy="13.500" rx="5" ry="6.600" fill="#0c1220"/><g fill="#f6f3e9" class="eyes"><rect x="34" y="11.500" width="1.700" height="4" rx=".8"/><rect x="37.600" y="11.500" width="1.700" height="4" rx=".8"/></g><path d="M21.500 20Q31 26 41 19.500L40.500 23.500Q31 29 22 24Z" fill="#f0ebd9"/><path d="M36 33L48 35" stroke="#8792a9" stroke-width="5" stroke-linecap="round"/><path d="M49 59V8C49 1 59 1 59 8" fill="none" stroke="#a6aec0" stroke-width="2" stroke-linecap="round"/></g><g class="lamp"><circle cx="59" cy="17" r="17" fill="url(#lamplight)"/><path d="${SPARK}" transform="translate(59 17) scale(.85)" fill="#fffaf0"/></g></g><defs><radialGradient id="lamplight"><stop stop-color="#fffaf0" stop-opacity=".85"/><stop offset="1" stop-color="#fffaf0" stop-opacity="0"/></radialGradient></defs>`;

/** Makes the drawing walk. Call `step` every frame with where to go and what they stand on. */
export function createWalker(svg: SVGSVGElement, scale: number) {
  const q = (s: string) => svg.querySelector<SVGElement>(s)!, flip = q(".flip"), body = q(".body"), lamp = q(".lamp"), scarf = q(".scarf"), eyes = q(".eyes"), f1 = q(".f1"), f2 = q(".f2");
  let x = -80, v = 0, face = 1, turn = 1, gait = 0, lean = 0, wind = 0, y = 0, vy = 0, up = 0, first = true;
  const near = (dt: number, k: number) => Math.min(1, dt * k);
  return {
    get x() { return x; },
    jump(power = 330) { if (up <= 0.5) vy = power; },
    /** `floor` gives the height of the ground at x, or null over a gap, which they leap. */
    step(dt: number, t: number, want: number, floor: (x: number) => number | null) {
      const d = want - x, top = Math.min(430, Math.abs(d) * 4 + 26), to = Math.abs(d) < 1.5 ? 0 : Math.sign(d) * top; v += (to - v) * near(dt, 8); x += v * dt; if (Math.abs(d) < 1.5 && Math.abs(v) < 5) v = 0;
      const ahead = floor(x + Math.sign(v) * 16), here = floor(x); if (ahead === null && here !== null && Math.abs(v) > 30) this.jump(210);
      vy -= 1050 * dt; up = Math.max(0, up + vy * dt); if (up === 0) vy = Math.max(0, vy);
      const ground = here ?? ahead; if (ground !== null) { y = first ? ground : y + (ground - y) * near(dt, 16); first = false; }
      const go = up > 1 ? 0.25 : Math.min(1, Math.abs(v) / 150); if (Math.abs(v) > 18) face = Math.sign(v); turn += (face - turn) * near(dt, 12); gait += Math.abs(v) * dt * 0.15; lean += ((v / 430) * 11 * face - lean) * near(dt, 8); wind += (Math.min(1, Math.abs(v) / 260 + up / 60) - wind) * near(dt, 5);
      const bob = Math.abs(Math.sin(gait)) * 2.4 * go + Math.sin(t * 2) * 0.4 * (1 - go), s = Math.sin(gait), c = Math.cos(gait), w = t * 4 + gait, long = 9 + wind * 17, drop = (1 - wind) * 13;
      svg.style.transform = `translate(${x - 32}px, ${y - 62 - up}px) scale(${scale})`;
      flip.setAttribute("transform", `translate(32 0) scale(${turn} 1) translate(-32 0)`); body.setAttribute("transform", `translate(0 ${-bob}) rotate(${lean} 31 58)`);
      f1.setAttribute("transform", `translate(${s * 6 * go} ${-Math.max(0, c) * 3 * go})`); f2.setAttribute("transform", `translate(${-s * 6 * go} ${-Math.max(0, -c) * 3 * go})`);
      lamp.setAttribute("transform", `translate(0 ${-bob}) rotate(${lean} 31 58) rotate(${Math.sin(t * 3) * 5 + Math.sin(gait * 2) * 9 * go + lean * 1.6} 59 7)`);
      scarf.setAttribute("d", `M22 22C${22 - long * 0.4} ${23 + drop * 0.3 + Math.sin(w) * 2} ${22 - long * 0.7} ${23 + drop * 0.8 + Math.sin(w - 1) * 3 * wind} ${22 - long} ${24 + drop + Math.sin(w - 2) * 5 * wind}`);
      eyes.style.opacity = t % 4.2 < 0.13 ? "0" : "1";
    },
  };
}
