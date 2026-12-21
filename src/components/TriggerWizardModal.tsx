import React, { useMemo, useState } from 'react';
import { X, Zap, Plus, Trash2, Check, Play, AudioLines } from 'lucide-react';
import {
  ElementStateName,
  Scene,
  Slide,
  SlideTrigger,
  TriggerAction,
  TriggerCondition,
  TriggerEvent,
} from '../types/course';
import {
  SOUND_EFFECT_CATALOG,
  getSoundEffectMeta,
  playSoundEffect,
  resolveSoundEffectId,
} from '../utils/soundEffects';

interface TriggerWizardModalProps {
  slide: Slide;
  allScenes: Scene[];
  allSlides: Slide[];
  variables: Record<string, string | number | boolean>;
  defaultSourceElementId?: string | null;
  defaultAction?: TriggerAction;
  defaultSfxId?: string | null;
  editingTrigger?: SlideTrigger | null;
  onAddTrigger: (trigger: Omit<SlideTrigger, 'id'>) => void;
  onUpdateTrigger?: (triggerId: string, trigger: Omit<SlideTrigger, 'id'>) => void;
  onClose: () => void;
}

const ACTION_OPTIONS: { id: TriggerAction; label: string; group: string }[] = [
  { id: 'jump-slide', label: 'Jump to slide', group: 'Navigasi & Percabangan' },
  { id: 'jump-scene', label: 'Jump to scene (Lompat ke Scene Lain)', group: 'Navigasi & Percabangan' },
  { id: 'next-slide', label: 'Jump to next slide', group: 'Navigasi & Percabangan' },
  { id: 'prev-slide', label: 'Jump to previous slide', group: 'Navigasi & Percabangan' },
  { id: 'show-layer', label: 'Show layer', group: 'Interaksi Layer & State' },
  { id: 'hide-layer', label: 'Hide layer', group: 'Interaksi Layer & State' },
  { id: 'change-state', label: 'Change state of object', group: 'Interaksi Layer & State' },
  { id: 'play-sfx', label: 'Putar Sound Effect (SFX)', group: 'Audio & Sound Effect' },
  { id: 'set-variable', label: 'Adjust variable', group: 'Variabel & LMS' },
  { id: 'complete-course', label: 'Complete course (SCORM / xAPI)', group: 'Variabel & LMS' },
];

const EVENT_OPTIONS: { id: TriggerEvent; label: string }[] = [
  { id: 'click', label: 'User clicks' },
  { id: 'timeline-start', label: 'Timeline starts' },
  { id: 'timeline-end', label: 'Timeline ends' },
  { id: 'variable-change', label: 'Variable changes (Slider / Input)' },
  { id: 'quiz-submit', label: 'Quiz submitted' },
];

const STATE_OPTIONS: { id: ElementStateName; label: string }[] = [
  { id: 'normal', label: 'Normal' },
  { id: 'hover', label: 'Hover' },
  { id: 'selected', label: 'Selected' },
  { id: 'visited', label: 'Visited' },
  { id: 'hidden', label: 'Hidden (Sembunyikan)' },
  { id: 'disabled', label: 'Disabled (Nonaktifkan)' },
];

const COND_OPERATORS: { id: TriggerCondition['operator']; label: string }[] = [
  { id: 'eq', label: '== sama dengan' },
  { id: 'neq', label: '!= tidak sama dengan' },
  { id: 'gt', label: '> lebih besar dari' },
  { id: 'gte', label: '>= minimal' },
  { id: 'lt', label: '< lebih kecil dari' },
  { id: 'lte', label: '<= maksimal' },
];

