import React from 'react';
import { QuizOption } from '../types/course';
import { parseCssColorToRgb } from '../utils/quizTheme';

export interface PollResultRowItem {
  id: string;
  label: string;
  votes: number;
  pct: number;
  isSelected?: boolean;
  isLeader?: boolean;
}

interface PollResultsCardProps {
  title: string;
  subtitle?: string;
  rows: PollResultRowItem[];
  totalVotes?: number;
  isPreviewSample?: boolean;
  compact?: boolean;
  accentColor?: string;
  secondaryColor?: string;
  isDark?: boolean;
  headerRight?: React.ReactNode;
  footerAction?: React.ReactNode;
  className?: string;
}

/**
 * 9 crisp minimalist vector icons for polling options (dynamically harmonized with active theme accent)
 */
export function renderPollRowIcon(index: number, accentHex = '#0284C7'): React.ReactNode {
  const iconIdx = ((index % 9) + 9) % 9;
  const rgb = parseCssColorToRgb(accentHex) ?? { r: 2, g: 132, b: 199 };
  const fillLight = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.16)`;
  const fillMid = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.42)`;
  const fillDeep = accentHex;
  const stroke = '#1E293B';

  switch (iconIdx) {
    case 0:
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6 shrink-0" aria-hidden="true">
          <rect x="6" y="4" width="18" height="24" rx="3" fill={fillLight} stroke={stroke} strokeWidth="1.6" />
          <path d="M18 4v6h6" fill={fillMid} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
          <line x1="10" y1="14" x2="20" y2="14" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
          <line x1="10" y1="18.5" x2="20" y2="18.5" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
          <line x1="10" y1="23" x2="16" y2="23" stroke={fillDeep} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 1:
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6 shrink-0" aria-hidden="true">
          <rect x="6" y="6" width="18" height="22" rx="3" fill={fillLight} stroke={stroke} strokeWidth="1.6" />
          <rect x="11" y="3.5" width="8" height="4.5" rx="1.2" fill={fillMid} stroke={stroke} strokeWidth="1.4" />
          <path d="M10 13.5l1.5 1.5 3-3" fill="none" stroke={fillDeep} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="16.5" y1="14" x2="21" y2="14" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M10 19.5l1.5 1.5 3-3" fill="none" stroke={fillDeep} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="16.5" y1="20" x2="21" y2="20" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="23.5" cy="23" r="4.5" fill={fillDeep} />
          <path d="M21.8 23l1.2 1.2 2.4-2.4" fill="none" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6 shrink-0" aria-hidden="true">
          <circle cx="16" cy="16" r="11.5" fill={fillLight} stroke={stroke} strokeWidth="1.6" />
          <path d="M16 9.8v6.2l4.4 2.5" fill="none" stroke={fillDeep} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="16" cy="16" r="1.5" fill={stroke} />
        </svg>
      );
    case 3:
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6 shrink-0" aria-hidden="true">
          <rect x="4" y="8" width="24" height="16" rx="3" fill={fillLight} stroke={stroke} strokeWidth="1.6" />
          <circle cx="16" cy="16" r="4" fill={fillDeep} />
          <line x1="8" y1="12" x2="10" y2="12" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
          <line x1="22" y1="20" x2="24" y2="20" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 4:
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6 shrink-0" aria-hidden="true">
          <polygon points="16,4 27,10 16,16 5,10" fill={fillMid} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M5 10v12l11 6V16" fill={fillLight} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M27 10v12l-11 6V16" fill={fillLight} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );
    case 5:
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6 shrink-0" aria-hidden="true">
          <polygon points="16,5 28,10.5 16,16 4,10.5" fill={fillDeep} stroke={stroke} strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M9 13.5v7.5c0 2.5 3.2 4.5 7 4.5s7-2 7-4.5v-7.5" fill={fillLight} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );
    case 6:
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6 shrink-0" aria-hidden="true">
          <circle cx="11" cy="11" r="3.6" fill={fillMid} stroke={stroke} strokeWidth="1.5" />
          <circle cx="21" cy="11" r="3.6" fill={fillLight} stroke={stroke} strokeWidth="1.5" />
          <path d="M5 26v-4.5c0-2.5 2.4-4 5.5-4s5.5 1.5 5.5 4V26" fill={fillLight} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M16 26v-4.5c0-2.5 2.4-4 5.5-4s5.5 1.5 5.5 4V26" fill={fillMid} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );
    case 7:
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6 shrink-0" aria-hidden="true">
          <rect x="5" y="6" width="22" height="16" rx="4" fill={fillLight} stroke={stroke} strokeWidth="1.6" />
          <path d="M10 22l-3 5 6-5" fill={fillLight} stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" />
          <line x1="10" y1="12" x2="22" y2="12" stroke={fillDeep} strokeWidth="1.8" strokeLinecap="round" />
          <line x1="10" y1="16.5" x2="18" y2="16.5" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6 shrink-0" aria-hidden="true">
          <rect x="6" y="14" width="5" height="13" rx="1.5" fill={fillLight} stroke={stroke} strokeWidth="1.5" />
          <rect x="13.5" y="9" width="5" height="18" rx="1.5" fill={fillMid} stroke={stroke} strokeWidth="1.5" />
          <rect x="21" y="5" width="5" height="22" rx="1.5" fill={fillDeep} stroke={stroke} strokeWidth="1.5" />
        </svg>
      );
  }
}

