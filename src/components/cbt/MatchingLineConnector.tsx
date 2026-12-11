import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ArrowRightLeft,
  RotateCcw,
  CheckCircle2,
  X,
  Link as LinkIcon,
  HelpCircle,
  MoveHorizontal,
} from 'lucide-react';
import { MatchingPremise, MatchingTarget } from '@/src/types/cbt.ts';
import { MathRenderer } from '@/src/components/cbt/MathRenderer.tsx';

interface MatchingLineConnectorProps {
  premises: MatchingPremise[];
  targets: MatchingTarget[];
  answers?: Record<string, string>; // { premiseId: targetId }
  onChange: (premiseId: string, targetId: string) => void;
  onDisconnect?: (premiseId: string) => void;
  onResetAll?: () => void;
  readOnly?: boolean;
}

// Vibrant distinguishable colors for each connected line
const LINE_COLORS = [
  { stroke: '#10b981', bg: 'bg-emerald-500', text: 'text-emerald-400', border: 'border-emerald-500', name: 'Emerald' },
  { stroke: '#f59e0b', bg: 'bg-amber-500', text: 'text-amber-400', border: 'border-amber-500', name: 'Amber' },
  { stroke: '#0ea5e9', bg: 'bg-sky-500', text: 'text-sky-400', border: 'border-sky-500', name: 'Sky' },
  { stroke: '#a855f7', bg: 'bg-purple-500', text: 'text-purple-400', border: 'border-purple-500', name: 'Purple' },
  { stroke: '#f43f5e', bg: 'bg-rose-500', text: 'text-rose-400', border: 'border-rose-500', name: 'Rose' },
  { stroke: '#06b6d4', bg: 'bg-cyan-500', text: 'text-cyan-400', border: 'border-cyan-500', name: 'Cyan' },
  { stroke: '#84cc16', bg: 'bg-lime-500', text: 'text-lime-400', border: 'border-lime-500', name: 'Lime' },
];

