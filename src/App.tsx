import { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  Palette as PaletteIcon, 
  Settings2, 
  Undo2, 
  Redo2, 
  Moon, 
  Sun, 
  FileCode, 
  Eye, 
  CheckSquare, 
  Download, 
  Copy, 
  Check, 
  Share2 
} from 'lucide-react';
import { ColorInput } from './components/ColorInput';
import { PaletteRamp } from './components/PaletteRamp';
import { DesignSystemPreview } from './components/DesignSystemPreview';
import { AccessibilityReport } from './components/AccessibilityReport';
import { SavedPalettes } from './components/SavedPalettes';
import { 
  generateTonalRamp, 
  exportToCSS, 
  exportToTailwind, 
  exportToTailwindV4, 
  exportToFigmaTokens, 
  exportToASE
} from './utils/colorUtils';
import type { Palette } from './utils/colorUtils';
import confetti from 'canvas-confetti';

interface HistoryState {
  baseColor: string;
  generationMode: 'normal' | 'accessible' | 'vibrant';
}

function App() {
  // --- CORE STATE ---
  const [baseColor, setBaseColor] = useState('#3b82f6');
  const [generationMode, setGenerationMode] = useState<'normal' | 'accessible' | 'vibrant'>('normal');
  const [activeTab, setActiveTab] = useState<'preview' | 'accessibility' | 'export'>('preview');
  const [darkMode, setDarkMode] = useState(true);
  const [savedPalettes, setSavedPalettes] = useState<Palette[]>([]);
  const [currentPaletteId, setCurrentPaletteId] = useState<string>('');
  
  // --- HISTORY (UNDO/REDO) ---
  const [history, setHistory] = useState<HistoryState[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // --- EXPORTS SELECTOR ---
  const [exportFormat, setExportFormat] = useState<'css' | 'tailwindV3' | 'tailwindV4' | 'figma'>('css');
  const [copiedExport, setCopiedExport] = useState(false);

  // --- INITIAL LOAD ---
  useEffect(() => {
    // Theme setup
    const isDark = localStorage.getItem('kolorpad-theme') !== 'light';
    setDarkMode(isDark);
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.backgroundColor = isDark ? '#0b0f19' : '#ffffff';
    document.body.style.backgroundColor = isDark ? '#0b0f19' : '#ffffff';

    // Saved palettes setup
    const stored = localStorage.getItem('kolorpad-palettes');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setSavedPalettes(parsed);
      } catch (e) {
        console.error('Failed to load saved palettes', e);
      }
    }

    // Shareable state via URL parameter
    const params = new URLSearchParams(window.location.search);
    const urlColor = params.get('color');
    const urlMode = params.get('mode') as 'normal' | 'accessible' | 'vibrant' | null;
    
    let initialColor = '#3b82f6';
    let initialMode: 'normal' | 'accessible' | 'vibrant' = 'normal';

    if (urlColor) initialColor = decodeURIComponent(urlColor);
    if (urlMode && ['normal', 'accessible', 'vibrant'].includes(urlMode)) initialMode = urlMode;

    setBaseColor(initialColor);
    setGenerationMode(initialMode);
    
    // Set initial history
    setHistory([{ baseColor: initialColor, generationMode: initialMode }]);
    setHistoryIndex(0);
  }, []);

  // --- UPDATE URL SHAREABLE STATE ---
  const updateShareURL = useCallback((color: string, mode: string) => {
    const params = new URLSearchParams();
    params.set('color', color);
    params.set('mode', mode);
    window.history.replaceState({}, '', `${window.location.pathname}?${params.toString()}`);
  }, []);

  // --- COLOR GENERATION (MEMOIZED) ---
  const generatedStops = useMemo(() => {
    return generateTonalRamp(baseColor, generationMode);
  }, [baseColor, generationMode]);

  // --- HANDLE COLOR / MODE CHANGE (WITH HISTORY RECORDING) ---
  const recordState = useCallback((newColor: string, newMode: 'normal' | 'accessible' | 'vibrant') => {
    setHistory(prev => {
      const sliced = prev.slice(0, historyIndex + 1);
      return [...sliced, { baseColor: newColor, generationMode: newMode }];
    });
    setHistoryIndex(prev => prev + 1);
    updateShareURL(newColor, newMode);
  }, [historyIndex, updateShareURL]);

  const handleColorChange = (newColor: string) => {
    setBaseColor(newColor);
    recordState(newColor, generationMode);
  };

  const handleModeChange = (newMode: 'normal' | 'accessible' | 'vibrant') => {
    setGenerationMode(newMode);
    recordState(baseColor, newMode);
  };

  // --- UNDO / REDO TRIGGERS ---
  const handleUndo = () => {
    if (historyIndex > 0) {
      const targetIndex = historyIndex - 1;
      const targetState = history[targetIndex];
      setBaseColor(targetState.baseColor);
      setGenerationMode(targetState.generationMode);
      setHistoryIndex(targetIndex);
      updateShareURL(targetState.baseColor, targetState.generationMode);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const targetIndex = historyIndex + 1;
      const targetState = history[targetIndex];
      setBaseColor(targetState.baseColor);
      setGenerationMode(targetState.generationMode);
      setHistoryIndex(targetIndex);
      updateShareURL(targetState.baseColor, targetState.generationMode);
    }
  };

  // --- THEME SWITCHER ---
  const toggleTheme = () => {
    const nextDark = !darkMode;
    setDarkMode(nextDark);
    localStorage.setItem('kolorpad-theme', nextDark ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', nextDark);
    document.documentElement.style.backgroundColor = nextDark ? '#0b0f19' : '#f8fafc';
    document.body.style.backgroundColor = nextDark ? '#0b0f19' : '#f8fafc';
  };

  // --- SAVE / DELETE PALETTE IN LIBRARY ---
  const handleSavePalette = (name: string) => {
    const id = Date.now().toString();
    const newPal: Palette = {
      id,
      name,
      baseColor,
      generationMode,
      stops: generatedStops,
      createdAt: Date.now()
    };
    
    const updated = [...savedPalettes, newPal];
    setSavedPalettes(updated);
    setCurrentPaletteId(id);
    localStorage.setItem('kolorpad-palettes', JSON.stringify(updated));

    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.6 }
    });
  };

  const handleLoadPalette = (id: string) => {
    const pal = savedPalettes.find(p => p.id === id);
    if (pal) {
      setBaseColor(pal.baseColor);
      setGenerationMode(pal.generationMode);
      setCurrentPaletteId(id);
      recordState(pal.baseColor, pal.generationMode);
    }
  };

  const handleDeletePalette = (id: string) => {
    const updated = savedPalettes.filter(p => p.id !== id);
    setSavedPalettes(updated);
    if (currentPaletteId === id) setCurrentPaletteId('');
    localStorage.setItem('kolorpad-palettes', JSON.stringify(updated));
  };

  // --- SHARE LINK ---
  const handleShareLink = () => {
    const currentURL = window.location.href;
    navigator.clipboard.writeText(currentURL);
    confetti({
      particleCount: 30,
      spread: 30,
      origin: { y: 0.8 }
    });
    alert('Shareable link copied to clipboard!');
  };

  // --- CODE EXPORTS CALCULATED ---
  const exportCodeValue = useMemo(() => {
    const baseName = savedPalettes.find(p => p.id === currentPaletteId)?.name || 'Primary';
    switch (exportFormat) {
      case 'css':
        return exportToCSS(baseName, generatedStops);
      case 'tailwindV3':
        return exportToTailwind(baseName, generatedStops);
      case 'tailwindV4':
        return exportToTailwindV4(baseName, generatedStops);
      case 'figma':
        return exportToFigmaTokens(baseName, generatedStops);
      default:
        return '';
    }
  }, [exportFormat, generatedStops, savedPalettes, currentPaletteId]);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(exportCodeValue);
    setCopiedExport(true);
    setTimeout(() => setCopiedExport(false), 2000);
  };

  const handleDownloadASE = () => {
    const baseName = savedPalettes.find(p => p.id === currentPaletteId)?.name || 'Primary';
    const bytes = exportToASE(baseName, generatedStops);
    const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/octet-stream' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${baseName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.ase`;
    link.click();
    
    confetti({
      particleCount: 50,
      spread: 50,
      origin: { y: 0.8 }
    });
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'text-gray-100 bg-[#0b0f19]' : 'text-gray-900 bg-[#f8fafc]'}`}>
      
      {/* HEADER SECTION */}
      <header className={`px-6 py-4 border-b backdrop-blur-md sticky top-0 z-50 transition-all ${
        darkMode ? 'bg-[#0b0f19]/80 border-gray-800/60' : 'bg-white/80 border-slate-200'
      }`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <PaletteIcon className="text-white" size={20} />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight font-outfit bg-gradient-to-r from-blue-500 to-indigo-400 bg-clip-text text-transparent">
                KOLORPAD
              </h1>
              <p className="text-[10px] text-gray-500 font-semibold tracking-wider uppercase">
                Accessible Tonal Palette Builder
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* History stack controls */}
            <button
              onClick={handleUndo}
              disabled={historyIndex <= 0}
              aria-label="Undo"
              className={`p-2 rounded-xl border transition cursor-pointer ${
                historyIndex > 0 
                  ? 'hover:bg-gray-800/40 text-gray-300 border-gray-700/60' 
                  : 'text-gray-600 border-gray-800/30 opacity-40 cursor-not-allowed'
              }`}
            >
              <Undo2 size={16} />
            </button>
            <button
              onClick={handleRedo}
              disabled={historyIndex >= history.length - 1}
              aria-label="Redo"
              className={`p-2 rounded-xl border transition cursor-pointer ${
                historyIndex < history.length - 1 
                  ? 'hover:bg-gray-800/40 text-gray-300 border-gray-700/60' 
                  : 'text-gray-600 border-gray-800/30 opacity-40 cursor-not-allowed'
              }`}
            >
              <Redo2 size={16} />
            </button>

            <span className="w-px h-5 bg-gray-800/80 mx-1" />

            {/* Share action */}
            <button
              onClick={handleShareLink}
              title="Share current palette URL"
              className={`p-2 rounded-xl border cursor-pointer transition ${
                darkMode ? 'border-gray-700/60 hover:bg-gray-800/40 text-gray-300' : 'border-slate-300 hover:bg-slate-100 text-slate-700'
              }`}
            >
              <Share2 size={16} />
            </button>

            {/* Dark mode toggle */}
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme mode"
              className={`p-2 rounded-xl border cursor-pointer transition ${
                darkMode ? 'border-gray-700/60 hover:bg-gray-800/40 text-yellow-400' : 'border-slate-300 hover:bg-slate-100 text-indigo-600'
              }`}
            >
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER WORKSPACE */}
      <main className="max-w-7xl mx-auto px-6 py-8 flex flex-col gap-8">
        
        {/* TOP ROW: Controls (Left) & Swatches Ramp (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Controls side block */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className={`p-6 rounded-2xl border transition-all ${
              darkMode ? 'bg-gray-900/40 border-gray-800/60 shadow-xl' : 'bg-white border-slate-200 shadow-md'
            }`}>
              <div className="flex items-center gap-2 mb-5">
                <Settings2 className="text-blue-500" size={18} />
                <h2 className="text-base font-bold">Palette Settings</h2>
              </div>

              <div className="flex flex-col gap-6">
                {/* Color input */}
                <ColorInput value={baseColor} onChange={handleColorChange} darkMode={darkMode} />

                {/* Generation Algorithm Modes selector */}
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-semibold text-gray-400">Generation Algorithm Mode</span>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => handleModeChange('normal')}
                      className={`px-3 py-2 text-xs font-bold rounded-xl border transition-all duration-200 cursor-pointer ${
                        generationMode === 'normal'
                          ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-500/20'
                          : darkMode 
                            ? 'bg-gray-900/60 text-gray-400 border-gray-800 hover:border-gray-700' 
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      Normal
                    </button>
                    
                    <button
                      onClick={() => handleModeChange('accessible')}
                      className={`px-3 py-2 text-xs font-bold rounded-xl border transition-all duration-200 cursor-pointer ${
                        generationMode === 'accessible'
                          ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-500/20'
                          : darkMode 
                            ? 'bg-gray-900/60 text-gray-400 border-gray-800 hover:border-gray-700' 
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      Accessible
                    </button>

                    <button
                      onClick={() => handleModeChange('vibrant')}
                      className={`px-3 py-2 text-xs font-bold rounded-xl border transition-all duration-200 cursor-pointer ${
                        generationMode === 'vibrant'
                          ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-500/20'
                          : darkMode 
                            ? 'bg-gray-900/60 text-gray-400 border-gray-800 hover:border-gray-700' 
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      Vibrant
                    </button>
                  </div>
                  <p className="text-[10px] text-gray-500 mt-1 leading-normal">
                    {generationMode === 'normal' && 'Standard lightness scaling keeping base hue and saturation.'}
                    {generationMode === 'accessible' && 'Iteratively adjusts shade lightness until WCAG 2.1 AA (4.5:1) standards are passed natively.'}
                    {generationMode === 'vibrant' && 'Desaturates highlights and boosts lowlights saturation for beautiful "pop" layouts.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Saved palettes section */}
            <div className={`p-6 rounded-2xl border transition-all ${
              darkMode ? 'bg-gray-900/40 border-gray-800/60 shadow-xl' : 'bg-white border-slate-200 shadow-md'
            }`}>
              <SavedPalettes 
                palettes={savedPalettes}
                currentPaletteId={currentPaletteId}
                onSave={handleSavePalette}
                onLoad={handleLoadPalette}
                onDelete={handleDeletePalette}
                darkMode={darkMode}
              />
            </div>
          </div>

          {/* Swatches Ramp main block */}
          <div className={`lg:col-span-8 p-6 rounded-2xl border transition-all ${
            darkMode ? 'bg-gray-900/20 border-gray-800/60 shadow-xl' : 'bg-white border-slate-200 shadow-md'
          }`}>
            <PaletteRamp stops={generatedStops} />
          </div>

        </div>

        {/* WORKSPACE PREVIEW / ACCESS / EXPORT TABS SECTION */}
        <div className="flex flex-col gap-6">
          <div className="border-b border-gray-800 flex items-center justify-between pb-1">
            <div className="flex gap-4">
              <button
                onClick={() => setActiveTab('preview')}
                className={`pb-3 text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
                  activeTab === 'preview'
                    ? 'border-blue-500 text-blue-400 font-extrabold'
                    : 'border-transparent text-gray-500 hover:text-gray-300'
                }`}
              >
                <Eye size={15} /> Design System Playground
              </button>
              
              <button
                onClick={() => setActiveTab('accessibility')}
                className={`pb-3 text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
                  activeTab === 'accessibility'
                    ? 'border-blue-500 text-blue-400 font-extrabold'
                    : 'border-transparent text-gray-500 hover:text-gray-300'
                }`}
              >
                <CheckSquare size={15} /> WCAG Accessibility Report
              </button>

              <button
                onClick={() => setActiveTab('export')}
                className={`pb-3 text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
                  activeTab === 'export'
                    ? 'border-blue-500 text-blue-400 font-extrabold'
                    : 'border-transparent text-gray-500 hover:text-gray-300'
                }`}
              >
                <FileCode size={15} /> Code Export Panel
              </button>
            </div>
          </div>

          {/* TAB CONTENT */}
          <div className="w-full">
            {activeTab === 'preview' && (
              <DesignSystemPreview stops={generatedStops} darkMode={darkMode} />
            )}

            {activeTab === 'accessibility' && (
              <AccessibilityReport stops={generatedStops} darkMode={darkMode} />
            )}

            {activeTab === 'export' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Left controls selectors */}
                <div className={`p-6 rounded-2xl border flex flex-col gap-5 ${
                  darkMode ? 'bg-gray-900/40 border-gray-800/60' : 'bg-white border-slate-200'
                }`}>
                  <div>
                    <h4 className="text-base font-bold text-gray-200">Select Export Format</h4>
                    <p className="text-xs text-gray-400 mt-1">Copy snippets for your preferred frameworks or designer tooling.</p>
                  </div>

                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => setExportFormat('css')}
                      className={`px-4 py-3 rounded-xl border text-left text-xs font-bold transition flex items-center justify-between cursor-pointer ${
                        exportFormat === 'css'
                          ? 'bg-blue-600/10 border-blue-500/50 text-blue-400'
                          : 'border-gray-800 text-gray-400 hover:border-gray-700 bg-gray-950/20'
                      }`}
                    >
                      <span>CSS Custom Properties</span>
                      <span className="text-[10px] opacity-75 font-mono">:root vars</span>
                    </button>

                    <button
                      onClick={() => setExportFormat('tailwindV4')}
                      className={`px-4 py-3 rounded-xl border text-left text-xs font-bold transition flex items-center justify-between cursor-pointer ${
                        exportFormat === 'tailwindV4'
                          ? 'bg-blue-600/10 border-blue-500/50 text-blue-400'
                          : 'border-gray-800 text-gray-400 hover:border-gray-700 bg-gray-950/20'
                      }`}
                    >
                      <span>Tailwind CSS v4 config</span>
                      <span className="text-[10px] opacity-75 font-mono">@theme</span>
                    </button>

                    <button
                      onClick={() => setExportFormat('tailwindV3')}
                      className={`px-4 py-3 rounded-xl border text-left text-xs font-bold transition flex items-center justify-between cursor-pointer ${
                        exportFormat === 'tailwindV3'
                          ? 'bg-blue-600/10 border-blue-500/50 text-blue-400'
                          : 'border-gray-800 text-gray-400 hover:border-gray-700 bg-gray-950/20'
                      }`}
                    >
                      <span>Tailwind CSS v3 config</span>
                      <span className="text-[10px] opacity-75 font-mono">tailwind.config.js</span>
                    </button>

                    <button
                      onClick={() => setExportFormat('figma')}
                      className={`px-4 py-3 rounded-xl border text-left text-xs font-bold transition flex items-center justify-between cursor-pointer ${
                        exportFormat === 'figma'
                          ? 'bg-blue-600/10 border-blue-500/50 text-blue-400'
                          : 'border-gray-800 text-gray-400 hover:border-gray-700 bg-gray-950/20'
                      }`}
                    >
                      <span>Figma Design Tokens</span>
                      <span className="text-[10px] opacity-75 font-mono">JSON format</span>
                    </button>
                  </div>

                  <span className="w-full h-px bg-gray-800/80 my-1" />

                  {/* ASE and Design assets download */}
                  <button
                    onClick={handleDownloadASE}
                    className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-2 hover:shadow-lg transition cursor-pointer active:scale-98"
                  >
                    <Download size={14} /> Download Adobe Swatch Exchange (.ASE)
                  </button>
                </div>

                {/* Right code snippet visualization area */}
                <div className="lg:col-span-2 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Generated Output Snippet</span>
                    <button
                      onClick={handleCopyCode}
                      className="px-3 py-1.5 bg-gray-900 hover:bg-gray-800 text-gray-300 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition cursor-pointer border border-gray-800"
                    >
                      {copiedExport ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                      {copiedExport ? 'Copied' : 'Copy Snippet'}
                    </button>
                  </div>
                  
                  <div className="w-full rounded-2xl bg-gray-950 border border-gray-800 overflow-hidden flex flex-col shadow-inner">
                    {/* Fake window decorations */}
                    <div className="px-4 py-2.5 bg-gray-900/50 border-b border-gray-800/60 flex items-center gap-1.5 shrink-0">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                    </div>
                    
                    <pre className="p-5 overflow-auto text-xs font-mono leading-relaxed text-blue-300 bg-gray-950/40 select-all max-h-72">
                      {exportCodeValue}
                    </pre>
                  </div>
                </div>

              </div>
            )}
          </div>
        </div>

      </main>

      {/* FOOTER */}
      <footer className="py-12 border-t border-gray-800/80 text-center text-xs text-gray-500 mt-20">
        <p>© 2026 Kolorpad. Developed with ultimate accessibility and precision. Built on React & Tailwind CSS v4.</p>
      </footer>
    </div>
  );
}

export default App;
