import { useState } from 'react';
import manifestData from './data/manifest.json';
import { GenerativeCanvas } from './components/GenerativeCanvas';

interface ManifestItem {
  filename: string;
  sizeBytes: number;
  width: number;
  height: number;
  palette: string[];
  contrast: string;
  density: string;
  spacing: string;
  hierarchy: string;
  composition_moves: string;
  visual_theme: string;
}

export default function App() {
  const manifest = manifestData as ManifestItem[];
  
  // Active selected asset
  const [selectedAsset, setSelectedAsset] = useState<ManifestItem>(manifest[0]);

  // Canvas mutable parameters
  const [visualTheme, setVisualTheme] = useState<string>(manifest[0].visual_theme);
  const [palette, setPalette] = useState<string[]>(manifest[0].palette);
  const [contrast, setContrast] = useState<string>(manifest[0].contrast);
  const [density, setDensity] = useState<number>(1.2);
  const [speed, setSpeed] = useState<number>(0.8);
  const [scale, setScale] = useState<number>(1.0);
  const [scanlineWarp, setScanlineWarp] = useState<number>(45);
  const [extrusionRate, setExtrusionRate] = useState<number>(2.5);
  const [gridLines, setGridLines] = useState<number>(20);
  const [typographyScale, setTypographyScale] = useState<number>(75);
  const [textOverlay, setTextOverlay] = useState<string>('للريح');

  // Sidebar grouping filter
  const [activeTab, setActiveTab] = useState<string>('all');

  // Play / Pause state
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [savedSpeed, setSavedSpeed] = useState<number>(0.8);

  // Sync canvas variables when selected asset changes
  const handleSelectAsset = (item: ManifestItem) => {
    setSelectedAsset(item);
    setVisualTheme(item.visual_theme);
    setPalette(item.palette);
    setContrast(item.contrast);

    // Apply defaults depending on theme
    if (item.visual_theme === 'cinematic-grid') {
      setDensity(1.2);
      setGridLines(24);
      setScale(1.0);
      setTextOverlay('THE LAST TABLE');
    } else if (item.visual_theme === 'op-art-scanline') {
      setDensity(1.5);
      setScanlineWarp(65);
      setScale(1.1);
      setTextOverlay('KUNSTMARKT');
    } else if (item.visual_theme === 'vertical-extrusion') {
      setDensity(1.4);
      setExtrusionRate(3.5);
      setScale(1.05);
      setTextOverlay('THE LORD');
    } else {
      // graphic-editorial
      setDensity(1.0);
      setTypographyScale(85);
      setScale(1.0);
      setTextOverlay('للريح');
    }
  };

  // Mutate parameters: add controlled random variations
  const handleMutate = () => {
    setDensity(prev => Math.min(3.0, Math.max(0.2, +(prev + (Math.random() - 0.5) * 0.6).toFixed(2))));
    setSpeed(prev => Math.min(2.0, Math.max(0.0, +(prev + (Math.random() - 0.5) * 0.4).toFixed(2))));
    setScale(prev => Math.min(2.0, Math.max(0.4, +(prev + (Math.random() - 0.5) * 0.3).toFixed(2))));
    setScanlineWarp(prev => Math.min(100, Math.max(0, Math.floor(prev + (Math.random() - 0.5) * 30))));
    setExtrusionRate(prev => Math.min(5.0, Math.max(0.0, +(prev + (Math.random() - 0.5) * 1.5).toFixed(2))));
    setGridLines(prev => Math.min(40, Math.max(6, Math.floor(prev + (Math.random() - 0.5) * 12))));
    setTypographyScale(prev => Math.min(120, Math.max(15, Math.floor(prev + (Math.random() - 0.5) * 25))));
    
    // Choose a random color from the current palette and shuffle palette slightly
    if (palette.length > 0) {
      const shuffled = [...palette].sort(() => Math.random() - 0.5);
      setPalette(shuffled);
    }
  };

  // Toggle animation
  const handleTogglePlay = () => {
    if (isPlaying) {
      setSavedSpeed(speed);
      setSpeed(0);
    } else {
      setSpeed(savedSpeed > 0 ? savedSpeed : 0.8);
    }
    setIsPlaying(!isPlaying);
  };

  // Group manifest by visual theme
  const themes = {
    all: 'All Assets',
    'cinematic-grid': 'Cinematic Grid',
    'op-art-scanline': 'Op-Art Scanline',
    'vertical-extrusion': 'Vertical Extrusion',
    'graphic-editorial': 'Graphic Editorial'
  };

  const filteredManifest = activeTab === 'all' 
    ? manifest 
    : manifest.filter(item => item.visual_theme === activeTab);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-zinc-950 text-zinc-200">
      
      {/* LEFT SIDEBAR: DESIGN CHANNELS */}
      <div className="w-80 flex flex-col border-r border-zinc-800 bg-zinc-950/90 z-10">
        <div className="p-5 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-white animate-pulse" />
            <h1 className="heading-font text-lg font-bold tracking-wider text-white">TASTE DNA</h1>
          </div>
          <p className="text-[10px] text-zinc-500 mt-1 uppercase tracking-widest">
            Visual Archive Audit & Generator
          </p>
        </div>

        {/* Tab Selectors */}
        <div className="px-4 py-2 border-b border-zinc-800 flex gap-1 overflow-x-auto">
          {Object.entries(themes).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`px-3 py-1 rounded text-[10px] uppercase tracking-wider whitespace-nowrap transition-all duration-200 ${
                activeTab === key
                  ? 'bg-zinc-100 text-black font-semibold'
                  : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
              }`}
            >
              {key === 'all' ? 'All' : label.split(' ')[0]}
            </button>
          ))}
        </div>

        {/* Asset List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {filteredManifest.map((item, idx) => {
            const isSelected = selectedAsset.filename === item.filename;
            return (
              <button
                key={idx}
                onClick={() => handleSelectAsset(item)}
                className={`w-full text-left p-3 rounded-lg border transition-all duration-200 ${
                  isSelected
                    ? 'bg-zinc-900 border-zinc-600 shadow-lg shadow-black/35'
                    : 'bg-zinc-950 border-zinc-900 hover:bg-zinc-900/50 hover:border-zinc-800'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-zinc-400 truncate max-w-[180px]">
                    {item.filename}
                  </span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-500 font-mono">
                    {item.width}x{item.height}
                  </span>
                </div>

                <div className="mt-2 flex items-center gap-1.5">
                  {item.palette.map((col, cIdx) => (
                    <div
                      key={cIdx}
                      className="w-3.5 h-3.5 rounded-full border border-zinc-950 shadow-inner"
                      style={{ backgroundColor: col }}
                    />
                  ))}
                  <span className="text-[9px] text-zinc-500 uppercase font-bold tracking-wider ml-auto">
                    {item.visual_theme.replace('-', ' ')}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Metadata stats */}
        <div className="p-4 border-t border-zinc-800 bg-zinc-900/30 text-[10px] text-zinc-500 font-mono flex justify-between">
          <span>ARCHIVE TOTAL: {manifest.length} ITEMS</span>
          <span>SYSTEM VER: 1.2.0</span>
        </div>
      </div>

      {/* CENTRAL GENERATOR VIEWPORT */}
      <div className="flex-1 flex flex-col relative bg-zinc-950">
        
        {/* TOP BAR / THEME TITLE */}
        <div className="h-16 border-b border-zinc-800 flex items-center justify-between px-6 bg-zinc-950/50 backdrop-blur z-10">
          <div>
            <h2 className="heading-font text-sm font-semibold tracking-wide text-white uppercase">
              Active Rendering Engine
            </h2>
            <div className="text-[11px] font-mono text-zinc-500 flex items-center gap-2 mt-0.5">
              <span>THEME: {visualTheme.replace('-', ' ').toUpperCase()}</span>
              <span>•</span>
              <span>CONTRAST: {contrast.toUpperCase()}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleTogglePlay}
              className="px-3 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 text-[10px] uppercase font-mono tracking-wider border border-zinc-800 text-zinc-300 transition-all flex items-center gap-1.5"
            >
              <div className={`w-1.5 h-1.5 rounded-full ${isPlaying ? 'bg-green-500' : 'bg-red-500'}`} />
              {isPlaying ? 'Pause Sim' : 'Play Sim'}
            </button>
            <button
              onClick={handleMutate}
              className="px-4 py-1.5 rounded bg-white hover:bg-zinc-200 text-black font-semibold text-[10px] uppercase tracking-wider shadow-lg shadow-white/5 transition-all"
            >
              ⚡ Mutate DNA
            </button>
          </div>
        </div>

        {/* THE P5 CANVAS */}
        <div className="flex-1 p-6 relative flex items-center justify-center bg-zinc-950">
          <GenerativeCanvas
            visualTheme={visualTheme}
            palette={palette}
            contrast={contrast}
            density={density}
            speed={speed}
            scale={scale}
            scanlineWarp={scanlineWarp}
            extrusionRate={extrusionRate}
            gridLines={gridLines}
            typographyScale={typographyScale}
            textOverlay={textOverlay}
          />

          {/* FLOATING SYSTEM DETAILS OVERLAY */}
          <div className="absolute bottom-10 left-10 p-5 glass-panel rounded-lg w-96 text-xs text-zinc-400 space-y-3 z-10 shadow-2xl">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-white font-mono text-xs font-semibold tracking-wide truncate max-w-[220px]">
                  {selectedAsset.filename}
                </h3>
                <span className="text-[10px] font-mono text-zinc-500">
                  Size: {(selectedAsset.sizeBytes / 1024).toFixed(1)} KB | Resolution: {selectedAsset.width}x{selectedAsset.height}
                </span>
              </div>
              <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-[9px] text-zinc-500 uppercase tracking-widest font-mono">
                Extracted
              </span>
            </div>

            <div className="border-t border-zinc-800 pt-3 space-y-2">
              <div className="flex justify-between">
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Spacing:</span>
                <span className="font-mono text-white text-[11px]">{selectedAsset.spacing}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Density:</span>
                <span className="font-mono text-white text-[11px]">{selectedAsset.density}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Hierarchy:</span>
                <span className="font-mono text-white text-[11px]">{selectedAsset.hierarchy}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Comp Moves:</span>
                <span className="font-mono text-white text-[11px]">{selectedAsset.composition_moves}</span>
              </div>
            </div>

            <div className="border-t border-zinc-800 pt-3 flex items-center justify-between">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Palette DNA:</span>
              <div className="flex gap-1">
                {palette.map((col, idx) => (
                  <div key={idx} className="flex flex-col items-center">
                    <div
                      className="w-5 h-5 rounded border border-zinc-950"
                      style={{ backgroundColor: col }}
                    />
                    <span className="text-[8px] font-mono text-zinc-600 mt-1 uppercase">
                      {col.slice(1, 4)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT SIDEBAR: MUTATION CONTROL PANEL */}
      <div className="w-80 border-l border-zinc-800 bg-zinc-950/90 p-6 flex flex-col justify-between z-10 overflow-y-auto">
        <div className="space-y-6">
          <div>
            <h2 className="heading-font text-sm font-bold tracking-wider text-white uppercase">
              Mutation Controller
            </h2>
            <p className="text-[10px] text-zinc-500 mt-0.5 uppercase tracking-widest">
              Live Parameter Tuning
            </p>
          </div>

          <div className="space-y-5">
            {/* Theme Select */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">
                Visual Blueprint
              </label>
              <select
                value={visualTheme}
                onChange={(e) => setVisualTheme(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-zinc-500"
              >
                <option value="cinematic-grid">Cinematic Grid (Receding)</option>
                <option value="op-art-scanline">Op-Art Scanline (Zebra)</option>
                <option value="vertical-extrusion">Vertical Extrusion (Ribbons)</option>
                <option value="graphic-editorial">Graphic Editorial (Spread)</option>
              </select>
            </div>

            {/* Parameter sliders based on active theme */}
            <div className="space-y-4 pt-2 border-t border-zinc-900">
              
              {/* Density Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  <span>Visual Density</span>
                  <span className="font-mono text-white">{density}x</span>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="3.0"
                  step="0.1"
                  value={density}
                  onChange={(e) => setDensity(parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>

              {/* Speed Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  <span>Simulation Speed</span>
                  <span className="font-mono text-white">{speed}x</span>
                </div>
                <input
                  type="range"
                  min="0.0"
                  max="2.0"
                  step="0.05"
                  value={speed}
                  onChange={(e) => {
                    setSpeed(parseFloat(e.target.value));
                    setIsPlaying(parseFloat(e.target.value) > 0);
                  }}
                  className="w-full"
                />
              </div>

              {/* Scale Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  <span>Spatial Scale</span>
                  <span className="font-mono text-white">{scale}x</span>
                </div>
                <input
                  type="range"
                  min="0.4"
                  max="2.0"
                  step="0.05"
                  value={scale}
                  onChange={(e) => setScale(parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>

              {/* Scanline Warp (Only shown/relevant for op-art) */}
              {visualTheme === 'op-art-scanline' && (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    <span>Scanline Warp</span>
                    <span className="font-mono text-white">{scanlineWarp}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="1"
                    value={scanlineWarp}
                    onChange={(e) => setScanlineWarp(parseInt(e.target.value))}
                    className="w-full"
                  />
                </div>
              )}

              {/* Extrusion Rate (Only shown for vertical-extrusion) */}
              {visualTheme === 'vertical-extrusion' && (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    <span>Extrusion Height</span>
                    <span className="font-mono text-white">{extrusionRate}</span>
                  </div>
                  <input
                    type="range"
                    min="0.0"
                    max="5.0"
                    step="0.1"
                    value={extrusionRate}
                    onChange={(e) => setExtrusionRate(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </div>
              )}

              {/* Grid Lines (Only shown for cinematic-grid) */}
              {visualTheme === 'cinematic-grid' && (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    <span>Grid Lines Count</span>
                    <span className="font-mono text-white">{gridLines}</span>
                  </div>
                  <input
                    type="range"
                    min="6"
                    max="40"
                    step="2"
                    value={gridLines}
                    onChange={(e) => setGridLines(parseInt(e.target.value))}
                    className="w-full"
                  />
                </div>
              )}

              {/* Typography Scale (Only shown for graphic-editorial) */}
              {visualTheme === 'graphic-editorial' && (
                <>
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                      <span>Typography Size</span>
                      <span className="font-mono text-white">{typographyScale}px</span>
                    </div>
                    <input
                      type="range"
                      min="15"
                      max="120"
                      step="5"
                      value={typographyScale}
                      onChange={(e) => setTypographyScale(parseInt(e.target.value))}
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-2 pt-2">
                    <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">
                      Custom Overlay Symbol
                    </label>
                    <input
                      type="text"
                      value={textOverlay}
                      onChange={(e) => setTextOverlay(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-zinc-500 font-mono"
                    />
                  </div>
                </>
              )}

            </div>
          </div>
        </div>

        {/* Laws Display */}
        <div className="pt-6 border-t border-zinc-900 space-y-4">
          <div className="bg-zinc-900/40 p-4 border border-zinc-800/40 rounded-lg space-y-3">
            <span className="text-[9px] font-bold tracking-widest text-zinc-500 uppercase">
              Core Design Laws
            </span>
            <div className="space-y-2 text-[10px] leading-relaxed text-zinc-400 font-mono">
              <div>
                <span className="text-zinc-500">01 / ALWAYS: </span> Maintain structural perspective grids split by editorial gutters.
              </div>
              <div>
                <span className="text-zinc-500">02 / NEVER: </span> Use smooth web gradients or soft, rounded pastel UI boxes.
              </div>
              <div>
                <span className="text-zinc-500">03 / DENSITY: </span> High geometric repetition juxtaposed with empty black negative space.
              </div>
            </div>
          </div>

          <div className="text-[9px] text-zinc-600 font-mono text-center uppercase tracking-widest">
            Taste DNA Generator // © 2026
          </div>
        </div>

      </div>

    </div>
  );
}
