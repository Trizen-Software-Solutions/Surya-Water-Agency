precision highp float;

uniform float uTime;
uniform float uProgress;
uniform vec2 uPointer;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uAccent;

varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float causticLayer(vec2 uv, float t) {
  vec2 p = uv * 4.2;
  float n1 = noise(p + vec2(t * 0.25, -t * 0.18));
  float n2 = noise(p * 1.7 - vec2(t * 0.2, t * 0.31) + n1 * 1.4);
  float ridge = 1.0 - abs(n2 * 2.0 - 1.0);
  return pow(ridge, 5.0);
}

void main() {
  vec2 uv = vUv;
  vec2 pShift = (uPointer - 0.5) * 0.08;

  // Base editorial chiaroscuro gradient
  float radial = length((uv - vec2(0.55, 0.48) - pShift) * vec2(1.15, 0.95));
  vec3 base = mix(uColorB, uColorA, smoothstep(0.05, 0.92, radial));

  // Subtle submerged water caustics
  float c1 = causticLayer(uv + pShift * 0.6, uTime * 0.55);
  float c2 = causticLayer(uv * 1.35 - pShift * 0.4, uTime * 0.38 + 4.2);
  float caustics = (c1 + c2 * 0.65) * 0.18;

  vec3 col = base + uAccent * caustics * smoothstep(0.95, 0.15, radial);

  // Architectural vignette
  float vig = smoothstep(1.25, 0.32, length(uv - 0.5));
  col *= mix(0.68, 1.0, vig);

  gl_FragColor = vec4(col, 1.0);
}
