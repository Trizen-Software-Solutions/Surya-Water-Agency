# Surya Water Agency — 3D Motion Website

Production multi-file Vite + TypeScript + Three.js + GLSL + GSAP ScrollTrigger + Lenis website for **Surya Water Agency (Nagore)**.

## Stack
- **Three.js + Custom GLSL Shaders** (`src/shaders/*.glsl`): Physically based refractive PET bottle, procedural studio softbox HDRI (`PMREMGenerator`), 3D instanced condensation droplets, interactive Gerstner water surface, and full-bleed volumetric caustics.
- **GSAP ScrollTrigger + Lenis**: Frame-locked single-ticker scroll choreography across 5 chapters.
- **Bilingual (EN / தமிழ்)**: Instant toggle with native `Noto Sans Tamil` + `Syne` + `JetBrains Mono` typography.
- **Direct Dispatch**: Pre-filled WhatsApp order builder (`7448399376`) and one-tap call links.

## Run Locally
```bash
npm install
npm run dev
```

## Production Build
```bash
npm run build
```
Deploy the `dist/` folder directly to Vercel, Netlify, or Cloudflare Pages.
