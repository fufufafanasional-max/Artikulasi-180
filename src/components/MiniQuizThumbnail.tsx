import React from 'react';
import { QuizData } from '../types/course';
import { getQuizTypeMeta } from '../utils/quizTheme';

interface MiniQuizThumbnailProps {
  quiz: QuizData;
  compact?: boolean;
}

export const MiniQuizThumbnail: React.FC<MiniQuizThumbnailProps> = ({
  quiz,
  compact = false,
}) => {
  const meta = getQuizTypeMeta(quiz.quizType);
  const accent = quiz.customAccentColor || (quiz.quizType === 'poll' ? '#D97706' : '#0284C7');
  const options = quiz.options ?? [];

  return (
    <div
      data-testid="mini-quiz-thumbnail"
      className={`w-full h-full bg-white flex flex-col justify-between overflow-hidden select-none text-left ${
        compact ? 'p-1.5 gap-1' : 'p-2 gap-1.5'
      }`}
    >
      {/* Mini Header Badge + Question Line */}
      <div className="space-y-0.5 min-w-0">
        <div className="flex items-center justify-between gap-1">
          <span
            className="inline-block px-1 py-0.2 rounded text-[6.5px] font-bold uppercase tracking-tight text-white truncate max-w-[72%]"
            style={{ backgroundColor: accent }}
          >
            {meta.shortLabel || meta.label}
          </span>
          {quiz.quizType !== 'poll' && (
            <span className="text-[6.5px] font-mono font-bold text-slate-500 shrink-0">
              {quiz.points}pt
            </span>
          )}
        </div>
        <div
          className={`font-bold text-slate-900 leading-[1.15] ${
            compact ? 'text-[7px] line-clamp-2' : 'text-[8px] line-clamp-2'
          }`}
        >
          {quiz.question || 'Pertanyaan Kuis Interaktif'}
        </div>
      </div>

      {/* Mini Body tailored by Quiz Type (No giant "?" icon!) */}
      {quiz.quizType === 'drag-drop' ? (
        <div className="grid grid-cols-2 gap-1 flex-1 min-h-0 items-center">
          <div className="space-y-0.5">
            {options.slice(0, 3).map((opt) => (
              <div
                key={opt.id}
                className="px-1 py-0.5 rounded bg-sky-50 border border-sky-200 text-[6px] text-slate-700 truncate"
              >
                {opt.text}
              </div>
            ))}
          </div>
          <div className="space-y-0.5">
            {Array.from(new Set(options.map((o) => o.dropZone || 'Zona'))).slice(0, 2).map((zone) => (
              <div
                key={zone}
                className="px-1 py-1 rounded border border-dashed border-sky-400 bg-slate-50 text-[6px] font-semibold text-sky-800 truncate text-center"
              >
                {zone}
              </div>
            ))}
          </div>
        </div>
      ) : quiz.quizType === 'poll' ? (
        <div className="space-y-1 flex-1 flex flex-col justify-center">
          {options.slice(0, 3).map((opt, idx) => {
            const pct = idx === 0 ? 64 : idx === 1 ? 26 : 10;
            return (
              <div key={opt.id} className="space-y-0.5">
                <div className="flex items-center justify-between text-[6px] text-slate-700">
                  <span className="truncate">{opt.text}</span>
                  <span className="font-mono text-amber-700 font-bold ml-1">{pct}%</span>
                </div>
                <div className="h-1 w-full rounded-full bg-amber-100 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${pct}%`, backgroundColor: accent }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : quiz.quizType === 'fill-blank' || quiz.quizType === 'numeric-scale' ? (
        <div className="flex-1 flex flex-col justify-center gap-1">
          <div className="h-3.5 rounded border border-slate-300 bg-slate-50 px-1.5 flex items-center text-[6px] text-slate-400">
            {quiz.quizType === 'numeric-scale'
              ? `Skala ${quiz.scaleMin ?? 1} — ${quiz.scaleMax ?? 10}`
              : 'Ketik jawaban...'}
          </div>
          <div
            className="h-2.5 w-10 rounded-xs"
            style={{ backgroundColor: accent }}
          />
        </div>
      ) : (
        <div className="space-y-0.5 flex-1 flex flex-col justify-center">
          {options.slice(0, 3).map((opt) => (
            <div
              key={opt.id}
              className="flex items-center gap-1 px-1 py-0.5 rounded border border-slate-200 bg-slate-50/90"
            >
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0 border"
                style={{
                  borderColor: opt.isCorrect ? '#10B981' : '#94A3B8',
                  backgroundColor: opt.isCorrect ? '#10B981' : 'transparent',
                }}
              />
              <span className="text-[6px] text-slate-700 truncate">{opt.text}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
