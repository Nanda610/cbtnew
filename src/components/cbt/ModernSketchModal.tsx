import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  Pencil,
  Highlighter,
  Eraser,
  Slash,
  Square,
  Circle,
  Undo2,
  Redo2,
  Trash2,
  Download,
  Grid,
  Maximize2,
  Minimize2,
  X,
  Palette,
  Calculator,
  ChevronDown,
  ChevronUp,
  Layers,
  Move,
  Check,
  Plus
} from 'lucide-react';

export type SketchTool = 'PEN' | 'HIGHLIGHTER' | 'MARKER' | 'ERASER' | 'LINE' | 'RECT' | 'CIRCLE' | 'AXIS';
export type SketchPaper = 'MATH_GRID' | 'RULED' | 'DOT_GRID' | 'DARK_BLUEPRINT' | 'CLEAN_WHITE';

interface ModernSketchModalProps {
  isOpen: boolean;
  onClose: () => void;
  questionNumber?: number;
  questionText?: string;
  isInlineSplit?: boolean;
}

interface Point {
  x: number;
  y: number;
}

const COLOR_PALETTE = [
  { name: 'Putih Bersih', value: '#ffffff', border: 'border-slate-300' },
  { name: 'Cyan Neon', value: '#38bdf8', border: 'border-sky-400' },
  { name: 'Emerald Hijau', value: '#34d399', border: 'border-emerald-400' },
  { name: 'Amber Emas', value: '#fbbf24', border: 'border-amber-400' },
  { name: 'Rose Merah', value: '#fb7185', border: 'border-rose-400' },
  { name: 'Violet Ungu', value: '#c084fc', border: 'border-purple-400' },
  { name: 'Slate Gelap', value: '#1e293b', border: 'border-slate-600' },
];

const STROKE_WIDTHS = [
  { label: 'Halus', value: 2 },
  { label: 'Sedang', value: 4 },
  { label: 'Tebal', value: 8 },
  { label: 'Ekstra', value: 16 },
];

const QUICK_FORMULAS = [
  { label: 'Pythagoras', latex: 'c² = a² + b²', desc: 'Teorema Segitiga Siku-siku' },
  { label: 'Lingkaran', latex: 'L = π·r²', desc: 'Luas Lingkaran' },
  { label: 'Keliling', latex: 'K = 2·π·r', desc: 'Keliling Lingkaran' },
  { label: 'Kuadratik', latex: 'x = (-b ± √D) / 2a', desc: 'Rumus ABC (D = b²-4ac)' },
  { label: 'GLBB Jarak', latex: 's = v₀·t + ½·a·t²', desc: 'Fisika Kinematika' },
  { label: 'Hukum Ohm', latex: 'V = I · R', desc: 'Tegangan & Hambatan Listrik' },
  { label: 'Massa Jenis', latex: 'ρ = m / V', desc: 'Massa per Volume' },
  { label: 'Statistika', latex: 'x̄ = Σx / n', desc: 'Rata-rata Hitung (Mean)' },
];

