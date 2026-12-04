import * as THREE from 'three';

export interface BottleTextures {
  labelMap: THREE.CanvasTexture;
  condensationBump: THREE.CanvasTexture;
  condensationRoughness: THREE.CanvasTexture;
}

export function createBottleTextures(volumeText = '1 LITRE'): BottleTextures {
  // 1. High-resolution Aqua Meridian Emerald Label
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 768;
  const ctx = canvas.getContext('2d')!;

  // Rich emerald gradient matching the real Aqua Meridian bottles
  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, '#054D3B');
  grad.addColorStop(0.28, '#0A7A5A');
  grad.addColorStop(0.5, '#0D946E');
  grad.addColorStop(0.75, '#08694E');
  grad.addColorStop(1, '#043E2F');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle top & bottom metallic gold/white trim bands
  ctx.fillStyle = 'rgba(242, 241, 236, 0.85)';
  ctx.fillRect(0, 22, canvas.width, 6);
  ctx.fillRect(0, canvas.height - 28, canvas.width, 6);

  ctx.fillStyle = 'rgba(232, 155, 45, 0.78)';
  ctx.fillRect(0, 34, canvas.width, 3);
  ctx.fillRect(0, canvas.height - 37, canvas.width, 3);

  // Subtle flowing wave ribbon across the label
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.bezierCurveTo(500, 420, 1100, 620, 2048, 490);
  ctx.lineTo(2048, 768);
  ctx.lineTo(0, 768);
  ctx.closePath();
  ctx.fillStyle = 'rgba(4, 38, 29, 0.42)';
  ctx.fill();
  ctx.restore();

  // Draw crisp front & back brand panels (centered at 0.25 and 0.75 of wrap)
  const drawPanel = (cx: number) => {
    ctx.save();
    ctx.textAlign = 'center';

    // Golden leaf/drop emblem
    ctx.fillStyle = '#E89B2D';
    ctx.beginPath();
    ctx.moveTo(cx, 125);
    ctx.quadraticCurveTo(cx + 32, 180, cx, 210);
    ctx.quadraticCurveTo(cx - 32, 180, cx, 125);
    ctx.fill();

    // Brand Name: AQUA MERIDIAN
    ctx.fillStyle = '#F7F8F5';
    ctx.font = '800 108px "Syne", sans-serif';
    ctx.fillText('AQUA', cx, 335);

    ctx.font = '700 84px "Syne", sans-serif';
    ctx.letterSpacing = '6px';
    ctx.fillText('MERIDIAN', cx, 425);

    // Subtitle
    ctx.fillStyle = 'rgba(242, 241, 236, 0.86)';
    ctx.font = '500 28px "JetBrains Mono", monospace';
    ctx.fillText('PACKAGED DRINKING WATER  •  WITH MINERALS', cx, 495);

    // Volume & Agency mark
    ctx.fillStyle = '#F2C166';
    ctx.font = '600 32px "JetBrains Mono", monospace';
    ctx.fillText(`${volumeText}   |   SURYA WATER AGENCY`, cx, 575);

    ctx.restore();
  };

  drawPanel(canvas.width * 0.5);

  // Nutrition / ISI / Nagore side details on left/right flanks
  ctx.save();
  ctx.fillStyle = 'rgba(242, 241, 236, 0.65)';
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillText('RO + UV + OZONISED', 90, 260);
  ctx.fillText('STORE IN A COOL DRY PLACE', 90, 305);
  ctx.fillText('CRUSH BOTTLE AFTER USE', 90, 350);
  ctx.fillText('PERIYAKADAI ST, NAGORE', 90, 420);
  ctx.fillText('ORDER: 74483 99376', 90, 465);
  ctx.restore();

  const labelMap = new THREE.CanvasTexture(canvas);
  labelMap.colorSpace = THREE.SRGBColorSpace;
  labelMap.anisotropy = 8;
  labelMap.needsUpdate = true;

  // 2. Procedural Condensation Bump & Roughness Maps
  const cSize = 1024;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = cSize;
  bumpCanvas.height = cSize;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#000000';
  bCtx.fillRect(0, 0, cSize, cSize);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = cSize;
  roughCanvas.height = cSize;
  const rCtx = roughCanvas.getContext('2d')!;
  rCtx.fillStyle = '#262626'; // glossy wet plastic base
  rCtx.fillRect(0, 0, cSize, cSize);

  // Deterministic pseudo-random droplets for crisp studio condensation
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 650; i++) {
    const x = rand() * cSize;
    const y = rand() * cSize;
    const r = 1.6 + Math.pow(rand(), 2.8) * 11.5;

    const g = bCtx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.95)');
    g.addColorStop(0.7, 'rgba(180,180,180,0.6)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    bCtx.fillStyle = g;
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();

    // Droplets are ultra-smooth (roughness ~ 0.02)
    rCtx.fillStyle = 'rgba(5,5,5,0.9)';
    rCtx.beginPath();
    rCtx.arc(x, y, r * 0.85, 0, Math.PI * 2);
    rCtx.fill();
  }

  const condensationBump = new THREE.CanvasTexture(bumpCanvas);
  condensationBump.wrapS = THREE.RepeatWrapping;
  condensationBump.wrapT = THREE.RepeatWrapping;
  condensationBump.repeat.set(2, 2);

  const condensationRoughness = new THREE.CanvasTexture(roughCanvas);
  condensationRoughness.wrapS = THREE.RepeatWrapping;
  condensationRoughness.wrapT = THREE.RepeatWrapping;
  condensationRoughness.repeat.set(2, 2);

  return { labelMap, condensationBump, condensationRoughness };
}
