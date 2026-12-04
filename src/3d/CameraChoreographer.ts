import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface ChoreographyState {
  progress: number;
  focusOffset: THREE.Vector3;
  focusLookAt: THREE.Vector3;
  spinOffsetY: number;
}

export class CameraChoreographer {
  public state: ChoreographyState = {
    progress: 0,
    focusOffset: new THREE.Vector3(),
    focusLookAt: new THREE.Vector3(),
    spinOffsetY: 0,
  };

  private camPathDesktop: THREE.CatmullRomCurve3;
  private lookPathDesktop: THREE.CatmullRomCurve3;
  private camPathMobile: THREE.CatmullRomCurve3;
  private lookPathMobile: THREE.CatmullRomCurve3;

  private tmpCam = new THREE.Vector3();
  private tmpLook = new THREE.Vector3();

  constructor() {
    // Desktop 5-chapter choreographed spline
    this.camPathDesktop = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.15, 0.35, 6.2),   // 01 Hero (bottle right-of-center)
      new THREE.Vector3(-1.35, 0.95, 4.7),  // 02 Anatomy (bottle shifted right, close studio angle)
      new THREE.Vector3(0.0, 0.15, 5.65),   // 03 Formats (dead-center showcase)
      new THREE.Vector3(1.65, -0.35, 5.15), // 04 Delivery (low heroic angle, bottle left)
      new THREE.Vector3(0.0, 0.65, 6.8),    // 05 Order (calm wide frame)
    ]);

    this.lookPathDesktop = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.65, 0.05, 0.0),
      new THREE.Vector3(-0.95, 0.25, 0.0),
      new THREE.Vector3(0.0, 0.0, 0.0),
      new THREE.Vector3(0.85, -0.15, 0.0),
      new THREE.Vector3(0.0, -0.25, 0.0),
    ]);

    // Mobile-optimized framing (keeps bottle crisp & unclipped on 9:16 viewports)
    this.camPathMobile = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.3, 7.6),
      new THREE.Vector3(-0.35, 0.85, 6.4),
      new THREE.Vector3(0.0, 0.15, 7.2),
      new THREE.Vector3(0.4, -0.25, 6.9),
      new THREE.Vector3(0.0, 0.55, 8.2),
    ]);

    this.lookPathMobile = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.05, 0.0),
      new THREE.Vector3(0.0, 0.2, 0.0),
      new THREE.Vector3(0.0, 0.0, 0.0),
      new THREE.Vector3(0.0, -0.1, 0.0),
      new THREE.Vector3(0.0, -0.2, 0.0),
    ]);
  }

  public bindScroll(onUpdateIndex: (chapter: string, progress: number) => void) {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    gsap.to(this.state, {
      progress: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: '#scroll-container',
        start: 'top top',
        end: 'bottom bottom',
        scrub: prefersReduced ? 0 : 1.15,
        onUpdate: (self) => {
          const idx = Math.min(5, Math.max(1, Math.floor(self.progress * 4.99) + 1));
          onUpdateIndex(`0${idx}`, self.progress);
        },
      },
    });
  }

  public focusAnatomy(part: 'cap' | 'label' | 'grip') {
    const targets = {
      cap: { off: [0.1, 1.35, -1.2], look: [0, 1.55, 0] },
      label: { off: [0.0, 0.0, -0.8], look: [0, 0.05, 0] },
      grip: { off: [-0.2, -1.1, -0.9], look: [0, -1.15, 0] },
    }[part];

    gsap.to(this.state.focusOffset, {
      x: targets.off[0],
      y: targets.off[1],
      z: targets.off[2],
      duration: 1.0,
      ease: 'power3.out',
    });
    gsap.to(this.state.focusLookAt, {
      x: targets.look[0],
      y: targets.look[1],
      z: targets.look[2],
      duration: 1.0,
      ease: 'power3.out',
    });
  }

  public resetFocus() {
    gsap.to(this.state.focusOffset, { x: 0, y: 0, z: 0, duration: 0.9, ease: 'power2.out' });
    gsap.to(this.state.focusLookAt, { x: 0, y: 0, z: 0, duration: 0.9, ease: 'power2.out' });
  }

  public updateCamera(camera: THREE.PerspectiveCamera, pointer: THREE.Vector2, isMobile: boolean) {
    const t = THREE.MathUtils.clamp(this.state.progress, 0, 1);
    const cPath = isMobile ? this.camPathMobile : this.camPathDesktop;
    const lPath = isMobile ? this.lookPathMobile : this.lookPathDesktop;

    cPath.getPointAt(t, this.tmpCam);
    lPath.getPointAt(t, this.tmpLook);

    // Apply anatomy focus weight mostly during Chapter 02 (t in 0.16..0.44)
    const ch2Weight = Math.max(0, 1 - Math.abs(t - 0.28) / 0.18);
    this.tmpCam.addScaledVector(this.state.focusOffset, ch2Weight);
    this.tmpLook.addScaledVector(this.state.focusLookAt, ch2Weight);

    // Subtle pointer parallax
    const parallax = isMobile ? 0.15 : 0.32;
    camera.position.set(
      this.tmpCam.x + pointer.x * parallax,
      this.tmpCam.y + pointer.y * (parallax * 0.65),
      this.tmpCam.z
    );
    camera.lookAt(this.tmpLook);
  }
}
