import { Scene, Slide } from '../types/course';

export interface FlowNode {
  slideId: string;
  slide: Slide;
  x: number;
  y: number;
  width: number;
  height: number;
  col: number;
  row: number;
}

export interface FlowEdge {
  id: string;
  fromSlideId: string;
  toSlideId: string;
  kind: 'tree' | 'branch' | 'jump-back' | 'jump-lateral';
  label?: string;
  isBranch?: boolean;
}

export interface CrossSceneLink {
  id: string;
  fromSlideId: string;
  toSlideId: string;
  toSceneId: string;
  toSceneTitle: string;
  toSlideLabel: string;
  triggerCount: number;
  sourceNames: string[];
}

export interface SceneFlowLayout {
  scene: Scene;
  nodes: FlowNode[];
  edges: FlowEdge[];
  crossSceneLinks: CrossSceneLink[];
  width: number;
  height: number;
  canvasWidth: number;
  canvasHeight: number;
}

export function computeSceneFlowLayout(
  scene: Scene,
  allScenes: Scene[],
  allSlides: Slide[]
): SceneFlowLayout {
  const sceneSlides = allSlides.filter((s) => s.sceneId === scene.id);
  const sceneSlideIds = new Set(sceneSlides.map((s) => s.id));
  const cardW = 156;
  const cardH = 88;
  const labelH = 26;
  const gapX = 44;
  const gapY = 48;
  const padX = 28;
  const padY = 22;
  const cols = Math.min(4, Math.max(1, sceneSlides.length));

  const nodes: FlowNode[] = sceneSlides.map((slide, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    return {
      slideId: slide.id,
      slide,
      col,
      row,
      // Centered X coordinate matching StoryView's `left: node.x - node.width / 2`
      x: padX + cardW / 2 + col * (cardW + gapX),
      y: padY + row * (cardH + labelH + gapY),
      width: cardW,
      height: cardH,
    };
  });

  const edges: FlowEdge[] = [];
  const crossByTargetScene = new Map<string, CrossSceneLink>();

  for (let i = 0; i < sceneSlides.length; i++) {
    const s = sceneSlides[i];
    if (i < sceneSlides.length - 1) {
      edges.push({
        id: `seq-${s.id}-${sceneSlides[i + 1].id}`,
        fromSlideId: s.id,
        toSlideId: sceneSlides[i + 1].id,
        kind: 'tree',
        isBranch: false,
      });
    }
    for (const trg of s.triggers) {
      if (trg.action === 'jump-slide' && trg.targetId) {
        if (sceneSlideIds.has(trg.targetId)) {
          const targetIdx = sceneSlides.findIndex((sl) => sl.id === trg.targetId);
          const kind: FlowEdge['kind'] =
            targetIdx < i ? 'jump-back' : targetIdx === i + 1 ? 'jump-lateral' : 'branch';
          edges.push({
            id: `trg-${trg.id}`,
            fromSlideId: s.id,
            toSlideId: trg.targetId,
            kind,
            label: trg.description || 'Cabang',
            isBranch: true,
          });
        } else {
          const targetSlide = allSlides.find((sl) => sl.id === trg.targetId);
          const targetScene = allScenes.find((sc) => sc.id === targetSlide?.sceneId);
          if (targetSlide && targetScene) {
            const existing = crossByTargetScene.get(targetScene.id);
            if (existing) {
              existing.triggerCount++;
              if (!existing.sourceNames.includes(s.numberLabel)) {
                existing.sourceNames.push(s.numberLabel);
              }
            } else {
              crossByTargetScene.set(targetScene.id, {
                id: `cross-${trg.id}`,
                fromSlideId: s.id,
                toSlideId: targetSlide.id,
                toSceneId: targetScene.id,
                toSceneTitle: targetScene.title,
                toSlideLabel: targetSlide.numberLabel,
                triggerCount: 1,
                sourceNames: [s.numberLabel],
              });
            }
          }
        }
      } else if (trg.action === 'jump-scene' && trg.targetId) {
        const targetScene = allScenes.find((sc) => sc.id === trg.targetId);
        const firstSlide = allSlides.find((sl) => sl.sceneId === trg.targetId);
        if (targetScene && firstSlide) {
          const existing = crossByTargetScene.get(targetScene.id);
          if (existing) {
            existing.triggerCount++;
            if (!existing.sourceNames.includes(s.numberLabel)) {
              existing.sourceNames.push(s.numberLabel);
            }
          } else {
            crossByTargetScene.set(targetScene.id, {
              id: `cross-${trg.id}`,
              fromSlideId: s.id,
              toSlideId: firstSlide.id,
              toSceneId: targetScene.id,
              toSceneTitle: targetScene.title,
              toSlideLabel: firstSlide.numberLabel,
              triggerCount: 1,
              sourceNames: [s.numberLabel],
            });
          }
        }
      }
    }
  }

  const rows = Math.max(1, Math.ceil(sceneSlides.length / cols));
  const width = Math.max(240, padX * 2 + cols * cardW + Math.max(0, cols - 1) * gapX);
  const height = Math.max(
    160,
    padY * 2 + rows * (cardH + labelH) + Math.max(0, rows - 1) * gapY
  );
  return {
    scene,
    nodes,
    edges,
    crossSceneLinks: Array.from(crossByTargetScene.values()),
    width,
    height,
    canvasWidth: width,
    canvasHeight: height,
  };
}
