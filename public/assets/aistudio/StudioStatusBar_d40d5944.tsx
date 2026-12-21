import React from 'react';
import {
  GitBranch,
  LayoutTemplate,
  SlidersHorizontal,
  BarChart3,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Keyboard,
} from 'lucide-react';
import { WorkspaceMode } from './RibbonHeader';
import { CourseReadingStats } from '../utils/courseUtilities';

interface StudioStatusBarProps {
  currentSlideIndex: number;
  totalSlides: number;
  slideNumberLabel: string;
  activeLayerName: string;
  readingStats?: CourseReadingStats;
  onOpenShortcutsHelp?: () => void;
  workspaceMode: WorkspaceMode;
  onChangeWorkspaceMode: (mode: WorkspaceMode) => void;
  effectiveScale: number;
  zoomOverride: number | null;
  onChangeZoom: (zoom: number | null) => void;
  isWideCanvasMode?: boolean;
  onToggleWideCanvasMode?: () => void;
}

export const StudioStatusBar: React.FC<StudioStatusBarProps> = ({
  currentSlideIndex,
  totalSlides,
  slideNumberLabel,
  activeLayerName,
  readingStats,
  onOpenShortcutsHelp,
  workspaceMode,
  onChangeWorkspaceMode,
  effectiveScale,
  zoomOverride,
  onChangeZoom,
  isWideCanvasMode = false,
  onToggleWideCanvasMode,
}) => {
  const pct = Math.round(effectiveScale * 100);

  return (
    <footer
      aria-label="Status Bar Storyline 360"
      className="h-7 px-3 bg-[#252A30] text-slate-300 border-t border-black/40 flex items-center justify-between gap-3 text-[11px] select-none shrink-0"
    >
      {/* Left: Slide Counter, Dimensions, Layer & Reading Time Stats */}
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="font-mono text-slate-200 whitespace-nowrap">
          Slide {currentSlideIndex + 1} of {totalSlides} ({slideNumberLabel})
        </span>
        <span className="hidden sm:inline text-slate-600" aria-hidden="true">
          |
        </span>
        <span className="hidden sm:inline text-slate-400 truncate">
          Layer: {activeLayerName}
        </span>
        <span className="hidden md:inline text-slate-600" aria-hidden="true">
          |
        </span>
        <span className="hidden md:inline font-mono text-slate-400 whitespace-nowrap">
          960 × 540 (16:9)
        </span>
        {readingStats && (
          <>
            <span className="hidden lg:inline text-slate-600" aria-hidden="true">
              |
            </span>
            <span
              title={`Estimasi durasi belajar ~${readingStats.estimatedMinutes} menit dari ${readingStats.totalWords} kata dan ${readingStats.quizCount} kuis`}
              className="hidden lg:inline font-mono text-sky-300/90 whitespace-nowrap"
            >
              ~{readingStats.estimatedMinutes} mnt · {readingStats.totalWords} kata
            </span>
          </>
        )}
      </div>

      {/* Right: Storyline View Icons + Shortcuts Help + Zoom Slider */}
      <div className="flex items-center gap-2.5 shrink-0">
        {onOpenShortcutsHelp && (
          <button
            type="button"
            onClick={onOpenShortcutsHelp}
            title="Panduan Pintasan Keyboard (?)"
            aria-label="Panduan Pintasan Keyboard"
            className="hidden md:flex items-center gap-1 px-1.5 py-0.5 rounded-xs bg-[#1B1F24] hover:bg-slate-700 border border-slate-700/80 text-slate-300 hover:text-white text-[10px]"
          >
            <Keyboard className="w-3 h-3 text-sky-400" />
            <span>Shortcut (?)</span>
          </button>
        )}
        <div className="hidden sm:flex items-center gap-0.5 bg-[#1B1F24] p-0.5 rounded border border-slate-700/70">
          <button
            type="button"
            onClick={() => onChangeWorkspaceMode('story')}
            title="Story View"
            aria-label="Status bar: Story View"
            className={`p-1 rounded-xs transition-colors ${
              workspaceMode === 'story'
                ? 'bg-[#0078B8] text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <GitBranch className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => onChangeWorkspaceMode('slide')}
            title="Slide View"
            aria-label="Status bar: Slide View"
            className={`p-1 rounded-xs transition-colors ${
              workspaceMode === 'slide'
                ? 'bg-[#0078B8] text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <LayoutTemplate className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => onChangeWorkspaceMode('quiz-form')}
            title="Quiz Form View"
            aria-label="Status bar: Quiz Form View"
            className={`p-1 rounded-xs transition-colors ${
              workspaceMode === 'quiz-form'
                ? 'bg-[#0078B8] text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <SlidersHorizontal className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => onChangeWorkspaceMode('analytics')}
            title="Analitik Real-Time"
            aria-label="Status bar: Analitik Real-Time"
            className={`p-1 rounded-xs transition-colors ${
              workspaceMode === 'analytics'
                ? 'bg-[#0078B8] text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <BarChart3 className="w-3 h-3" />
          </button>
        </div>

        {/* Zoom Controls */}
        <div className="flex items-center gap-1.5">
          {onToggleWideCanvasMode && workspaceMode === 'slide' && (
            <button
              type="button"
              onClick={onToggleWideCanvasMode}
              title="Toggle Mode Layar Luas (sembunyikan panel samping & perkecil timeline — Ctrl+\)"
              aria-label="Toggle Mode Layar Luas"
              className={`px-2 py-0.5 rounded-xs text-[10px] font-semibold flex items-center gap-1 transition-colors ${
                isWideCanvasMode
                  ? 'bg-[#0078B8] text-white'
                  : 'bg-[#1B1F24] border border-slate-700/80 text-sky-300 hover:text-white hover:bg-slate-700'
              }`}
            >
              <Maximize2 className="w-2.5 h-2.5" />
              <span>{isWideCanvasMode ? 'Normal' : 'Layar Luas'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onChangeZoom(null)}
            title="Fit Slide to Window (Ctrl+0)"
            aria-label="Fit Slide to Window"
            className={`px-1.5 py-0.5 rounded-xs text-[10px] font-medium flex items-center gap-1 ${
              zoomOverride === null
                ? 'bg-slate-700 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-700/70'
            }`}
          >
            <Maximize2 className="w-2.5 h-2.5" />
            <span className="hidden sm:inline">Fit</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeZoom(1)}
            title="Ukuran Asli 100%"
            aria-label="Zoom 100 persen"
            className={`hidden md:inline-flex px-1.5 py-0.5 rounded-xs text-[10px] font-mono ${
              zoomOverride === 1
                ? 'bg-slate-700 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-700/70'
            }`}
          >
            100%
          </button>

          <button
            type="button"
            onClick={() => onChangeZoom(Math.max(0.4, Number((effectiveScale - 0.1).toFixed(2))))}
            aria-label="Perkecil zoom kanvas"
            className="p-0.5 text-slate-400 hover:text-white"
          >
            <ZoomOut className="w-3 h-3" />
          </button>

          <input
            type="range"
            aria-label="Slider zoom kanvas"
            min={40}
            max={200}
            step={5}
            value={Math.max(40, Math.min(200, pct))}
            onChange={(e) => onChangeZoom(Number(e.target.value) / 100)}
            className="w-16 sm:w-20 accent-[#0094D4] h-1 cursor-pointer"
          />

          <button
            type="button"
            onClick={() => onChangeZoom(Math.min(2.0, Number((effectiveScale + 0.1).toFixed(2))))}
            aria-label="Perbesar zoom kanvas"
            className="p-0.5 text-slate-400 hover:text-white"
          >
            <ZoomIn className="w-3 h-3" />
          </button>

          <span className="font-mono text-[10px] text-slate-200 w-9 text-right tabular-nums">
            {pct}%
          </span>
        </div>
      </div>
    </footer>
  );
};