export const TriggerWizardModal: React.FC<TriggerWizardModalProps> = ({
  slide,
  allScenes,
  allSlides,
  variables,
  defaultSourceElementId,
  defaultAction,
  defaultSfxId,
  editingTrigger,
  onAddTrigger,
  onUpdateTrigger,
  onClose,
}) => {
  const isEditing = Boolean(editingTrigger);
  const allElementsWithLayer = useMemo(
    () =>
      slide.layers.flatMap((l) =>
        l.elements.map((el) => ({
          el,
          layerName: l.kind === 'base' ? 'Base Layer' : l.name,
        }))
      ),
    [slide.layers]
  );
  const allElements = useMemo(
    () => allElementsWithLayer.map((item) => item.el),
    [allElementsWithLayer]
  );
  const variableNames = useMemo(() => Object.keys(variables), [variables]);

  const [action, setAction] = useState<TriggerAction>(
    editingTrigger?.action || defaultAction || 'jump-scene'
  );
  const [event, setEvent] = useState<TriggerEvent>(editingTrigger?.event || 'click');
  const [sourceElementId, setSourceElementId] = useState<string>(
    editingTrigger?.sourceElementId ||
      defaultSourceElementId ||
      allElements.find((e) => e.type === 'button' || e.type === 'hotspot')?.id ||
      allElements[0]?.id ||
      'slide'
  );
  const [targetSfxId, setTargetSfxId] = useState<string>(
    resolveSoundEffectId(
      (editingTrigger?.action === 'play-sfx' ? editingTrigger.targetId || editingTrigger.sfxId : undefined) ||
        defaultSfxId ||
        undefined
    ) || SOUND_EFFECT_CATALOG[0].id
  );
  const [companionSfxId, setCompanionSfxId] = useState<string>(
    editingTrigger?.action !== 'play-sfx' && editingTrigger?.sfxId
      ? resolveSoundEffectId(editingTrigger.sfxId) || ''
      : ''
  );
  const [sfxVolume, setSfxVolume] = useState<number>(editingTrigger?.sfxVolume ?? 0.8);

  // Target states depending on action
  const [targetSlideId, setTargetSlideId] = useState<string>(
    (editingTrigger?.action === 'jump-slide' && editingTrigger.targetId) ||
      allSlides.find((s) => s.id !== slide.id)?.id ||
      allSlides[0]?.id ||
      ''
  );
  const [targetSceneId, setTargetSceneId] = useState<string>(
    (editingTrigger?.action === 'jump-scene' && editingTrigger.targetId) ||
      allScenes.find((sc) => sc.id !== slide.sceneId)?.id ||
      allScenes[0]?.id ||
      ''
  );
  const [targetLayerId, setTargetLayerId] = useState<string>(
    ((editingTrigger?.action === 'show-layer' || editingTrigger?.action === 'hide-layer') &&
      editingTrigger.targetId) ||
      slide.layers.find((l) => l.kind !== 'base')?.id ||
      slide.layers[0]?.id ||
      ''
  );
  const [targetElementId, setTargetElementId] = useState<string>(
    (editingTrigger?.action === 'change-state' && editingTrigger.targetId) ||
      allElements[0]?.id ||
      ''
  );
  const [targetState, setTargetState] = useState<ElementStateName>(
    editingTrigger?.targetState || 'visited'
  );

  const [targetVarName, setTargetVarName] = useState<string>(
    (editingTrigger?.action === 'set-variable' && editingTrigger.targetId) ||
      variableNames[0] ||
      'namaPeserta'
  );
  const [variableOp, setVariableOp] = useState<'set' | 'add' | 'subtract' | 'toggle'>(
    editingTrigger?.variableOp || 'set'
  );
  const [variableValue, setVariableValue] = useState<string>(
    editingTrigger?.value !== undefined ? String(editingTrigger.value) : '10'
  );

  // Optional Condition (If variable == value)
  const [useCondition, setUseCondition] = useState(Boolean(editingTrigger?.condition));
  const [condVar, setCondVar] = useState<string>(
    editingTrigger?.condition?.variableName || variableNames[0] || 'tingkatRisiko'
  );
  const [condOp, setCondOp] = useState<TriggerCondition['operator']>(
    editingTrigger?.condition?.operator || 'gte'
  );
  const [condVal, setCondVal] = useState<string>(
    editingTrigger?.condition?.value !== undefined
      ? String(editingTrigger.condition.value)
      : '50'
  );

  const sourceName =
    sourceElementId === 'slide'
      ? `Slide ${slide.numberLabel}`
      : allElements.find((e) => e.id === sourceElementId)?.name || 'Objek';

  const generatedDescription = useMemo(() => {
    let main = '';
    if (action === 'jump-slide') {
      const target = allSlides.find((s) => s.id === targetSlideId);
      main = `Jump to slide ${target ? `${target.numberLabel} ${target.title}` : ''}`;
    } else if (action === 'jump-scene') {
      const sc = allScenes.find((s) => s.id === targetSceneId);
      main = `Jump to scene ${sc?.title ?? ''}`;
    } else if (action === 'next-slide') {
      main = 'Jump to next slide';
    } else if (action === 'prev-slide') {
      main = 'Jump to previous slide';
    } else if (action === 'show-layer') {
      const ly = slide.layers.find((l) => l.id === targetLayerId);
      main = `Show layer ${ly?.name ?? ''}`;
    } else if (action === 'hide-layer') {
      const ly = slide.layers.find((l) => l.id === targetLayerId);
      main = `Hide layer ${ly?.name ?? ''}`;
    } else if (action === 'change-state') {
      const el = allElements.find((e) => e.id === targetElementId);
      main = `Change state of ${el?.name ?? 'Objek'} to ${targetState}`;
    } else if (action === 'set-variable') {
      main =
        variableOp === 'toggle'
          ? `Toggle variable ${targetVarName}`
          : `${variableOp === 'set' ? 'Set' : variableOp === 'add' ? 'Add' : 'Subtract'} ${targetVarName} (${variableValue})`;
    } else if (action === 'play-sfx') {
      const sfx = getSoundEffectMeta(targetSfxId);
      main = `Putar SFX "${sfx?.name ?? targetSfxId}"`;
    } else if (action === 'complete-course') {
      main = 'Complete course (SCORM/xAPI)';
    }

    const companionMeta =
      action !== 'play-sfx' && companionSfxId ? getSoundEffectMeta(companionSfxId) : undefined;
    const companionSuffix = companionMeta ? ` + SFX "${companionMeta.label}"` : '';

    const whenLabel =
      EVENT_OPTIONS.find((e) => e.id === event)?.label.toLowerCase() ?? event;
    const condSuffix =
      useCondition && condVar
        ? ` if ${condVar} ${condOp} ${condVal}`
        : '';

    return `${main}${companionSuffix} when ${whenLabel} ${sourceName}${condSuffix}`;
  }, [
    action,
    allElements,
    allScenes,
    allSlides,
    companionSfxId,
    condOp,
    condVal,
    condVar,
    event,
    slide.layers,
    sourceName,
    targetElementId,
    targetLayerId,
    targetSceneId,
    targetSfxId,
    targetSlideId,
    targetState,
    targetVarName,
    useCondition,
    variableOp,
    variableValue,
  ]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let targetId: string | undefined;
    if (action === 'jump-slide') targetId = targetSlideId;
    else if (action === 'jump-scene') targetId = targetSceneId;
    else if (action === 'show-layer' || action === 'hide-layer') targetId = targetLayerId;
    else if (action === 'change-state') targetId = targetElementId;
    else if (action === 'set-variable') targetId = targetVarName;
    else if (action === 'play-sfx') targetId = targetSfxId;

    const trigger: Omit<SlideTrigger, 'id'> = {
      sourceElementId,
      event,
      action,
      targetId,
      ...(action === 'change-state' ? { targetState } : {}),
      ...(action === 'set-variable' ? { variableOp, value: variableValue } : {}),
      ...(action === 'play-sfx'
        ? { sfxId: targetSfxId, sfxVolume }
        : companionSfxId
        ? { sfxId: companionSfxId, sfxVolume }
        : {}),
      ...(useCondition && condVar
        ? {
            condition: {
              variableName: condVar,
              operator: condOp,
              value: condVal,
            },
          }
        : {}),
      description: generatedDescription,
    };

    if (editingTrigger && onUpdateTrigger) {
      onUpdateTrigger(editingTrigger.id, trigger);
    } else {
      onAddTrigger(trigger);
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'Edit Aksi / Trigger' : 'Trigger Wizard Storyline 360'}
      className="fixed inset-0 z-50 glass-modal-backdrop flex items-center justify-center p-4"
    >
      <div className="w-full max-w-lg glass-modal-card rounded-2xl overflow-hidden">
        {/* Classic Storyline 360 Dialog Header */}
        <div className="px-4 py-3 glass-modal-header text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" />
            <h2 className="font-display font-bold text-sm">
              {isEditing ? 'Edit Aksi / Trigger' : 'Trigger Wizard'} — Slide {slide.numberLabel}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Trigger Wizard"
            className="p-1 rounded text-slate-300 hover:text-white hover:bg-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-3.5 text-xs">
          {/* Action */}
          <div className="grid grid-cols-3 items-center gap-3">
            <label className="font-semibold text-slate-700">Action:</label>
            <select
              value={action}
              onChange={(e) => setAction(e.target.value as TriggerAction)}
              className="col-span-2 px-2.5 py-1.5 rounded border border-slate-300 bg-white text-slate-900 font-medium focus:outline-none focus:border-[#0078B8]"
            >
              {['Navigasi & Percabangan', 'Interaksi Layer & State', 'Audio & Sound Effect', 'Variabel & LMS'].map(
                (group) => (
                  <optgroup key={group} label={group}>
                    {ACTION_OPTIONS.filter((o) => o.group === group).map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </optgroup>
                )
              )}
            </select>
          </div>

          {/* Dynamic Target Picker */}
          {action === 'jump-scene' && (
            <div className="grid grid-cols-3 items-center gap-3">
              <label className="font-semibold text-slate-700">Scene Tujuan:</label>
              <select
                value={targetSceneId}
                onChange={(e) => setTargetSceneId(e.target.value)}
                className="col-span-2 px-2.5 py-1.5 rounded border border-slate-300 bg-white text-slate-900"
              >
                {allScenes.map((sc, i) => (
                  <option key={sc.id} value={sc.id}>
                    Scene {i + 1}: {sc.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          {action === 'jump-slide' && (
            <div className="grid grid-cols-3 items-center gap-3">
              <label className="font-semibold text-slate-700">Slide Tujuan:</label>
              <select
                value={targetSlideId}
                onChange={(e) => setTargetSlideId(e.target.value)}
                className="col-span-2 px-2.5 py-1.5 rounded border border-slate-300 bg-white text-slate-900"
              >
                {allSlides.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.numberLabel} — {s.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          {(action === 'show-layer' || action === 'hide-layer') && (
            <div className="grid grid-cols-3 items-center gap-3">
              <label className="font-semibold text-slate-700">Layer:</label>
              <select
                value={targetLayerId}
                onChange={(e) => setTargetLayerId(e.target.value)}
                className="col-span-2 px-2.5 py-1.5 rounded border border-slate-300 bg-white text-slate-900"
              >
                {slide.layers.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {action === 'change-state' && (
            <>
              <div className="grid grid-cols-3 items-center gap-3">
                <label className="font-semibold text-slate-700">On Object:</label>
                <select
                  value={targetElementId}
                  onChange={(e) => setTargetElementId(e.target.value)}
                  className="col-span-2 px-2.5 py-1.5 rounded border border-slate-300 bg-white text-slate-900"
                >
                  {allElementsWithLayer.map(({ el, layerName }) => (
                    <option key={el.id} value={el.id}>
                      {el.name} [{layerName}]
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-3 items-center gap-3">
                <label className="font-semibold text-slate-700">To State:</label>
                <select
                  value={targetState}
                  onChange={(e) => setTargetState(e.target.value as ElementStateName)}
                  className="col-span-2 px-2.5 py-1.5 rounded border border-slate-300 bg-white text-slate-900"
                >
                  {STATE_OPTIONS.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.label}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          {action === 'set-variable' && (
            <>
              <div className="grid grid-cols-3 items-center gap-3">
                <label className="font-semibold text-slate-700">Variable:</label>
                <select
                  value={targetVarName}
                  onChange={(e) => setTargetVarName(e.target.value)}
                  className="col-span-2 px-2.5 py-1.5 rounded border border-slate-300 bg-white text-slate-900 font-mono"
                >
                  {variableNames.map((v) => (
                    <option key={v} value={v}>
                      {v} (saat ini: {String(variables[v])})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-3 items-center gap-3">
                <label className="font-semibold text-slate-700">Operator & Nilai:</label>
                <div className="col-span-2 flex items-center gap-2">
                  <select
                    value={variableOp}
                    onChange={(e) =>
                      setVariableOp(e.target.value as 'set' | 'add' | 'subtract' | 'toggle')
                    }
                    className="px-2 py-1.5 rounded border border-slate-300 bg-white text-slate-900"
                  >
                    <option value="set">Set (=)</option>
                    <option value="add">Add (+)</option>
                    <option value="subtract">Subtract (-)</option>
                    <option value="toggle">Toggle (T/F)</option>
                  </select>
                  {variableOp !== 'toggle' && (
                    <input
                      type="text"
                      value={variableValue}
                      onChange={(e) => setVariableValue(e.target.value)}
                      placeholder="Nilai baru..."
                      className="flex-1 px-2.5 py-1.5 rounded border border-slate-300 bg-white"
                    />
                  )}
                </div>
              </div>
            </>
          )}

          {action === 'play-sfx' && (
            <>
              <div className="grid grid-cols-3 items-center gap-3">
                <label className="font-semibold text-slate-700">Sound Effect:</label>
                <div className="col-span-2 flex items-center gap-1.5">
                  <select
                    data-testid="trigger-sfx-select"
                    value={targetSfxId}
                    onChange={(e) => {
                      setTargetSfxId(e.target.value);
                      playSoundEffect(e.target.value, sfxVolume);
                    }}
                    className="flex-1 px-2.5 py-1.5 rounded border border-violet-300 bg-white text-slate-900 font-medium"
                  >
                    {SOUND_EFFECT_CATALOG.map((sfx) => (
                      <option key={sfx.id} value={sfx.id}>
                        {String(sfx.order).padStart(2, '0')}. {sfx.name} ({sfx.durationRangeLabel})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => playSoundEffect(targetSfxId, sfxVolume)}
                    title="Putar Pratinjau SFX"
                    className="px-2.5 py-1.5 rounded bg-violet-600 hover:bg-violet-700 text-white font-semibold inline-flex items-center gap-1 shrink-0"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>Tes</span>
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-3 items-center gap-3">
                <label className="font-semibold text-slate-700">Volume SFX:</label>
                <div className="col-span-2 flex items-center gap-2">
                  <input
                    type="range"
                    min={15}
                    max={100}
                    step={5}
                    value={Math.round(sfxVolume * 100)}
                    onChange={(e) => setSfxVolume(Number(e.target.value) / 100)}
                    className="flex-1 accent-violet-600 cursor-pointer"
                  />
                  <span className="text-[11px] font-mono text-slate-600 w-9 text-right">
                    {Math.round(sfxVolume * 100)}%
                  </span>
                </div>
              </div>
            </>
          )}

          {action !== 'play-sfx' && (
            <div className="grid grid-cols-3 items-center gap-3 pt-1">
              <label className="font-semibold text-slate-700 flex items-center gap-1">
                <AudioLines className="w-3.5 h-3.5 text-violet-600" />
                <span>SFX Tambahan:</span>
              </label>
              <div className="col-span-2 flex items-center gap-1.5">
                <select
                  data-testid="trigger-companion-sfx-select"
                  value={companionSfxId}
                  onChange={(e) => {
                    setCompanionSfxId(e.target.value);
                    if (e.target.value) playSoundEffect(e.target.value, sfxVolume);
                  }}
                  className="flex-1 px-2.5 py-1.5 rounded border border-slate-300 bg-white text-slate-900"
                >
                  <option value="">Tanpa Sound Effect Tambahan</option>
                  {SOUND_EFFECT_CATALOG.map((sfx) => (
                    <option key={sfx.id} value={sfx.id}>
                      {String(sfx.order).padStart(2, '0')}. {sfx.name} ({sfx.durationRangeLabel})
                    </option>
                  ))}
                </select>
                {companionSfxId && (
                  <button
                    type="button"
                    onClick={() => playSoundEffect(companionSfxId, sfxVolume)}
                    title="Tes Sound Effect"
                    className="p-1.5 rounded bg-violet-100 hover:bg-violet-200 text-violet-700 shrink-0"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="border-t border-slate-200 pt-3 space-y-3">
            {/* When */}
            <div className="grid grid-cols-3 items-center gap-3">
              <label className="font-semibold text-slate-700">When:</label>
              <select
                value={event}
                onChange={(e) => {
                  const nextEv = e.target.value as TriggerEvent;
                  setEvent(nextEv);
                  if (
                    nextEv === 'timeline-start' ||
                    nextEv === 'timeline-end' ||
                    nextEv === 'quiz-submit'
                  ) {
                    setSourceElementId('slide');
                  }
                }}
                className="col-span-2 px-2.5 py-1.5 rounded border border-slate-300 bg-white text-slate-900"
              >
                {EVENT_OPTIONS.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Object */}
            <div className="grid grid-cols-3 items-center gap-3">
              <label className="font-semibold text-slate-700">Object:</label>
              <select
                value={sourceElementId}
                onChange={(e) => setSourceElementId(e.target.value)}
                className="col-span-2 px-2.5 py-1.5 rounded border border-slate-300 bg-white text-slate-900"
              >
                {allElementsWithLayer.map(({ el, layerName }) => (
                  <option key={el.id} value={el.id}>
                    {el.name} ({el.type}) · [{layerName}]
                  </option>
                ))}
                <option value="slide">Slide {slide.numberLabel} (Ini)</option>
              </select>
            </div>
          </div>

          {/* Conditions (Storyline "If") */}
          <div className="border-t border-slate-200 pt-3">
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-slate-700">
                Conditions (Kondisi Variabel — Opsional)
              </span>
              {!useCondition ? (
                <button
                  type="button"
                  onClick={() => setUseCondition(true)}
                  className="flex items-center gap-1 px-2 py-1 rounded bg-sky-50 hover:bg-sky-100 text-[#0078B8] font-semibold"
                >
                  <Plus className="w-3 h-3" />
                  <span>Tambah Kondisi</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setUseCondition(false)}
                  className="flex items-center gap-1 px-2 py-1 rounded text-red-600 hover:bg-red-50 font-medium"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Hapus Kondisi</span>
                </button>
              )}
            </div>

            {useCondition && (
              <div className="grid grid-cols-3 gap-2 p-2.5 rounded bg-white border border-slate-200">
                <select
                  value={condVar}
                  onChange={(e) => setCondVar(e.target.value)}
                  className="px-2 py-1 rounded border border-slate-300 font-mono text-[11px]"
                >
                  {variableNames.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
                <select
                  value={condOp}
                  onChange={(e) =>
                    setCondOp(e.target.value as TriggerCondition['operator'])
                  }
                  className="px-2 py-1 rounded border border-slate-300 text-[11px]"
                >
                  {COND_OPERATORS.map((op) => (
                    <option key={op.id} value={op.id}>
                      {op.label}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={condVal}
                  onChange={(e) => setCondVal(e.target.value)}
                  placeholder="Nilai..."
                  className="px-2 py-1 rounded border border-slate-300 text-[11px]"
                />
              </div>
            )}
          </div>

          {/* Live Storyline Sentence Preview */}
          <div className="p-2.5 rounded bg-sky-50 border border-sky-200 text-[11px] text-sky-950 leading-snug">
            <span className="font-semibold text-[#0078B8] block mb-0.5">
              Pratinjau Trigger:
            </span>
            {generatedDescription}
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-medium"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-4 py-1.5 rounded bg-[#0078B8] hover:bg-[#0369A1] text-white font-semibold"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{isEditing ? 'Perbarui Aksi' : 'Simpan Trigger'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
