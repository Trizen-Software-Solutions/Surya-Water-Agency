precision mediump float;
varying float vAlpha;

void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float soft = smoothstep(0.5, 0.12, d);
  gl_FragColor = vec4(0.84, 0.96, 0.95, soft * vAlpha);
}
