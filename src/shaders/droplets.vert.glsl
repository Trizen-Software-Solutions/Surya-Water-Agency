attribute float aScale;
attribute float aSpeed;
uniform float uTime;
uniform float uPixelRatio;

varying float vAlpha;

void main() {
  vec3 pos = position;
  float yCycle = mod(pos.y + uTime * aSpeed * 0.25 + 3.5, 7.0) - 3.5;
  pos.y = yCycle;
  pos.x += sin(uTime * 0.5 + position.z * 2.0) * 0.08;

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_PointSize = aScale * uPixelRatio * (18.0 / -mvPosition.z);
  vAlpha = smoothstep(3.5, 2.2, abs(yCycle)) * 0.55;
  gl_Position = projectionMatrix * mvPosition;
}
