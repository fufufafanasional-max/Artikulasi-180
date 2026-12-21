import React, { useMemo, useState } from 'react';
import { X, UserRoundPlus, Check } from 'lucide-react';
import { CharacterExpression, CharacterId, CharacterPose } from '../types/course';
import {
  buildCharacterSvgDataUrl,
  CHARACTER_CATEGORIES,
  CHARACTER_EXPRESSIONS,
  CHARACTER_POSES,
  CHARACTER_PROFILES,
  CharacterCategory,
} from '../data/characters';

interface CharacterLibraryModalProps {
  onInsertCharacter: (config: {
    characterId: CharacterId;
    name: string;
    expression: CharacterExpression;
    pose: CharacterPose;
  }) => void;
  onClose: () => void;
}

export const CharacterLibraryModal: React.FC<CharacterLibraryModalProps> = ({
  onInsertCharacter,
  onClose,
}) => {
  const [selectedId, setSelectedId] = useState<CharacterId>('corporate-man');
  const [activeCategory, setActiveCategory] = useState<'Semua' | CharacterCategory>('Semua');
  const [expression, setExpression] = useState<CharacterExpression>('happy');
  const [pose, setPose] = useState<CharacterPose>('greeting');

  const filteredProfiles = useMemo(() => {
    if (activeCategory === 'Semua') return CHARACTER_PROFILES;
    return CHARACTER_PROFILES.filter((ch) => ch.category === activeCategory);
  }, [activeCategory]);

  const activeProfile =
    CHARACTER_PROFILES.find((c) => c.id === selectedId) ?? CHARACTER_PROFILES[0];
  const previewSrc = buildCharacterSvgDataUrl(selectedId, expression, pose);
  const activeExpressionLabel =
    CHARACTER_EXPRESSIONS.find((e) => e.id === expression)?.label ?? expression;
  const activePoseLabel = CHARACTER_POSES.find((p) => p.id === pose)?.label ?? pose;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pustaka Karakter Storyline 360"
      className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-xl border border-slate-300 shadow-2xl w-full max-w-5xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-5 py-4 bg-[#1E242B] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <UserRoundPlus className="w-5 h-5 text-sky-400" />
            <div>
              <h2 className="font-display font-bold text-base">
                Character Library — Pustaka Karakter Storyline 360
              </h2>
              <p className="text-xs text-slate-400">
                Pilih karakter ilustratif modern, ekspresi wajah, dan pose tubuh untuk memperkaya skenario e-learning
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Character Library"
            className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 min-h-0 overflow-hidden">
          {/* Left: Filterable Scrollable Character List */}
          <div className="md:col-span-4 border-r border-slate-200 bg-slate-50 flex flex-col min-h-0">
            <div className="p-3.5 pb-2.5 border-b border-slate-200/80 space-y-2.5 shrink-0">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Pilih Karakter ({filteredProfiles.length})
                </span>
                <span className="text-[11px] text-slate-400">
                  Total {CHARACTER_PROFILES.length} karakter
                </span>
              </div>
              <div
                className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg overflow-x-auto"
                role="tablist"
                aria-label="Filter kategori karakter"
              >
                {CHARACTER_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={activeCategory === cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-2 py-1 text-[11px] font-medium rounded-md whitespace-nowrap transition-colors ${
                      activeCategory === cat
                        ? 'bg-white text-slate-900 shadow-sm font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {filteredProfiles.map((ch) => {
                const thumb = buildCharacterSvgDataUrl(ch.id, 'happy', 'standing');
                const isSelected = ch.id === selectedId;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setSelectedId(ch.id)}
                    className={`w-full p-2.5 rounded-lg border flex items-center gap-3 text-left transition-all ${
                      isSelected
                        ? 'border-[#0078B8] bg-sky-50/90 ring-1 ring-[#0078B8]'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <img
                      src={thumb}
                      alt={ch.name}
                      className="w-11 h-16 object-contain bg-slate-50 rounded border border-slate-100 p-0.5 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-slate-900 truncate">{ch.name}</div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">{ch.role}</div>
                      <div className="text-[10px] font-medium text-slate-400 mt-1">
                        {ch.category} · {ch.badgeLabel}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Center: Full-Body Character Stage Preview */}
          <div className="md:col-span-4 p-5 flex flex-col items-center justify-center bg-gradient-to-b from-slate-50 to-slate-100/90 border-r border-slate-200">
            <div className="w-64 h-[350px] rounded-xl bg-white border border-slate-200 shadow-sm flex items-center justify-center p-3">
              <img
                src={previewSrc}
                alt={`${activeProfile.name} - ${expression} - ${pose}`}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="mt-3 text-center">
              <div className="font-display font-bold text-sm text-slate-900">
                {activeProfile.name}
              </div>
              <div className="text-xs text-slate-600">{activeProfile.role}</div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {activeExpressionLabel} · {activePoseLabel}
              </div>
            </div>
          </div>

          {/* Right: Expression & Pose Pickers */}
          <div className="md:col-span-4 p-4 space-y-5 bg-white overflow-y-auto">
            <div>
              <div className="text-xs font-bold text-slate-800 mb-2">
                Ekspresi Wajah
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {CHARACTER_EXPRESSIONS.map((exp) => (
                  <button
                    key={exp.id}
                    type="button"
                    onClick={() => setExpression(exp.id)}
                    className={`px-3 py-2 rounded-md border text-xs font-medium flex items-center justify-between transition-colors ${
                      expression === exp.id
                        ? 'border-[#0078B8] bg-sky-50 text-sky-950 font-semibold'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{exp.label}</span>
                    {expression === exp.id && <Check className="w-3.5 h-3.5 text-[#0078B8]" />}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-bold text-slate-800 mb-2">
                Pose Tubuh
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {CHARACTER_POSES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPose(p.id)}
                    className={`px-2.5 py-2 rounded-md border text-xs font-medium text-center transition-colors ${
                      pose === p.id
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-semibold'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-md border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => {
              onInsertCharacter({
                characterId: selectedId,
                name: `Karakter ${activeProfile.name}`,
                expression,
                pose,
              });
              onClose();
            }}
            className="flex items-center gap-1.5 px-5 py-2 rounded-md bg-[#0078B8] hover:bg-[#0369A1] text-white text-xs font-semibold"
          >
            <UserRoundPlus className="w-4 h-4" />
            <span>Sisipkan Karakter ke Slide</span>
          </button>
        </div>
      </div>
    </div>
  );
};
