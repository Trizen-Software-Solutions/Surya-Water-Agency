import * as THREE from 'three';
import gsap from 'gsap';
import bgVert from '../shaders/causticsBg.vert.glsl?raw';
import bgFrag from '../shaders/causticsBg.frag.glsl?raw';
import { buildStudioEnvironment, createStudioLights, StudioLights } from './StudioRig';
import { buildAquaMeridianBottle, BottleAssembly } from './BottleBuilder';
import { createWaterPlane, WaterPlaneController } from './WaterPlane';
import { createParticleField, ParticleController } from './ParticleField';
import { CameraChoreographer } from './CameraChoreographer';

export class Surya3DEngine {
  public renderer: THREE.WebGLRenderer;
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;
  public bottle: BottleAssembly;
  public choreographer: CameraChoreographer;

  private bgScene: THREE.Scene;
  private bgCamera: THREE.OrthographicCamera;
  private bgUniforms: Record<string, { value: any }>;

  private lights: StudioLights;
  private water: WaterPlaneController;
  private particles: ParticleController;

  private pointerTarget = new THREE.Vector2(0, 0);
  private pointerSmooth = new THREE.Vector2(0, 0);
  private isDragging = false;
  private dragStartX = 0;
  private dragVelocity = 0;
  private userRotY = 0;
  private isMobile = window.innerWidth < 900;

  // Color stops across chapters (Obsidian -> Emerald -> Surya Amber -> Midnight)
  private stopsA = [
    new THREE.Color('#04070B'),
    new THREE.Color('#031210'),
    new THREE.Color('#07121A'),
    new THREE.Color('#0C0A08'),
    new THREE.Color('#04070B'),
  ];
  private stopsB = [
    new THREE.Color('#091B26'),
    new THREE.Color('#08342A'),
    new THREE.Color('#0C2738'),
    new THREE.Color('#23170A'),
    new THREE.Color('#08151F'),
  ];
  private stopsAccent = [
    new THREE.Color('#39D3B8'),
    new THREE.Color('#18B888'),
    new THREE.Color('#47C4D6'),
    new THREE.Color('#E89B2D'),
    new THREE.Color('#39D3B8'),
  ];
  private tmpColor = new THREE.Color();

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.autoClear = false;

