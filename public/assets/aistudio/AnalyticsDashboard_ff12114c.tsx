import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { Search, Play, Download, ArrowLeft } from 'lucide-react';
import { AnalyticsEvent, Course, LearnerSession } from '../types/course';

interface AnalyticsDashboardProps {
  course: Course;
  sessions: LearnerSession[];
  events: AnalyticsEvent[];
  wsConnected: boolean;
  onBackToStudio: () => void;
  onOpenPreview: () => void;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  course,
  sessions,
  events,
  wsConnected,
  onBackToStudio,
  onOpenPreview,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'passed' | 'in-progress' | 'failed'>('all');

  const kpis = useMemo(() => {
    const total = sessions.length;
    const avgCompletion =
      total > 0
        ? Math.round(sessions.reduce((s, x) => s + x.progressPercent, 0) / total)
        : 0;
    const avgScore =
      total > 0
        ? Math.round(sessions.reduce((s, x) => s + x.quizScore, 0) / total)
        : 0;
    const passedCount = sessions.filter((x) => x.passed).length;
    const passRate = total > 0 ? Math.round((passedCount / total) * 100) : 0;
    return { total, avgCompletion, avgScore, passRate, passedCount };
  }, [sessions]);

  const slideFunnelData = useMemo(() => {
    return course.slides.map((slide, idx) => {
      const reached = sessions.filter((s) => s.slidesViewed >= idx + 1).length;
      return {
        name: slide.numberLabel,
        title: slide.title,
        peserta: reached,
      };
    });
  }, [course.slides, sessions]);

