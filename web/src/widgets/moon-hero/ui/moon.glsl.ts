export const vertexShader = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`

/** A moon whose unlit side works as a cinema screen. The sphere is solved per pixel, so its edge stays sharp at any size. */
export const fragmentShader = /* glsl */ `
varying vec2 vUv;
uniform sampler2D uFilm;
uniform float uFilmAspect, uFilmReady, uLight, uTime;
uniform vec2 uTilt;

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
void main() {
  vec2 p = (vUv * 2.0 - 1.0) * 1.22;
  float r = length(p);
  vec3 light = normalize(vec3(sin(uLight), 0.18, cos(uLight)));
  vec3 cream = vec3(0.976, 0.914, 0.663);

  float toward = 0.5 + 0.5 * dot(normalize(p + 1e-5), normalize(light.xy));
  float glow = exp(-max(r - 1.0, 0.0) * 11.0) * smoothstep(1.22, 1.0, r) * mix(0.12, 0.62, toward * toward);
  vec4 halo = vec4(cream, glow);

  float z = sqrt(max(1.0 - r * r, 0.0));
  vec3 n = vec3(p, z);
  vec3 s = turn(vec2(uTilt.x + uTime * 0.015, uTilt.y)) * n;
  float h = height(s);
  vec3 bump = vec3(h - height(s + vec3(0.02, 0, 0)), h - height(s + vec3(0, 0.02, 0)), 0.0) * 1.6;
  float lit = dot(normalize(n + bump), light);
  float maria = smoothstep(0.42, 0.68, noise(s * 1.9 + 4.0));
  vec3 ground = mix(cream, vec3(0.80, 0.70, 0.52), maria * 0.35) * (1.0 + h * 0.16);
  vec3 sunlit = ground * (0.30 + 0.86 * smoothstep(-0.05, 0.42, lit));

  vec2 q = p * (1.0 - 0.16 * z) - uTilt * 0.10;
  q *= 0.74; // leaves out the black bars of widescreen frames
  vec3 film = texture2D(uFilm, vec2(0.5 + q.x * 0.5 / uFilmAspect, 0.5 + q.y * 0.5)).rgb;
  film *= 0.30 + 0.85 * z;
  vec3 dark = mix(vec3(0.17, 0.09, 0.36) * (0.4 + z), film, uFilmReady);

  vec3 color = mix(dark, sunlit, smoothstep(0.02, 0.10, dot(n, light)));
  float edge = smoothstep(1.0, 1.0 - fwidth(r) * 1.5, r);
  gl_FragColor = mix(halo, vec4(color, 1.0), edge);
}`
