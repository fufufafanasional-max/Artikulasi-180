import React, { useMemo, useRef } from 'react';
import {
  Link2,
  Plus,
  Sparkles,
  Trash2,
  Variable,
  Zap,
  ExternalLink,
  FolderPlus,
} from 'lucide-react';
import { Scene, Slide } from '../types/course';
import {
  computeSceneFlowLayout,
  CrossSceneLink,
  FlowEdge,
  FlowNode,
} from '../utils/storyFlow';
import { sanitizeSafeImageSrc } from '../utils/courseLogic';
import { MiniQuizThumbnail } from './MiniQuizThumbnail';

interface StoryViewProps {
  scenes: Scene[];
  slides: Slide[];
  activeSlideId: string;
  onSelectSlide: (slideId: string) => void;
  onOpenSlide: (slideId: string) => void;
  onAddSlide: (sceneId: string) => void;
  onAddScene: () => void;
  onDeleteTrigger: (slideId: string, triggerId: string) => void;
  onOpenTriggerWizard: (slideId: string) => void;
  onOpenVariables: () => void;
  onOpenAiGenerator: () => void;
}

export const StoryView: React.FC<StoryViewProps> = ({
  scenes,
  slides,
  activeSlideId,
  onSelectSlide,
  onOpenSlide,
  onAddSlide,
  onAddScene,
  onDeleteTrigger,
  onOpenTriggerWizard,
  onOpenVariables,
  onOpenAiGenerator,
}) => {
  const sceneRefs = useRef<Record<string, HTMLElement | null>>({});

  const layouts = useMemo(
    () => scenes.map((scene) => computeSceneFlowLayout(scene, scenes, slides)),
    [scenes, slides]
  );

  const selectedSlide = useMemo(
    () => slides.find((s) => s.id === activeSlideId) ?? slides[0],
    [slides, activeSlideId]
  );

  const focusScene = (sceneId: string, targetSlideId?: string) => {
    if (targetSlideId) {
      onSelectSlide(targetSlideId);
    } else {
      const first = slides.find((s) => s.sceneId === sceneId);
      if (first) onSelectSlide(first.id);
    }
    sceneRefs.current[sceneId]?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center',
    });
  };

  return (
    <div className="flex-1 flex min-h-0 overflow-hidden bg-transparent studio-canvas-dots">
      {/* Main Storyline 360 Story View Flowchart Canvas */}
      <main className="flex-1 overflow-auto p-5">
        <div className="max-w-[1600px] mx-auto space-y-5">
          {/* Top Story View Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 glass-panel rounded-xl px-4 py-3">
            <div className="min-w-0">
              <h1 className="font-display font-bold text-base text-slate-900">
                Story View — Peta Alur & Percabangan Scene
              </h1>
              <p className="text-xs text-slate-600">
                Klik slide untuk melihat jalur cabang merah (kembali/lateral) & link antar scene · Klik dua kali untuk membuka Slide View.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onAddScene}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/85 hover:bg-white border border-white/90 shadow-2xs text-slate-800 text-xs font-semibold whitespace-nowrap transition-all"
              >
                <FolderPlus className="w-3.5 h-3.5 text-[#0284C7]" />
                <span>+ Scene Baru</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenTriggerWizard(selectedSlide.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-950 text-xs font-semibold whitespace-nowrap"
              >
                <Zap className="w-3.5 h-3.5 text-amber-600" />
                <span>Trigger Wizard</span>
              </button>
              <button
                type="button"
                onClick={onOpenVariables}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs font-semibold whitespace-nowrap"
              >
                <Variable className="w-3.5 h-3.5 text-[#0078B8]" />
                <span>Variabel {'{x}'}</span>
              </button>
              <button
                type="button"
                onClick={onOpenAiGenerator}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#0078B8] hover:bg-[#0369A1] text-white text-xs font-semibold whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Generate Scene AI</span>
              </button>
            </div>
          </div>

          {/* Horizontal Scene Grid (Authentic Storyline 360 Story View) */}
          <div className="flex flex-wrap items-start gap-6 pb-8">
            {layouts.map((layout, sceneIdx) => {
              const nodeMap = new Map<string, FlowNode>(
                layout.nodes.map((n) => [n.slideId, n])
              );
              const crossBySource = new Map<string, CrossSceneLink[]>();
              for (const link of layout.crossSceneLinks) {
                const list = crossBySource.get(link.fromSlideId) ?? [];
                list.push(link);
                crossBySource.set(link.fromSlideId, list);
              }

              const treeEdges = layout.edges.filter((e) => e.kind === 'tree');
              const jumpEdges = layout.edges.filter((e) => e.kind !== 'tree');

              return (
                <section
                  key={layout.scene.id}
                  ref={(el) => {
                    sceneRefs.current[layout.scene.id] = el;
                  }}
                  aria-label={`Scene ${sceneIdx + 1}: ${layout.scene.title}`}
                  className="bg-[#F6F8FA] border border-slate-300 rounded-lg shadow-xs overflow-hidden shrink-0"
                  style={{ minWidth: Math.max(240, layout.width) }}
                >
                  {/* Scene Header Bar */}
                  <div className="px-3.5 py-2.5 bg-white border-b border-slate-300 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-[#0078B8] text-white shrink-0">
                          Scene {sceneIdx + 1}
                        </span>
                        <h2 className="font-display font-semibold text-xs text-slate-900 truncate">
                          {layout.scene.title}
                        </h2>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {layout.nodes.length} slide
                        {layout.crossSceneLinks.length > 0
                          ? ` · ${layout.crossSceneLinks.reduce((a, c) => a + c.triggerCount, 0)} link ke scene lain`
                          : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAddSlide(layout.scene.id)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-700 shrink-0"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Slide</span>
                    </button>
                  </div>

                  {/* Interactive Top-Down Branching Flowchart */}
                  <div
                    className="relative select-none"
                    style={{ width: layout.width, height: layout.height + 24 }}
                  >
                    {/* SVG Connectors Layer (Orthogonal Gray Tree + Storyline Red Active Branch Arrows) */}
                    <svg
                      width={layout.width}
                      height={layout.height + 24}
                      className="absolute inset-0 pointer-events-none"
                    >
                      <defs>
                        <marker
                          id={`arrow-gray-${layout.scene.id}`}
                          markerWidth="8"
                          markerHeight="8"
                          refX="4"
                          refY="4"
                          orient="auto"
                        >
                          <path d="M0,1 L7,4 L0,7 Z" fill="#64748B" />
                        </marker>
                        <marker
                          id={`arrow-red-${layout.scene.id}`}
                          markerWidth="9"
                          markerHeight="9"
                          refX="4.5"
                          refY="4.5"
                          orient="auto"
                        >
                          <path d="M0,1 L8,4.5 L0,8 Z" fill="#C81E1E" />
                        </marker>
                      </defs>

                      {/* 1. Clean Horizontal & Row-Wrap Sequential Tree Connectors */}
                      {treeEdges.map((edge: FlowEdge) => {
                        const from = nodeMap.get(edge.fromSlideId);
                        const to = nodeMap.get(edge.toSlideId);
                        if (!from || !to) return null;

                        const sameRow = Math.abs(from.y - to.y) < 4;
                        const isRelated =
                          edge.fromSlideId === activeSlideId ||
                          edge.toSlideId === activeSlideId;

                        let pathD: string;
                        if (sameRow) {
                          const x1 = from.x + from.width / 2 + 2;
                          const y1 = from.y + from.height / 2;
                          const x2 = to.x - to.width / 2 - 6;
                          const y2 = to.y + to.height / 2;
                          pathD = `M ${x1} ${y1} L ${x2} ${y2}`;
                        } else {
                          const x1 = from.x;
                          const y1 = from.y + from.height + 24;
                          const x2 = to.x;
                          const y2 = to.y - 6;
                          const midY = y1 + (y2 - y1) * 0.5;
                          pathD = `M ${x1} ${y1} L ${x1} ${midY} L ${x2} ${midY} L ${x2} ${y2}`;
                        }

                        return (
                          <path
                            key={edge.id}
                            d={pathD}
                            fill="none"
                            stroke={isRelated ? '#0284C7' : '#94A3B8'}
                            strokeWidth={isRelated ? 2 : 1.5}
                            markerEnd={`url(#arrow-gray-${layout.scene.id})`}
                          />
                        );
                      })}

                      {/* 2. Dynamic Storyline Red Return / Lateral / Forward Jump Arrows */}
                      {jumpEdges.map((edge: FlowEdge) => {
                        const from = nodeMap.get(edge.fromSlideId);
                        const to = nodeMap.get(edge.toSlideId);
                        if (!from || !to) return null;

                        const isSelectedEdge =
                          edge.fromSlideId === activeSlideId ||
                          edge.toSlideId === activeSlideId;
                        const stroke = isSelectedEdge ? '#C81E1E' : '#B91C1C66';
                        const markerId = isSelectedEdge
                          ? `url(#arrow-red-${layout.scene.id})`
                          : `url(#arrow-gray-${layout.scene.id})`;

                        if (edge.kind === 'jump-back') {
                          // Authentic Storyline upward red return arrow with loop ring near source
                          const startX = from.x + (to.x >= from.x ? 16 : -16);
                          const startY = from.y + 4;
                          const endX = to.x + (from.x >= to.x ? 10 : -10);
                          const endY = to.y + to.height + 24;
                          const bendX = (startX + endX) / 2;

                          return (
                            <g key={edge.id}>
                              <path
                                d={`M ${startX} ${startY} L ${bendX} ${startY - 18} L ${bendX} ${endY + 6} L ${endX} ${endY + 6}`}
                                fill="none"
                                stroke={stroke}
                                strokeWidth={isSelectedEdge ? 2.2 : 1.4}
                                strokeDasharray={isSelectedEdge ? undefined : '4 3'}
                                markerEnd={markerId}
                              />
                              {isSelectedEdge && (
                                <circle
                                  cx={startX - 8}
                                  cy={startY - 6}
                                  r="11"
                                  fill="none"
                                  stroke="#C81E1E"
                                  strokeWidth="1.8"
                                />
                              )}
                            </g>
                          );
                        }

                        if (edge.kind === 'jump-lateral') {
                          const goingRight = to.x > from.x;
                          const startX = goingRight
                            ? from.x + from.width / 2 + 2
                            : from.x - from.width / 2 - 2;
                          const endX = goingRight
                            ? to.x - to.width / 2 - 6
                            : to.x + to.width / 2 + 6;
                          const midY = from.y + from.height / 2;
                          return (
                            <path
                              key={edge.id}
                              d={`M ${startX} ${midY} L ${endX} ${midY}`}
                              fill="none"
                              stroke={stroke}
                              strokeWidth={isSelectedEdge ? 2.2 : 1.4}
                              markerEnd={markerId}
                            />
                          );
                        }

                        // jump-forward shortcut (curved)
                        const x1 = from.x + from.width / 2;
                        const y1 = from.y + from.height / 2;
                        const x2 = to.x + to.width / 2 + 6;
                        const y2 = to.y + to.height / 2;
                        const ctrlX = Math.max(x1, x2) + 34;
                        return (
                          <path
                            key={edge.id}
                            d={`M ${x1} ${y1} Q ${ctrlX} ${(y1 + y2) / 2} ${x2} ${y2}`}
                            fill="none"
                            stroke={stroke}
                            strokeWidth={isSelectedEdge ? 2 : 1.4}
                            strokeDasharray="4 3"
                            markerEnd={markerId}
                          />
                        );
                      })}
                    </svg>

                    {/* Slide Thumbnail Nodes */}
                    {layout.nodes.map((node) => {
                      const isSelected = node.slideId === activeSlideId;
                      const baseElements = node.slide.layers[0]?.elements ?? [];
                      const heroImg = baseElements.find((e) => e.type === 'image');
                      const safeImg = sanitizeSafeImageSrc(heroImg?.src);
                      const crossLinks = crossBySource.get(node.slideId) ?? [];
                      const isDarkBg =
                        node.slide.backgroundColor.includes('#0F172A') ||
                        node.slide.backgroundColor.includes('#1E293B') ||
                        node.slide.backgroundColor.includes('#0B1120') ||
                        node.slide.backgroundColor.includes('15,23,42');

                      return (
                        <div
                          key={node.slideId}
                          style={{
                            left: node.x - node.width / 2,
                            top: node.y,
                            width: node.width,
                          }}
                          className="absolute flex flex-col items-center"
                        >
                          {/* 16:9 Slide Thumbnail Card */}
                          <button
                            type="button"
                            data-testid={`story-node-${node.slideId}`}
                            onClick={() => onSelectSlide(node.slideId)}
                            onDoubleClick={() => onOpenSlide(node.slideId)}
                            title={`${node.slide.numberLabel} ${node.slide.title} (Klik 2x untuk edit kanvas)`}
                            style={{
                              width: node.width,
                              height: node.height,
                              background: node.slide.backgroundColor || '#FFFFFF',
                            }}
                            className={`relative rounded-[3px] overflow-hidden transition-all shadow-xs ${
                              isSelected
                                ? 'ring-[3px] ring-[#0078B8] border border-white shadow-md scale-[1.02]'
                                : 'border border-slate-400/80 hover:border-[#0078B8]'
                            }`}
                          >
                            {safeImg ? (
                              <div className="w-full h-full flex items-center gap-1 p-1.5">
                                <div className="flex-1 text-left min-w-0">
                                  <div
                                    className="text-[8px] font-bold leading-tight line-clamp-3"
                                    style={{ color: isDarkBg ? '#F8FAFC' : '#0F172A' }}
                                  >
                                    {node.slide.title}
                                  </div>
                                </div>
                                <img
                                  src={safeImg}
                                  alt=""
                                  referrerPolicy="no-referrer"
                                  className="w-14 h-12 object-cover rounded-[2px] shrink-0"
                                />
                              </div>
                            ) : node.slide.quiz ? (
                              <MiniQuizThumbnail quiz={node.slide.quiz} compact />
                            ) : (
                              <div className="w-full h-full p-2 flex flex-col justify-between text-left">
                                <span
                                  className="text-[9px] font-bold leading-tight line-clamp-2"
                                  style={{ color: isDarkBg ? '#F8FAFC' : '#0F172A' }}
                                >
                                  {node.slide.title}
                                </span>
                                <div className="flex items-center gap-1">
                                  {baseElements.slice(0, 4).map((el) => (
                                    <span
                                      key={el.id}
                                      className="h-1.5 flex-1 rounded-xs opacity-75"
                                      style={{
                                        backgroundColor:
                                          el.bgColor ||
                                          (isDarkBg ? '#38BDF8' : '#0078B8'),
                                      }}
                                    />
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Trigger Counter Micro-badge */}
                            {node.slide.triggers.length > 0 && (
                              <span className="absolute top-1 right-1 px-1 py-0.2 rounded bg-slate-900/75 text-white text-[8px] font-mono">
                                ⚡{node.slide.triggers.length}
                              </span>
                            )}
                          </button>

                          {/* Authentic Storyline Slide Label Below Thumbnail */}
                          <div className="mt-1 text-[11px] text-slate-800 font-medium truncate max-w-full text-center leading-tight">
                            <span className="font-mono font-bold text-slate-700 mr-1">
                              {node.slide.numberLabel}
                            </span>
                            <span>{node.slide.title}</span>
                          </div>

                          {/* Authentic Storyline Blue Cross-Scene Link Badge (Matches Screenshot Bottom-Right Emblem!) */}
                          {crossLinks.length > 0 && (
                            <div className="mt-1.5 flex flex-col items-center gap-1">
                              {crossLinks.map((link) => {
                                const targetSceneIndex =
                                  scenes.findIndex((s) => s.id === link.toSceneId) + 1;
                                return (
                                  <button
                                    key={link.id}
                                    type="button"
                                    data-testid={`cross-scene-badge-${link.fromSlideId}-${link.toSceneId}`}
                                    onClick={() => focusScene(link.toSceneId, link.toSlideId)}
                                    title={`Klik untuk melompat ke Scene ${targetSceneIndex} (${link.sourceNames.join(', ')})`}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#0078B8] hover:bg-[#0369A1] text-white text-[10px] font-semibold shadow-xs transition-colors"
                                  >
                                    <Link2 className="w-3 h-3 shrink-0" />
                                    <span>
                                      → Scene {targetSceneIndex}
                                      {link.triggerCount > 1 ? ` (${link.triggerCount})` : ''}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </main>

      {/* Docked Right Triggers & Slide Inspector inside Story View (Authentic Storyline 360) */}
      {selectedSlide && (
        <aside
          aria-label="Panel Trigger Story View"
          className="hidden lg:flex w-76 bg-[#F8FAFC] border-l border-slate-300 flex-col shrink-0 min-h-0"
        >
          <div className="p-3 bg-white border-b border-slate-200 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] font-mono font-bold text-[#0078B8]">
                Slide {selectedSlide.numberLabel}
              </div>
              <div className="text-xs font-display font-bold text-slate-900 truncate">
                {selectedSlide.title}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onOpenSlide(selectedSlide.id)}
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-[#0078B8] hover:bg-[#0369A1] text-white text-[11px] font-semibold shrink-0"
            >
              <ExternalLink className="w-3 h-3" />
              <span>Edit Slide</span>
            </button>
          </div>

          <div className="p-3 flex-1 overflow-y-auto space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-display font-bold text-slate-800">
                <Zap className="w-3.5 h-3.5 text-amber-600" />
                <span>Triggers ({selectedSlide.triggers.length})</span>
              </div>
              <button
                type="button"
                onClick={() => onOpenTriggerWizard(selectedSlide.id)}
                className="flex items-center gap-1 px-2 py-1 rounded bg-sky-50 hover:bg-sky-100 text-[#0078B8] text-[11px] font-semibold"
              >
                <Plus className="w-3 h-3" />
                <span>Wizard</span>
              </button>
            </div>

            {selectedSlide.triggers.length === 0 ? (
              <p className="text-xs text-slate-500 bg-white border border-slate-200 rounded p-3 leading-relaxed">
                Belum ada trigger pada slide ini. Klik <strong>+ Wizard</strong> untuk mengarahkan tombol ke slide lain atau melompat ke Scene lain (misal 2 tombol menuju Scene 6).
              </p>
            ) : (
              <div className="space-y-1.5">
                {selectedSlide.triggers.map((trg) => (
                  <div
                    key={trg.id}
                    className="p-2.5 rounded bg-white border border-slate-200 flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <span
                        className={`inline-block text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded mb-1 ${
                          trg.action === 'jump-scene'
                            ? 'bg-sky-100 text-[#0078B8]'
                            : trg.action === 'jump-slide'
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {trg.action}
                      </span>
                      <p className="text-[11px] text-slate-700 leading-snug">
                        {trg.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteTrigger(selectedSlide.id, trg.id)}
                      aria-label={`Hapus trigger ${trg.description}`}
                      className="text-slate-400 hover:text-red-600 p-0.5 shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Quick Legend matching Storyline 360 Story View */}
            <div className="pt-3 border-t border-slate-200 space-y-1.5 text-[11px] text-slate-600">
              <div className="font-semibold text-slate-800">Legenda Alur Storyline</div>
              <div className="flex items-center gap-2">
                <span className="w-4 h-0.5 bg-slate-500 inline-block" />
                <span>Cabang turun berurutan (Tree)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-4 h-0.5 bg-[#C81E1E] inline-block" />
                <span>Lompat balik / lateral (slide aktif)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-1.5 py-0.5 rounded-full bg-[#0078B8] text-white text-[9px] font-bold">
                  🔗 Scene
                </span>
                <span>Lompat lintas Scene (1 atau banyak tombol)</span>
              </div>
            </div>
          </div>
        </aside>
      )}
    </div>
  );
};