  const scoreDistData = useMemo(() => {
    const buckets = [
      { range: '0–49%', jumlah: 0 },
      { range: '50–69%', jumlah: 0 },
      { range: '70–89%', jumlah: 0 },
      { range: '90–100%', jumlah: 0 },
    ];
    sessions.forEach((s) => {
      if (s.quizScore < 50) buckets[0].jumlah += 1;
      else if (s.quizScore < 70) buckets[1].jumlah += 1;
      else if (s.quizScore < 90) buckets[2].jumlah += 1;
      else buckets[3].jumlah += 1;
    });
    return buckets;
  }, [sessions]);

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sessions.filter((s) => {
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      if (!q) return true;
      return (
        s.learnerName.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q) ||
        s.standard.toLowerCase().includes(q)
      );
    });
  }, [sessions, searchQuery, statusFilter]);

  const handleExportCsv = () => {
    const headers = ['Nama Peserta', 'Departemen', 'Progres (%)', 'Skor Kuis (%)', 'Status', 'Standar', 'Durasi (detik)'];
    const rows = filteredSessions.map((s) => [
      `"${s.learnerName.replace(/"/g, '""')}"`,
      `"${s.department.replace(/"/g, '""')}"`,
      s.progressPercent,
      s.quizScore,
      s.status,
      s.standard,
      s.timeSpentSeconds,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${course.settings.scormIdentifier}_analytics.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="flex-1 bg-[#F4F6F9] overflow-y-auto p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Context Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
              <button
                type="button"
                onClick={onBackToStudio}
                className="inline-flex items-center gap-1 text-sky-700 hover:underline font-medium"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Kembali ke Authoring Studio</span>
              </button>
              <span aria-hidden="true">·</span>
              <span>SCORM 1.2 & xAPI LRS Stream</span>
              <span aria-hidden="true">·</span>
              <span className={wsConnected ? 'text-emerald-700 font-medium' : 'text-slate-500'}>
                {wsConnected ? 'Tersambung Waktu Nyata' : 'Mode Lokal'}
              </span>
            </div>
            <h1 className="font-display font-bold text-2xl text-slate-900">
              Analitik Progres Siswa — {course.title}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportCsv}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh CSV</span>
            </button>
            <button
              type="button"
              onClick={onOpenPreview}
              className="flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Simulasi Peserta Baru</span>
            </button>
          </div>
        </div>

        {/* 4-Column KPI Summary Strip (Flat 1px border, tabular-nums) */}
        <section aria-label="Ringkasan Metrik Utama" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-xs font-medium text-slate-500">Total Peserta Aktif</div>
            <div className="mt-1.5 text-2xl font-display font-bold text-slate-900 font-mono tabular-nums">
              {kpis.total}
            </div>
            <div className="mt-1 text-xs text-slate-500">
              {kpis.passedCount} lulus KKM ({course.settings.passingScore}%)
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-xs font-medium text-slate-500">Rata-rata Penyelesaian</div>
            <div className="mt-1.5 text-2xl font-display font-bold text-sky-700 font-mono tabular-nums">
              {kpis.avgCompletion}%
            </div>
            <div className="mt-1 text-xs text-slate-500">
              Dari {course.slides.length} slide modul
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-xs font-medium text-slate-500">Rata-rata Skor Kuis</div>
            <div className="mt-1.5 text-2xl font-display font-bold text-slate-900 font-mono tabular-nums">
              {kpis.avgScore}%
            </div>
            <div className="mt-1 text-xs text-slate-500">
              Penilaian otomatis SCORM & xAPI
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-xs font-medium text-slate-500">Tingkat Kelulusan</div>
            <div className="mt-1.5 text-2xl font-display font-bold text-emerald-700 font-mono tabular-nums">
              {kpis.passRate}%
            </div>
            <div className="mt-1 text-xs text-slate-500">
              Diperbarui instan saat kuis dikirim
            </div>
          </div>
        </section>

        {/* Charts Row */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white border border-slate-200 rounded-lg p-5">
            <h2 className="font-display font-semibold text-sm text-slate-900 mb-1">
              Retensi & Ketercapaian per Slide
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              Jumlah peserta yang berhasil mencapai setiap nomor slide
            </p>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={slideFunnelData} margin={{ top: 4, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0F172A',
                      border: 'none',
                      borderRadius: '6px',
                      color: '#F8FAFC',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="peserta" name="Peserta" fill="#0284C7" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-5">
            <h2 className="font-display font-semibold text-sm text-slate-900 mb-1">
              Distribusi Skor Evaluasi Kuis
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              Sebaran nilai peserta berdasarkan rentang skor
            </p>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={scoreDistData} margin={{ top: 4, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="range" tick={{ fontSize: 12, fill: '#475569' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0F172A',
                      border: 'none',
                      borderRadius: '6px',
                      color: '#F8FAFC',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="jumlah" name="Jumlah Peserta" fill="#0D9488" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Student Progress Table + Live xAPI/SCORM Stream */}
        <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          {/* Student Progress Grid (2 cols) */}
          <div className="xl:col-span-2 bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display font-semibold text-sm text-slate-900">
                Daftar Progres Peserta ({filteredSessions.length})
              </h2>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    aria-label="Cari nama atau departemen peserta"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari nama / departemen..."
                    className="pl-8 pr-3 py-1.5 text-xs rounded-md border border-slate-300 focus:outline-none focus:border-sky-500 w-48"
                  />
                </div>

                <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-md">
                  {(
                    [
                      ['all', 'Semua'],
                      ['passed', 'Lulus'],
                      ['in-progress', 'Berjalan'],
                      ['failed', 'Remedial'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setStatusFilter(key)}
                      className={`px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                        statusFilter === key
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600">
                    <th className="py-2.5 px-4">Peserta</th>
                    <th className="py-2.5 px-3">Departemen</th>
                    <th className="py-2.5 px-3 text-right">Progres</th>
                    <th className="py-2.5 px-3 text-right">Skor</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-4 text-right">Standar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredSessions.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-500">
                        Tidak ada data peserta yang cocok dengan filter pencarian.
                      </td>
                    </tr>
                  ) : (
                    filteredSessions.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50/80">
                        <td className="py-2.5 px-4 font-medium text-slate-900">
                          {s.learnerName}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600">{s.department}</td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-800">
                          {s.progressPercent}%
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-slate-900">
                          {s.quizScore}%
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`font-medium ${
                              s.status === 'passed'
                                ? 'text-emerald-700'
                                : s.status === 'failed'
                                ? 'text-red-700'
                                : 'text-amber-700'
                            }`}
                          >
                            {s.status === 'passed'
                              ? 'Lulus'
                              : s.status === 'failed'
                              ? 'Belum Lulus'
                              : 'Sedang Belajar'}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono text-[11px] text-slate-500">
                          {s.standard}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Live Telemetry Feed */}
          <div className="bg-white border border-slate-200 rounded-lg flex flex-col overflow-hidden">
            <div className="p-4 border-b border-slate-200">
              <h2 className="font-display font-semibold text-sm text-slate-900">
                Log Aktivitas xAPI / SCORM
              </h2>
              <p className="text-xs text-slate-500">
                Rekaman pernyataan belajar terbaru secara real-time
              </p>
            </div>
            <div className="divide-y divide-slate-100 overflow-y-auto max-h-96">
              {events.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  Belum ada aktivitas tercatat. Jalankan Preview untuk melihat aliran data live.
                </div>
              ) : (
                events.slice(0, 20).map((ev) => (
                  <div key={ev.id} className="p-3.5 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 truncate">
                        {ev.learnerName}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400 shrink-0 tabular-nums">
                        {new Date(ev.timestamp).toLocaleTimeString('id-ID', {
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                        })}
                      </span>
                    </div>
                    <p className="text-slate-600 leading-snug">
                      <span className="font-mono text-sky-700">{ev.verb}</span> · {ev.targetTitle}
                      {ev.score !== undefined ? ` (${ev.score}%)` : ''}
                    </p>
                    <div className="text-[11px] text-slate-400 font-mono">{ev.standard}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};
