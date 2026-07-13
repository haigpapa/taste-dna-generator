import React, { useEffect, useRef } from 'react';
import p5 from 'p5';

interface GenerativeCanvasProps {
  visualTheme: string;
  palette: string[];
  contrast: string;
  density: number;
  speed: number;
  scale: number;
  scanlineWarp: number;
  extrusionRate: number;
  gridLines: number;
  typographyScale: number;
  textOverlay: string;
}

export const GenerativeCanvas: React.FC<GenerativeCanvasProps> = (props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const propsRef = useRef<GenerativeCanvasProps>(props);

  // Sync props to ref to avoid re-creating sketch
  useEffect(() => {
    propsRef.current = props;
  }, [props]);

  useEffect(() => {
    if (!containerRef.current) return;

    let time = 0;

    const sketch = (p: p5) => {


      p.setup = () => {
        const width = containerRef.current?.clientWidth || 800;
        const height = containerRef.current?.clientHeight || 600;
        p.createCanvas(width, height);
        p.pixelDensity(1);
        p.noStroke();
      };

      p.windowResized = () => {
        const width = containerRef.current?.clientWidth || 800;
        const height = containerRef.current?.clientHeight || 600;
        p.resizeCanvas(width, height);
      };

      p.draw = () => {
        const currentProps = propsRef.current;
        const {
          visualTheme,
          palette,
          density,
          speed,
          scale,
          scanlineWarp,
          extrusionRate,
          gridLines,
          typographyScale,
          textOverlay,
        } = currentProps;

        time += 0.01 * speed;

        // Base styling from palette
        const bgCol = p.color(palette[2] || '#0e0e0e');
        p.background(bgCol);

        if (visualTheme === 'cinematic-grid') {
          drawCinematicGrid(p, palette, density, gridLines, scale);
        } else if (visualTheme === 'op-art-scanline') {
          drawOpArtScanlines(p, palette, density, scanlineWarp, scale);
        } else if (visualTheme === 'vertical-extrusion') {
          drawVerticalExtrusion(p, palette, density, extrusionRate, scale);
        } else {
          // graphic-editorial
          drawGraphicEditorial(p, palette, typographyScale, textOverlay, scale);
        }

        // Apply a subtle overlay noise texture for cinematic look
        drawNoiseOverlay(p);
      };

      // Theme 1: Cinematic Perspective Grid (Banquet Hall)
      const drawCinematicGrid = (
        p: p5,
        palette: string[],
        density: number,
        linesCount: number,
        scaleVal: number
      ) => {
        p.push();
        // Receding vanishing point in the upper center
        const vX = p.width / 2;
        const vY = p.height / 3;

        // Draw dark ambient lighting
        p.fill(p.color(palette[2] || '#1a1a1a'));
        p.rect(0, 0, p.width, p.height);

        // Floor / wall boundary
        p.stroke(p.color(palette[0] || '#4d524f'));
        p.strokeWeight(1);
        p.line(0, vY, p.width, vY);

        // Perspective aisles
        const aisleCount = Math.floor(linesCount / 2);
        for (let i = 0; i <= aisleCount; i++) {
          const xRatio = i / aisleCount;
          const xBottom = p.map(xRatio, 0, 1, -p.width * 0.5, p.width * 1.5);
          p.stroke(p.color(palette[1] || '#acb8bb'));
          p.strokeWeight(0.5);
          p.line(vX, vY, xBottom, p.height);
        }

        // Receding horizontal lines (exponential spacing)
        const rowCount = Math.max(2, Math.floor(linesCount * density));
        for (let i = 0; i < rowCount; i++) {
          const norm = i / (rowCount - 1 || 1);
          // Exponential distribution to simulate perspective
          const y = vY + (p.height - vY) * p.pow(norm, 2.5);
          p.stroke(p.color(palette[1] || '#acb8bb'));
          p.strokeWeight(p.map(norm, 0, 1, 0.2, 1.5));
          p.line(0, y, p.width, y);

          // Tables - Draw white tablecloth rectangles in perspective
          if (i > 1 && i % 2 === 0) {
            const tableY = y;
            const prevY = vY + (p.height - vY) * p.pow((i - 1) / rowCount, 2.5);
            const tableH = tableY - prevY;
            
            p.noStroke();
            // Light tablecloth color
            const tableCol = p.color(palette[3] || '#ffffff');
            tableCol.setAlpha(120);
            p.fill(tableCol);
            
            // Receding table blocks left and right of aisle
            const widthScale = p.map(prevY, vY, p.height, 0.05, 0.8);
            const w = p.width * widthScale * scaleVal;
            
            p.rect(vX - w * 1.1, prevY, w * 0.9, tableH);
            p.rect(vX + w * 0.2, prevY, w * 0.9, tableH);

            // Draw repeating plate circles along tables
            const plateCount = Math.max(2, Math.floor(5 * density));
            for (let j = 0; j < plateCount; j++) {
              const pX1 = p.map(j, 0, plateCount - 1, vX - w * 1.0, vX - w * 0.35);
              const pX2 = p.map(j, 0, plateCount - 1, vX + w * 0.3, vX + w * 0.95);
              const plateSize = p.map(prevY, vY, p.height, 2, 8);
              p.fill(245, 200);
              p.ellipse(pX1, prevY + tableH/2, plateSize, plateSize * 0.6);
              p.ellipse(pX2, prevY + tableH/2, plateSize, plateSize * 0.6);
            }
          }
        }

        // Spotlight Telephone Desk
        const deskX = vX + p.width * 0.3;
        const deskY = vY + 20;
        
        // Draw spotlight cone
        p.noStroke();
        const spotColor = p.color('#fcd34d'); // Spotlight yellow
        spotColor.setAlpha(35 + p.sin(time * 2) * 10);
        p.fill(spotColor);
        p.triangle(deskX, 0, deskX - 40, deskY + 15, deskX + 40, deskY + 15);

        // Draw desk
        p.fill(30);
        p.rect(deskX - 15, deskY, 30, 8);
        // Draw tiny telephone (glowing red/yellow point)
        p.fill('#ef4444');
        p.ellipse(deskX, deskY - 2, 4, 3);

        p.pop();
      };

      // Theme 2: Op-Art Scanline (Zebra Bands)
      const drawOpArtScanlines = (
        p: p5,
        palette: string[],
        density: number,
        warp: number,
        scaleVal: number
      ) => {
        p.push();
        const lines = Math.max(2, Math.floor(25 * density));
        const col1 = p.color(palette[0] || '#000000');
        const col2 = p.color(palette[3] || '#ffffff');

        p.background(col1);

        for (let i = 0; i < lines; i++) {
          const norm = i / (lines - 1 || 1);
          const yStart = norm * p.height;
          const h = p.height / lines;

          p.fill(i % 2 === 0 ? col1 : col2);
          
          p.beginShape();
          for (let x = 0; x <= p.width; x += 10) {
            // Apply wave distortion
            const warpVal = p.map(warp, 0, 100, 0, 80);
            const freqX = p.map(x, 0, p.width, 0, p.TWO_PI * 2 * scaleVal);
            const freqY = p.map(yStart, 0, p.height, 0, p.TWO_PI);
            
            const offset = p.sin(freqX + time * 1.5) * p.cos(freqY + time * 0.5) * warpVal;
            p.vertex(x, yStart + offset);
          }
          // Close shape bottom-up
          for (let x = p.width; x >= 0; x -= 10) {
            const nextY = yStart + h;
            const warpVal = p.map(warp, 0, 100, 0, 80);
            const freqX = p.map(x, 0, p.width, 0, p.TWO_PI * 2 * scaleVal);
            const freqY = p.map(nextY, 0, p.height, 0, p.TWO_PI);
            
            const offset = p.sin(freqX + time * 1.5) * p.cos(freqY + time * 0.5) * warpVal;
            p.vertex(x, nextY + offset);
          }
          p.endShape(p.CLOSE);
        }

        // Draw horizontal label box (interrupt bar)
        p.fill(col1);
        p.rect(0, p.height * 0.52 - 25, p.width, 50);
        p.stroke(col2);
        p.strokeWeight(1.5);
        p.line(0, p.height * 0.52 - 25, p.width, p.height * 0.52 - 25);
        p.line(0, p.height * 0.52 + 25, p.width, p.height * 0.52 + 25);

        // Draw inside label text
        p.noStroke();
        p.fill(col2);
        p.textAlign(p.CENTER, p.CENTER);
        p.textSize(12);
        p.text('KUNSTMARKT INNERSCHWEIZER KÜNSTLER', p.width / 2, p.height * 0.52);

        p.pop();
      };

      // Theme 3: Vertical Extrusion (Cascading Trails)
      const drawVerticalExtrusion = (
        p: p5,
        palette: string[],
        density: number,
        extrusion: number,
        scaleVal: number
      ) => {
        p.push();
        p.background(palette[2] || '#0f051d'); // Rich dark purple base

        const cols = Math.max(1, Math.floor(12 * density));
        const w = p.width / cols;

        for (let i = 0; i < cols; i++) {
          const colX = i * w + w / 2;
          // Fluid height limit based on extrusion
          const trailHeight = p.map(extrusion, 0, 5, p.height * 0.2, p.height * 0.95);
          
          // Noise offset for cascading effect
          const offset = p.noise(i * 0.3, time * 0.6) * p.height * 0.4;
          const yStart = -50;
          const yEnd = trailHeight + offset;

          // Cascade columns with 3D ribbon effect
          const ribbonSegments = 30;
          for (let j = 0; j < ribbonSegments; j++) {
            const segNorm = j / (ribbonSegments - 1 || 1);
            const y = p.map(segNorm, 0, 1, yStart, yEnd);
            
            // Horizontal shift
            const shift = p.sin(segNorm * p.TWO_PI * scaleVal + time * 2) * 15;
            
            // Size mapping
            const d = p.map(p.sin(segNorm * p.HALF_PI), 0, 1, w * 0.2, w * 0.85);

            // Interpolate colors from palette (purples, pinks, whites)
            const colorIdx = Math.floor(p.noise(i * 0.5, segNorm * 2) * palette.length);
            const baseColor = p.color(palette[colorIdx] || '#9933FF');
            
            // Gradient lighting simulation

            baseColor.setAlpha(p.map(segNorm, 0.8, 1.0, 255, 0)); // Fade out at tip
            
            p.fill(baseColor);
            p.ellipse(colX + shift, y, d, d * 0.6);
          }
        }

        // Draw centered editorial text at bottom
        p.fill(255);
        p.textAlign(p.CENTER, p.BOTTOM);
        p.textSize(16);
        p.text('THE LORD OF LIGHTNING', p.width / 2, p.height - 30);
        p.textSize(9);
        p.fill(200);
        p.text('Cascading 3D structures flow downward on static frame', p.width / 2, p.height - 15);
        p.pop();
      };

      // Theme 4: Graphic Editorial (Stark Page Layout)
      const drawGraphicEditorial = (
        p: p5,
        palette: string[],
        typoScale: number,
        textStr: string,
        scaleVal: number
      ) => {
        p.push();

        // Robust validation checks with fallbacks for coordinates & scale parameters
        const safeScale = typeof scaleVal === 'number' && !isNaN(scaleVal) ? scaleVal : 1.0;
        const safeWidth = typeof p.width === 'number' && p.width > 0 ? p.width : 800;
        const safeHeight = typeof p.height === 'number' && p.height > 0 ? p.height : 600;
        const safeTypoScale = typeof typoScale === 'number' && !isNaN(typoScale) && typoScale > 0 ? typoScale : 75;
        const safeText = typeof textStr === 'string' && textStr.trim() !== '' ? textStr : 'للريح';
        const safePalette = Array.isArray(palette) && palette.length >= 4 
          ? palette 
          : ['#222222', '#333333', '#0a0a0a', '#ffffff'];

        p.background(safePalette[2] || '#0a0a0a');

        // Central vertical split gutter (editorial split)
        p.stroke(p.color(safePalette[0] || '#222222'));
        p.strokeWeight(1);
        p.line(safeWidth / 2, 0, safeWidth / 2, safeHeight);

        // Subtle structural margin grid
        p.stroke(p.color(safePalette[0] || '#222222'));
        p.strokeWeight(0.5);
        p.noFill();
        p.rect(20, 20, safeWidth - 40, safeHeight - 40);

        // Portrait backdrop block (Louisa profile)
        p.noStroke();
        const baseShapeCol = p.color(safePalette[1] || '#333333');
        baseShapeCol.setAlpha(70);
        p.fill(baseShapeCol);

        // Large abstract bezier shape representing portrait profile
        p.beginShape();
        (p as any).bezierVertex(0, safeHeight);
        (p as any).bezierVertex(safeWidth * 0.1, safeHeight * 0.6);
        (p as any).bezierVertex(safeWidth * 0.2, safeHeight * 0.2);
        (p as any).bezierVertex(safeWidth * 0.45 * safeScale, safeHeight * 0.1);
        (p as any).bezierVertex(safeWidth * 0.5, safeHeight * 0.3);
        (p as any).bezierVertex(safeWidth * 0.35, safeHeight * 0.7);
        (p as any).bezierVertex(safeWidth * 0.48 * safeScale, safeHeight);
        p.endShape(p.CLOSE);

        // Typographic white container block
        p.fill(p.color(safePalette[3] || '#ffffff'));
        const cardW = safeWidth * 0.4;
        const cardH = safeHeight * 0.5;
        const cardX = safeWidth * 0.08;
        const cardY = safeHeight * 0.25;
        p.rect(cardX, cardY, cardW, cardH);

        // Sub-elements inside white container
        p.fill(0);
        p.rect(cardX + 20, cardY + 20, cardW - 40, 2);
        
        p.textAlign(p.LEFT, p.TOP);
        p.textSize(10);
        p.text('LOUISA BRIGHT / 2026', cardX + 20, cardY + 30);
        
        p.textSize(8);
        p.fill(50);
        const descText = 'A talented Director and photographer with a keen eye for storytelling. Louisa\'s work spans various genres, including fashion, commercial, and documentary photography.';
        p.text(descText, cardX + 20, cardY + 50, cardW - 40);

        // Tiny chair illustration (isometric) inside container
        const chairX = cardX + 40;
        const chairY = cardY + cardH - 60;
        p.stroke(0);
        p.strokeWeight(1);
        p.noFill();
        // Draw simple chair wireframe
        p.line(chairX, chairY, chairX, chairY + 20); // Front leg
        p.line(chairX + 10, chairY + 3, chairX + 10, chairY + 23); // Back leg
        p.line(chairX, chairY + 8, chairX + 10, chairY + 11); // Side rail
        p.rect(chairX, chairY + 5, 12, 6); // Seat
        p.line(chairX + 12, chairY + 5, chairX + 12, chairY - 10); // Back support
        p.line(chairX, chairY + 5, chairX + 12, chairY + 5);
        p.line(chairX + 12, chairY - 10, chairX + 6, chairY - 10);

        p.noStroke();

        // Giant typography overlay (representing Arabic text split or custom string)
        p.fill(safePalette[3] || '#ffffff');
        p.textAlign(p.CENTER, p.CENTER);
        p.textSize(safeTypoScale);
        
        // Split or offset text across gutter
        p.text(safeText, safeWidth * 0.72, safeHeight * 0.45);

        // English translate footnote
        p.textSize(11);
        p.fill(200);
        p.text('will be a vow in the path of the wind.', safeWidth * 0.72, safeHeight * 0.45 + safeTypoScale * 0.6);

        p.pop();
      };

      // Film Grain Noise Overlay (Optimized to draw random points for high FPS performance)
      const drawNoiseOverlay = (p: p5) => {
        p.push();
        // Translucent white/gray dots
        p.stroke(255, 15);
        p.strokeWeight(1);
        const count = 800; // Fixed number of grain dots per frame is extremely fast
        for (let i = 0; i < count; i++) {
          p.point(p.random(p.width), p.random(p.height));
        }
        p.pop();
      };
    };

    const p5Instance = new p5(sketch, containerRef.current || undefined);

    return () => {
      p5Instance.remove();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full h-full relative overflow-hidden bg-zinc-950 rounded-lg border border-zinc-800 shadow-2xl shadow-black"
    />
  );
};
