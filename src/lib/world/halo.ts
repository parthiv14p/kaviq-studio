import * as T from "three";
import { INK } from "./ink";

/** Light on the navy wall: slow rays that open from the gate, and two inlaid lines that follow its curve. */
export function createHalo(r: number, foot: number) {
  const m = new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, lean: { value: 0 }, beat: { value: 9 }, ink: { value: new T.Color(INK.mist) }, fade: { value: 1 } },
    vertexShader: "varying vec2 p; void main() { vec4 w = modelMatrix * vec4(position, 1.0); p = w.xy; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `varying vec2 p; uniform float t, lean, beat, fade; uniform vec3 ink;
      float line(float d, float at, float w) { float e = fwidth(d); return 1.0 - smoothstep(w, w + e, abs(d - at)); }
      void main() {
        vec2 c = p - vec2(0.0, ${foot.toFixed(2)}); float d = (p.y < ${foot.toFixed(2)} ? abs(p.x) : length(c)) - ${r.toFixed(2)}; if (d < 0.0) discard;
        float a = atan(c.x, c.y) * 15.0 + t * 0.12 + lean * 0.5, e = fwidth(a) + 0.05, ray = smoothstep(-e, e, sin(a)) * exp(-d * 0.055) * step(0.56, d);
        float pulse = exp(-pow((d - beat * 9.0) / 0.9, 2.0)) * exp(-beat * 1.6);
        gl_FragColor = vec4(ink, (ray * 0.13 + line(d, 0.34, 0.035) * 0.7 + line(d, 0.56, 0.014) * 0.45 + pulse * 0.2) * fade);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new T.Mesh(new T.PlaneGeometry(120, 34), m); mesh.position.y = 17; mesh.renderOrder = 1;
  return { mesh, tick(dt: number, t: number, lean: number) { m.uniforms.t.value = t; m.uniforms.lean.value = lean; m.uniforms.beat.value += dt; }, beat() { m.uniforms.beat.value = 0; } };
}
