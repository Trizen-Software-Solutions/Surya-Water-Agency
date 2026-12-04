precision highp float;

uniform vec3 uDeepColor;
uniform vec3 uHighlightColor;
uniform float uOpacity;

varying vec2 vUv;
varying float vElevation;
varying vec3 vWorldPos;

void main() {
  float distFade = 1.0 - smoothstep(1.8, 6.2, length(vWorldPos.xz));
  float crest = smoothstep(-0.04, 0.09, vElevation);
  vec3 col = mix(uDeepColor, uHighlightColor, crest * 0.55);

  // Subtle concentric ring shimmer around bottle base
  float baseRing = smoothstep(0.95, 0.35, abs(length(vWorldPos.xz) - 1.1));
  col += uHighlightColor * baseRing * 0.12;

  gl_FragColor = vec4(col, distFade * uOpacity);
}
