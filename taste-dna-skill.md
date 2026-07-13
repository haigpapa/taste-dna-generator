# Skill: Taste DNA Extractor & Code Generator
description: Processes a folder of visual assets into strict behavioral design data and compiles them into interactive canvas code.

## Protocol 1: Manifest Extraction
- Scan the `/archive` folder.
- For every image or asset, create a row in a JSON structured manifest.
- Extract: Palette, Contrast, Density, Spacing, Hierarchy, and Composition moves.
- CONSTRAINT: Absolutely ban vague words (e.g., "cool", "futuristic", "clean"). Use explicit behavioral descriptors (e.g., "dense grid", "scanline drift", "caption stack").

## Protocol 2: Thesis & Laws
- Synthesize the manifest data.
- Define 3 System Laws for code generation: 
  1. What the code must ALWAYS do.
  2. What the code must NEVER do.
  3. The core emotional pressure / visual density index.

## Protocol 3: Component Generation
- Generate live, interactive interface components using P5.js, standard HTML/CSS Canvas, or Three.js.
- Explicitly expose mutable parameters at the top of the file (density, speed, scale, color array) so they can be modified dynamically by the mutation script.