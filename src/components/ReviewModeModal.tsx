import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  X,
  MessageSquarePlus,
  MessageSquare,
  CheckCircle2,
  Circle,
  Trash2,
  Copy,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  MapPin,
  MousePointerClick,
  RotateCcw,
  Maximize2,
  Minimize2,
  Eye,
  EyeOff,
  Layers,
  Cloud,
  Loader2,
} from 'lucide-react';
import { AnalyticsEvent, Course, LearnerSession, ReviewPin, Slide } from '../types/course';
import { PreviewPlayerModal } from './PreviewPlayerModal';
import { buildReviewShareUrl, computeReviewPinPercent } from '../utils/reviewHelpers';

interface ReviewModeModalProps {
  isOpen: boolean;
  onClose: () => void;
  course: Course;
  initialSlideId?: string;
  reviewerDefaultName?: string;
  isStandaloneLink?: boolean;
  cloudShareId?: string | null;
  isPublishingCloud?: boolean;
  isLoadingCloudReview?: boolean;
  cloudReviewError?: string | null;
  isSignedIn?: boolean;
  onPublishCloudReview?: () => Promise<string | null>;
  onAddPinCloud?: (pin: ReviewPin) => Promise<void>;
  onTogglePinResolvedCloud?: (pinId: string, resolved: boolean) => Promise<void>;
  onDeletePinCloud?: (pinId: string) => Promise<void>;
  onUpdateReviewPins: (pins: ReviewPin[]) => void;
  onJumpToSlideInEditor: (slideId: string) => void;
  onEmitAnalytics?: (event: AnalyticsEvent, session: LearnerSession) => void;
}

type ReviewInteractionMode = 'interactive' | 'pin';

