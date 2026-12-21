import React, { useState } from 'react';
import { X, LayoutTemplate, Plus } from 'lucide-react';
import { COURSE_TEMPLATES, CourseTemplate } from '../data/templates';

interface TemplatesModalProps {
  onClose: () => void;
  onSelectTemplate: (template: CourseTemplate) => void;
}

export const TemplatesModal: React.FC<TemplatesModalProps> = ({
  onClose,
  onSelectTemplate,
}) => {
  const [category, setCategory] = useState<'Semua' | CourseTemplate['category']>('Semua');
  const categories: ('Semua' | CourseTemplate['category'])[] = [
    'Semua',
    'Interaktif',
    'Skenario',
    'Kuis',
    'Presentasi',
  ];

  const filtered =
    category === 'Semua'
      ? COURSE_TEMPLATES
      : COURSE_TEMPLATES.filter((t) => t.category === category);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Galeri Template Interaktif"
      className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-xl border border-slate-300 shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col max-h-[88vh]">
        <div className="px-5 py-4 bg-[#1E242B] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <LayoutTemplate className="w-5 h-5 text-sky-400" />
            <div>
              <h2 className="font-display font-bold text-base">
                Template Interaktif Siap Pakai
              </h2>
              <p className="text-xs text-slate-400">
                Lengkap dengan Slide Layers, Triggers, dan Animasi Masuk yang mudah disesuaikan
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup galeri template"
            className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                category === cat
                  ? 'bg-[#0284C7] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((tpl) => (
            <div
              key={tpl.id}
              className="border border-slate-200 rounded-lg overflow-hidden bg-white flex flex-col hover:border-sky-400 transition-colors"
            >
              <div
                className="h-32 relative overflow-hidden flex items-center justify-center"
                style={{ backgroundColor: `${tpl.accentColor}14` }}
              >
                {tpl.previewImage ? (
                  <img
                    src={tpl.previewImage}
                    alt={tpl.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="px-4 text-center">
                    <div
                      className="w-10 h-10 rounded-lg mx-auto mb-2 flex items-center justify-center text-white font-display font-bold text-sm"
                      style={{ backgroundColor: tpl.accentColor }}
                    >
                      {tpl.category.slice(0, 2).toUpperCase()}
                    </div>
                    <span className="text-xs font-semibold text-slate-700">
                      {tpl.category}
                    </span>
                  </div>
                )}
              </div>

              <div className="p-3.5 flex-1 flex flex-col">
                <div className="text-[11px] font-medium text-slate-500">
                  {tpl.category} · Interaktif 16:9
                </div>
                <h3 className="font-display font-bold text-sm text-slate-900 mt-0.5">
                  {tpl.name}
                </h3>
                <p className="text-xs text-slate-600 mt-1 flex-1 leading-relaxed">
                  {tpl.description}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onSelectTemplate(tpl);
                    onClose();
                  }}
                  className="mt-3 w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-slate-900 hover:bg-[#0284C7] text-white text-xs font-semibold transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Sisipkan Slide Template</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
