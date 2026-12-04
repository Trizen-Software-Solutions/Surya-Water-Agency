import * as THREE from 'three';
import waterVert from '../shaders/waterSurface.vert.glsl?raw';
import waterFrag from '../shaders/waterSurface.frag.glsl?raw';

export interface WaterPlaneController {
  mesh: THREE.Mesh;
  uniforms: {
    uTime: { value: number };
    uPointer: { value: THREE.Vector2 };
    uRipple: { value: number };
    uDeepColor: { value: THREE.Color };
    uHighlightColor: { value: THREE.Color };
    uOpacity: { value: number };
  };
}

export function createWaterPlane(isMobile: boolean): WaterPlaneController {
  const segs = isMobile ? 48 : 96;
  const geo = new THREE.PlaneGeometry(14, 14, segs, segs);
  const uniforms = {
    uTime: { value: 0 },
    uPointer: { value: new THREE.Vector2(0, 0) },
    uRipple: { value: 0 },
    uDeepColor: { value: new THREE.Color('#04151D') },
    uHighlightColor: { value: new THREE.Color('#39D3B8') },
    uOpacity: { value: 0.42 },
  };

  const mat = new THREE.ShaderMaterial({
    vertexShader: waterVert,
    fragmentShader: waterFrag,
    uniforms,
    transparent: true,
    depthWrite: false,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = -2.28;

  return { mesh, uniforms };
}
