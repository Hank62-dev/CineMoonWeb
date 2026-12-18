export const vertexShader = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`

/**
 * A block of clear glass over the film. Around the glass the film is out of focus and shows as daylight colours; through it, the film is sharp.
 * The glass is a distance field, so it can change shape, drip and swell. Light is bent on the way in and on the way out, a little more for blue than for red.
 * A new film arrives as a wave that leaves the glass and runs over the window.
 */
export const fragmentShader = /* glsl */ `
varying vec2 vUv;
uniform sampler2D uFilm, uBefore;
uniform float uFilmAspect, uBeforeAspect, uReady, uTime, uRadius, uDive, uWave, uMorph, uWobble;
uniform vec2 uSize, uCenter, uFrom, uTo;
uniform mat3 uTurn;

const float EYE = 5.0;
const vec3 PAPER = vec3(0.965, 0.98, 1.0);

vec3 rainbow(float t) {
  t = fract(t) * 5.0;
  vec3 a = vec3(1.0, 0.36, 0.31), b = vec3(1.0, 0.80, 0.22), c = vec3(0.30, 0.90, 0.68), d = vec3(0.22, 0.74, 1.0), e = vec3(1.0, 0.50, 0.78);
  vec3 v = mix(a, b, smoothstep(0.0, 1.0, t)); v = mix(v, c, smoothstep(1.0, 2.0, t)); v = mix(v, d, smoothstep(2.0, 3.0, t)); v = mix(v, e, smoothstep(3.0, 4.0, t));
  return mix(v, a, smoothstep(4.0, 5.0, t));
}
vec2 mirrored(vec2 uv) { return 1.0 - abs(1.0 - mod(uv, 2.0)); }
/** Leaves out the black bars of widescreen frames. */
vec2 inFrame(vec2 uv) { return vec2(0.02, 0.135) + mirrored(uv) * vec2(0.96, 0.73); }

/** The film far out of focus: only its hues are left, lifted to the brightness of day. */
vec3 haze(sampler2D film, vec2 uv) {
  vec2 q = uv + 0.10 * vec2(sin(uv.y * 5.0 + uTime * 0.23), cos(uv.x * 4.0 - uTime * 0.19));
  vec3 c = textureLod(film, inFrame(q), 6.0).rgb + textureLod(film, inFrame(q + vec2(0.07, 0.05)), 6.0).rgb + textureLod(film, inFrame(q - vec2(0.06, 0.07)), 6.0).rgb;
  float most = max(max(c.r, c.g), max(c.b, 0.12)), least = min(min(c.r, c.g), c.b);
  vec3 hue = (c - least * 0.7) / (most - least * 0.7);
  float flow = sin(uv.x * 2.6 + sin(uv.y * 2.1 + uTime * 0.17) * 1.3) * 0.5 + 0.5;
  vec3 day = rainbow(flow * 0.55 + uv.y * 0.35 + uTime * 0.012);
  float colour = smoothstep(0.1, 0.6, (most - least) / most);
  return mix(PAPER, mix(day, hue, 0.35 + 0.4 * colour), 0.30 + 0.34 * smoothstep(0.15, 1.0, flow * 0.6 + uv.y * 0.55));
}

float around(vec2 at) { return length(at) / uSize.y; }
/** Everything behind the glass, at a place in the window. */
vec3 behind(vec2 uv) {
  vec2 at = (uv - uCenter) * uSize;
  float reach = uWave * uWave * (length(uSize) / uSize.y + 0.5);
  float gap = around(at) - reach;
  float alive = smoothstep(0.0, 0.04, uWave) * (1.0 - smoothstep(0.75, 1.0, uWave));
  // The front of the wave is itself a ring of glass.
  vec2 push = normalize(at + 1e-4) * sin(clamp(gap / 0.16, -1.0, 1.0) * 3.1416) * 0.05 * alive;
  vec3 fresh = haze(uFilm, uv + push), old = haze(uBefore, uv + push);
  vec3 color = mix(fresh, old, smoothstep(-0.01, 0.01, gap) * step(uWave, 0.999));
  float trail = smoothstep(0.01, -0.02, gap) * exp(min(gap, 0.0) * 2.6) * alive;
  color = mix(color, rainbow(gap * 1.1 + atan(at.y, at.x) / 6.2832 + 0.25), trail * 0.92);
  color += exp(-abs(gap) * 34.0) * 0.45 * alive;
  return mix(PAPER, color, uReady);
}

