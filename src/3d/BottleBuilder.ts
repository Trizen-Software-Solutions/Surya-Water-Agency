import * as THREE from 'three';
import { createBottleTextures } from './LabelTextures';

export interface BottleAssembly {
  group: THREE.Group;
  labelMesh: THREE.Mesh;
  updateLabelVolume: (volumeText: string) => void;
}

export function buildAquaMeridianBottle(isMobile: boolean): BottleAssembly {
  const group = new THREE.Group();
  const textures = createBottleTextures('1 LITRE');

  // High-precision bottle lathe profile (y from -2.1 to +2.15)
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -2.12),
    new THREE.Vector2(0.54, -2.12),
    new THREE.Vector2(0.68, -2.04),
    new THREE.Vector2(0.71, -1.90),
  ];

  // Lower ergonomic grip ribs (authentic packaged water bottle ridges)
  const ribCount = 6;
  for (let i = 0; i < ribCount; i++) {
    const y0 = -1.82 + i * 0.21;
    pts.push(new THREE.Vector2(0.715, y0));
    pts.push(new THREE.Vector2(0.665, y0 + 0.06));
    pts.push(new THREE.Vector2(0.665, y0 + 0.11));
    pts.push(new THREE.Vector2(0.715, y0 + 0.17));
  }

  // Smooth label recess zone (-0.52 to +0.58)
  pts.push(new THREE.Vector2(0.70, -0.52));
  pts.push(new THREE.Vector2(0.695, 0.58));

  // Upper shoulder ribs & dome taper
  pts.push(new THREE.Vector2(0.715, 0.68));
  pts.push(new THREE.Vector2(0.69, 0.88));
  pts.push(new THREE.Vector2(0.62, 1.15));
  pts.push(new THREE.Vector2(0.47, 1.44));
  pts.push(new THREE.Vector2(0.28, 1.70));
  pts.push(new THREE.Vector2(0.24, 1.80));

  // Neck collar ring
  pts.push(new THREE.Vector2(0.285, 1.82));
  pts.push(new THREE.Vector2(0.285, 1.87));
  pts.push(new THREE.Vector2(0.23, 1.89));
  pts.push(new THREE.Vector2(0.23, 2.02));

  const radialSegs = isMobile ? 48 : 80;
  const bottleGeo = new THREE.LatheGeometry(pts, radialSegs);
  bottleGeo.computeVertexNormals();

  // Physically based clear PET material with condensation micro-bump
  const petMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#F0FAFF'),
    metalness: 0.0,
    roughness: 0.08,
    roughnessMap: textures.condensationRoughness,
    bumpMap: textures.condensationBump,
    bumpScale: 0.012,
    transmission: 0.94,
    thickness: 0.32,
    ior: 1.48,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.55,
    transparent: true,
  });

  const bottleMesh = new THREE.Mesh(bottleGeo, petMat);
  group.add(bottleMesh);

  // Inner water column with subtle meniscus
  const waterPts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -2.06),
    new THREE.Vector2(0.63, -2.04),
    new THREE.Vector2(0.65, -0.50),
    new THREE.Vector2(0.65, 0.65),
    new THREE.Vector2(0.57, 1.12),
    new THREE.Vector2(0.41, 1.42),
    new THREE.Vector2(0.39, 1.44),
    new THREE.Vector2(0.0, 1.41),
  ];
  const waterGeo = new THREE.LatheGeometry(waterPts, isMobile ? 36 : 56);
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#D4F5FF'),
    roughness: 0.02,
    transmission: 0.96,
    ior: 1.333,
    thickness: 0.85,
    attenuationColor: new THREE.Color('#47C4D6'),
    attenuationDistance: 2.8,
    transparent: true,
    opacity: 0.92,
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  group.add(waterMesh);

  // Wrap-around Aqua Meridian emerald label
  const labelGeo = new THREE.CylinderGeometry(0.706, 0.706, 1.06, radialSegs, 1, true);
  const labelMat = new THREE.MeshPhysicalMaterial({
    map: textures.labelMap,
    roughness: 0.24,
    metalness: 0.08,
    clearcoat: 0.75,
    clearcoatRoughness: 0.16,
    bumpMap: textures.condensationBump,
    bumpScale: 0.005,
    side: THREE.FrontSide,
  });
  const labelMesh = new THREE.Mesh(labelGeo, labelMat);
  labelMesh.position.y = 0.03;
  // Rotate so front brand panel faces +Z
  labelMesh.rotation.y = Math.PI;
  group.add(labelMesh);

  // Knurled Emerald Green Cap
  const capGroup = new THREE.Group();
  capGroup.position.y = 1.98;

  const capMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#097A58'),
    roughness: 0.32,
    metalness: 0.04,
    clearcoat: 0.45,
    clearcoatRoughness: 0.25,
  });

  const capBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.255, 0.262, 0.30, 48),
    capMat
  );
  capGroup.add(capBody);

  // Tamper-evident break ring
  const sealRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.268, 0.272, 0.06, 48),
    capMat
  );
  sealRing.position.y = -0.17;
  capGroup.add(sealRing);

  // Physical vertical knurling ridges around cap
  const ridgeGeo = new THREE.BoxGeometry(0.014, 0.24, 0.022);
  const ridgeCount = 32;
  const ridgeInst = new THREE.InstancedMesh(ridgeGeo, capMat, ridgeCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < ridgeCount; i++) {
    const a = (i / ridgeCount) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 0.256, 0.01, Math.sin(a) * 0.256);
    dummy.rotation.set(0, -a, 0);
    dummy.updateMatrix();
    ridgeInst.setMatrixAt(i, dummy.matrix);
  }
  capGroup.add(ridgeInst);
  group.add(capGroup);

  // 3D Instanced Refractive Condensation Droplets clinging to bottle exterior
  const dropCount = isMobile ? 120 : 280;
  const dropGeo = new THREE.SphereGeometry(1, 10, 10);
  const dropMat = new THREE.MeshPhysicalMaterial({
    color: '#FFFFFF',
    roughness: 0.01,
    transmission: 0.95,
    ior: 1.333,
    thickness: 0.08,
    clearcoat: 1.0,
    envMapIntensity: 2.0,
  });
  const drops = new THREE.InstancedMesh(dropGeo, dropMat, dropCount);

  let s = 1337;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  for (let i = 0; i < dropCount; i++) {
    const angle = rnd() * Math.PI * 2;
    const y = -1.75 + rnd() * 3.15;
    let radius = 0.715;
    if (y > 0.72) {
      const t = (y - 0.72) / 0.95;
      radius = THREE.MathUtils.lerp(0.71, 0.34, t);
    }
    const sz = 0.008 + Math.pow(rnd(), 2.4) * 0.022;
    dummy.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    dummy.scale.set(sz, sz * 1.25, sz * 0.6);
    dummy.lookAt(Math.cos(angle) * (radius + 1), y, Math.sin(angle) * (radius + 1));
    dummy.updateMatrix();
    drops.setMatrixAt(i, dummy.matrix);
  }
  group.add(drops);

  // Slight editorial tilt
  group.rotation.z = -0.05;

  const updateLabelVolume = (volumeText: string) => {
    const next = createBottleTextures(volumeText);
    const oldMap = labelMat.map;
    labelMat.map = next.labelMap;
    labelMat.needsUpdate = true;
    oldMap?.dispose();
    next.condensationBump.dispose();
    next.condensationRoughness.dispose();
  };

  return { group, labelMesh, updateLabelVolume };
}
