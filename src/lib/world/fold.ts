import * as T from "three";

/**
 * Rolls the whole studio up like a wave: everything beyond `z` lies on the inside of a wheel instead of a flat floor.
 * It happens in the shaders of every material, so nothing in the scene has to know about it. x is 1 / radius, y is where it starts.
 */
export const roll = { value: new T.Vector2(0, 0) };
let ready = false;
export function teachFold() {
  if (ready) return; ready = true;
  const c = T.ShaderChunk as Record<string, string>;
  c.common += "\nuniform vec2 uRoll;\n";
  c.project_vertex = c.project_vertex.replace("mvPosition = modelViewMatrix * mvPosition;", `
    if (uRoll.x > 0.0002) {
      vec4 far = modelMatrix * mvPosition; float d = uRoll.y - far.z;
      if (d > 0.0) { float r = 1.0 / uRoll.x, a = min(d * uRoll.x, 5.4), h = max(r - far.y, 0.5); far.y = r - h * cos(a); far.z = uRoll.y - h * sin(a); }
      mvPosition = viewMatrix * far;
    } else mvPosition = modelViewMatrix * mvPosition;`);
  // Shadows are worked out on the flat floor and roll up with it, so depth materials stay out of this.
  T.Material.prototype.onBeforeCompile = function (this: T.Material, s) { if (!(this instanceof T.MeshDepthMaterial)) s.uniforms.uRoll = roll; };
}