float flower(vec2 p, vec2 shape) { return (length(p) - (1.0 + shape.y * cos(shape.x * atan(p.y, p.x))) / (1.0 + shape.y)) * 0.86; }
float melt(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
float glass(vec3 q) {
  vec3 p = uTurn * q;
  float edge = mix(flower(p.xy, uFrom), flower(p.xy, uTo), uMorph) + sin(p.x * 6.0 + uTime * 7.0) * sin(p.y * 6.0 - uTime * 6.0) * 0.06 * uWobble;
  vec2 w = vec2(edge + 0.26, abs(p.z) - 0.10);
  float d = min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - 0.26;
  // Two drops that come and go along the edge.
  for (int i = 0; i < 2; i++) {
    float a = uTime * (0.21 + 0.10 * float(i)) + float(i) * 2.6;
    vec3 at = vec3(cos(a), sin(a), 0.25 * sin(a * 1.7)) * (1.08 + 0.17 * sin(uTime * 0.5 + float(i) * 2.0));
    d = melt(d, length(q - at) - 0.14 - 0.04 * float(i), 0.22);
  }
  return d;
}
vec3 normalAt(vec3 p) {
  vec2 e = vec2(0.004, -0.004);
  return normalize(e.xyy * glass(p + e.xyy) + e.yyx * glass(p + e.yyx) + e.yxy * glass(p + e.yxy) + e.xxx * glass(p + e.xxx));
}
/** The room the glass stands in: a bright sky and two long windows. */
vec3 room(vec3 d) {
  vec3 c = mix(vec3(0.80, 0.90, 1.0), vec3(1.0), smoothstep(-0.4, 0.7, d.y));
  c += 1.2 * smoothstep(0.10, 0.04, abs(d.x + 0.45)) * smoothstep(-0.2, 0.3, d.y);
  return c + 0.7 * smoothstep(0.05, 0.02, abs(d.x - 0.62)) * smoothstep(-0.1, 0.4, d.y);
}
/** Where a ray that leaves the glass meets the film, and the film there. */
vec2 onFilm(vec3 from, vec3 dir) {
  vec2 hit = from.xy + dir.xy / max(-dir.z, 0.25) * 0.9;
  vec2 loose = 0.5 + hit * vec2(0.5 / 1.28, 0.5 / 1.0);
  float window = uSize.x / uSize.y, frame = uFilmAspect * 1.315;
  vec2 fit = window > frame ? vec2(1.0, frame / window) : vec2(window / frame, 1.0);
  return mix(loose, 0.5 + (vUv - 0.5) * fit, smoothstep(0.2, 0.95, uDive));
}
vec3 film(vec2 uv) { return mix(textureLod(uFilm, inFrame(uv), 0.0).rgb, textureLod(uBefore, inFrame(uv), 0.0).rgb, 1.0 - smoothstep(0.10, 0.30, uWave)); }

void main() {
  vec2 p = (vUv - uCenter) * uSize / uRadius;
  float pixel = 1.5 / uRadius;
  vec3 color = behind(vUv);
  float calm = 1.0 - uDive;
  // A soft shadow, with light gathered in the middle of it as glass does.
  float shadow = length((p - vec2(0.10, -0.20)) * vec2(1.0, 1.08));
  color *= 1.0 - 0.20 * smoothstep(1.35, 0.75, shadow) * calm * uReady;
  color += 0.10 * smoothstep(0.5, 0.0, length(p - vec2(0.22, -1.12))) * calm;

  if (dot(p, p) < 2.3) {
    vec3 eye = vec3(0.0, 0.0, EYE), dir = normalize(vec3(p, -EYE));
    float t = EYE - 1.6, d = 1.0, closest = 1.0;
    for (int i = 0; i < 56; i++) { d = glass(eye + dir * t); closest = min(closest, d); if (d < 0.0015 || t > EYE + 1.5) break; t += d * 0.9; }
    if (d < 0.01) {
      vec3 at = eye + dir * t, n = normalAt(at);
      vec3 into = refract(dir, n, 1.0 / 1.42);
      vec3 q = at + into * 0.03;
      for (int i = 0; i < 22; i++) { float inside = -glass(q); if (inside < 0.002) break; q += into * max(inside, 0.01); }
      vec3 m = -normalAt(q);
      vec3 split[3];
      for (int i = 0; i < 3; i++) { vec3 o = refract(into, m, 1.36 + 0.055 * float(i)); split[i] = dot(o, o) < 0.1 ? reflect(into, m) : o; }
      vec2 r = onFilm(q, split[0]), g = onFilm(q, split[1]), b = onFilm(q, split[2]);
      vec3 picture = vec3(film(r).r, film(g).g, film(b).b);
      picture = mix(picture, pow(picture, vec3(0.72)) * 1.06, calm);
      float facing = clamp(dot(n, -dir), 0.0, 1.0);
      float rim = smoothstep(0.93, 0.45, facing) * calm;
      vec2 bend = (split[1].xy - dir.xy) * 0.22;
      vec3 clear = vec3(behind(vUv + bend * 0.85).r, behind(vUv + bend).g, behind(vUv + bend * 1.15).b);
      vec3 inside = mix(picture, clear * 1.04, rim * 0.86);
      vec3 sheen = 0.5 + 0.5 * cos(6.2832 * (vec3(0.0, 0.33, 0.67) + facing * 1.6 + at.y * 0.35 + uTime * 0.03));
      float mirror = 0.05 + 0.80 * pow(1.0 - facing, 3.0);
      vec3 light = mix(room(reflect(dir, n)), sheen * 1.15, 0.42 * rim);
      inside = mix(inside, light, mirror * calm);
      inside += pow(max(dot(reflect(dir, n), normalize(vec3(-0.45, 0.75, 0.6))), 0.0), 60.0) * 0.9 * calm;
      color = mix(color, inside, uReady);
    } else color = mix(color, vec3(1.0), smoothstep(pixel, 0.0, closest) * 0.55 * calm);
  }
  gl_FragColor = vec4(color, 1.0);
}`