export const ModernSketchModal: React.FC<ModernSketchModalProps> = ({
  isOpen,
  onClose,
  questionNumber = 1,
  questionText = '',
  isInlineSplit = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Tools & Styling States
  const [activeTool, setActiveTool] = useState<SketchTool>('PEN');
  const [strokeColor, setStrokeColor] = useState<string>('#38bdf8');
  const [strokeWidth, setStrokeWidth] = useState<number>(3);
  const [paperType, setPaperType] = useState<SketchPaper>('MATH_GRID');
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const [showFormulaPanel, setShowFormulaPanel] = useState<boolean>(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState<boolean>(false);

  // Drawing States
  const isDrawing = useRef<boolean>(false);
  const startPoint = useRef<Point>({ x: 0, y: 0 });
  const points = useRef<Point[]>([]);
  const snapshotBeforeShape = useRef<ImageData | null>(null);

  // Undo / Redo History
  const historyStack = useRef<ImageData[]>([]);
  const historyIndex = useRef<number>(-1);
  const [canUndo, setCanUndo] = useState<boolean>(false);
  const [canRedo, setCanRedo] = useState<boolean>(false);

  const updateHistoryState = useCallback(() => {
    setCanUndo(historyIndex.current > 0);
    setCanRedo(historyIndex.current < historyStack.current.length - 1);
  }, []);

  const saveHistorySnapshot = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);

    // If new action taken after undo, slice away future redo states
    historyStack.current = historyStack.current.slice(0, historyIndex.current + 1);
    historyStack.current.push(imgData);

    // Limit history stack size to 25 to conserve memory
    if (historyStack.current.length > 25) {
      historyStack.current.shift();
    } else {
      historyIndex.current++;
    }

    updateHistoryState();
  }, [updateHistoryState]);

  // Redraw Background Paper Texture onto Canvas
  const drawBackgroundPaper = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.save();

    if (paperType === 'CLEAN_WHITE') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
    } else {
      // Dark slate blueprint base
      ctx.fillStyle = '#0b1120';
      ctx.fillRect(0, 0, width, height);
    }

    if (paperType === 'MATH_GRID') {
      // Math grid pattern (24px small, 120px major)
      const gridSize = 24;

      ctx.lineWidth = 0.5;
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';

      for (let x = 0; x <= width; x += gridSize) {
        ctx.beginPath();
        if (x % (gridSize * 5) === 0) {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
          ctx.lineWidth = 0.8;
        } else {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.06)';
          ctx.lineWidth = 0.4;
        }
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }

      for (let y = 0; y <= height; y += gridSize) {
        ctx.beginPath();
        if (y % (gridSize * 5) === 0) {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
          ctx.lineWidth = 0.8;
        } else {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.06)';
          ctx.lineWidth = 0.4;
        }
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
    } else if (paperType === 'RULED') {
      // Ruled lined paper (32px vertical rhythm)
      const lineHeight = 32;
      ctx.lineWidth = 0.75;
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.15)';

      for (let y = lineHeight; y < height; y += lineHeight) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Red margin line on the left
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.35)';
      ctx.beginPath();
      ctx.moveTo(56, 0);
      ctx.lineTo(56, height);
      ctx.stroke();
    } else if (paperType === 'DOT_GRID') {
      // Dot isometric grid (24px spacing)
      const dotSpacing = 24;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.3)';

      for (let x = dotSpacing; x < width; x += dotSpacing) {
        for (let y = dotSpacing; y < height; y += dotSpacing) {
          ctx.beginPath();
          ctx.arc(x, y, 1, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    ctx.restore();
  }, [paperType]);

  // Initialize or Resize Canvas with HiDPI support
  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    const width = Math.max(300, Math.floor(rect.width));
    const height = Math.max(300, Math.floor(rect.height));

    if (canvas.width === width && canvas.height === height) return;

    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Redraw initial paper background
    drawBackgroundPaper(ctx, width, height);

    // Initial snapshot for history
    historyStack.current = [ctx.getImageData(0, 0, width, height)];
    historyIndex.current = 0;
    updateHistoryState();
  }, [drawBackgroundPaper, updateHistoryState]);

  useEffect(() => {
    if (isOpen) {
      // Short delay to allow modal animation / container dimensions to settle
      const timer = setTimeout(() => {
        setupCanvas();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isOpen, setupCanvas, isMinimized, paperType]);

  // Window resize observer
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const resizeObserver = new ResizeObserver(() => {
      // Preserve current drawing on resize
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const prevData = historyIndex.current >= 0 ? historyStack.current[historyIndex.current] : null;

      const rect = container.getBoundingClientRect();
      const newWidth = Math.max(300, Math.floor(rect.width));
      const newHeight = Math.max(300, Math.floor(rect.height));

      if (canvas.width !== newWidth || canvas.height !== newHeight) {
        canvas.width = newWidth;
        canvas.height = newHeight;
        drawBackgroundPaper(ctx, newWidth, newHeight);

        if (prevData) {
          ctx.putImageData(prevData, 0, 0);
        }
      }
    });

    resizeObserver.observe(container);
    return () => resizeObserver.disconnect();
  }, [drawBackgroundPaper]);

  // Get accurate mouse/touch position inside canvas
  const getCoordinates = (e: React.MouseEvent | React.TouchEvent): Point => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();

    let clientX = 0;
    let clientY = 0;

    if ('touches' in e) {
      if (e.touches.length > 0) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      }
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  // Canvas Mouse / Touch Handlers
  const handleStart = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    isDrawing.current = true;
    const pos = getCoordinates(e);
    startPoint.current = pos;
    points.current = [pos];

    if (['LINE', 'RECT', 'CIRCLE', 'AXIS'].includes(activeTool)) {
      snapshotBeforeShape.current = ctx.getImageData(0, 0, canvas.width, canvas.height);
    }
  };

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing.current) return;
    e.preventDefault();

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const currentPos = getCoordinates(e);

    // 1. FREEHAND STROKE (PEN / HIGHLIGHTER / MARKER / ERASER)
    if (['PEN', 'HIGHLIGHTER', 'MARKER', 'ERASER'].includes(activeTool)) {
      points.current.push(currentPos);

      ctx.save();

      if (activeTool === 'ERASER') {
        ctx.globalCompositeOperation = 'source-over';
        // Erase using background paper color
        ctx.strokeStyle = paperType === 'CLEAN_WHITE' ? '#ffffff' : '#0b1120';
        ctx.lineWidth = strokeWidth * 4;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
      } else if (activeTool === 'HIGHLIGHTER') {
        ctx.globalAlpha = 0.35;
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = strokeWidth * 4;
        ctx.lineCap = 'square';
        ctx.lineJoin = 'bevel';
      } else if (activeTool === 'MARKER') {
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = strokeWidth * 2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
      } else {
        // Technical Pen: crisp smooth line
        ctx.globalAlpha = 1.0;
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = strokeWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
      }

      // Smooth Quadratic Bezier curve between points
      const pts = points.current;
      if (pts.length > 2) {
        const lastTwoIdx = pts.length - 2;
        const p1 = pts[lastTwoIdx];
        const p2 = pts[lastTwoIdx + 1];
        const midPoint = {
          x: (p1.x + p2.x) / 2,
          y: (p1.y + p2.y) / 2,
        };

        ctx.beginPath();
        const prevMid = pts.length === 3 ? pts[0] : {
          x: (pts[lastTwoIdx - 1].x + p1.x) / 2,
          y: (pts[lastTwoIdx - 1].y + p1.y) / 2,
        };
        ctx.moveTo(prevMid.x, prevMid.y);
        ctx.quadraticCurveTo(p1.x, p1.y, midPoint.x, midPoint.y);
        ctx.stroke();
      } else if (pts.length === 2) {
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        ctx.lineTo(pts[1].x, pts[1].y);
        ctx.stroke();
      }

      ctx.restore();
    }
    // 2. GEOMETRIC SHAPES PREVIEW
    else if (['LINE', 'RECT', 'CIRCLE', 'AXIS'].includes(activeTool)) {
      if (snapshotBeforeShape.current) {
        ctx.putImageData(snapshotBeforeShape.current, 0, 0);
      }

      ctx.save();
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = strokeWidth;
      ctx.lineCap = 'round';

      const sx = startPoint.current.x;
      const sy = startPoint.current.y;
      const cx = currentPos.x;
      const cy = currentPos.y;

      if (activeTool === 'LINE') {
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(cx, cy);
        ctx.stroke();
      } else if (activeTool === 'RECT') {
        const w = cx - sx;
        const h = cy - sy;
        ctx.strokeRect(sx, sy, w, h);
      } else if (activeTool === 'CIRCLE') {
        const rx = Math.abs(cx - sx) / 2;
        const ry = Math.abs(cy - sy) / 2;
        const centerX = Math.min(sx, cx) + rx;
        const centerY = Math.min(sy, cy) + ry;

        ctx.beginPath();
        ctx.ellipse(centerX, centerY, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (activeTool === 'AXIS') {
        // Cartesian X-Y Coordinate Axes with directional arrows
        ctx.lineWidth = 1.5;
        // X-Axis horizontal
        ctx.beginPath();
        ctx.moveTo(sx - 120, sy);
        ctx.lineTo(sx + 120, sy);
        ctx.stroke();

        // Y-Axis vertical
        ctx.beginPath();
        ctx.moveTo(sx, sy - 120);
        ctx.lineTo(sx, sy + 120);
        ctx.stroke();

        // Center origin dot
        ctx.fillStyle = strokeColor;
        ctx.beginPath();
        ctx.arc(sx, sy, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  };

  const handleEnd = () => {
    if (!isDrawing.current) return;
    isDrawing.current = false;
    points.current = [];
    snapshotBeforeShape.current = null;
    saveHistorySnapshot();
  };

  // Undo Handler
  const handleUndo = useCallback(() => {
    if (historyIndex.current <= 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    historyIndex.current--;
    const previousSnapshot = historyStack.current[historyIndex.current];
    if (previousSnapshot) {
      ctx.putImageData(previousSnapshot, 0, 0);
    }
    updateHistoryState();
  }, [updateHistoryState]);

  // Redo Handler
  const handleRedo = useCallback(() => {
    if (historyIndex.current >= historyStack.current.length - 1) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    historyIndex.current++;
    const nextSnapshot = historyStack.current[historyIndex.current];
    if (nextSnapshot) {
      ctx.putImageData(nextSnapshot, 0, 0);
    }
    updateHistoryState();
  }, [updateHistoryState]);

  // Keyboard Shortcuts (Ctrl+Z, Ctrl+Y)
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handleUndo, handleRedo]);

  // Clear Canvas
  const handleClearAll = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    drawBackgroundPaper(ctx, canvas.width, canvas.height);
    saveHistorySnapshot();
  };

  // Export Sketch as PNG image download
  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `CBT_Sketch_Soal_${questionNumber}_${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
  };

  // Stamp quick formula text onto canvas
  const handleStampFormula = (formulaText: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.font = 'bold 20px "JetBrains Mono", monospace';
    ctx.fillStyle = strokeColor;

    // Draw near upper-center of canvas
    const x = Math.max(40, canvas.width / 2 - 120);
    const y = 80;

    // Background pill badge
    ctx.fillStyle = paperType === 'CLEAN_WHITE' ? '#f1f5f9' : '#1e293b';
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 1;

    const textWidth = ctx.measureText(formulaText).width;
    ctx.beginPath();
    ctx.roundRect(x - 14, y - 26, textWidth + 28, 38, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = strokeColor;
    ctx.fillText(formulaText, x, y);
    ctx.restore();

    saveHistorySnapshot();
    setShowFormulaPanel(false);
  };

  if (!isOpen) return null;

  // Mini Floating PIP state (bottom right corner)
  if (isMinimized && !isInlineSplit) {
    return (
      <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 p-2 rounded-2xl bg-slate-900/95 border border-indigo-500/40 shadow-2xl backdrop-blur-md animate-in slide-in-from-bottom-4">
        <div className="flex items-center gap-2 pl-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-bold text-white font-mono">Modern Sketch #{questionNumber}</span>
        </div>
        <button
          onClick={() => setIsMinimized(false)}
          className="p-1.5 rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 transition-all cursor-pointer shadow-sm"
          title="Buka Papan Coretan Penuh"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
        <button
          onClick={onClose}
          className="p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-all cursor-pointer"
          title="Tutup Papan Coretan"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div
      className={
        isInlineSplit
          ? 'w-full h-full flex flex-col rounded-2xl bg-slate-900/90 border border-indigo-500/30 overflow-hidden shadow-2xl'
          : 'fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200'
      }
    >
      <div
        className={
          isInlineSplit
            ? 'w-full h-full flex flex-col'
            : 'relative w-full max-w-5xl h-[88vh] max-h-[850px] flex flex-col rounded-2xl bg-slate-900/95 border border-slate-800 shadow-2xl overflow-hidden'
        }
      >
        {/* ===================== TOP HEADER TOOLBAR ===================== */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-950/90 border-b border-slate-800/80 select-none">
          {/* Left: Branding & Question context */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-2.5 py-1 rounded-xl bg-gradient-to-r from-indigo-500/20 to-sky-500/20 border border-indigo-500/30">
              <Pencil className="w-4 h-4 text-sky-400" />
              <span className="text-xs font-bold text-white tracking-wide">
                Modern Sketch Studio
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-indigo-600/40 text-indigo-300 font-semibold border border-indigo-400/30">
                Soal #{questionNumber}
              </span>
            </div>

            {questionText && (
              <span className="hidden md:inline-block text-xs text-slate-400 truncate max-w-xs font-mono">
                {questionText.replace(/<[^>]*>/g, '').slice(0, 45)}...
              </span>
            )}
          </div>

          {/* Center: Paper Texture Switcher */}
          <div className="hidden sm:flex items-center gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800/80 text-xs">
            <button
              onClick={() => setPaperType('MATH_GRID')}
              className={`px-2 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer flex items-center gap-1 ${
                paperType === 'MATH_GRID'
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
              title="Kertas Kotak-kotak Matematika"
            >
              <Grid className="w-3.5 h-3.5" />
              <span>Matematika</span>
            </button>

            <button
              onClick={() => setPaperType('RULED')}
              className={`px-2 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer flex items-center gap-1 ${
                paperType === 'RULED'
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
              title="Kertas Garis Catatan"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Bergaris</span>
            </button>

            <button
              onClick={() => setPaperType('DOT_GRID')}
              className={`px-2 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer flex items-center gap-1 ${
                paperType === 'DOT_GRID'
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
              title="Kertas Titik Isometrik"
            >
              <span>Dot Grid</span>
            </button>

            <button
              onClick={() => setPaperType('DARK_BLUEPRINT')}
              className={`px-2 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer ${
                paperType === 'DARK_BLUEPRINT'
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
              title="Papan Gelap Polos"
            >
              Polos
            </button>

            <button
              onClick={() => setPaperType('CLEAN_WHITE')}
              className={`px-2 py-1 rounded-lg text-[11px] font-medium transition-all ${
                paperType === 'CLEAN_WHITE'
                  ? 'bg-slate-200 text-slate-900 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
              title="Papan Putih Bersih (Whiteboard)"
            >
              Putih
            </button>
          </div>

          {/* Right: Window Controls */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleDownload}
              className="p-1.5 rounded-xl bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-700 transition-all cursor-pointer"
              title="Simpan / Download Sketsa (.PNG)"
            >
              <Download className="w-4 h-4" />
            </button>

            {!isInlineSplit && (
              <button
                onClick={() => setIsMinimized(true)}
                className="p-1.5 rounded-xl bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-700 transition-all cursor-pointer"
                title="Minimalkan ke Sudut (PIP)"
              >
                <Minimize2 className="w-4 h-4" />
              </button>
            )}

            {!isInlineSplit && (
              <button
                onClick={onClose}
                className="p-1.5 rounded-xl bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 hover:text-white transition-all cursor-pointer border border-rose-500/30"
                title="Tutup Papan Sketsa"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* ===================== FLOATING TOOLBAR CONTROLS ===================== */}
        <div className="flex items-center justify-between px-3 py-2 bg-slate-900 border-b border-slate-800/60 overflow-x-auto gap-2">
          {/* Left tools group: Draw tools */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-950 border border-slate-800/80">
            {/* 1. Fine Technical Pen */}
            <button
              onClick={() => setActiveTool('PEN')}
              className={`p-2 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTool === 'PEN'
                  ? 'bg-sky-500 text-white shadow-md shadow-sky-500/30 font-bold'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
              title="Pena Sketsa Presisi"
            >
              <Pencil className="w-4 h-4" />
              <span className="text-[11px] hidden sm:inline">Pena</span>
            </button>

            {/* 2. Highlighter */}
            <button
              onClick={() => setActiveTool('HIGHLIGHTER')}
              className={`p-2 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTool === 'HIGHLIGHTER'
                  ? 'bg-amber-500 text-white shadow-md shadow-amber-500/30 font-bold'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
              title="Stabilo Transparan (Highlight Rumus)"
            >
              <Highlighter className="w-4 h-4" />
              <span className="text-[11px] hidden sm:inline">Stabilo</span>
            </button>

            {/* 3. Eraser */}
            <button
              onClick={() => setActiveTool('ERASER')}
              className={`p-2 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTool === 'ERASER'
                  ? 'bg-rose-500 text-white shadow-md shadow-rose-500/30 font-bold'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
              title="Penghapus Coretan"
            >
              <Eraser className="w-4 h-4" />
              <span className="text-[11px] hidden sm:inline">Hapus</span>
            </button>

            <div className="w-[1px] h-6 bg-slate-800 mx-1" />

            {/* 4. Straight Line */}
            <button
              onClick={() => setActiveTool('LINE')}
              className={`p-2 rounded-lg transition-all cursor-pointer ${
                activeTool === 'LINE'
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
              title="Garis Lurus Geometri"
            >
              <Slash className="w-4 h-4" />
            </button>

            {/* 5. Rectangle */}
            <button
              onClick={() => setActiveTool('RECT')}
              className={`p-2 rounded-lg transition-all cursor-pointer ${
                activeTool === 'RECT'
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
              title="Kotak / Persegi Panjang"
            >
              <Square className="w-4 h-4" />
            </button>

            {/* 6. Circle */}
            <button
              onClick={() => setActiveTool('CIRCLE')}
              className={`p-2 rounded-lg transition-all cursor-pointer ${
                activeTool === 'CIRCLE'
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
              title="Lingkaran Geometri"
            >
              <Circle className="w-4 h-4" />
            </button>

            {/* 7. Cartesian Axis */}
            <button
              onClick={() => setActiveTool('AXIS')}
              className={`p-2 rounded-lg transition-all cursor-pointer ${
                activeTool === 'AXIS'
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
              title="Sumbu Koordinat Cartesius (X-Y)"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Center: Stroke Width & Colors */}
          <div className="flex items-center gap-2">
            {/* Color Swatches */}
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-800/80">
              {COLOR_PALETTE.map((c) => (
                <button
                  key={c.value}
                  onClick={() => setStrokeColor(c.value)}
                  className={`w-6 h-6 rounded-full border transition-all cursor-pointer relative flex items-center justify-center ${
                    strokeColor === c.value
                      ? 'scale-110 ring-2 ring-sky-400 ring-offset-2 ring-offset-slate-950'
                      : 'opacity-70 hover:opacity-100 hover:scale-105'
                  }`}
                  style={{ backgroundColor: c.value }}
                  title={c.name}
                >
                  {strokeColor === c.value && (
                    <Check
                      className={`w-3.5 h-3.5 ${
                        c.value === '#ffffff' ? 'text-slate-900' : 'text-slate-950'
                      }`}
                    />
                  )}
                </button>
              ))}
            </div>

            {/* Stroke Width Selector */}
            <div className="hidden lg:flex items-center gap-1 p-1 rounded-xl bg-slate-950 border border-slate-800/80">
              {STROKE_WIDTHS.map((sw) => (
                <button
                  key={sw.value}
                  onClick={() => setStrokeWidth(sw.value)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-mono transition-all cursor-pointer ${
                    strokeWidth === sw.value
                      ? 'bg-sky-600 text-white font-bold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
                  title={`Ketebalan ${sw.label}`}
                >
                  {sw.label}
                </button>
              ))}
            </div>

            {/* Quick Math Formulas Button */}
            <button
              onClick={() => setShowFormulaPanel(!showFormulaPanel)}
              className={`px-2.5 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                showFormulaPanel
                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/30'
                  : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Calculator className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden sm:inline">Rumus Cepat</span>
              {showFormulaPanel ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          </div>

          {/* Right: Undo, Redo, Clear */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-950 border border-slate-800/80">
            <button
              onClick={handleUndo}
              disabled={!canUndo}
              className={`p-2 rounded-lg transition-all cursor-pointer ${
                canUndo
                  ? 'text-slate-200 hover:bg-slate-800 hover:text-white'
                  : 'text-slate-600 cursor-not-allowed opacity-40'
              }`}
              title="Undo (Ctrl+Z)"
            >
              <Undo2 className="w-4 h-4" />
            </button>

            <button
              onClick={handleRedo}
              disabled={!canRedo}
              className={`p-2 rounded-lg transition-all cursor-pointer ${
                canRedo
                  ? 'text-slate-200 hover:bg-slate-800 hover:text-white'
                  : 'text-slate-600 cursor-not-allowed opacity-40'
              }`}
              title="Redo (Ctrl+Y)"
            >
              <Redo2 className="w-4 h-4" />
            </button>

            <button
              onClick={handleClearAll}
              className="p-2 rounded-lg text-rose-400 hover:bg-rose-500/20 hover:text-rose-200 transition-all cursor-pointer"
              title="Bersihkan Semua Coretan"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ===================== QUICK FORMULA POPUP PANEL ===================== */}
        {showFormulaPanel && (
          <div className="bg-slate-950/95 border-b border-indigo-500/30 px-4 py-3 z-10 animate-in slide-in-from-top-2">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-indigo-300 font-mono flex items-center gap-1.5">
                <Calculator className="w-3.5 h-3.5 text-amber-400" />
                Klik rumus untuk menempelkan ke papan sketsa:
              </span>
              <button
                onClick={() => setShowFormulaPanel(false)}
                className="text-[11px] text-slate-400 hover:text-white"
              >
                Tutup
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {QUICK_FORMULAS.map((f, i) => (
                <button
                  key={i}
                  onClick={() => handleStampFormula(f.latex)}
                  className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 hover:bg-indigo-950/30 text-left transition-all cursor-pointer group"
                >
                  <div className="text-[10px] font-semibold text-slate-400 group-hover:text-indigo-300">
                    {f.label}
                  </div>
                  <div className="text-xs font-mono font-bold text-white group-hover:text-amber-300 truncate">
                    {f.latex}
                  </div>
                  <div className="text-[9px] text-slate-500 truncate mt-0.5">{f.desc}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ===================== MAIN INTERACTIVE SKETCH CANVAS ===================== */}
        <div
          ref={containerRef}
          className="relative flex-1 w-full h-full overflow-hidden bg-slate-950 select-none cursor-crosshair touch-none"
        >
          <canvas
            ref={canvasRef}
            onMouseDown={handleStart}
            onMouseMove={handleMove}
            onMouseUp={handleEnd}
            onMouseLeave={handleEnd}
            onTouchStart={handleStart}
            onTouchMove={handleMove}
            onTouchEnd={handleEnd}
            className="w-full h-full block"
          />

          {/* Subtle Watermark on Canvas Bottom Right */}
          <div className="absolute bottom-2.5 right-3.5 pointer-events-none text-[10px] font-mono text-slate-500/40 select-none flex items-center gap-1">
            <span>CBT TKA 2026</span>
            <span>•</span>
            <span>Modern Sketch Canvas</span>
          </div>

          {/* Quick Clear Hint on bottom left */}
          <div className="absolute bottom-2.5 left-3.5 pointer-events-none text-[10px] font-mono text-slate-400/60 select-none hidden sm:block">
            Tekan <kbd className="px-1 py-0.5 rounded bg-slate-800 text-slate-300 text-[9px]">Ctrl+Z</kbd> untuk Undo
          </div>
        </div>
      </div>
    </div>
  );
};
