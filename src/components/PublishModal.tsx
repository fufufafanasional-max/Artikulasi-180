import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  Download,
  CheckCircle2,
  FileArchive,
  Code2,
  Clapperboard,
  Volume2,
  Film,
  ShieldCheck,
  AlertTriangle,
  AlertCircle,
  Info,
  ChevronLeft,
  ChevronDown,
  ChevronRight,
  Wrench,
  ExternalLink,
  Sparkles,
  Trash2,
  Loader2,
  Subtitles,
  Square,
  Printer,
  FileText,
} from 'lucide-react';
import { Course, ExportFormat, SlideTransitionType } from '../types/course';
import {
  buildCourseExportZip,
  generateScorm12Manifest,
  generateScorm2004Manifest,
  generateTinCanXml,
} from '../utils/scormExporter';
import {
  computeVideoTimelinePlan,
  exportCourseToMp4,
  Mp4ExportProgress,
  renderCourseSlidePreviewToCanvas,
  VideoResolution,
} from '../utils/videoExporter';
import {
  buildStoryboardHtml,
  createStoryboardHtmlBlob,
  printStoryboardAsPdf,
  renderCourseStoryboardSnapshots,
} from '../utils/storyboardExporter';
import { formatAudioDuration } from '../utils/audioUtils';
import { QcAuditIssue, runCourseQcAudit } from '../utils/studioProTools';
import { findUnusedMediaAssets } from '../utils/mediaOptimizer';
import { formatBytes } from '../utils/projectFile';

interface PublishModalProps {
  course: Course;
  initialFormat?: ExportFormat;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<Course['settings']>) => void;
  onJumpToSlide?: (slideId: string, elementId?: string) => void;
  onAutoFixQcIssue?: (issue: QcAuditIssue) => void;
  onAutoFixAllQcIssues?: (issues: QcAuditIssue[]) => void;
  onPurgeUnusedMedia?: () => void;
  onOptimizeAllImages?: () => Promise<void> | void;
  onDeduplicateMedia?: () => void;
}

