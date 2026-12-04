import * as THREE from 'three';
import vert from '../shaders/droplets.vert.glsl?raw';
import frag from '../shaders/droplets.frag.glsl?raw';

export interface ParticleController {
  points: THREE.Points;
  uniforms: {
    uTime: { value: number };
    uPixelRatio: { value: number };
  };
}

export function createParticleField(isMobile: boolean): ParticleController {
  const count = isMobile ? 90 : 220;
  const positions = new Float32Array(count * 3);
  const scales = new Float32Array(count);
  const speeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 9.5;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 7.0;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 6.5 - 0.5;
    scales[i] = 0.6 + Math.random() * 1.8;
    speeds[i] = 0.4 + Math.random() * 1.1;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
  geo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));

  const uniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
  };

  const mat = new THREE.ShaderMaterial({
    vertexShader: vert,
    fragmentShader: frag,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geo, mat);
  return { points, uniforms };
}
