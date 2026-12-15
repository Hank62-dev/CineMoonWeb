export const vertexShader = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`

/** A moon whose unlit side works as a cinema screen. The sphere is solved per pixel, so its edge stays sharp at any size. */
export const fragmentShader = /* glsl */ `
varying vec2 vUv;
uniform sampler2D uFilm;
uniform float uFilmAspect, uFilmReady, uLight, uTime;
uniform vec2 uTilt, uSize, uCenter;
uniform float uRadius, uDive;

float hash(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
vec3 hash3(vec3 p) { return vec3(hash(p), hash(p + 17.1), hash(p + 41.7)); }
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float crater(vec3 p) {
  vec3 i = floor(p), f = fract(p); float h = 0.0;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
    vec3 o = vec3(x, y, z), r = hash3(i + o);
    float d = length(o + r - f) / (0.10 + 0.34 * r.x * r.x);
    h += smoothstep(1.0, 0.55, d) * -0.30 + smoothstep(0.22, 0.0, abs(d - 1.0)) * 0.22;
  }
  return h;
}
float height(vec3 n) { return crater(n * 2.2) * 0.7 + crater(n * 5.0) * 0.3 + noise(n * 12.0) * 0.12 + noise(n * 28.0) * 0.06; }
mat3 turn(vec2 a) {
  float cx = cos(a.x), sx = sin(a.x), cy = cos(a.y), sy = sin(a.y);
  return mat3(cx, 0, -sx, 0, 1, 0, sx, 0, cx) * mat3(1, 0, 0, 0, cy, sy, 0, -sy, cy);
}
float star(vec2 at) {
  vec2 cell = floor(at / 46.0); vec3 r = hash3(vec3(cell, 3.0));
  float size = 0.5 + 1.3 * r.z * r.z;
  return step(0.55, r.x) * smoothstep(size + 0.8, size - 0.4, length(at - (cell + 0.2 + 0.6 * r.yz) * 46.0)) * (0.35 + 0.65 * abs(sin(uTime * (0.3 + r.x) + r.y * 40.0)));
}
void main() {
  vec2 at = (vUv - uCenter) * uSize;
  vec2 p = at / uRadius;
  float r = length(p);
  vec3 light = normalize(vec3(sin(uLight), 0.18, cos(uLight)));
  vec3 cream = vec3(1.0, 0.905, 0.60);

  vec3 night = mix(vec3(0.086, 0.027, 0.20), vec3(0.21, 0.07, 0.50), exp(-max(r - 1.0, 0.0) * 1.5) * 0.85);
  night += star(vUv * uSize + uTilt * 30.0) * vec3(0.95, 0.9, 1.0);
  float toward = 0.5 + 0.5 * dot(normalize(p + 1e-5), normalize(light.xy));
  night += cream * exp(-max(r - 1.0, 0.0) * 9.0) * mix(0.05, 0.6, toward * toward);
  if (r > 1.01) { gl_FragColor = vec4(night, 1.0); return; }

  float z = sqrt(max(1.0 - r * r, 0.0));
  vec3 n = vec3(p, z);
  // Two ways to lay the film out: wrapped on the globe, and filling the window once inside.
  vec2 q = (p * (1.0 - 0.16 * z) - uTilt * 0.10) * 0.74;
  vec2 onMoon = vec2(0.5 + q.x * 0.5 / uFilmAspect, 0.5 + q.y * 0.5);
  float window = uSize.x / uSize.y;
  vec2 fit = window > uFilmAspect ? vec2(1.0, uFilmAspect / window) : vec2(window / uFilmAspect, 1.0);
  vec2 inWindow = 0.5 + (vUv - 0.5) * fit * 0.74;
  vec2 where = mix(onMoon, inWindow, smoothstep(0.25, 1.0, uDive));
  // Colors part while falling in.
  vec2 split = (vUv - 0.5) * 0.03 * sin(uDive * 3.1416);
  vec3 film = vec3(texture2D(uFilm, where + split).r, texture2D(uFilm, where).g, texture2D(uFilm, where - split).b);
  film *= mix(0.30 + 0.85 * z, 1.0, uDive);
  vec3 color = mix(vec3(0.17, 0.09, 0.36) * (0.4 + z), film, uFilmReady);

  float facing = dot(n, light);
  if (facing > -0.02) {
    vec3 s = turn(vec2(uTilt.x + uTime * 0.015, uTilt.y)) * n;
    float h = height(s);
    vec3 bump = vec3(h - height(s + vec3(0.02, 0, 0)), h - height(s + vec3(0, 0.02, 0)), 0.0) * 1.6;
    float lit = dot(normalize(n + bump), light);
    float maria = smoothstep(0.42, 0.68, noise(s * 1.9 + 4.0));
    vec3 ground = mix(cream, vec3(0.84, 0.66, 0.50), maria * 0.4) * (1.0 + h * 0.16);
    color = mix(color, ground * (0.30 + 0.88 * smoothstep(-0.05, 0.42, lit)), smoothstep(0.02, 0.10, facing));
  }
  gl_FragColor = vec4(mix(night, color, smoothstep(1.0, 1.0 - fwidth(r) * 1.5, r)), 1.0);
}`