export const PublishModal: React.FC<PublishModalProps> = ({
  course,
  initialFormat = 'scorm12',
  onClose,
  onUpdateSettings,
  onJumpToSlide,
  onAutoFixQcIssue,
  onAutoFixAllQcIssues,
  onPurgeUnusedMedia,
  onOptimizeAllImages,
  onDeduplicateMedia,
}) => {
  const [format, setFormat] = useState<ExportFormat>(initialFormat);
  const [courseTitle, setCourseTitle] = useState(course.title);
  const [identifier, setIdentifier] = useState(course.settings.scormIdentifier);
  const [passingScore, setPassingScore] = useState(course.settings.passingScore);
  const [trackingMode, setTrackingMode] = useState<'slides-viewed' | 'quiz-result'>('quiz-result');
  const [lrsEndpoint, setLrsEndpoint] = useState(course.settings.lrsEndpoint);

  // MP4 presentation video settings
  const [resolution, setResolution] = useState<VideoResolution>('720p');
  const [fps, setFps] = useState<24 | 30>(30);
  const [slideDurationSec, setSlideDurationSec] = useState<number>(4);
  const [useSlideDuration, setUseSlideDuration] = useState<boolean>(false);
  const [transitionMode, setTransitionMode] = useState<'slide-setting' | SlideTransitionType>(
    'slide-setting'
  );
  const [transitionDurationSec, setTransitionDurationSec] = useState<number>(0.7);
  const [includeAudio, setIncludeAudio] = useState<boolean>(true);
  const [includeCaptions, setIncludeCaptions] = useState<boolean>(
    course.settings.showCaptionsByDefault ?? true
  );
  const [previewSlideIdx, setPreviewSlideIdx] = useState<number>(0);
  const [mp4Progress, setMp4Progress] = useState<Mp4ExportProgress | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const [isBuilding, setIsBuilding] = useState(false);
  const [sbIncludeNotes, setSbIncludeNotes] = useState(true);
  const [sbIncludeQuizKeys, setSbIncludeQuizKeys] = useState(true);
  const [sbIncludeTriggers, setSbIncludeTriggers] = useState(true);
  const [sbProgress, setSbProgress] = useState<{ done: number; total: number } | null>(null);
  const [exportSuccess, setExportSuccess] = useState<{
    filename: string;
    detail: string;
    videoUrl?: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [isOptimizingMedia, setIsOptimizingMedia] = useState(false);

  const qcReport = useMemo(() => runCourseQcAudit(course), [course]);
  const unusedMediaReport = useMemo(() => findUnusedMediaAssets(course), [course]);
  const [showQcDetails, setShowQcDetails] = useState(() => qcReport.errorsCount > 0);
  const [qcSeverityFilter, setQcSeverityFilter] = useState<'all' | 'error' | 'warning' | 'info'>('all');

  const autoFixableIssues = useMemo(
    () => qcReport.issues.filter((i) => Boolean(i.autoFixKind && i.slideId)),
    [qcReport.issues]
  );

  const filteredQcIssues = useMemo(
    () =>
      qcSeverityFilter === 'all'
        ? qcReport.issues
        : qcReport.issues.filter((i) => i.severity === qcSeverityFilter),
    [qcReport.issues, qcSeverityFilter]
  );

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isBuilding) {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey, true);
    return () => window.removeEventListener('keydown', handleKey, true);
  }, [isBuilding, onClose]);

  const slidesWithAudioCount = useMemo(
    () =>
      course.slides.filter((s) =>
        Boolean(
          (s.audio?.src && !s.audio.muted) ||
            (s.backgroundMusic?.src && !s.backgroundMusic.muted)
        )
      ).length,
    [course.slides]
  );

  const hasGlobalOrSceneMusic = useMemo(
    () =>
      Boolean(course.backgroundMusic?.src && !course.backgroundMusic.muted) ||
      course.scenes.some((sc) => Boolean(sc.audio?.src && !sc.audio.muted)),
    [course.backgroundMusic, course.scenes]
  );

  // Render live WYSIWYG slide preview immediately whenever MP4 tab is visible & idle
  useEffect(() => {
    if (format !== 'mp4' || isBuilding) return;
    const canvas = previewCanvasRef.current;
    if (!canvas || course.slides.length === 0) return;
    let cancelled = false;
    const safeIdx = Math.max(0, Math.min(course.slides.length - 1, previewSlideIdx));
    renderCourseSlidePreviewToCanvas(course, safeIdx, canvas, {
      includeCaptions,
    }).catch(() => {
      if (!cancelled) {
        // ignore transient preview error
      }
    });
    return () => {
      cancelled = true;
    };
  }, [format, isBuilding, course, previewSlideIdx, includeCaptions]);

  // Revoke exported preview video blob URL when replaced or dialog unmounts
  useEffect(() => {
    const url = exportSuccess?.videoUrl;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [exportSuccess?.videoUrl]);

  const videoPlan = useMemo(
    () =>
      computeVideoTimelinePlan(course, {
        courseTitle,
        resolution,
        fps,
        slideDurationSec,
        useSlideDuration,
        transitionDurationSec,
        transitionMode,
        includeAudio,
        includeCaptions,
      }),
    [
      course,
      courseTitle,
      resolution,
      fps,
      slideDurationSec,
      useSlideDuration,
      transitionDurationSec,
      transitionMode,
      includeAudio,
      includeCaptions,
    ]
  );

  const manifestPreview = useMemo(() => {
    const opts = {
      format,
      courseTitle,
      identifier,
      passingScore,
      trackingMode,
      lrsEndpoint,
    };
    if (format === 'scorm12') return generateScorm12Manifest(course, opts);
    if (format === 'scorm2004') return generateScorm2004Manifest(course, opts);
    if (format === 'xapi') return generateTinCanXml(course, opts);
    return `<!-- Paket HTML5 Standalone -->\n• index.html (Interactive Responsive Player + Resume + States/Triggers)\n• course-data.json (${course.slides.length} slide, ${course.scenes.length} scene)\n• media/ (Aset gambar/audio otomatis diekstrak & dideduplikasi)`;
  }, [course, format, courseTitle, identifier, passingScore, trackingMode, lrsEndpoint]);

  const triggerDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const buildStoryboardDocHtml = async () => {
    setSbProgress({ done: 0, total: course.slides.length });
    const snapshots = await renderCourseStoryboardSnapshots(course, (done, total) => {
      setSbProgress({ done, total });
    });
    return buildStoryboardHtml(course, snapshots, {
      courseTitle,
      includeNotes: sbIncludeNotes,
      includeQuizAnswerKeys: sbIncludeQuizKeys,
      includeTriggers: sbIncludeTriggers,
      includeSlideLayers: true,
    });
  };

  const handleDownloadStoryboardHtml = async () => {
    if (!courseTitle.trim()) {
      setErrorMsg('Judul dokumen storyboard wajib diisi.');
      return;
    }
    setErrorMsg(null);
    setExportSuccess(null);
    setIsBuilding(true);
    try {
      const html = await buildStoryboardDocHtml();
      const safeName =
        courseTitle
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || 'storyboard';
      const filename = `${safeName}-storyboard.html`;
      triggerDownload(createStoryboardHtmlBlob(html), filename);
      setExportSuccess({
        filename,
        detail: `${course.slides.length} slide + pratinjau 16:9 siap dicetak/dibagikan`,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal membuat dokumen Storyboard HTML.');
    } finally {
      setIsBuilding(false);
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseTitle.trim()) {
      setErrorMsg('Judul paket kursus wajib diisi.');
      return;
    }
    setErrorMsg(null);
    setExportSuccess(null);
    setIsBuilding(true);

    try {
      if (format === 'storyboard-pdf') {
        const html = await buildStoryboardDocHtml();
        await printStoryboardAsPdf(html);
        setExportSuccess({
          filename: `${courseTitle.trim()} — Storyboard PDF`,
          detail: `Dialog cetak/Simpan PDF dibuka untuk ${course.slides.length} slide (A4 Landscape)`,
        });
      } else if (format === 'mp4') {
        const controller = new AbortController();
        abortControllerRef.current = controller;
        setMp4Progress({
          phase: 'preparing',
          percent: 2,
          currentSlideIndex: 0,
          totalSlides: course.slides.length,
          message: 'Memulai proses render video WYSIWYG MP4...',
        });

        const mp4 = await exportCourseToMp4(
          course,
          {
            courseTitle,
            resolution,
            fps,
            slideDurationSec,
            useSlideDuration,
            transitionDurationSec,
            transitionMode,
            includeAudio,
            includeCaptions,
            signal: controller.signal,
          },
          (prog) => setMp4Progress(prog),
          previewCanvasRef.current
        );

        triggerDownload(mp4.blob, mp4.filename);
        const videoUrl = URL.createObjectURL(mp4.blob);
        const sizeKb = Math.max(1, Math.round(mp4.blob.size / 1024));
        const sizeLabel =
          sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(2)} MB` : `${sizeKb} KB`;

        setMp4Progress({
          phase: 'done',
          percent: 100,
          currentSlideIndex: course.slides.length - 1,
          totalSlides: course.slides.length,
          message: 'Video MP4 WYSIWYG selesai dibuat!',
        });
        setExportSuccess({
          filename: mp4.filename,
          detail: `${mp4.width}×${mp4.height} · ${formatAudioDuration(
            mp4.durationSec
          )} · ${sizeLabel} · ${mp4.encoderLabel}`,
          videoUrl,
        });
      } else {
        onUpdateSettings({
          scormIdentifier: identifier,
          passingScore,
          lrsEndpoint,
        });

        const result = await buildCourseExportZip(course, {
          format,
          courseTitle,
          identifier,
          passingScore,
          trackingMode,
          lrsEndpoint,
        });

        triggerDownload(result.blob, result.filename);

        setExportSuccess({
          filename: result.filename,
          detail: `Isi arsip: ${result.files.join(', ')}`,
        });
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : format === 'mp4'
          ? 'Gagal merender video MP4.'
          : format === 'storyboard-pdf'
          ? 'Gagal menyiapkan dokumen Storyboard PDF.'
          : 'Gagal membuat paket ZIP.'
      );
    } finally {
      abortControllerRef.current = null;
      setIsBuilding(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Publish & Ekspor Paket LMS atau Video MP4"
      className="fixed inset-0 z-50 glass-modal-backdrop flex items-center justify-center p-4"
    >
      <div className="glass-modal-card rounded-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[92vh]">
        <div className="px-5 py-4 glass-modal-header text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {format === 'mp4' ? (
              <Clapperboard className="w-5 h-5 text-emerald-400" />
            ) : (
              <FileArchive className="w-5 h-5 text-sky-400" />
            )}
            <div>
              <h2 className="font-display font-bold text-base">
                Publish Kursus ke LMS, Web & Video MP4
              </h2>
              <p className="text-xs text-slate-300/90">
                Ekspor paket .zip (SCORM 1.2 / SCORM 2004 / xAPI / HTML5) atau video presentasi .mp4 otomatis
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isBuilding}
            aria-label="Tutup dialog Publish"
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 disabled:opacity-40 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          id="publish-course-form"
          onSubmit={handlePublish}
          className="flex-1 overflow-y-auto p-5 space-y-5"
        >
          {/* Pre-Publish QC Audit Summary Panel */}
          <div
            data-testid="pre-publish-qc-audit"
            className={`rounded-xl border backdrop-blur-md overflow-hidden shadow-xs ${
              qcReport.errorsCount > 0
                ? 'border-red-300/75 bg-red-50/80'
                : qcReport.warningsCount > 0
                ? 'border-amber-300/75 bg-amber-50/80'
                : 'border-emerald-300/75 bg-emerald-50/80'
            }`}
          >
            <div className="px-3.5 py-2.5 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setShowQcDetails((v) => !v)}
                className="flex items-center gap-2.5 text-left min-w-0 flex-1"
              >
                {qcReport.errorsCount > 0 ? (
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                ) : qcReport.warningsCount > 0 ? (
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                ) : (
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-slate-900 flex items-center gap-2 flex-wrap">
                    <span>Pemeriksa Kualitas Sebelum Publish (QC Audit)</span>
                    <span className="font-mono text-[11px] font-bold tabular-nums text-slate-700">
                      Skor {qcReport.score}%
                    </span>
                    <span className="text-[11px] font-medium text-slate-500">
                      ·{' '}
                      {qcReport.errorsCount > 0
                        ? 'Perbaiki Error'
                        : qcReport.warningsCount > 0
                        ? 'Perlu Tinjauan'
                        : 'Siap Publish'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-600 font-mono tabular-nums mt-0.5">
                    {qcReport.checkedSlidesCount} slide diperiksa ·{' '}
                    <span className={qcReport.errorsCount > 0 ? 'text-red-700 font-semibold' : ''}>
                      {qcReport.errorsCount} Error
                    </span>{' '}
                    ·{' '}
                    <span
                      className={qcReport.warningsCount > 0 ? 'text-amber-700 font-semibold' : ''}
                    >
                      {qcReport.warningsCount} Peringatan
                    </span>{' '}
                    · {qcReport.infosCount} Saran
                  </div>
                  <div className="mt-1.5 h-1.5 w-full max-w-xs rounded-full bg-slate-900/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        qcReport.errorsCount > 0
                          ? 'bg-red-500'
                          : qcReport.warningsCount > 0
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                      }`}
                      style={{ width: `${qcReport.score}%` }}
                    />
                  </div>
                </div>
              </button>

              <div className="flex items-center gap-1.5 shrink-0">
                {autoFixableIssues.length > 0 && onAutoFixAllQcIssues && (
                  <button
                    type="button"
                    data-testid="qc-fix-all-btn"
                    onClick={() => onAutoFixAllQcIssues(autoFixableIssues)}
                    className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#0284C7] to-[#2563EB] hover:from-[#0369A1] hover:to-[#1D4ED8] text-white text-[11px] font-semibold flex items-center gap-1 shadow-2xs whitespace-nowrap"
                  >
                    <Wrench className="w-3 h-3" />
                    <span>Perbaiki Semua ({autoFixableIssues.length})</span>
                  </button>
                )}
                {qcReport.issues.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowQcDetails((v) => !v)}
                    className="px-2.5 py-1 rounded-lg border border-slate-200/90 bg-white/90 hover:bg-white text-[11px] font-semibold text-slate-700 flex items-center gap-1 shrink-0 whitespace-nowrap"
                  >
                    {showQcDetails ? (
                      <>
                        <ChevronDown className="w-3.5 h-3.5" />
                        <span>Tutup</span>
                      </>
                    ) : (
                      <>
                        <ChevronRight className="w-3.5 h-3.5" />
                        <span>Lihat ({qcReport.issues.length})</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

            {showQcDetails && qcReport.issues.length > 0 && (
              <div className="border-t border-slate-200/80 bg-white/90">
                {qcReport.issues.length > 1 && (
                  <div className="px-3.5 py-1.5 bg-slate-50/80 border-b border-slate-200/70 flex items-center gap-1 text-[11px]">
                    {(
                      [
                        { id: 'all', label: `Semua (${qcReport.issues.length})` },
                        { id: 'error', label: `Error (${qcReport.errorsCount})` },
                        { id: 'warning', label: `Peringatan (${qcReport.warningsCount})` },
                        { id: 'info', label: `Saran (${qcReport.infosCount})` },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setQcSeverityFilter(tab.id)}
                        className={`px-2 py-0.5 rounded-md font-medium transition-colors whitespace-nowrap ${
                          qcSeverityFilter === tab.id
                            ? 'bg-white text-slate-900 font-semibold shadow-2xs border border-slate-200/80'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                )}
                <div className="max-h-48 overflow-y-auto divide-y divide-slate-100">
                  {filteredQcIssues.map((issue) => (
                    <div
                      key={issue.id}
                      className="px-3.5 py-2 flex items-start justify-between gap-2.5 text-xs"
                    >
                      <div className="flex items-start gap-2 min-w-0">
                        {issue.severity === 'error' ? (
                          <AlertCircle className="w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5" />
                        ) : issue.severity === 'warning' ? (
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                        ) : (
                          <Info className="w-3.5 h-3.5 text-sky-600 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-800 leading-snug">
                            <span className="font-mono text-[10px] text-slate-500 mr-1.5">
                              [{issue.slideLabel}]
                            </span>
                            {issue.title}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                            {issue.detail}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {issue.autoFixKind && onAutoFixQcIssue && (
                          <button
                            type="button"
                            onClick={() => onAutoFixQcIssue(issue)}
                            className="px-2 py-1 rounded-md border border-sky-300 bg-sky-50 hover:bg-sky-100 text-[#0078B8] text-[10px] font-semibold flex items-center gap-1 whitespace-nowrap"
                          >
                            <Wrench className="w-3 h-3" />
                            <span>Perbaiki</span>
                          </button>
                        )}
                        {onJumpToSlide && (
                          <button
                            type="button"
                            onClick={() => {
                              onJumpToSlide(issue.slideId, issue.elementId);
                              onClose();
                            }}
                            className="px-2 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[10px] font-semibold flex items-center gap-1 whitespace-nowrap"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>Buka</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* LMS Package Size Optimizer (Compress Images, Deduplicate & Purge Unused Media) */}
          {(onOptimizeAllImages || onPurgeUnusedMedia || onDeduplicateMedia) && (
            <div className="rounded-lg border border-sky-200 bg-sky-50/50 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
              <div className="text-[11px] text-slate-700 min-w-0">
                <div className="font-semibold text-slate-900">
                  Optimasi Ukuran Paket LMS &amp; File .story
                </div>
                <div className="text-slate-600 mt-0.5">
                  {unusedMediaReport.unusedCount > 0 ? (
                    <>
                      Ada <strong className="text-amber-700">{unusedMediaReport.unusedCount} aset media tidak terpakai</strong>{' '}
                      (~{formatBytes(unusedMediaReport.reclaimableBytes)}) yang bisa dibersihkan sebelum ekspor.
                    </>
                  ) : (
                    <>Aset gambar &amp; audio otomatis diekstrak ke folder <code className="font-mono text-[10px]">media/</code> saat ekspor ZIP (tanpa duplikasi).</>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                {onDeduplicateMedia && (
                  <button
                    type="button"
                    disabled={isBuilding}
                    onClick={onDeduplicateMedia}
                    className="px-2.5 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-50"
                  >
                    <FileArchive className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Deduplikasi Media</span>
                  </button>
                )}
                {onOptimizeAllImages && (
                  <button
                    type="button"
                    disabled={isOptimizingMedia || isBuilding}
                    onClick={async () => {
                      setIsOptimizingMedia(true);
                      try {
                        await onOptimizeAllImages();
                      } finally {
                        setIsOptimizingMedia(false);
                      }
                    }}
                    className="px-2.5 py-1.5 rounded-md border border-sky-300 bg-white hover:bg-sky-50 text-[#0078B8] text-[11px] font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-50"
                  >
                    {isOptimizingMedia ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    <span>{isOptimizingMedia ? 'Mengompres...' : 'Kompres Foto'}</span>
                  </button>
                )}
                {onPurgeUnusedMedia && unusedMediaReport.unusedCount > 0 && (
                  <button
                    type="button"
                    disabled={isBuilding}
                    onClick={onPurgeUnusedMedia}
                    className="px-2.5 py-1.5 rounded-md bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Bersihkan ({unusedMediaReport.unusedCount})</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Format Selector Cards (6 Formats: SCORM 1.2, SCORM 2004, xAPI, HTML5, Video MP4, Storyboard PDF) */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-2">
              Pilih Format Ekspor
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {(
                [
                  {
                    id: 'scorm12',
                    title: 'SCORM 1.2',
                    desc: 'imsmanifest + Resume',
                  },
                  {
                    id: 'scorm2004',
                    title: 'SCORM 2004',
                    desc: '4th Ed + API_1484_11',
                  },
                  {
                    id: 'xapi',
                    title: 'xAPI / Tin Can',
                    desc: 'tincan.xml + LRS',
                  },
                  {
                    id: 'html5',
                    title: 'HTML5 Web',
                    desc: 'Player mandiri + media/',
                  },
                  {
                    id: 'mp4',
                    title: 'Video MP4',
                    desc: 'Video WYSIWYG + audio',
                  },
                  {
                    id: 'storyboard-pdf',
                    title: 'Storyboard PDF',
                    desc: 'Handout cetak + kunci kuis',
                  },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`publish-format-${item.id}`}
                  disabled={isBuilding}
                  onClick={() => {
                    setFormat(item.id);
                    setExportSuccess(null);
                    setErrorMsg(null);
                    setMp4Progress(null);
                    setSbProgress(null);
                  }}
                  className={`text-left p-2.5 rounded-lg border transition-colors disabled:opacity-60 ${
                    format === item.id
                      ? item.id === 'mp4'
                        ? 'border-emerald-600 bg-emerald-50 ring-1 ring-emerald-600'
                        : item.id === 'storyboard-pdf'
                        ? 'border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600'
                        : 'border-[#0284C7] bg-sky-50 ring-1 ring-[#0284C7]'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="text-[11.5px] font-bold text-slate-900 flex items-center justify-between gap-1">
                    <span>{item.title}</span>
                    {item.id === 'mp4' && <Film className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                    {item.id === 'storyboard-pdf' && (
                      <Printer className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                    )}
                  </div>
                  <div className="text-[10.5px] text-slate-500 mt-0.5 leading-snug">{item.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {format === 'storyboard-pdf' ? (
            /* STORYBOARD / HANDOUT PDF CONFIGURATION */
            <div className="space-y-4">
              <div>
                <label htmlFor="sb-title" className="block text-xs font-semibold text-slate-700 mb-1">
                  Judul Dokumen Storyboard / Handout
                </label>
                <input
                  id="sb-title"
                  type="text"
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <label className="flex items-center justify-between gap-2 p-3 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
                  <span className="text-xs text-slate-700 font-medium">
                    Catatan &amp; Skrip Narasi
                  </span>
                  <input
                    type="checkbox"
                    checked={sbIncludeNotes}
                    onChange={(e) => setSbIncludeNotes(e.target.checked)}
                    className="accent-indigo-600 w-4 h-4 shrink-0"
                  />
                </label>
                <label className="flex items-center justify-between gap-2 p-3 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
                  <span className="text-xs text-slate-700 font-medium">
                    Kunci Jawaban Kuis
                  </span>
                  <input
                    type="checkbox"
                    checked={sbIncludeQuizKeys}
                    onChange={(e) => setSbIncludeQuizKeys(e.target.checked)}
                    className="accent-indigo-600 w-4 h-4 shrink-0"
                  />
                </label>
                <label className="flex items-center justify-between gap-2 p-3 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
                  <span className="text-xs text-slate-700 font-medium">
                    Daftar Trigger &amp; Layer
                  </span>
                  <input
                    type="checkbox"
                    checked={sbIncludeTriggers}
                    onChange={(e) => setSbIncludeTriggers(e.target.checked)}
                    className="accent-indigo-600 w-4 h-4 shrink-0"
                  />
                </label>
              </div>

              <div className="rounded-lg border border-indigo-200 bg-indigo-50/50 p-3.5 text-xs text-slate-700 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-indigo-950 flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-indigo-600" />
                    <span>Ringkasan Handout A4 Landscape</span>
                  </span>
                  <span className="font-mono text-[11px] text-indigo-800">
                    {course.slides.length} slide · {course.slides.filter((s) => Boolean(s.quiz)).length} kuis
                  </span>
                </div>
                <p className="text-[11.5px] text-slate-600 leading-relaxed">
                  Setiap slide akan dirender otomatis menjadi pratinjau 16:9 tajam (lengkap dengan grafis tema &amp; teks kaya) berdampingan dengan catatan narasi, soal &amp; kunci jawaban kuis, serta daftar interaksi untuk dicetak atau disimpan ke PDF.
                </p>
                {sbProgress && (
                  <div className="space-y-1 pt-1">
                    <div className="flex items-center justify-between text-[11px] text-indigo-900 font-medium">
                      <span>Menyiapkan pratinjau slide ({sbProgress.done}/{sbProgress.total})...</span>
                      <span className="font-mono">
                        {Math.round((sbProgress.done / Math.max(1, sbProgress.total)) * 100)}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-indigo-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 transition-all duration-150"
                        style={{
                          width: `${Math.round((sbProgress.done / Math.max(1, sbProgress.total)) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : format === 'mp4' ? (
            /* MP4 PRESENTATION VIDEO CONFIGURATION */
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="mp4-title" className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama File Video Presentasi
                  </label>
                  <input
                    id="mp4-title"
                    type="text"
                    value={courseTitle}
                    onChange={(e) => setCourseTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="mp4-res" className="block text-xs font-semibold text-slate-700 mb-1">
                      Resolusi (16:9)
                    </label>
                    <select
                      id="mp4-res"
                      value={resolution}
                      onChange={(e) => setResolution(e.target.value as VideoResolution)}
                      className="w-full px-2.5 py-2 rounded-md border border-slate-300 text-sm bg-white"
                    >
                      <option value="720p">720p (1280×720)</option>
                      <option value="1080p">1080p (1920×1080)</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="mp4-fps" className="block text-xs font-semibold text-slate-700 mb-1">
                      Frame Rate
                    </label>
                    <select
                      id="mp4-fps"
                      value={fps}
                      onChange={(e) => setFps(Number(e.target.value) as 24 | 30)}
                      className="w-full px-2.5 py-2 rounded-md border border-slate-300 text-sm bg-white"
                    >
                      <option value={30}>30 fps (Halus)</option>
                      <option value={24}>24 fps (Ringkas)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="mp4-transition" className="block text-xs font-semibold text-slate-700 mb-1">
                    Transisi Otomatis Antar Slide
                  </label>
                  <select
                    id="mp4-transition"
                    value={transitionMode}
                    onChange={(e) =>
                      setTransitionMode(e.target.value as 'slide-setting' | SlideTransitionType)
                    }
                    className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm bg-white"
                  >
                    <option value="slide-setting">Ikuti Transisi Masing-Masing Slide (Default Fade)</option>
                    <option value="morph">Morph Transition</option>
                    <option value="parallax-slide">Parallax Slide</option>
                    <option value="whip-pan">Whip Pan (Swish Pan)</option>
                    <option value="fade">Fade Smooth (Semua Slide)</option>
                    <option value="push-left">Push Left / Geser Kiri</option>
                    <option value="uncover">Uncover / Angkat Ke Atas</option>
                    <option value="zoom">Zoom Scale Halus</option>
                    <option value="none">Tanpa Transisi (Potong Langsung)</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="mp4-slide-dur" className="block text-xs font-semibold text-slate-700 mb-1">
                      Durasi / Slide (detik)
                    </label>
                    <input
                      id="mp4-slide-dur"
                      type="number"
                      min={1.5}
                      max={15}
                      step={0.5}
                      disabled={useSlideDuration}
                      value={slideDurationSec}
                      onChange={(e) =>
                        setSlideDurationSec(Math.max(1.5, Math.min(15, Number(e.target.value) || 4)))
                      }
                      className="w-full px-2.5 py-2 rounded-md border border-slate-300 text-sm font-mono tabular-nums disabled:opacity-50"
                    />
                  </div>
                  <div>
                    <label htmlFor="mp4-trans-dur" className="block text-xs font-semibold text-slate-700 mb-1">
                      Durasi Transisi (dtk)
                    </label>
                    <input
                      id="mp4-trans-dur"
                      type="number"
                      min={0.3}
                      max={1.5}
                      step={0.1}
                      disabled={transitionMode === 'none'}
                      value={transitionDurationSec}
                      onChange={(e) =>
                        setTransitionDurationSec(
                          Math.max(0.3, Math.min(1.5, Number(e.target.value) || 0.7))
                        )
                      }
                      className="w-full px-2.5 py-2 rounded-md border border-slate-300 text-sm font-mono tabular-nums disabled:opacity-50"
                    />
                  </div>
                </div>
              </div>

              {/* Audio, Captions & Timing Options */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <label className="flex items-center justify-between gap-2 p-3 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
                  <span className="flex items-center gap-2 text-xs text-slate-700 font-medium">
                    <Volume2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>
                      Audio & Musik (
                      {hasGlobalOrSceneMusic
                        ? 'Aktif'
                        : `${slidesWithAudioCount}/${course.slides.length}`}
                      )
                    </span>
                  </span>
                  <input
                    type="checkbox"
                    checked={includeAudio}
                    onChange={(e) => setIncludeAudio(e.target.checked)}
                    className="accent-emerald-600 w-4 h-4 shrink-0"
                  />
                </label>

                <label className="flex items-center justify-between gap-2 p-3 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
                  <span className="flex items-center gap-2 text-xs text-slate-700 font-medium">
                    <Subtitles className="w-4 h-4 text-sky-600 shrink-0" />
                    <span>Tampilkan Subtitle (CC)</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={includeCaptions}
                    onChange={(e) => setIncludeCaptions(e.target.checked)}
                    className="accent-emerald-600 w-4 h-4 shrink-0"
                  />
                </label>

                <label className="flex items-center justify-between gap-2 p-3 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
                  <span className="text-xs text-slate-700 font-medium">
                    Ikuti durasi Timeline slide
                  </span>
                  <input
                    type="checkbox"
                    checked={useSlideDuration}
                    onChange={(e) => setUseSlideDuration(e.target.checked)}
                    className="accent-emerald-600 w-4 h-4 shrink-0"
                  />
                </label>
              </div>

              {/* Video Timeline Summary & Live WYSIWYG Preview Frame */}
              <div className="p-3.5 rounded-lg bg-[#0F172A] text-slate-100 flex flex-col sm:flex-row items-center gap-4">
                <div className="flex flex-col items-center gap-1.5 shrink-0">
                  <canvas
                    ref={previewCanvasRef}
                    data-testid="mp4-wysiwyg-preview-canvas"
                    width={640}
                    height={360}
                    className="w-56 aspect-video rounded border border-slate-700 bg-slate-900 shadow-lg"
                  />
                  {!isBuilding && course.slides.length > 1 && (
                    <div className="flex items-center gap-1.5 text-[10.5px] text-slate-300">
                      <button
                        type="button"
                        data-testid="mp4-preview-prev"
                        aria-label="Pratinjau slide sebelumnya"
                        onClick={() =>
                          setPreviewSlideIdx((i) =>
                            i <= 0 ? course.slides.length - 1 : i - 1
                          )
                        }
                        className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200"
                      >
                        <ChevronLeft className="w-3 h-3" />
                      </button>
                      <span className="font-mono tabular-nums px-1">
                        Pratinjau {course.slides[previewSlideIdx]?.numberLabel || previewSlideIdx + 1} (
                        {previewSlideIdx + 1}/{course.slides.length})
                      </span>
                      <button
                        type="button"
                        data-testid="mp4-preview-next"
                        aria-label="Pratinjau slide berikutnya"
                        onClick={() =>
                          setPreviewSlideIdx((i) =>
                            i >= course.slides.length - 1 ? 0 : i + 1
                          )
                        }
                        className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200"
                      >
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0 space-y-2 w-full">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-emerald-400">
                      Pratinjau WYSIWYG Video MP4
                    </span>
                    <span className="font-mono text-slate-300 tabular-nums">
                      {course.slides.length} slide · {formatAudioDuration(videoPlan.totalDurationSec)} ·{' '}
                      {videoPlan.totalFrames} frame
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Merender tampilan asli slide ({videoPlan.width}×{videoPlan.height} @{' '}
                    {videoPlan.fps}fps) lengkap dengan gambar, corak, bentuk vektor, karakter,
                    animasi masuk/keluar & jalur gerak, kartu kuis, subtitle, transisi halus,
                    serta campuran narasi & musik latar.
                  </p>

                  {mp4Progress && (
                    <div className="space-y-1 pt-1">
                      <div className="flex items-center justify-between text-[11px] gap-2">
                        <span className="text-sky-300 truncate">{mp4Progress.message}</span>
                        <span className="font-mono font-bold text-white tabular-nums shrink-0">
                          {mp4Progress.percent}%
                        </span>
                      </div>
                      <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 transition-all duration-150"
                          style={{ width: `${mp4Progress.percent}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* LMS SCORM 1.2 / xAPI / HTML5 CONFIGURATION */
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="pub-title" className="block text-xs font-semibold text-slate-700 mb-1">
                    Judul Paket Kursus
                  </label>
                  <input
                    id="pub-title"
                    type="text"
                    value={courseTitle}
                    onChange={(e) => setCourseTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label htmlFor="pub-id" className="block text-xs font-semibold text-slate-700 mb-1">
                    Identifier LMS (SCORM / Activity ID)
                  </label>
                  <input
                    id="pub-id"
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm font-mono focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label htmlFor="pub-pass" className="block text-xs font-semibold text-slate-700 mb-1">
                    Skor Kelulusan Minimum (KKM %)
                  </label>
                  <input
                    id="pub-pass"
                    type="number"
                    min={0}
                    max={100}
                    value={passingScore}
                    onChange={(e) => setPassingScore(Math.min(100, Math.max(0, Number(e.target.value))))}
                    className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm font-mono tabular-nums"
                  />
                </div>

                <div>
                  <label htmlFor="pub-tracking" className="block text-xs font-semibold text-slate-700 mb-1">
                    Pelacakan Penyelesaian
                  </label>
                  <select
                    id="pub-tracking"
                    value={trackingMode}
                    onChange={(e) => setTrackingMode(e.target.value as 'slides-viewed' | 'quiz-result')}
                    className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm bg-white"
                  >
                    <option value="quiz-result">Berdasarkan Hasil Kuis (Passed/Failed)</option>
                    <option value="slides-viewed">Berdasarkan Slide Dilihat (Completed)</option>
                  </select>
                </div>
              </div>

              {format === 'xapi' && (
                <div>
                  <label htmlFor="pub-lrs" className="block text-xs font-semibold text-slate-700 mb-1">
                    LRS Statement Endpoint (Opsional — dapat ditimpa oleh LMS launch URL)
                  </label>
                  <input
                    id="pub-lrs"
                    type="url"
                    value={lrsEndpoint}
                    onChange={(e) => setLrsEndpoint(e.target.value)}
                    placeholder="https://lrs.organisasi.id/xapi/statements"
                    className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm font-mono"
                  />
                </div>
              )}

              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
                  <Code2 className="w-3.5 h-3.5 text-sky-700" />
                  <span>
                    Pratinjau{' '}
                    {format === 'scorm12'
                      ? 'imsmanifest.xml (SCORM 1.2)'
                      : format === 'scorm2004'
                      ? 'imsmanifest.xml (SCORM 2004 4th Ed)'
                      : format === 'xapi'
                      ? 'tincan.xml'
                      : 'Struktur Paket HTML5'}
                  </span>
                </div>
                <pre className="p-3 rounded-lg bg-[#0F172A] text-sky-200 text-[11px] font-mono overflow-x-auto max-h-40 leading-relaxed">
                  {manifestPreview}
                </pre>
              </div>
            </>
          )}

          {errorMsg && (
            <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {errorMsg}
            </div>
          )}

          {exportSuccess && (
            <div
              data-testid="publish-export-success"
              className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-300 text-xs text-emerald-900 space-y-2.5"
            >
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <div className="font-semibold">
                    {exportSuccess.filename} berhasil dibuat dan diunduh!
                  </div>
                  <div className="text-emerald-800 mt-0.5 font-mono">{exportSuccess.detail}</div>
                </div>
              </div>
              {exportSuccess.videoUrl && (
                <div className="rounded-lg overflow-hidden border border-emerald-200 bg-slate-950">
                  <video
                    data-testid="exported-mp4-video-preview"
                    src={exportSuccess.videoUrl}
                    controls
                    playsInline
                    className="w-full max-h-56 bg-black"
                  />
                </div>
              )}
            </div>
          )}

        </form>

        {/* Pinned Frosted Glass Footer */}
        <div className="px-5 py-3 glass-modal-footer flex items-center justify-between gap-3 shrink-0">
          <div className="text-[11px] text-slate-600 min-w-0 truncate">
            {qcReport.errorsCount > 0 ? (
              <span className="text-red-700 font-medium">
                {qcReport.errorsCount} error QC terdeteksi — disarankan diperbaiki sebelum ekspor.
              </span>
            ) : (
              <span className="text-emerald-700 font-medium">
                Kualitas kursus siap diekspor (Skor QC {qcReport.score}%).
              </span>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 shrink-0">
            {isBuilding && format === 'mp4' ? (
              <button
                type="button"
                onClick={() => abortControllerRef.current?.abort()}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-red-300 bg-red-50 hover:bg-red-100 text-xs font-semibold text-red-700 whitespace-nowrap"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Batalkan Render</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={isBuilding}
                onClick={onClose}
                className="px-4 py-2 rounded-lg border border-slate-200/90 bg-white/90 text-xs font-semibold text-slate-700 hover:bg-white disabled:opacity-40 whitespace-nowrap"
              >
                Tutup
              </button>
            )}
            {format === 'storyboard-pdf' && (
              <button
                type="button"
                data-testid="download-storyboard-html-btn"
                disabled={isBuilding}
                onClick={handleDownloadStoryboardHtml}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-indigo-300 bg-indigo-50 hover:bg-indigo-100 text-xs font-semibold text-indigo-800 disabled:opacity-50 whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Unduh HTML Handout</span>
              </button>
            )}
            <button
              type="submit"
              form="publish-course-form"
              data-testid={format === 'storyboard-pdf' ? 'print-storyboard-pdf-btn' : undefined}
              disabled={isBuilding}
              className={`flex items-center gap-2 px-5 py-2 rounded-lg text-white text-xs font-semibold shadow-sm disabled:opacity-50 whitespace-nowrap ${
                format === 'mp4'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : format === 'storyboard-pdf'
                  ? 'bg-indigo-600 hover:bg-indigo-700'
                  : 'bg-gradient-to-r from-[#0284C7] to-[#2563EB] hover:from-[#0369A1] hover:to-[#1D4ED8]'
              }`}
            >
              {format === 'mp4' ? (
                <Clapperboard className="w-4 h-4" />
              ) : format === 'storyboard-pdf' ? (
                <Printer className="w-4 h-4" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              <span>
                {isBuilding
                  ? format === 'mp4'
                    ? `Merender MP4 (${mp4Progress?.percent ?? 0}%)...`
                    : format === 'storyboard-pdf'
                    ? 'Menyiapkan Storyboard PDF...'
                    : 'Mengemas Paket .ZIP...'
                  : format === 'mp4'
                  ? 'Ekspor Video MP4 (.mp4)'
                  : format === 'storyboard-pdf'
                  ? 'Cetak / Simpan PDF'
                  : `Unduh Paket ${
                      format === 'scorm12'
                        ? 'SCORM 1.2'
                        : format === 'scorm2004'
                        ? 'SCORM 2004'
                        : format === 'xapi'
                        ? 'xAPI'
                        : 'HTML5'
                    } (.zip)`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