    // Background caustic shader pass
    this.bgScene = new THREE.Scene();
    this.bgCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.bgUniforms = {
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      uColorA: { value: this.stopsA[0].clone() },
      uColorB: { value: this.stopsB[0].clone() },
      uAccent: { value: this.stopsAccent[0].clone() },
    };
    const bgMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        vertexShader: bgVert,
        fragmentShader: bgFrag,
        uniforms: this.bgUniforms,
        depthTest: false,
        depthWrite: false,
      })
    );
    this.bgScene.add(bgMesh);

    // Main 3D product scene
    this.scene = new THREE.Scene();
    this.scene.environment = buildStudioEnvironment(this.renderer);

    this.camera = new THREE.PerspectiveCamera(
      this.isMobile ? 42 : 34,
      window.innerWidth / window.innerHeight,
      0.1,
      50
    );

    this.lights = createStudioLights(this.scene);
    this.bottle = buildAquaMeridianBottle(this.isMobile);
    this.scene.add(this.bottle.group);

    this.water = createWaterPlane(this.isMobile);
    this.scene.add(this.water.mesh);

    this.particles = createParticleField(this.isMobile);
    this.scene.add(this.particles.points);

    this.choreographer = new CameraChoreographer();

    // Pre-compile shaders before reveal
    this.renderer.compile(this.bgScene, this.bgCamera);
    this.renderer.compile(this.scene, this.camera);

    this.bindEvents(canvas);
  }

  private bindEvents(canvas: HTMLCanvasElement) {
    window.addEventListener('resize', () => {
      this.isMobile = window.innerWidth < 900;
      this.camera.fov = this.isMobile ? 42 : 34;
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      const dpr = Math.min(window.devicePixelRatio, 2);
      this.renderer.setPixelRatio(dpr);
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.particles.uniforms.uPixelRatio.value = dpr;
    });

    window.addEventListener('pointermove', (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      this.pointerTarget.set(nx, ny);
      this.bgUniforms.uPointer.value.set(e.clientX / window.innerWidth, 1 - e.clientY / window.innerHeight);
      this.water.uniforms.uPointer.value.set(nx, ny);

      if (this.isDragging) {
        const dx = e.clientX - this.dragStartX;
        this.dragStartX = e.clientX;
        this.dragVelocity = dx * 0.012;
        this.userRotY += this.dragVelocity;
      }
    });

    canvas.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      this.dragStartX = e.clientX;
      gsap.to(this.water.uniforms.uRipple, { value: 1.0, duration: 0.35, yoyo: true, repeat: 1 });
    });

    window.addEventListener('pointerup', () => {
      this.isDragging = false;
    });

    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  }

  /**
   * Dialed Coffee-style 360° bottle spin + physical proportion morph + color-wipe
   */
  public switchVariant(variant: '500ml' | '1l' | '2l' | '20l', wipeColor: string) {
    const configs = {
      '500ml': { sx: 0.86, sy: 0.78, sz: 0.86, label: '500 ML' },
      '1l': { sx: 1.0, sy: 1.0, sz: 1.0, label: '1 LITRE' },
      '2l': { sx: 1.15, sy: 1.12, sz: 1.15, label: '2 LITRE' },
      '20l': { sx: 1.48, sy: 0.96, sz: 1.48, label: '20 LITRE CAN' },
    }[variant];

    this.bottle.updateLabelVolume(configs.label);

    const tl = gsap.timeline({ defaults: { ease: 'power3.inOut' } });
    tl.to(this.choreographer.state, {
      spinOffsetY: this.choreographer.state.spinOffsetY + Math.PI * 2,
      duration: 1.05,
    }, 0)
    .to(this.bottle.group.scale, {
      x: configs.sx,
      y: configs.sy,
      z: configs.sz,
      duration: 0.95,
    }, 0)
    .to(this.bottle.group.position, {
      y: 0.24,
      duration: 0.42,
      yoyo: true,
      repeat: 1,
    }, 0)
    .fromTo(
      '#color-wipe',
      { clipPath: 'inset(0 0 0 100%)', backgroundColor: wipeColor },
      { clipPath: 'inset(0 0 0 0%)', duration: 0.55 },
      0.04
    )
    .to('#color-wipe', { clipPath: 'inset(0 100% 0 0)', duration: 0.55 }, 0.62);
  }

  public render(timeSec: number) {
    if (document.hidden) return;

    this.pointerSmooth.lerp(this.pointerTarget, 0.06);
    if (!this.isDragging) {
      this.dragVelocity *= 0.92;
      this.userRotY += this.dragVelocity;
    }

    const p = this.choreographer.state.progress;

    // Interpolate background + lighting across 5 chapters
    const scaled = p * 4;
    const i0 = Math.min(3, Math.floor(scaled));
    const i1 = i0 + 1;
    const frac = scaled - i0;

    this.bgUniforms.uTime.value = timeSec;
    this.bgUniforms.uProgress.value = p;
    this.bgUniforms.uColorA.value.lerpColors(this.stopsA[i0], this.stopsA[i1], frac);
    this.bgUniforms.uColorB.value.lerpColors(this.stopsB[i0], this.stopsB[i1], frac);
    this.bgUniforms.uAccent.value.lerpColors(this.stopsAccent[i0], this.stopsAccent[i1], frac);

    this.tmpColor.lerpColors(this.stopsAccent[i0], this.stopsAccent[i1], frac);
    this.lights.rimLight.color.copy(this.tmpColor);
    this.water.uniforms.uHighlightColor.value.copy(this.tmpColor);

    // Bottle subtle float + scroll rotation + user drag + variant spin
    this.bottle.group.rotation.y =
      p * Math.PI * 3.2 + this.userRotY + this.choreographer.state.spinOffsetY + Math.sin(timeSec * 0.45) * 0.14;
    this.bottle.group.position.y += (Math.sin(timeSec * 1.15) * 0.075 - this.bottle.group.position.y) * 0.05;

    this.water.uniforms.uTime.value = timeSec;
    this.particles.uniforms.uTime.value = timeSec;

    this.choreographer.updateCamera(this.camera, this.pointerSmooth, this.isMobile);

    this.renderer.clear();
    this.renderer.render(this.bgScene, this.bgCamera);
    this.renderer.clearDepth();
    this.renderer.render(this.scene, this.camera);
  }
}