/**
 * Dynamic horizontal gradient harmonized with active theme accent & secondary colors
 */
export function getPollBarGradient(
  pct: number,
  accentColor = '#0284C7',
  secondaryColor = '#0EA5E9',
  isLeader = false
): string {
  const rgbA = parseCssColorToRgb(accentColor) ?? { r: 2, g: 132, b: 199 };
  const rgbB = parseCssColorToRgb(secondaryColor) ?? { r: 14, g: 165, b: 233 };
  if (isLeader || pct >= 50) {
    return `linear-gradient(90deg, rgba(${rgbA.r},${rgbA.g},${rgbA.b},0.94) 0%, rgba(${rgbB.r},${rgbB.g},${rgbB.b},0.88) 100%)`;
  }
  return `linear-gradient(90deg, rgba(${rgbA.r},${rgbA.g},${rgbA.b},0.28) 0%, rgba(${rgbB.r},${rgbB.g},${rgbB.b},0.22) 100%)`;
}

export function buildPreviewPollRows(options: QuizOption[]): PollResultRowItem[] {
  const rawVotes = options.map((opt, idx) => {
    const base = opt.initialVotes ?? opt.votes ?? 0;
    return base > 0 ? base : Math.max(12, 88 - idx * 14);
  });
  const total = rawVotes.reduce((sum, v) => sum + v, 0);
  const maxV = Math.max(...rawVotes, 1);
  return options.map((opt, idx) => {
    const votes = rawVotes[idx];
    const pct = total > 0 ? Math.round((votes / total) * 100) : 0;
    return {
      id: opt.id,
      label: opt.text,
      votes,
      pct,
      isLeader: votes === maxV,
    };
  });
}