export const ReviewModeModal: React.FC<ReviewModeModalProps> = ({
  isOpen,
  onClose,
  course,
  initialSlideId,
  reviewerDefaultName = 'Reviewer',
  isStandaloneLink = false,
  cloudShareId = null,
  isPublishingCloud = false,
  isLoadingCloudReview = false,
  cloudReviewError = null,
  isSignedIn = false,
  onPublishCloudReview,
  onAddPinCloud,
  onTogglePinResolvedCloud,
  onDeletePinCloud,
  onUpdateReviewPins,
  onJumpToSlideInEditor,
  onEmitAnalytics,
}) => {
  const initialIndex = useMemo(() => {
    const found = initialSlideId
      ? course.slides.findIndex((s) => s.id === initialSlideId)
      : 0;
    return found >= 0 ? found : 0;
  }, [initialSlideId, course.slides]);

  const [slideIdx, setSlideIdx] = useState(initialIndex);
  const [replayNonce, setReplayNonce] = useState(0);
  const [activeLayerId, setActiveLayerId] = useState<string | null>(null);
  const [interactionMode, setInteractionMode] = useState<ReviewInteractionMode>('interactive');
  const [showPinsOnStage, setShowPinsOnStage] = useState(true);
  const [showCommentsDrawer, setShowCommentsDrawer] = useState<boolean>(
    () => !isStandaloneLink && (course.reviewPins?.length ?? 0) > 0
  );
  const [pinFilter, setPinFilter] = useState<'all' | 'open' | 'resolved'>('all');
  const [reviewerName, setReviewerName] = useState(reviewerDefaultName);
  const [pendingPoint, setPendingPoint] = useState<{ xPercent: number; yPercent: number } | null>(
    null
  );
  const [commentDraft, setCommentDraft] = useState('');
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isBrowserFullscreen, setIsBrowserFullscreen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setSlideIdx(initialIndex);
    setPendingPoint(null);
    setCommentDraft('');
    setInteractionMode('interactive');
    setShowCommentsDrawer(!isStandaloneLink && (course.reviewPins?.length ?? 0) > 0);
  }, [isOpen, initialIndex, isStandaloneLink]);

  useEffect(() => {
    if (!isOpen) return;
    const onFsChange = () => {
      setIsBrowserFullscreen(Boolean(document.fullscreenElement));
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (pendingPoint) {
        e.preventDefault();
        setPendingPoint(null);
        return;
      }
      if (interactionMode === 'pin') {
        e.preventDefault();
        setInteractionMode('interactive');
        return;
      }
      if (!isStandaloneLink) {
        onClose();
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, pendingPoint, interactionMode, isStandaloneLink, onClose]);

  const activeSlide = course.slides[slideIdx] ?? course.slides[0];
  const activeLayerObj = useMemo(() => {
    if (!activeLayerId || !activeSlide) return null;
    return activeSlide.layers.find((l) => l.id === activeLayerId && l.kind !== 'base') ?? null;
  }, [activeLayerId, activeSlide]);

  const allPins = course.reviewPins ?? [];
  const slidePins = useMemo(
    () => allPins.filter((p) => p.slideId === activeSlide?.id),
    [allPins, activeSlide?.id]
  );

  const filteredPins = useMemo(() => {
    return allPins.filter((p) => {
      if (pinFilter === 'open') return !p.resolved;
      if (pinFilter === 'resolved') return p.resolved;
      return true;
    });
  }, [allPins, pinFilter]);

  const handlePlayerSlideChange = useCallback((nextIdx: number, _slide: Slide) => {
    setSlideIdx((prev) => {
      if (prev !== nextIdx) {
        setPendingPoint(null);
      }
      return nextIdx;
    });
  }, []);

  const handleEmitAnalyticsSafe = useCallback(
    (event: AnalyticsEvent, session: LearnerSession) => {
      onEmitAnalytics?.(event, session);
    },
    [onEmitAnalytics]
  );

  if (!isOpen || !activeSlide) return null;

  const openCount = allPins.filter((p) => !p.resolved).length;

  const handlePinStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (interactionMode !== 'pin') return;
    const coords = computeReviewPinPercent(
      e.clientX,
      e.clientY,
      e.currentTarget.getBoundingClientRect()
    );
    if (!coords) return;
    setPendingPoint(coords);
    setCommentDraft('');
  };

  const handleAddPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingPoint || !commentDraft.trim()) return;
    const layerPrefix = activeLayerObj ? `[Layer: ${activeLayerObj.name}] ` : '';
    const newPin: ReviewPin = {
      id: `pin-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      slideId: activeSlide.id,
      xPercent: pendingPoint.xPercent,
      yPercent: pendingPoint.yPercent,
      author: reviewerName.trim() || 'Reviewer',
      comment: `${layerPrefix}${commentDraft.trim()}`,
      resolved: false,
      createdAt: new Date().toISOString(),
    };
    onUpdateReviewPins([...allPins, newPin]);
    if (cloudShareId && onAddPinCloud) {
      void onAddPinCloud(newPin);
    }
    setSelectedPinId(newPin.id);
    setPendingPoint(null);
    setCommentDraft('');
    setShowPinsOnStage(true);
    setShowCommentsDrawer(true);
  };

  const handleToggleResolve = (pinId: string) => {
    const target = allPins.find((p) => p.id === pinId);
    const nextResolved = !target?.resolved;
    onUpdateReviewPins(
      allPins.map((p) => (p.id === pinId ? { ...p, resolved: nextResolved } : p))
    );
    if (cloudShareId && onTogglePinResolvedCloud) {
      void onTogglePinResolvedCloud(pinId, nextResolved);
    }
  };

  const handleDeletePin = (pinId: string) => {
    onUpdateReviewPins(allPins.filter((p) => p.id !== pinId));
    if (cloudShareId && onDeletePinCloud) {
      void onDeletePinCloud(pinId);
    }
    if (selectedPinId === pinId) setSelectedPinId(null);
  };

  const handleCopyReviewLink = async () => {
    try {
      let targetShareId = cloudShareId || course.reviewShareId || null;
      if (!targetShareId && onPublishCloudReview && isSignedIn) {
        targetShareId = await onPublishCloudReview();
      }
      const shareKey = targetShareId || course.id;
      const shareUrl = buildReviewShareUrl(window.location.href, shareKey, activeSlide.id);
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2400);
    } catch {
      setCopiedLink(false);
    }
  };

  const handlePublishAndCopyCloudLink = async () => {
    if (!onPublishCloudReview) {
      await handleCopyReviewLink();
      return;
    }
    const publishedId = await onPublishCloudReview();
    if (!publishedId) return;
    try {
      const shareUrl = buildReviewShareUrl(window.location.href, publishedId, activeSlide.id);
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2600);
    } catch {
      setCopiedLink(false);
    }
  };

  const handleToggleBrowserFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen API may be restricted inside nested iframes
    }
  };

  const stageOverlay = (
    <div
      data-testid="review-slide-stage"
      onClick={handlePinStageClick}
      className={`absolute inset-0 z-40 rounded-xl transition-all ${
        interactionMode === 'pin'
          ? 'pointer-events-auto cursor-crosshair ring-2 ring-rose-400/90 bg-slate-950/10'
          : 'pointer-events-none'
      }`}
    >
      {/* Subtle Pin Mode Helper Banner */}
      {interactionMode === 'pin' && !pendingPoint && (
        <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-rose-600/95 text-white text-[11px] font-semibold shadow-lg flex items-center gap-1.5 whitespace-nowrap">
          <MapPin className="w-3.5 h-3.5" />
          <span>Mode Pin Aktif — Klik titik mana saja pada slide untuk menandai revisi</span>
        </div>
      )}

      {/* Existing Pins for Current Slide */}
      {showPinsOnStage &&
        slidePins.map((pin, idx) => {
          const isSel = selectedPinId === pin.id;
          return (
            <button
              key={pin.id}
              type="button"
              onClick={(ev) => {
                ev.stopPropagation();
                setSelectedPinId(pin.id);
                setShowCommentsDrawer(true);
              }}
              style={{ left: `${pin.xPercent}%`, top: `${pin.yPercent}%` }}
              title={`${pin.author}: ${pin.comment}`}
              aria-label={`Pin komentar #${idx + 1} oleh ${pin.author}`}
              className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full border-2 border-white shadow-lg text-[11px] font-extrabold flex items-center justify-center transition-transform ${
                pin.resolved ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
              } ${isSel ? 'scale-125 ring-4 ring-sky-400/70 z-30' : 'hover:scale-110 z-20'}`}
            >
              {idx + 1}
            </button>
          );
        })}

      {/* Pending New Pin Popover */}
      {pendingPoint && (
        <>
          <div
            style={{
              left: `${pendingPoint.xPercent}%`,
              top: `${pendingPoint.yPercent}%`,
            }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-sky-500 border-2 border-white shadow-lg flex items-center justify-center text-white text-xs font-bold z-30 animate-pulse"
          >
            +
          </div>
          <form
            onClick={(ev) => ev.stopPropagation()}
            onSubmit={handleAddPin}
            style={{
              left: `${Math.min(64, Math.max(4, pendingPoint.xPercent))}%`,
              top: `${Math.min(58, Math.max(8, pendingPoint.yPercent + 4))}%`,
            }}
            className="pointer-events-auto absolute z-50 w-72 p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xl space-y-2.5 text-left"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <MessageSquarePlus className="w-3.5 h-3.5 text-sky-600" />
                <span>Tambah Catatan Revisi</span>
              </span>
              <button
                type="button"
                aria-label="Batal tambah pin"
                onClick={() => setPendingPoint(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            {activeLayerObj && (
              <div className="text-[10.5px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md px-2 py-1 flex items-center gap-1.5">
                <Layers className="w-3 h-3 shrink-0" />
                <span className="truncate">Pada Layer: {activeLayerObj.name}</span>
              </div>
            )}
            <textarea
              autoFocus
              rows={3}
              value={commentDraft}
              onChange={(e) => setCommentDraft(e.target.value)}
              placeholder="Tulis komentar revisi pada titik ini..."
              className="w-full p-2.5 rounded-lg border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-sky-500"
            />
            <div className="flex justify-end gap-1.5">
              <button
                type="button"
                onClick={() => setPendingPoint(null)}
                className="px-2.5 py-1.5 rounded-md border border-slate-200 text-[11px] font-medium text-slate-600 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={!commentDraft.trim()}
                className="px-3 py-1.5 rounded-md bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-50 text-white text-[11px] font-bold"
              >
                Simpan Pin
              </button>
            </div>
          </form>
        </>
      )}
    </div>
  );

  return (
    <div
      data-testid="review-fullscreen-shell"
      className="fixed inset-0 z-[70] w-screen h-screen bg-[#0B1120] text-slate-100 flex flex-col overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Review Interaktif Layar Penuh"
    >
      {/* Balanced 3-Column Symmetrical Full-Screen Top Bar */}
      <header className="h-13 px-4 bg-[#0F172A] border-b border-slate-800 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 shrink-0">
        {/* Left: Course & Slide Identity */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-sky-500/15 border border-sky-400/35 flex items-center justify-center shrink-0">
            <MapPin className="w-4 h-4 text-sky-300" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <h1 className="text-xs sm:text-sm font-bold text-white truncate">
                {course.title}
              </h1>
              {(cloudShareId || course.reviewShareId) && (
                <span
                  data-testid="review-cloud-badge"
                  title="Tautan Review tersinkronisasi di Cloud — dapat dibuka lintas perangkat"
                  className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/35 text-emerald-200 text-[10px] font-semibold shrink-0"
                >
                  <Cloud className="w-2.5 h-2.5" />
                  <span>Cloud Aktif</span>
                </span>
              )}
              {activeLayerObj && (
                <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-[10px] font-semibold shrink-0">
                  <Layers className="w-2.5 h-2.5" />
                  <span>{activeLayerObj.name}</span>
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-400 truncate">
              {activeSlide.numberLabel} · {activeSlide.title}
            </p>
          </div>
        </div>

        {/* Center: Mode Switcher (Interactive vs Pin Drop) + Slide Pager */}
        <div className="flex items-center justify-center gap-2.5 shrink-0">
          <div
            role="group"
            aria-label="Mode interaksi reviewer"
            className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-700/80"
          >
            <button
              type="button"
              aria-pressed={interactionMode === 'interactive'}
              onClick={() => {
                setInteractionMode('interactive');
                setPendingPoint(null);
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                interactionMode === 'interactive'
                  ? 'bg-[#0284C7] text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <MousePointerClick className="w-3.5 h-3.5" />
              <span>Interaktif</span>
            </button>
            <button
              type="button"
              aria-pressed={interactionMode === 'pin'}
              onClick={() => {
                setInteractionMode('pin');
                setShowPinsOnStage(true);
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                interactionMode === 'pin'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Tandai Pin</span>
            </button>
          </div>

          <div className="h-5 w-px bg-slate-700/80 hidden sm:block" aria-hidden="true" />

          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Slide sebelumnya"
              disabled={slideIdx === 0}
              onClick={() => {
                setSlideIdx((i) => Math.max(0, i - 1));
                setPendingPoint(null);
              }}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-35 text-white transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span
              data-testid="review-slide-counter"
              className="font-mono text-xs text-slate-200 px-2 tabular-nums min-w-[56px] text-center"
            >
              {slideIdx + 1} / {course.slides.length}
            </span>
            <button
              type="button"
              aria-label="Slide berikutnya"
              disabled={slideIdx >= course.slides.length - 1}
              onClick={() => {
                setSlideIdx((i) => Math.min(course.slides.length - 1, i + 1));
                setPendingPoint(null);
              }}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-35 text-white transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Putar ulang slide"
              title="Putar ulang animasi & audio slide ini"
              onClick={() => {
                setReplayNonce((n) => n + 1);
                setPendingPoint(null);
              }}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white transition-colors ml-0.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right: Pin Visibility, Comments Drawer, Share Link, Fullscreen & Editor/Close */}
        <div className="flex items-center justify-end gap-1.5 shrink-0">
          {slidePins.length > 0 && (
            <button
              type="button"
              onClick={() => setShowPinsOnStage((v) => !v)}
              title={showPinsOnStage ? 'Sembunyikan titik pin di slide' : 'Tampilkan titik pin di slide'}
              aria-label={showPinsOnStage ? 'Sembunyikan pin di slide' : 'Tampilkan pin di slide'}
              className={`p-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1 transition-colors ${
                showPinsOnStage
                  ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                  : 'bg-slate-900 border-slate-700/60 text-slate-400 hover:text-white'
              }`}
            >
              {showPinsOnStage ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            </button>
          )}

          <button
            type="button"
            aria-expanded={showCommentsDrawer}
            onClick={() => setShowCommentsDrawer((v) => !v)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-colors ${
              showCommentsDrawer
                ? 'bg-white text-slate-900 border-white'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-100 border-slate-700'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Komentar</span>
            <span
              className={`px-1.5 py-0.2 rounded text-[10.5px] font-bold tabular-nums ${
                openCount > 0
                  ? 'bg-rose-500 text-white'
                  : showCommentsDrawer
                  ? 'bg-slate-200 text-slate-700'
                  : 'bg-slate-700 text-slate-200'
              }`}
            >
              {allPins.length}
            </span>
          </button>

          {!isStandaloneLink && onPublishCloudReview && (
            <button
              type="button"
              data-testid="publish-cloud-review-btn"
              disabled={isPublishingCloud}
              onClick={() => void handlePublishAndCopyCloudLink()}
              title={
                cloudShareId || course.reviewShareId
                  ? 'Perbarui snapshot Review di Cloud & salin tautan lintas perangkat'
                  : 'Publikasikan ke Cloud agar tautan Review dapat dibuka di perangkat lain'
              }
              className="px-2.5 py-1.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-60 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              {isPublishingCloud ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : copiedLink ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Cloud className="w-3.5 h-3.5" />
              )}
              <span className="hidden xl:inline">
                {isPublishingCloud
                  ? 'Mempublikasikan...'
                  : copiedLink
                  ? 'Link Cloud Disalin!'
                  : cloudShareId || course.reviewShareId
                  ? 'Perbarui & Salin Link'
                  : 'Bagikan Link Cloud'}
              </span>
            </button>
          )}

          {(isStandaloneLink || !onPublishCloudReview) && (
            <button
              type="button"
              onClick={() => void handleCopyReviewLink()}
              className="px-2.5 py-1.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span className="hidden xl:inline">
                {copiedLink ? 'Tautan Disalin!' : 'Salin Tautan'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => void handleToggleBrowserFullscreen()}
            title={isBrowserFullscreen ? 'Keluar layar penuh' : 'Layar penuh browser'}
            aria-label={isBrowserFullscreen ? 'Keluar layar penuh' : 'Layar penuh browser'}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
          >
            {isBrowserFullscreen ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              onJumpToSlideInEditor(activeSlide.id);
              onClose();
            }}
            title="Buka slide ini di Editor Studio"
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">
              {isStandaloneLink ? 'Buka Editor' : 'Edit Slide'}
            </span>
          </button>

          {!isStandaloneLink && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Review Mode"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* Main Full-Screen Interactive Stage + Optional Collapsible Comments Panel */}
      <div className="flex-1 min-h-0 flex overflow-hidden relative">
        {isLoadingCloudReview && (
          <div className="absolute inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex flex-col items-center justify-center gap-3 text-slate-200">
            <Loader2 className="w-8 h-8 text-sky-400 animate-spin" />
            <p className="text-sm font-semibold">Memuat proyek Review dari Cloud...</p>
          </div>
        )}
        {cloudReviewError && !isLoadingCloudReview && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg bg-amber-500/95 text-slate-950 text-xs font-semibold shadow-xl">
            {cloudReviewError}
          </div>
        )}
        {/* Live Interactive Player Stage — Always 100% Centered & Symmetrical */}
        <div className="flex-1 min-w-0 h-full relative">
          <PreviewPlayerModal
            course={course}
            initialSlideId={activeSlide.id}
            learnerName={reviewerName || 'Reviewer'}
            onClose={onClose}
            onEmitAnalytics={handleEmitAnalyticsSafe}
            embedded={true}
            forceChromeless={true}
            externalSlideIndex={slideIdx}
            externalReplayNonce={replayNonce}
            onSlideChange={handlePlayerSlideChange}
            onActiveLayerChange={setActiveLayerId}
            stageOverlay={stageOverlay}
          />
        </div>

        {/* Collapsible Right Comments Sidebar */}
        {showCommentsDrawer && (
          <aside className="w-80 xl:w-[340px] shrink-0 border-l border-slate-800 bg-slate-50 text-slate-900 flex flex-col min-h-0 shadow-2xl">
            <div className="px-4 py-3 border-b border-slate-200 bg-white flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="text-xs font-bold text-slate-900">Catatan Revisi (Pin)</h2>
                <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px] font-bold">
                  {openCount} terbuka
                </span>
              </div>
              <button
                type="button"
                aria-label="Tutup panel komentar"
                onClick={() => setShowCommentsDrawer(false)}
                className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-3.5 border-b border-slate-200 bg-white space-y-2.5">
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-slate-600">Nama Reviewer</span>
                <input
                  type="text"
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  placeholder="Nama Anda..."
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-sky-500"
                />
              </label>

              <div className="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-slate-100 text-[11px] font-semibold">
                {(
                  [
                    ['all', `Semua (${allPins.length})`],
                    ['open', `Terbuka (${openCount})`],
                    ['resolved', `Selesai (${allPins.length - openCount})`],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setPinFilter(k)}
                    className={`py-1 rounded-md transition-colors ${
                      pinFilter === k
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
              {filteredPins.length === 0 ? (
                <div className="text-center py-10 px-4 text-xs text-slate-500 space-y-2">
                  <MapPin className="w-7 h-7 text-slate-300 mx-auto" />
                  <p className="font-semibold text-slate-700">Belum ada pin komentar</p>
                  <p className="leading-relaxed">
                    Klik tombol <strong>Tandai Pin</strong> di bilah atas lalu klik titik mana pun pada
                    slide untuk menambahkan catatan revisi.
                  </p>
                  <button
                    type="button"
                    onClick={() => setInteractionMode('pin')}
                    className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Aktifkan Mode Tandai Pin</span>
                  </button>
                </div>
              ) : (
                filteredPins.map((pin) => {
                  const targetIdx = course.slides.findIndex((s) => s.id === pin.slideId);
                  const targetSlide = course.slides[targetIdx];
                  const isSelected = selectedPinId === pin.id;
                  return (
                    <div
                      key={pin.id}
                      onClick={() => {
                        setSelectedPinId(pin.id);
                        if (targetIdx >= 0) setSlideIdx(targetIdx);
                      }}
                      className={`p-3 rounded-xl border bg-white cursor-pointer transition-all space-y-2 ${
                        isSelected
                          ? 'border-sky-400 ring-2 ring-sky-100'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 ${
                                pin.resolved ? 'bg-emerald-500' : 'bg-rose-500'
                              }`}
                            />
                            <span className="text-xs font-bold text-slate-900 truncate">
                              {pin.author}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-500 mt-0.5">
                            {targetSlide
                              ? `${targetSlide.numberLabel} · ${targetSlide.title}`
                              : 'Slide'}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={(ev) => {
                              ev.stopPropagation();
                              handleToggleResolve(pin.id);
                            }}
                            title={pin.resolved ? 'Buka kembali' : 'Tandai selesai'}
                            aria-label={pin.resolved ? 'Buka kembali pin' : 'Tandai pin selesai'}
                            className={`p-1 rounded ${
                              pin.resolved
                                ? 'text-emerald-600 bg-emerald-50'
                                : 'text-slate-400 hover:text-emerald-600'
                            }`}
                          >
                            {pin.resolved ? (
                              <CheckCircle2 className="w-4 h-4" />
                            ) : (
                              <Circle className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={(ev) => {
                              ev.stopPropagation();
                              handleDeletePin(pin.id);
                            }}
                            title="Hapus pin"
                            aria-label="Hapus pin"
                            className="p-1 rounded text-slate-400 hover:text-rose-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <p
                        className={`text-xs leading-relaxed ${
                          pin.resolved ? 'line-through text-slate-400' : 'text-slate-700'
                        }`}
                      >
                        {pin.comment}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};
