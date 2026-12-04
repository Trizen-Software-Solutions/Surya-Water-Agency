uniform float uTime;
uniform vec2 uPointer;
uniform float uRipple;

varying vec2 vUv;
varying float vElevation;
varying vec3 vWorldPos;

void main() {
  vUv = uv;
  vec3 pos = position;

  float w1 = sin(pos.x * 1.6 + uTime * 1.15) * 0.045;
  float w2 = cos(pos.y * 1.9 - uTime * 0.92) * 0.04;
  float dist = length(pos.xy - uPointer * 3.5);
  float ripple = sin(dist * 6.5 - uTime * 4.2) * exp(-dist * 0.65) * (0.04 + uRipple * 0.08);

  float elev = w1 + w2 + ripple;
  pos.z += elev;
  vElevation = elev;

  vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
  vWorldPos = worldPosition.xyz;
  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