export const PollResultsCard: React.FC<PollResultsCardProps> = ({
  title,
  subtitle,
  rows,
  totalVotes,
  isPreviewSample = false,
  compact = false,
  accentColor = '#0284C7',
  secondaryColor = '#0EA5E9',
  isDark = false,
  headerRight,
  footerAction,
  className = '',
}) => {
  const rgb = parseCssColorToRgb(accentColor) ?? { r: 2, g: 132, b: 199 };
  const rgb2 = parseCssColorToRgb(secondaryColor) ?? { r: 14, g: 165, b: 233 };
  const computedTotal =
    typeof totalVotes === 'number'
      ? totalVotes
      : rows.reduce((sum, r) => sum + r.votes, 0);

  return (
    <div
      data-testid="poll-results-card"
      style={{
        backgroundColor: isDark ? 'rgba(15, 23, 42, 0.88)' : 'rgba(255, 255, 255, 0.90)',
        borderColor: isDark ? 'rgba(148, 163, 184, 0.24)' : 'rgba(255, 255, 255, 0.82)',
        boxShadow: isDark
          ? '0 28px 64px rgba(0, 0, 0, 0.52), inset 0 1px 0 rgba(255,255,255,0.08)'
          : '0 24px 58px rgba(15, 23, 42, 0.14), 0 4px 16px rgba(15, 23, 42, 0.06), inset 0 1px 0 rgba(255,255,255,0.9)',
      }}
      className={`w-full flex flex-col select-none rounded-[24px] border backdrop-blur-2xl overflow-hidden ${className}`}
    >
      {/* Subtle Top Luminous Accent Hairline */}
      <div
        className="h-[3px] w-full shrink-0"
        style={{
          background: `linear-gradient(90deg, ${accentColor} 0%, ${secondaryColor} 100%)`,
        }}
      />

      {/* Airy Frosted Editorial Header */}
      <div
        style={{
          background: isDark
            ? `linear-gradient(135deg, rgba(${rgb.r},${rgb.g},${rgb.b},0.16) 0%, rgba(${rgb2.r},${rgb2.g},${rgb2.b},0.06) 100%)`
            : `linear-gradient(135deg, rgba(${rgb.r},${rgb.g},${rgb.b},0.09) 0%, rgba(${rgb2.r},${rgb2.g},${rgb2.b},0.04) 60%, rgba(255,255,255,0.5) 100%)`,
          borderBottomColor: isDark ? 'rgba(148, 163, 184, 0.16)' : 'rgba(226, 232, 240, 0.85)',
        }}
        className="px-6 py-4 border-b flex items-start justify-between gap-4 shrink-0"
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[11.5px] font-semibold mb-1.5">
            <span style={{ color: accentColor }} className="font-bold">
              Live Polling
            </span>
            <span className={isDark ? 'text-slate-600' : 'text-slate-300'} aria-hidden="true">
              ·
            </span>
            <span className={`tabular-nums ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              {isPreviewSample ? 'Pratinjau Grafik Hasil' : `${computedTotal} suara terkumpul`}
            </span>
          </div>
          <h2
            style={{ textWrap: 'balance' }}
            className={`font-display font-bold text-[19px] sm:text-[21px] leading-snug tracking-tight ${
              isDark ? 'text-slate-50' : 'text-slate-900'
            }`}
          >
            {title || 'Hasil Polling Peserta'}
          </h2>
          {subtitle && (
            <p
              className={`text-xs font-medium mt-1 leading-snug ${
                isDark ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              {subtitle}
            </p>
          )}
        </div>

        {headerRight && <div className="shrink-0">{headerRight}</div>}
      </div>

      {/* Results Track Rows — Full-Width Proportional Glass Bars */}
      <div
        className={`flex-1 min-h-0 overflow-y-auto px-6 ${
          compact ? 'py-3.5 space-y-2.5' : rows.length <= 4 ? 'py-5 space-y-3.5' : 'py-4 space-y-2.5'
        } flex flex-col justify-center`}
      >
        {rows.map((row, idx) => {
          const isTop = Boolean(row.isLeader && row.pct > 0);
          const fillPct = Math.max(row.pct > 0 ? 6 : 0, Math.min(100, row.pct));

          return (
            <div
              key={row.id}
              data-testid="poll-result-row"
              style={{
                backgroundColor: isDark
                  ? 'rgba(30, 41, 59, 0.72)'
                  : 'rgba(248, 250, 252, 0.92)',
                borderColor: row.isSelected
                  ? accentColor
                  : isTop
                  ? `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.42)`
                  : isDark
                  ? 'rgba(148, 163, 184, 0.18)'
                  : 'rgba(226, 232, 240, 0.92)',
                boxShadow: row.isSelected
                  ? `0 0 0 3px rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.14)`
                  : undefined,
              }}
              className={`relative w-full rounded-2xl border overflow-hidden transition-all ${
                compact ? 'min-h-[46px]' : 'min-h-[56px]'
              } flex items-center`}
            >
              {/* Proportional Luminous Fill Track */}
              <div
                aria-hidden="true"
                className="absolute inset-y-0 left-0 transition-all duration-700 ease-out"
                style={{
                  width: `${fillPct}%`,
                  background: isTop
                    ? `linear-gradient(90deg, rgba(${rgb.r},${rgb.g},${rgb.b},${isDark ? '0.36' : '0.22'}) 0%, rgba(${rgb2.r},${rgb2.g},${rgb2.b},${isDark ? '0.24' : '0.14'}) 100%)`
                    : `linear-gradient(90deg, rgba(${rgb.r},${rgb.g},${rgb.b},${isDark ? '0.18' : '0.10'}) 0%, rgba(${rgb2.r},${rgb2.g},${rgb2.b},${isDark ? '0.10' : '0.05'}) 100%)`,
                }}
              />

              {/* Thin Bottom Progress Edge */}
              <div
                aria-hidden="true"
                className="absolute bottom-0 left-0 h-[3px] transition-all duration-700 ease-out"
                style={{
                  width: `${fillPct}%`,
                  background: isTop
                    ? `linear-gradient(90deg, ${accentColor}, ${secondaryColor})`
                    : `rgba(${rgb.r},${rgb.g},${rgb.b},0.45)`,
                }}
              />

              {/* Foreground Row Content */}
              <div
                className={`relative z-10 w-full flex items-center justify-between gap-4 ${
                  compact ? 'px-3.5 py-2' : 'px-4 py-2.5'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div
                    style={{
                      backgroundColor: isDark
                        ? 'rgba(15, 23, 42, 0.65)'
                        : 'rgba(255, 255, 255, 0.92)',
                      borderColor: isDark
                        ? 'rgba(148, 163, 184, 0.2)'
                        : 'rgba(226, 232, 240, 0.9)',
                    }}
                    className="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 shadow-2xs"
                  >
                    {renderPollRowIcon(idx, accentColor)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`font-semibold truncate ${
                          compact ? 'text-[13px]' : 'text-[14.5px]'
                        } ${isDark ? 'text-slate-100' : 'text-slate-900'}`}
                      >
                        {row.label}
                      </span>
                      {row.isSelected && (
                        <span
                          style={{ color: accentColor }}
                          className="text-[11px] font-bold shrink-0"
                        >
                          ✓ Pilihan Anda
                        </span>
                      )}
                      {isTop && !row.isSelected && (
                        <span
                          style={{ color: accentColor }}
                          className="text-[11px] font-bold shrink-0"
                        >
                          Terbanyak
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Crisp Tabular Percentage & Vote Count */}
                <div className="flex items-baseline gap-2 shrink-0 tabular-nums">
                  <span
                    className={`text-[11px] font-medium ${
                      isDark ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
                    {row.votes} suara
                  </span>
                  <span
                    style={{ color: isTop || row.isSelected ? accentColor : undefined }}
                    className={`font-mono font-extrabold text-right min-w-[44px] ${
                      compact ? 'text-[15px]' : 'text-[18px]'
                    } ${!isTop && !row.isSelected ? (isDark ? 'text-slate-200' : 'text-slate-800') : ''}`}
                  >
                    {row.pct}%
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer Action Bar */}
      {footerAction && (
        <div
          style={{
            backgroundColor: isDark ? 'rgba(11, 17, 32, 0.72)' : 'rgba(248, 250, 252, 0.85)',
            borderTopColor: isDark ? 'rgba(148, 163, 184, 0.16)' : 'rgba(226, 232, 240, 0.85)',
          }}
          className="px-6 py-3.5 border-t flex items-center justify-between gap-3 shrink-0"
        >
          {footerAction}
        </div>
      )}
    </div>
  );
};
