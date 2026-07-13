# Taste DNA Visual Audit & Generative Canvas

A generative art dashboard and visual audit repository. This project processes a folder of visual assets (`/archive`) into design channel metadata and renders real-time interactive canvas art using React and P5.js.

## Structure
- `/archive`: Curated visual assets audited for design channel traits.
- `/generator`: React + TypeScript + Vite project hosting the generative dashboard.
  - `/src/components/GenerativeCanvas.tsx`: Multi-sketch P5.js wrapper (Perspective Grid, Op-Art Scanlines, Cascading Extrusion Ribbon, Graphic Layout).
  - `/src/data/manifest.json`: Extracted visual DNA metadata mapping palettes, contrast, density, spacing, hierarchy, and composition.
  - `/src/App.tsx`: Interactive control panel exposing parameters (density, warp speed, typographic scale, vertical extrusion length) and a **⚡ Mutate DNA** seed engine.

## Local Development
1. Navigate to `/generator`:
   ```bash
   cd generator
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

## Cloud Deployment (Vercel)
You can deploy the app to Vercel (free static hosting) directly from this repository:
1. Go to Vercel and import this repository.
2. Set the **Root Directory** to `generator`.
3. Vercel will automatically run the build and host your generative visual app!
