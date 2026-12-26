import * as T from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { LAY } from "./stops";

/** Polish on the floor: a faint, softened reflection that fades with distance. It lies on the ground floor, then on the roof. */
export function createShine(cam: T.Camera, size = 448) {
  const amount = { value: 0 }, mesh = new Reflector(new T.PlaneGeometry(1, 1), {
    textureWidth: size, textureHeight: size, multisample: 0,
    shader: {
      name: "Shine", uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, amount },
      vertexShader: "uniform mat4 textureMatrix; varying vec4 m; varying vec3 w; void main() { m = textureMatrix * vec4(position, 1.0); w = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }",
      fragmentShader: `uniform sampler2D tDiffuse; uniform float amount; varying vec4 m; varying vec3 w;
        void main() {
          vec3 d = cameraPosition - w; float far = length(d), edge = pow(1.0 - clamp(d.y / far, 0.0, 1.0), 2.0); vec2 uv = m.xy / m.w; float b = 0.0016 + far * 0.00012;
          vec3 s = (texture2D(tDiffuse, uv).rgb * 2.0 + texture2D(tDiffuse, uv + vec2(b, b * 2.0)).rgb + texture2D(tDiffuse, uv + vec2(-b, b * 2.0)).rgb + texture2D(tDiffuse, uv + vec2(b, -b * 2.0)).rgb + texture2D(tDiffuse, uv + vec2(-b, -b * 2.0)).rgb) / 6.0;
          gl_FragColor = vec4(s, amount * (0.18 + 0.62 * edge) * (1.0 - smoothstep(26.0, 60.0, far)));
          #include <colorspace_fragment>
        }`,
    },
  });
  const m = mesh.material as T.ShaderMaterial; m.uniforms.amount = amount; m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -1; mesh.rotation.x = -Math.PI / 2; mesh.renderOrder = 0.5; mesh.frustumCulled = false; mesh.getReflectionCamera(cam); let on = true, beat = 0;
  // The reflection is soft, so every second frame is enough.
  const draw = mesh.onBeforeRender; mesh.onBeforeRender = function (...a) { if (beat++ % 2 === 0) draw.apply(this, a); };
  return {
    mesh,
    place(p: T.Vector3, folded: number, dark: number) {
      const roof = p.z < -284, stairs = p.z < -226 && !roof; amount.value = (0.62 + dark * 0.12) * (1 - Math.min(1, folded * 6)); mesh.visible = on && !stairs && amount.value > 0.02;
      if (roof) { mesh.position.set(0, LAY.roof + 0.012, -314.6); mesh.scale.set(28.8, 70, 1); } else { mesh.position.set(0, 0.012, -94); mesh.scale.set(84, 276, 1); }
    },
    off() { const was = on; on = false; return was; },
  };
}