export const MatchingLineConnector: React.FC<MatchingLineConnectorProps> = ({
  premises,
  targets,
  answers = {},
  onChange,
  onDisconnect,
  onResetAll,
  readOnly = false,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const leftNodesRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const rightNodesRef = useRef<Map<string, HTMLDivElement>>(new Map());

  // Connection positions state for SVG lines
  const [lineCoords, setLineCoords] = useState<
    Array<{
      premiseId: string;
      targetId: string;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      color: typeof LINE_COLORS[0];
      premiseIndex: number;
    }>
  >([]);

  // State for dragging live line
  const [dragSourcePremiseId, setDragSourcePremiseId] = useState<string | null>(null);
  const [dragCurrentPos, setDragCurrentPos] = useState<{ x: number; y: number } | null>(null);
  const [hoveredTargetId, setHoveredTargetId] = useState<string | null>(null);

  // State for Click-to-Connect mode
  const [activePremiseId, setActivePremiseId] = useState<string | null>(null);

  // Hovered line for disconnect button highlight
  const [hoveredLinePremiseId, setHoveredLinePremiseId] = useState<string | null>(null);

  // Recalculate anchor positions
  const updateLinePositions = useCallback(() => {
    if (!containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();

    const newCoords: Array<{
      premiseId: string;
      targetId: string;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      color: typeof LINE_COLORS[0];
      premiseIndex: number;
    }> = [];

    premises.forEach((premise, index) => {
      const targetId = answers[premise.id];
      if (!targetId) return;

      const leftNode = leftNodesRef.current.get(premise.id);
      const rightNode = rightNodesRef.current.get(targetId);

      if (leftNode && rightNode) {
        const leftRect = leftNode.getBoundingClientRect();
        const rightRect = rightNode.getBoundingClientRect();

        const x1 = leftRect.left + leftRect.width / 2 - containerRect.left;
        const y1 = leftRect.top + leftRect.height / 2 - containerRect.top;
        const x2 = rightRect.left + rightRect.width / 2 - containerRect.left;
        const y2 = rightRect.top + rightRect.height / 2 - containerRect.top;

        const color = LINE_COLORS[index % LINE_COLORS.length];

        newCoords.push({
          premiseId: premise.id,
          targetId,
          x1,
          y1,
          x2,
          y2,
          color,
          premiseIndex: index,
        });
      }
    });

    setLineCoords(newCoords);
  }, [answers, premises]);

  // Recalculate when answers change, resize occurs, or component mounts
  useEffect(() => {
    updateLinePositions();
    const handleResize = () => updateLinePositions();
    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleResize, true);

    const resizeObserver = new ResizeObserver(() => {
      updateLinePositions();
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleResize, true);
      resizeObserver.disconnect();
    };
  }, [updateLinePositions]);

  // Handle Dragging Line Start (Mouse)
  const handleStartDrag = (premiseId: string, clientX: number, clientY: number) => {
    if (readOnly) return;
    if (!containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();

    setDragSourcePremiseId(premiseId);
    setActivePremiseId(premiseId);
    setDragCurrentPos({
      x: clientX - containerRect.left,
      y: clientY - containerRect.top,
    });
  };

  // Global mousemove and mouseup listeners for live dragging
  useEffect(() => {
    if (!dragSourcePremiseId) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const containerRect = containerRef.current.getBoundingClientRect();
      setDragCurrentPos({
        x: e.clientX - containerRect.left,
        y: e.clientY - containerRect.top,
      });

      // Detect if hovering over a target node/card
      const elem = document.elementFromPoint(e.clientX, e.clientY);
      const targetElem = elem?.closest('[data-matching-target-id]');
      if (targetElem) {
        const tid = targetElem.getAttribute('data-matching-target-id');
        setHoveredTargetId(tid);
      } else {
        setHoveredTargetId(null);
      }
    };

    const handleMouseUp = (e: MouseEvent) => {
      if (dragSourcePremiseId) {
        const elem = document.elementFromPoint(e.clientX, e.clientY);
        const targetElem = elem?.closest('[data-matching-target-id]');
        if (targetElem) {
          const tid = targetElem.getAttribute('data-matching-target-id');
          if (tid) {
            onChange(dragSourcePremiseId, tid);
            setActivePremiseId(null);
          }
        }
      }
      setDragSourcePremiseId(null);
      setDragCurrentPos(null);
      setHoveredTargetId(null);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragSourcePremiseId, onChange]);

  // Global Touch listeners for Mobile drag-to-connect
  useEffect(() => {
    if (!dragSourcePremiseId) return;

    const handleTouchMove = (e: TouchEvent) => {
      if (!containerRef.current || e.touches.length === 0) return;
      const touch = e.touches[0];
      const containerRect = containerRef.current.getBoundingClientRect();

      setDragCurrentPos({
        x: touch.clientX - containerRect.left,
        y: touch.clientY - containerRect.top,
      });

      const elem = document.elementFromPoint(touch.clientX, touch.clientY);
      const targetElem = elem?.closest('[data-matching-target-id]');
      if (targetElem) {
        const tid = targetElem.getAttribute('data-matching-target-id');
        setHoveredTargetId(tid);
      } else {
        setHoveredTargetId(null);
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (dragSourcePremiseId && e.changedTouches.length > 0) {
        const touch = e.changedTouches[0];
        const elem = document.elementFromPoint(touch.clientX, touch.clientY);
        const targetElem = elem?.closest('[data-matching-target-id]');
        if (targetElem) {
          const tid = targetElem.getAttribute('data-matching-target-id');
          if (tid) {
            onChange(dragSourcePremiseId, tid);
            setActivePremiseId(null);
          }
        }
      }
      setDragSourcePremiseId(null);
      setDragCurrentPos(null);
      setHoveredTargetId(null);
    };

    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd);

    return () => {
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [dragSourcePremiseId, onChange]);

  // Click-to-Connect logic
  const handlePremiseClick = (premiseId: string) => {
    if (readOnly) return;
    if (activePremiseId === premiseId) {
      setActivePremiseId(null); // Deselect
    } else {
      setActivePremiseId(premiseId);
    }
  };

  const handleTargetClick = (targetId: string) => {
    if (readOnly) return;
    if (activePremiseId) {
      onChange(activePremiseId, targetId);
      setActivePremiseId(null);
    }
  };

  const handleDisconnect = (premiseId: string) => {
    if (readOnly) return;
    if (onDisconnect) {
      onDisconnect(premiseId);
    } else {
      // Fallback: update with empty target
      onChange(premiseId, '');
    }
  };

  const connectedCount = Object.values(answers).filter(Boolean).length;
  const isAllConnected = connectedCount === premises.length && premises.length > 0;

  // Drag line start position
  const activeDragStart = (() => {
    if (!dragSourcePremiseId || !containerRef.current) return null;
    const node = leftNodesRef.current.get(dragSourcePremiseId);
    if (!node) return null;
    const containerRect = containerRef.current.getBoundingClientRect();
    const nodeRect = node.getBoundingClientRect();
    return {
      x: nodeRect.left + nodeRect.width / 2 - containerRect.left,
      y: nodeRect.top + nodeRect.height / 2 - containerRect.top,
    };
  })();

  const activePremiseIndex = premises.findIndex((p) => p.id === (dragSourcePremiseId || activePremiseId));
  const activeColor =
    activePremiseIndex >= 0
      ? LINE_COLORS[activePremiseIndex % LINE_COLORS.length]
      : LINE_COLORS[0];

  return (
    <div className="my-4 space-y-4">
      {/* Top Helper Bar: Instructions & Progress */}
      <div className="bg-amber-950/25 border border-amber-800/40 p-3 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-amber-200">
          <ArrowRightLeft className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            <strong>Model Tarik Garis:</strong> Hubungkan premis kiri dengan pasangan kanan dengan{' '}
            <span className="text-amber-300 font-semibold underline decoration-amber-500/50">
              menarik garis
            </span>{' '}
            atau klik premis lalu klik jawabannya.
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto justify-between sm:justify-end">
          {/* Connection counter */}
          <div
            className={`px-3 py-1 rounded-xl font-bold flex items-center gap-1.5 border text-xs ${
              isAllConnected
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : 'bg-slate-800/80 text-slate-300 border-slate-700'
            }`}
          >
            {isAllConnected ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <LinkIcon className="w-3.5 h-3.5 text-amber-400" />
            )}
            <span>
              {connectedCount} / {premises.length} Terhubung
            </span>
          </div>

          {/* Reset All Button */}
          {!readOnly && connectedCount > 0 && (
            <button
              type="button"
              onClick={onResetAll}
              className="px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white border border-slate-700 text-xs font-semibold flex items-center gap-1 transition cursor-pointer"
              title="Hapus semua pasangan garis"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Mode Status Pill if Premise is selected */}
      {activePremiseId && !readOnly && (
        <div className="bg-indigo-600/20 border border-indigo-500/40 text-indigo-300 px-3.5 py-2 rounded-xl text-xs flex items-center justify-between animate-pulse">
          <div className="flex items-center gap-2">
            <LinkIcon className="w-4 h-4 text-indigo-400" />
            <span>
              Premis <strong>No. {activePremiseIndex + 1}</strong> dipilih. Sekarang klik salah satu
              opsi di kolom kanan untuk menghubungkan garis!
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActivePremiseId(null)}
            className="text-xs bg-slate-800 hover:bg-slate-700 px-2 py-0.5 rounded-lg text-slate-300"
          >
            Batal
          </button>
        </div>
      )}

      {/* Main Interactive Drawing Canvas Container */}
      <div
        ref={containerRef}
        className="relative bg-slate-950/80 border border-slate-800 rounded-3xl p-4 sm:p-6 overflow-hidden select-none"
      >
        {/* SVG Overlay for Connecting Lines */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none z-10"
          style={{ width: '100%', height: '100%' }}
        >
          <defs>
            {/* Filter glow for lines */}
            <filter id="line-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Render Established Lines */}
          {lineCoords.map((line) => {
            const dx = Math.max(30, Math.abs(line.x2 - line.x1) * 0.45);
            const pathData = `M ${line.x1} ${line.y1} C ${line.x1 + dx} ${line.y1}, ${
              line.x2 - dx
            } ${line.y2}, ${line.x2} ${line.y2}`;
            const midX = (line.x1 + line.x2) / 2;
            const midY = (line.y1 + line.y2) / 2;
            const isHovered = hoveredLinePremiseId === line.premiseId;

            return (
              <g key={`line-${line.premiseId}-${line.targetId}`}>
                {/* Thick invisible hit-test path for easy click/hover */}
                {!readOnly && (
                  <path
                    d={pathData}
                    stroke="transparent"
                    strokeWidth="24"
                    fill="none"
                    className="pointer-events-auto cursor-pointer"
                    onMouseEnter={() => setHoveredLinePremiseId(line.premiseId)}
                    onMouseLeave={() => setHoveredLinePremiseId(null)}
                    onClick={() => handleDisconnect(line.premiseId)}
                  />
                )}

                {/* Subtle background glow */}
                <path
                  d={pathData}
                  stroke={line.color.stroke}
                  strokeWidth={isHovered ? '8' : '5'}
                  strokeOpacity="0.25"
                  fill="none"
                  strokeLinecap="round"
                />

                {/* Main crisp bezier curve */}
                <path
                  d={pathData}
                  stroke={line.color.stroke}
                  strokeWidth={isHovered ? '4' : '3'}
                  fill="none"
                  strokeLinecap="round"
                  filter="url(#line-glow)"
                  className="transition-all duration-150"
                />

                {/* Midpoint Connection Indicator Marker */}
                <circle
                  cx={midX}
                  cy={midY}
                  r={isHovered ? '7' : '5'}
                  fill={line.color.stroke}
                  stroke="#0f172a"
                  strokeWidth="2"
                  className="transition-all duration-150"
                />

                {/* Disconnect indicator on hover */}
                {isHovered && !readOnly && (
                  <g
                    transform={`translate(${midX}, ${midY})`}
                    className="pointer-events-auto cursor-pointer"
                    onClick={() => handleDisconnect(line.premiseId)}
                  >
                    <circle r="12" fill="#ef4444" stroke="#ffffff" strokeWidth="1.5" />
                    <text
                      textAnchor="middle"
                      dy="4"
                      fill="#ffffff"
                      fontSize="12"
                      fontWeight="bold"
                    >
                      ×
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Render Live Dragging Line */}
          {dragSourcePremiseId && activeDragStart && dragCurrentPos && (
            <g>
              {(() => {
                const x1 = activeDragStart.x;
                const y1 = activeDragStart.y;
                const x2 = dragCurrentPos.x;
                const y2 = dragCurrentPos.y;
                const dx = Math.max(30, Math.abs(x2 - x1) * 0.45);
                const dragPath = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;

                return (
                  <>
                    {/* Shadow halo */}
                    <path
                      d={dragPath}
                      stroke={activeColor.stroke}
                      strokeWidth="6"
                      strokeOpacity="0.3"
                      fill="none"
                      strokeLinecap="round"
                    />
                    {/* Active dashed drawing line */}
                    <path
                      d={dragPath}
                      stroke={activeColor.stroke}
                      strokeWidth="3.5"
                      strokeDasharray="6 4"
                      fill="none"
                      strokeLinecap="round"
                      className="animate-pulse"
                    />
                    {/* Live Pointer Dot */}
                    <circle
                      cx={x2}
                      cy={y2}
                      r="8"
                      fill={activeColor.stroke}
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                  </>
                );
              })()}
            </g>
          )}
        </svg>

        {/* Two Columns Grid: Left (Premises) & Right (Targets) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 relative z-0">
          {/* COLUMN 1: PREMISES (KOLOM KIRI) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider pb-1 border-b border-slate-800">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-indigo-500" />
                Kolom A: Premis / Soal
              </span>
              <span className="text-[10px] text-slate-500">Tarik / Klik</span>
            </div>

            <div className="space-y-3.5">
              {premises.map((p, index) => {
                const color = LINE_COLORS[index % LINE_COLORS.length];
                const matchedTargetId = answers[p.id];
                const isConnected = !!matchedTargetId;
                const isActive = activePremiseId === p.id || dragSourcePremiseId === p.id;
                const matchedTarget = targets.find((t) => t.id === matchedTargetId);

                return (
                  <div
                    key={p.id}
                    onClick={() => handlePremiseClick(p.id)}
                    className={`relative rounded-2xl border p-3.5 sm:p-4 transition-all duration-200 cursor-pointer ${
                      isActive
                        ? 'bg-indigo-950/40 border-indigo-500 ring-2 ring-indigo-500/50 shadow-lg'
                        : isConnected
                        ? 'bg-slate-900/90 border-slate-700 hover:border-slate-600'
                        : 'bg-slate-900/50 border-slate-800/80 hover:bg-slate-800/40 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      {/* Left Badge & Content */}
                      <div className="flex items-start gap-2.5 flex-1 pr-6">
                        <span
                          className={`w-6 h-6 rounded-xl font-mono font-bold text-xs flex items-center justify-center shrink-0 border transition-colors ${
                            isConnected
                              ? `${color.bg} text-white border-transparent shadow`
                              : 'bg-slate-800 text-slate-300 border-slate-700'
                          }`}
                        >
                          {index + 1}
                        </span>

                        <div className="text-xs sm:text-sm text-slate-200 leading-relaxed pt-0.5">
                          <MathRenderer content={p.premise} />
                        </div>
                      </div>

                      {/* Right Anchor Dot (Handle untuk Tarik Garis) */}
                      <div
                        ref={(el) => {
                          if (el) leftNodesRef.current.set(p.id, el);
                          else leftNodesRef.current.delete(p.id);
                        }}
                        onMouseDown={(e) => {
                          e.stopPropagation();
                          handleStartDrag(p.id, e.clientX, e.clientY);
                        }}
                        onTouchStart={(e) => {
                          e.stopPropagation();
                          if (e.touches.length > 0) {
                            handleStartDrag(p.id, e.touches[0].clientX, e.touches[0].clientY);
                          }
                        }}
                        className={`absolute right-[-10px] top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center cursor-crosshair z-20 transition-all ${
                          isConnected
                            ? `${color.bg} shadow-md shadow-${color.name.toLowerCase()}-900 scale-110 border-2 border-slate-950`
                            : isActive
                            ? 'bg-indigo-500 ring-4 ring-indigo-500/40 scale-125 border-2 border-white animate-pulse'
                            : 'bg-slate-700 hover:bg-indigo-500 hover:scale-125 border-2 border-slate-900'
                        }`}
                        title="Tarik garis dari titik ini ke jawaban kanan"
                      >
                        <div
                          className={`w-2 h-2 rounded-full ${
                            isConnected || isActive ? 'bg-white' : 'bg-slate-400'
                          }`}
                        />
                      </div>
                    </div>

                    {/* Footer Status on Left Card */}
                    <div className="mt-2.5 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[11px]">
                      {isConnected ? (
                        <div className="flex items-center gap-1.5 text-slate-300">
                          <span className={`w-2 h-2 rounded-full ${color.bg}`} />
                          <span className="truncate max-w-[160px]">
                            Terhubung ke:{' '}
                            <strong className={color.text}>
                              {matchedTarget ? matchedTarget.target.replace(/\$/g, '') : 'Jawaban'}
                            </strong>
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-500 italic">Belum dipasangkan</span>
                      )}

                      {!readOnly && isConnected && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDisconnect(p.id);
                          }}
                          className="text-[10px] text-rose-400 hover:text-rose-300 bg-rose-950/40 hover:bg-rose-900/50 px-2 py-0.5 rounded-md border border-rose-800/40 flex items-center gap-1 cursor-pointer transition"
                        >
                          <X className="w-3 h-3" />
                          Putuskan
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* COLUMN 2: TARGETS (KOLOM KANAN) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider pb-1 border-b border-slate-800">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                Kolom B: Pilihan Jawaban
              </span>
              <span className="text-[10px] text-slate-500">Target Sambungan</span>
            </div>

            <div className="space-y-3.5">
              {targets.map((t, index) => {
                // Check if this target is connected to any premise
                const connectedPremiseEntry = Object.entries(answers).find(
                  ([, targetId]) => targetId === t.id
                );
                const connectedPremiseId = connectedPremiseEntry?.[0];
                const connectedPremiseIndex = connectedPremiseId
                  ? premises.findIndex((p) => p.id === connectedPremiseId)
                  : -1;
                const isConnected = !!connectedPremiseId;
                const color =
                  connectedPremiseIndex >= 0
                    ? LINE_COLORS[connectedPremiseIndex % LINE_COLORS.length]
                    : LINE_COLORS[0];

                const isHoveredTarget = hoveredTargetId === t.id;
                const isDropTargetActive = (dragSourcePremiseId || activePremiseId) && !readOnly;

                // Letter label for target (A, B, C, D, etc.)
                const letter = String.fromCharCode(65 + index);

                return (
                  <div
                    key={t.id}
                    data-matching-target-id={t.id}
                    onClick={() => handleTargetClick(t.id)}
                    className={`relative rounded-2xl border p-3.5 sm:p-4 transition-all duration-200 cursor-pointer ${
                      isHoveredTarget
                        ? 'bg-amber-950/40 border-amber-400 ring-2 ring-amber-500/50 scale-[1.02] shadow-lg'
                        : isConnected
                        ? 'bg-slate-900/90 border-slate-700 hover:border-slate-600'
                        : isDropTargetActive
                        ? 'bg-slate-900/70 border-dashed border-amber-500/60 hover:bg-slate-800/60'
                        : 'bg-slate-900/50 border-slate-800/80 hover:bg-slate-800/40 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      {/* Left Anchor Dot on Target Card */}
                      <div
                        ref={(el) => {
                          if (el) rightNodesRef.current.set(t.id, el);
                          else rightNodesRef.current.delete(t.id);
                        }}
                        className={`absolute left-[-10px] top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center z-20 transition-all ${
                          isConnected
                            ? `${color.bg} shadow-md shadow-${color.name.toLowerCase()}-900 scale-110 border-2 border-slate-950`
                            : isHoveredTarget
                            ? 'bg-amber-400 ring-4 ring-amber-400/50 scale-125 border-2 border-white animate-pulse'
                            : isDropTargetActive
                            ? 'bg-amber-500/80 scale-110 border-2 border-slate-900 animate-pulse'
                            : 'bg-slate-700 border-2 border-slate-900'
                        }`}
                        title="Titik sambungan jawaban"
                      >
                        <div
                          className={`w-2 h-2 rounded-full ${
                            isConnected || isHoveredTarget ? 'bg-white' : 'bg-slate-400'
                          }`}
                        />
                      </div>

                      {/* Content & Tag */}
                      <div className="flex items-start gap-2.5 flex-1 pl-6">
                        <span className="w-6 h-6 rounded-xl font-mono font-bold text-xs flex items-center justify-center shrink-0 bg-slate-800 text-amber-300 border border-slate-700">
                          {letter}
                        </span>

                        <div className="text-xs sm:text-sm text-slate-200 leading-relaxed pt-0.5">
                          <MathRenderer content={t.target} />
                        </div>
                      </div>
                    </div>

                    {/* Footer Status on Right Card */}
                    <div className="mt-2.5 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[11px]">
                      {isConnected ? (
                        <div className="flex items-center gap-1.5 text-slate-300">
                          <span className={`w-2 h-2 rounded-full ${color.bg}`} />
                          <span>
                            Pasangan dari:{' '}
                            <strong className={color.text}>
                              Premis No. {connectedPremiseIndex + 1}
                            </strong>
                          </span>
                        </div>
                      ) : isDropTargetActive ? (
                        <span className="text-amber-400/90 font-medium">
                          Lepas / Klik di sini untuk menyambung
                        </span>
                      ) : (
                        <span className="text-slate-500 italic">Pilihan tersedia</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Visual Instruction Footer */}
      <div className="flex items-center justify-between flex-wrap gap-2 text-[11px] text-slate-400 px-2">
        <div className="flex items-center gap-2">
          <MoveHorizontal className="w-3.5 h-3.5 text-indigo-400" />
          <span>
            Setiap garis memiliki warna unik agar mudah dibedakan saat pemeriksaan kembali.
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Terhubung
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-700 inline-block" /> Belum
            Terhubung
          </span>
        </div>
      </div>
    </div>
  );
};
