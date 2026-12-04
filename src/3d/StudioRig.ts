import * as THREE from 'three';

export interface StudioLights {
  keyLight: THREE.DirectionalLight;
  rimLight: THREE.DirectionalLight;
  fillLight: THREE.PointLight;
  ambient: THREE.AmbientLight;
}

/**
 * Generates a real studio softbox HDRI environment map via PMREMGenerator
 * so refractive PET plastic & water droplets pick up razor-sharp studio highlights.
 */
export function buildStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#04070B');

  const panelGeo = new THREE.PlaneGeometry(1, 1);

  const makeSoftbox = (color: string, intensity: number, pos: [number, number, number], scale: [number, number, number]) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(panelGeo, mat);
    mesh.position.set(...pos);
    mesh.scale.set(...scale);
    mesh.lookAt(0, 0, 0);
    envScene.add(mesh);
  };

  // Left vertical key strip (classic beverage photography reflection)
  makeSoftbox('#FFFFFF', 3.4, [-6, 1.5, 4.5], [2.2, 10, 1]);
  // Right cool cyan rim strip
  makeSoftbox('#7CE8D5', 2.6, [6.5, 2.0, -2.0], [1.8, 11, 1]);
  // Overhead soft diffuser
  makeSoftbox('#F5F2EB', 2.2, [0, 8, 1], [8, 4, 1]);
  // Subtle warm Surya amber kicker from lower right
  makeSoftbox('#E89B2D', 1.8, [4, -3.5, 5], [3.5, 2.5, 1]);

  const envRT = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  panelGeo.dispose();

  return envRT.texture;
}

export function createStudioLights(scene: THREE.Scene): StudioLights {
  const ambient = new THREE.AmbientLight('#8FB5C9', 0.45);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight('#FFFFFF', 2.4);
  keyLight.position.set(-4.5, 6.0, 5.5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#54E3C2', 2.1);
  rimLight.position.set(5.2, 3.0, -4.5);
  scene.add(rimLight);

  const fillLight = new THREE.PointLight('#E89B2D', 1.2, 16);
  fillLight.position.set(3.2, -2.0, 3.8);
  scene.add(fillLight);

  return { keyLight, rimLight, fillLight, ambient };
}
