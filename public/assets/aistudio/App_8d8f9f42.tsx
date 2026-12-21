import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  AnalyticsEvent,
  AnimationType,
  CanvasElement,
  CharacterExpression,
  CharacterId,
  CharacterPose,
  CollaboratorPresence,
  Course,
  ElementAnimation,
  ElementFontFamily,
  ElementType,
  EmphasisAnimationType,
  ExitAnimationType,
  ExportFormat,
  LayerTemplateId,
  LearnerSession,
  MediaLibraryItem,
  QuestionBank,
  QuizData,
  QuizType,
  Scene,
  Slide,
  SlideAudio,
  SlideBackgroundPattern,
  SlideCuePoint,
  SlideLayer,
  SlideMasterConfig,
  SlideTransitionType,
  SlideTrigger,
} from './types/course';
import {
  createDefaultQuizData,
  extractInheritedSlideDesign,
  getQuizTypeMeta,
  resolveQuizVisualTheme,
} from './utils/quizTheme';
import { createDefaultCourse, IMG_HERO_SAFETY } from './data/defaultCourse';
import { DEFAULT_SLIDE_MASTER, SlideThemePreset } from './data/designSystem';
import { getShapeDefinition } from './data/shapes';
import { CourseTemplate } from './data/templates';
import { createSeedEvents, createSeedSessions } from './data/seedAnalytics';
import {
  applyColorPaletteToCourse,
  applyColorPaletteToSlide,
  applyFontPairingToCourse,
  applyFontPairingToSlide,
  applyGlobalSlideMaster,
  applyGlobalSlideMasterToSlide,
  applySlideTheme,
  applyThemeToAllSlides,
  reindexSlides,
  resetSlideDesign,
} from './utils/courseLogic';
import {
  buildFormatPainterPatch,
  cloneCanvasElement,
  CopiedElementStyle,
  extractElementStyle,
  LayerArrangeAction,
  reorderElementInLayer,
} from './utils/canvasTransform';
import {
  buildLayerFromTemplate,
  duplicateSlideLayer,
} from './utils/interactiveOverlays';
import {
  auth,
  CloudCourseSummary,
  loadUserCloudCourses,
  recordLearnerSessionToCloud,
  saveCourseToCloud,
  signInWithGoogle,
  signOutUser,
} from './firebase';
import { RibbonHeader, RibbonTab, WorkspaceMode } from './components/RibbonHeader';
import { ScenesPanel } from './components/ScenesPanel';
import { SlideCanvas } from './components/SlideCanvas';
import { StoryView } from './components/StoryView';
import { TimelineDock } from './components/TimelineDock';
import { RightInspector } from './components/RightInspector';
import { QuizFormView } from './components/QuizFormView';
import { PreviewPlayerModal } from './components/PreviewPlayerModal';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { PublishModal } from './components/PublishModal';
import { AiGeneratorModal } from './components/AiGeneratorModal';
import { TemplatesModal } from './components/TemplatesModal';
import { PptxImportModal } from './components/PptxImportModal';
import { CollaborationDrawer } from './components/CollaborationDrawer';
import { StudioStatusBar } from './components/StudioStatusBar';
import { TriggerWizardModal } from './components/TriggerWizardModal';
import { VariablesModal } from './components/VariablesModal';
import { CharacterLibraryModal } from './components/CharacterLibraryModal';
import { QuestionBankModal } from './components/QuestionBankModal';
import { PlayerPropertiesModal } from './components/PlayerPropertiesModal';
import { SlideMasterModal } from './components/SlideMasterModal';
import { AutoChoreographModal } from './components/AutoChoreographModal';
import {
  applyAiChoreographyPlan,
  choreographEntireCourse,
  choreographSlideDeterministic,
  ChoreographyStyleId,
} from './utils/autoChoreographer';
import {
  createDefaultQuestionBanks,
  generateCaptionCuesFromNotes,
} from './utils/storylineFeatures';
import {
  buildProjectArchiveBlob,
  buildProjectFilename,
  estimateCourseStorageBreakdown,
  formatBytes,
  parseProjectArchiveInput,
} from './utils/projectFile';
import {
  createProjectSnapshot,
  deleteProjectSnapshot,
  listProjectSnapshots,
  loadLocalDraftFromDb,
  ProjectSnapshot,
  saveLocalDraftToDb,
} from './utils/localStorageDb';
import {
  computeCourseReadingStats,
  computeFittedAspectSize,
  extractCourseColorSwatches,
  probeVideoMetadata,
  replaceTextInCourse,
} from './utils/courseUtilities';
import {
  createGroupPatches,
  createUngroupPatches,
  QcAuditIssue,
} from './utils/studioProTools';
import { FindReplaceModal } from './components/FindReplaceModal';
import { ShortcutsHelpModal } from './components/ShortcutsHelpModal';
import { VersionHistoryModal } from './components/VersionHistoryModal';
import { UnsavedConfirmModal } from './components/UnsavedConfirmModal';
import { MediaLibraryModal } from './components/MediaLibraryModal';
import { IconLibraryModal } from './components/IconLibraryModal';
import { decodeSvgDataUrl } from './utils/svgIconEditor';
import {
  compressImageDataUrl,
  optimizeAllCourseImages,
  purgeUnusedMediaAssets,
} from './utils/mediaOptimizer';

interface LocalFileHandle {
  name?: string;
  createWritable: () => Promise<{
    write: (data: Blob) => Promise<void>;
    close: () => Promise<void>;
  }>;
}

const STORAGE_KEY = 'karyaline360_course_v2';
const COLLAB_COLORS = ['#0284C7', '#0D9488', '#D97706', '#7C3AED', '#DC2626', '#059669'];

function loadInitialCourse(): Course {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Course;
      if (parsed && Array.isArray(parsed.slides) && parsed.slides.length > 0) {
        return {
          ...parsed,
          questionBanks:
            parsed.questionBanks && parsed.questionBanks.length > 0
              ? parsed.questionBanks
              : createDefaultQuestionBanks(),
        };
      }
    }
  } catch {
    // Fallback to starter course
  }
  const starter = createDefaultCourse();
  return {
    ...starter,
    questionBanks:
      starter.questionBanks && starter.questionBanks.length > 0
        ? starter.questionBanks
        : createDefaultQuestionBanks(),
  };
}

export default function App() {
  const [course, setCourse] = useState<Course>(loadInitialCourse);
  const courseRef = useRef<Course>(course);
  courseRef.current = course;
  const [historyPast, setHistoryPast] = useState<Course[]>([]);
  const [historyFuture, setHistoryFuture] = useState<Course[]>([]);
  const lastCoalescedUndoRef = useRef<{ key: string; at: number } | null>(null);

  const [activeTab, setActiveTab] = useState<RibbonTab>('home');
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>('slide');
  const [activeSlideId, setActiveSlideId] = useState<string>(
    () => loadInitialCourse().slides[0]?.id ?? 'slide-1-1'
  );
  const [activeLayerId, setActiveLayerId] = useState<string>('');
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [selectedElementIds, setSelectedElementIds] = useState<string[]>([]);
  const [copiedElement, setCopiedElement] = useState<CanvasElement | null>(null);
  const [copiedStyle, setCopiedStyle] = useState<CopiedElementStyle | null>(null);
  const [isFormatPainterActive, setIsFormatPainterActive] = useState(false);
  const [copiedAnimation, setCopiedAnimation] = useState<ElementAnimation | null>(null);
  const [isAnimationPainterActive, setIsAnimationPainterActive] = useState(false);
  const [recentColors, setRecentColors] = useState<string[]>([]);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [showRulers, setShowRulers] = useState(true);
  const [zoomOverride, setZoomOverride] = useState<number | null>(null);
  const [fitScale, setFitScale] = useState(0.85);
  const [showLeftPanel, setShowLeftPanel] = useState(true);
  const [showRightPanel, setShowRightPanel] = useState(true);
  const [isTimelineCollapsed, setIsTimelineCollapsed] = useState(false);
  const [timelineHeightPx, setTimelineHeightPx] = useState(168);
  const [playheadTime, setPlayheadTime] = useState(0);
  const [isPlayingTimeline, setIsPlayingTimeline] = useState(false);
  const [animationKey, setAnimationKey] = useState(1);
  const [previewExitTrigger, setPreviewExitTrigger] = useState<{
    elementId: string;
    nonce: number;
  } | null>(null);

  const isWideCanvasMode = !showLeftPanel && !showRightPanel && isTimelineCollapsed;
  const handleToggleWideCanvasMode = useCallback(() => {
    setZoomOverride(null);
    if (!showLeftPanel && !showRightPanel && isTimelineCollapsed) {
      setShowLeftPanel(true);
      setShowRightPanel(true);
      setIsTimelineCollapsed(false);
    } else {
      setShowLeftPanel(false);
      setShowRightPanel(false);
      setIsTimelineCollapsed(true);
    }
  }, [showLeftPanel, showRightPanel, isTimelineCollapsed]);

  // Modals & Drawers
  const [showPreview, setShowPreview] = useState(false);
  const [previewSingleSlide, setPreviewSingleSlide] = useState(false);
  const [showPublish, setShowPublish] = useState(false);
  const [publishInitialFormat, setPublishInitialFormat] = useState<ExportFormat>('scorm12');
  const [audioFocusNonce, setAudioFocusNonce] = useState(0);
  const [audioFocusScope, setAudioFocusScope] = useState<{
    nonce: number;
    scope?: 'scene' | 'slide' | 'layer';
    layerId?: string;
  }>({ nonce: 0 });
  const [showAiModal, setShowAiModal] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showPptxModal, setShowPptxModal] = useState(false);
  const [showCollabDrawer, setShowCollabDrawer] = useState(false);
  const [triggerWizardSlideId, setTriggerWizardSlideId] = useState<string | null>(null);
  const [showVariablesModal, setShowVariablesModal] = useState(false);
  const [showCharacterLibrary, setShowCharacterLibrary] = useState(false);
  const [showQuestionBank, setShowQuestionBank] = useState(false);
  const [showPlayerProperties, setShowPlayerProperties] = useState(false);
  const [showVersionHistory, setShowVersionHistory] = useState(false);
  const [snapshots, setSnapshots] = useState<ProjectSnapshot[]>([]);
  const [autoSaveStatus, setAutoSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [lastAutoSavedAt, setLastAutoSavedAt] = useState<string | null>(null);
  const [activeLinkedFilename, setActiveLinkedFilename] = useState<string | null>(null);
  const [pendingUnsavedAction, setPendingUnsavedAction] = useState<{
    label: string;
    run: () => void;
  } | null>(null);
  const activeFileHandleRef = useRef<LocalFileHandle | null>(null);
  const hasHydratedDbRef = useRef(false);
  const userEditedBeforeHydrationRef = useRef(false);
  const lastAutoSnapshotTimeRef = useRef<number>(Date.now());
  const [showFindReplace, setShowFindReplace] = useState(false);
  const [showShortcutsHelp, setShowShortcutsHelp] = useState(false);
  const [showMediaLibrary, setShowMediaLibrary] = useState(false);
  const [showIconLibrary, setShowIconLibrary] = useState(false);
  const [showAutoChoreograph, setShowAutoChoreograph] = useState(false);
  const [showSlideMasterModal, setShowSlideMasterModal] = useState(false);
  const [replacingIconElementId, setReplacingIconElementId] = useState<string | null>(null);

  // Real-time Analytics state
  const [sessions, setSessions] = useState<LearnerSession[]>(() =>
    createSeedSessions(course.id)
  );
  const [events, setEvents] = useState<AnalyticsEvent[]>(() =>
    createSeedEvents(course.id)
  );

  // Firebase Auth & Cloud persistence state
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [cloudCourses, setCloudCourses] = useState<CloudCourseSummary[]>([]);
  const [isLoadingCloud, setIsLoadingCloud] = useState(false);
  const [isSavingCloud, setIsSavingCloud] = useState(false);

  // Real-time WebSocket Multi-User Collaboration state
  const clientIdRef = useRef(
    `editor-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
  );
  const myColorRef = useRef(
    COLLAB_COLORS[Math.floor(Math.random() * COLLAB_COLORS.length)]
  );
  const [roomCode, setRoomCode] = useState('STUDIO-360');
  const [displayName, setDisplayName] = useState('Instruktur 1');
  const [wsConnected, setWsConnected] = useState(false);
  const [collaborators, setCollaborators] = useState<CollaboratorPresence[]>([]);
  const wsRef = useRef<WebSocket | null>(null);
  const isRemoteUpdateRef = useRef(false);
  const lastCursorSentRef = useRef(0);
  const syncTimerRef = useRef<number | null>(null);

  // Non-blocking toast banner
  const [toast, setToast] = useState<string | null>(null);
  const notify = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Hydrate large local draft & Version History snapshots from IndexedDB on startup
  useEffect(() => {
    let cancelled = false;
    loadLocalDraftFromDb()
      .then((draft) => {
        if (cancelled) return;
        hasHydratedDbRef.current = true;
        if (draft && !userEditedBeforeHydrationRef.current) {
          setCourse({
            ...draft.course,
            questionBanks:
              draft.course.questionBanks && draft.course.questionBanks.length > 0
                ? draft.course.questionBanks
                : createDefaultQuestionBanks(),
          });
          if (draft.course.slides[0]) {
            setActiveSlideId(draft.course.slides[0].id);
          }
          setLastAutoSavedAt(draft.savedAt);
          setAutoSaveStatus('saved');
        }
      })
      .catch(() => {
        hasHydratedDbRef.current = true;
      });

    listProjectSnapshots()
      .then((list) => {
        if (!cancelled) setSnapshots(list);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  // Debounced auto-save to IndexedDB (supports hundreds of MB without localStorage 5MB quota failures)
  useEffect(() => {
    if (!hasHydratedDbRef.current) return;
    setAutoSaveStatus('saving');
    const timer = window.setTimeout(() => {
      saveLocalDraftToDb(course)
        .then(({ savedAt, sizeBytes }) => {
          setLastAutoSavedAt(savedAt);
          setAutoSaveStatus('saved');
          // Mirror lightweight courses to localStorage for instant first-paint fallback
          if (sizeBytes < 1_500_000) {
            try {
              localStorage.setItem(STORAGE_KEY, JSON.stringify(course));
            } catch {
              // Ignore localStorage quota — IndexedDB already holds the full draft safely
            }
          }
        })
        .catch(() => {
          setAutoSaveStatus('error');
        });
    }, 650);
    return () => window.clearTimeout(timer);
  }, [course]);

  // Periodic automatic local snapshot every 3 minutes when changes exist
  useEffect(() => {
    if (!hasUnsavedChanges) return;
    const now = Date.now();
    if (now - lastAutoSnapshotTimeRef.current < 180_000) return;
    lastAutoSnapshotTimeRef.current = now;
    createProjectSnapshot(course, { kind: 'auto' })
      .then(() => listProjectSnapshots())
      .then((list) => setSnapshots(list))
      .catch(() => {});
  }, [course, hasUnsavedChanges]);

  // Firebase Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      if (user?.displayName) {
        setDisplayName(user.displayName);
      }
      if (user) {
        setIsLoadingCloud(true);
        loadUserCloudCourses()
          .then((list) => setCloudCourses(list))
          .catch(() => {})
          .finally(() => setIsLoadingCloud(false));
      } else {
        setCloudCourses([]);
      }
    });
    return unsub;
  }, []);

  // Active slide and layer resolution
  const activeSlide: Slide = useMemo(() => {
    return course.slides.find((s) => s.id === activeSlideId) ?? course.slides[0];
  }, [course.slides, activeSlideId]);

  const activeLayer: SlideLayer = useMemo(() => {
    return (
      activeSlide.layers.find((l) => l.id === activeLayerId) ??
      activeSlide.layers.find((l) => l.kind === 'base') ??
      activeSlide.layers[0]
    );
  }, [activeSlide, activeLayerId]);

  const activeScene: Scene | undefined = useMemo(() => {
    return (
      course.scenes.find((sc) => sc.id === activeSlide.sceneId) ?? course.scenes[0]
    );
  }, [course.scenes, activeSlide.sceneId]);

  useEffect(() => {
    const base = activeSlide.layers.find((l) => l.kind === 'base') ?? activeSlide.layers[0];
    setActiveLayerId(base.id);
    setSelectedElementId(null);
    setSelectedElementIds([]);
    setPlayheadTime(0);
    setIsPlayingTimeline(false);
  }, [activeSlide.id]);

  // Warn before accidentally closing tab when there are unsaved changes
  useEffect(() => {
    if (!hasUnsavedChanges) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  // Real-time WebSocket Collaboration Connection
  useEffect(() => {
    let closed = false;
    let reconnectTimeout: number | null = null;

    const connect = () => {
      if (closed) return;
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const url = `${protocol}//${window.location.host}/ws`;
      const socket = new WebSocket(url);
      wsRef.current = socket;

      socket.onopen = () => {
        setWsConnected(true);
        socket.send(
          JSON.stringify({
            type: 'room:join',
            roomId: roomCode,
            clientId: clientIdRef.current,
            name: displayName,
            color: myColorRef.current,
            slideId: activeSlideId,
          })
        );
      };

      socket.onmessage = (ev) => {
        try {
          const msg = JSON.parse(String(ev.data));
          if (msg.type === 'room:init' || msg.type === 'presence:update') {
            if (Array.isArray(msg.presence)) {
              setCollaborators(msg.presence);
            }
          } else if (msg.type === 'course:synced' && msg.course) {
            isRemoteUpdateRef.current = true;
            setCourse(msg.course as Course);
            notify(`Disinkronkan dari ${msg.senderName || 'rekan tim'}`);
            window.setTimeout(() => {
              isRemoteUpdateRef.current = false;
            }, 60);
          } else if (msg.type === 'analytics:event' && msg.event) {
            setEvents((prev) => {
              if (prev.some((e) => e.id === msg.event.id)) return prev;
              return [msg.event as AnalyticsEvent, ...prev].slice(0, 100);
            });
            if (msg.session) {
              setSessions((prev) => {
                const incoming = msg.session as LearnerSession;
                const idx = prev.findIndex((s) => s.id === incoming.id);
                if (idx >= 0) {
                  const copy = [...prev];
                  copy[idx] = incoming;
                  return copy;
                }
                return [incoming, ...prev];
              });
            }
          }
        } catch {
          // Ignore malformed WS message
        }
      };

      socket.onclose = () => {
        setWsConnected(false);
        if (!closed) {
          reconnectTimeout = window.setTimeout(connect, 2500);
        }
      };

      socket.onerror = () => {
        socket.close();
      };
    };

    connect();

    return () => {
      closed = true;
      if (reconnectTimeout) window.clearTimeout(reconnectTimeout);
      wsRef.current?.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomCode, displayName]);

  // Debounced broadcast of course mutations to room peers
  const broadcastCourseChange = useCallback((nextCourse: Course) => {
    if (isRemoteUpdateRef.current) return;
    if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    syncTimerRef.current = window.setTimeout(() => {
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({
            type: 'course:patch',
            course: nextCourse,
          })
        );
      }
    }, 220);
  }, []);

  const commitCourse = useCallback(
    (updater: (prev: Course) => Course, recordUndo: boolean | string = true) => {
      userEditedBeforeHydrationRef.current = true;
      const prev = courseRef.current;
      const next = updater(prev);
      if (next === prev) return;

      const now = Date.now();
      let shouldPushHistory = false;
      if (recordUndo === true) {
        shouldPushHistory = true;
        lastCoalescedUndoRef.current = null;
      } else if (typeof recordUndo === 'string' && recordUndo.length > 0) {
        const last = lastCoalescedUndoRef.current;
        if (!last || last.key !== recordUndo || now - last.at > 650) {
          shouldPushHistory = true;
        }
        lastCoalescedUndoRef.current = { key: recordUndo, at: now };
      }

      courseRef.current = next;
      setCourse(next);
      if (shouldPushHistory) {
        setHistoryPast((h) => [...h.slice(-39), prev]);
        setHistoryFuture([]);
      }
      broadcastCourseChange(next);
      setHasUnsavedChanges(true);
    },
    [broadcastCourseChange]
  );

  const handleUndo = useCallback(() => {
    if (historyPast.length === 0) return;
    const previous = historyPast[historyPast.length - 1];
    const current = courseRef.current;
    lastCoalescedUndoRef.current = null;
    courseRef.current = previous;
    setHistoryPast((h) => h.slice(0, -1));
    setHistoryFuture((f) => [current, ...f.slice(0, 39)]);
    setCourse(previous);
    broadcastCourseChange(previous);
    setHasUnsavedChanges(true);
  }, [broadcastCourseChange, historyPast]);

  const handleRedo = useCallback(() => {
    if (historyFuture.length === 0) return;
    const next = historyFuture[0];
    const current = courseRef.current;
    lastCoalescedUndoRef.current = null;
    courseRef.current = next;
    setHistoryFuture((f) => f.slice(1));
    setHistoryPast((h) => [...h.slice(-39), current]);
    setCourse(next);
    broadcastCourseChange(next);
    setHasUnsavedChanges(true);
  }, [broadcastCourseChange, historyFuture]);

  // Timeline playback effect
  useEffect(() => {
    if (!isPlayingTimeline) return;
    const total = Math.max(8, activeSlide.duration || 10);
    const id = window.setInterval(() => {
      setPlayheadTime((t) => {
        const next = Number((t + 0.1).toFixed(1));
        if (next >= total) {
          setIsPlayingTimeline(false);
          return 0;
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [isPlayingTimeline, activeSlide.duration]);

  // Send live cursor coordinates over WebSocket (throttled to ~12Hz)
  const handleCanvasCursorMove = useCallback(
    (coords: { x: number; y: number } | null) => {
      const now = Date.now();
      if (coords && now - lastCursorSentRef.current < 80) return;
      lastCursorSentRef.current = now;
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({
            type: 'cursor:move',
            slideId: activeSlide.id,
            cursor: coords,
          })
        );
      }
    },
    [activeSlide.id]
  );

  // Slide & Element Operations
  const updateActiveSlide = useCallback(
    (updater: (slide: Slide) => Slide, recordUndo: boolean | string = true) => {
      commitCourse(
        (prev) => ({
          ...prev,
          updatedAt: new Date().toISOString(),
          slides: prev.slides.map((s) => (s.id === activeSlide.id ? updater(s) : s)),
        }),
        recordUndo
      );
    },
    [activeSlide.id, commitCourse]
  );

  const handleAddElement = (type: ElementType) => {
    const id = `el-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
    const defaults: Record<ElementType, Partial<CanvasElement>> = {
      heading: {
        name: 'Judul Baru',
        x: 64,
        y: 64,
        width: 480,
        height: 60,
        text: 'Judul Materi Baru',
        textColor: '#0F172A',
        fontSize: 28,
        fontWeight: 'bold',
      },
      text: {
        name: 'Blok Teks',
        x: 64,
        y: 140,
        width: 440,
        height: 96,
        text: 'Klik dua kali untuk menyunting paragraf materi interaktif Anda.',
        textColor: '#334155',
        fontSize: 15,
      },
      shape: {
        name: 'Bentuk Kotak',
        x: 120,
        y: 180,
        width: 240,
        height: 120,
        text: '',
        bgColor: '#E0F2FE',
        borderColor: '#0284C7',
        borderRadius: 10,
      },
      button: {
        name: 'Tombol Interaktif',
        x: 120,
        y: 360,
        width: 200,
        height: 46,
        text: 'Klik Lanjut',
        bgColor: '#0284C7',
        textColor: '#FFFFFF',
        borderRadius: 8,
        fontSize: 14,
        fontWeight: 'semibold',
        textAlign: 'center',
      },
      hotspot: {
        name: 'Area Hotspot',
        x: 400,
        y: 220,
        width: 140,
        height: 88,
        text: '',
        bgColor: '#10B981',
        textColor: '#FFFFFF',
        borderRadius: 10,
        fontSize: 14,
        fontWeight: 'bold',
        textAlign: 'center',
        hotspotShape: 'rect',
        hotspotInvisible: true,
        hotspotShowHandCursor: true,
        hotspotClickRipple: true,
        hotspotTooltip: 'Klik untuk melihat detail',
      },
      callout: {
        name: 'Kotak Callout',
        x: 520,
        y: 160,
        width: 340,
        height: 160,
        text: 'Catatan Penting:\nTambahkan poin ringkasan atau instruksi di sini.',
        bgColor: '#EFF6FF',
        textColor: '#0F172A',
        borderColor: '#0284C7',
        borderRadius: 10,
        fontSize: 14,
      },
      image: {
        name: 'Gambar Ilustrasi',
        x: 480,
        y: 90,
        width: 380,
        height: 240,
        src: IMG_HERO_SAFETY,
        alt: 'Ilustrasi materi pembelajaran',
        borderRadius: 0,
        shadow: 'none',
        lockAspectRatio: false,
        imageFit: 'contain',
      },
      marker: {
        name: 'Marker Info Interaktif',
        x: 460,
        y: 220,
        width: 44,
        height: 44,
        text: '1',
        markerIcon: 'info',
        markerPulse: 'ripple',
        markerTrigger: 'click',
        markerCardTheme: 'light',
        markerShowVisited: true,
        markerTitle: 'Info Tambahan',
        markerBody: 'Klik marker ini untuk membuka kartu penjelasan interaktif.',
        bgColor: '#0284C7',
        textColor: '#FFFFFF',
        borderRadius: 999,
        fontSize: 18,
        fontWeight: 'bold',
        textAlign: 'center',
      },
      slider: {
        name: 'Slider Interaktif',
        x: 100,
        y: 300,
        width: 360,
        height: 68,
        text: 'Skala Penilaian (%)',
        variableName: Object.keys(course.variables)[1] || 'tingkatRisiko',
        sliderMin: 0,
        sliderMax: 100,
        sliderStep: 5,
        bgColor: '#FFFFFF',
        textColor: '#0F172A',
        borderColor: '#CBD5E1',
        borderRadius: 10,
        fontSize: 13,
      },
      'input-field': {
        name: 'Input Teks Peserta',
        x: 100,
        y: 220,
        width: 360,
        height: 52,
        text: 'Input Teks',
        placeholder: 'Ketik teks di sini...',
        variableName: Object.keys(course.variables)[0] || 'namaPeserta',
        bgColor: '#FFFFFF',
        textColor: '#0F172A',
        borderColor: '#94A3B8',
        borderRadius: 8,
        fontSize: 14,
      },
      character: {
        name: 'Karakter Corporate Man',
        x: 680,
        y: 120,
        width: 210,
        height: 360,
        characterId: 'corporate-man',
        characterExpression: 'happy',
        characterPose: 'greeting',
      },
      video: {
        name: 'Video Materi MP4',
        x: 470,
        y: 120,
        width: 420,
        height: 240,
        src: '',
        borderRadius: 10,
        videoControls: true,
        videoAutoplay: false,
        videoLoop: false,
        videoMuted: false,
      },
    };

    const newEl: CanvasElement = {
      id,
      type,
      name: defaults[type].name ?? 'Objek Baru',
      x: defaults[type].x ?? 100,
      y: defaults[type].y ?? 100,
      width: defaults[type].width ?? 220,
      height: defaults[type].height ?? 60,
      text: defaults[type].text,
      src: defaults[type].src,
      alt: defaults[type].alt,
      bgColor: defaults[type].bgColor,
      textColor: defaults[type].textColor,
      borderColor: defaults[type].borderColor,
      borderRadius: defaults[type].borderRadius ?? 0,
      fontSize: defaults[type].fontSize ?? 15,
      fontWeight: defaults[type].fontWeight ?? 'normal',
      textAlign: defaults[type].textAlign ?? 'left',
      markerTitle: defaults[type].markerTitle,
      markerBody: defaults[type].markerBody,
      variableName: defaults[type].variableName,
      sliderMin: defaults[type].sliderMin,
      sliderMax: defaults[type].sliderMax,
      sliderStep: defaults[type].sliderStep,
      placeholder: defaults[type].placeholder,
      characterId: defaults[type].characterId,
      characterExpression: defaults[type].characterExpression,
      characterPose: defaults[type].characterPose,
      videoAutoplay: defaults[type].videoAutoplay,
      videoControls: defaults[type].videoControls,
      videoLoop: defaults[type].videoLoop,
      videoMuted: defaults[type].videoMuted,
      lockAspectRatio: defaults[type].lockAspectRatio,
      imageFit: defaults[type].imageFit,
      startTime: 0,
      duration: activeSlide.duration || 10,
      animation: { entrance: 'fade', durationMs: 450, delayMs: 0 },
    };

    updateActiveSlide((slide) => ({
      ...slide,
      layers: slide.layers.map((l) =>
        l.id === activeLayer.id ? { ...l, elements: [...l.elements, newEl] } : l
      ),
    }));
    handleSelectSingleElement(id);
    if (workspaceMode !== 'slide') setWorkspaceMode('slide');
  };

  const handleInsertCharacter = (config: {
    characterId: CharacterId;
    name: string;
    expression: CharacterExpression;
    pose: CharacterPose;
  }) => {
    const id = `el-char-${Date.now().toString(36)}`;
    const newEl: CanvasElement = {
      id,
      type: 'character',
      name: config.name,
      x: 680,
      y: 118,
      width: 210,
      height: 360,
      characterId: config.characterId,
      characterExpression: config.expression,
      characterPose: config.pose,
      startTime: 0,
      duration: activeSlide.duration || 10,
      animation: { entrance: 'float', durationMs: 520, delayMs: 0 },
    };
    updateActiveSlide((slide) => ({
      ...slide,
      layers: slide.layers.map((l) =>
        l.id === activeLayer.id ? { ...l, elements: [...l.elements, newEl] } : l
      ),
    }));
    handleSelectSingleElement(id);
    if (workspaceMode !== 'slide') setWorkspaceMode('slide');
    notify(`${config.name} ditambahkan ke slide ${activeSlide.numberLabel}.`);
  };

  const handleAddShape = (shapeVariant: string) => {
    const def = getShapeDefinition(shapeVariant);
    const id = `el-shp-${Date.now().toString(36)}`;
    const newEl: CanvasElement = {
      id,
      type: 'shape',
      shapeVariant: def.id,
      name: def.label,
      x: 340,
      y: 185,
      width: def.defaultWidth ?? 180,
      height: def.defaultHeight ?? 120,
      text: '',
      bgColor: def.isLine ? 'transparent' : '#0284C7',
      borderColor: def.isLine ? '#0284C7' : '#0369A1',
      borderWidth: def.isLine ? 4 : 2,
      textColor: '#FFFFFF',
      fontSize: 14,
      fontWeight: 'semibold',
      textAlign: 'center',
      startTime: 0,
      duration: activeSlide.duration || 10,
      animation: { entrance: 'zoom', durationMs: 420, delayMs: 0 },
    };
    updateActiveSlide((slide) => ({
      ...slide,
      layers: slide.layers.map((l) =>
        l.id === activeLayer.id ? { ...l, elements: [...l.elements, newEl] } : l
      ),
    }));
    handleSelectSingleElement(id);
    if (workspaceMode !== 'slide') setWorkspaceMode('slide');
    notify(`Shape "${def.label}" ditambahkan ke slide ${activeSlide.numberLabel}.`);
  };

  const handleAdd3dButton = () => {
    const id = `el-btn3d-${Date.now().toString(36)}`;
    const newEl: CanvasElement = {
      id,
      type: 'button',
      buttonStyle: '3d',
      name: 'Tombol 3D Berdenyut',
      x: 340,
      y: 390,
      width: 240,
      height: 54,
      text: 'Mulai Pembelajaran →',
      bgColor: '#0284C7',
      textColor: '#FFFFFF',
      borderRadius: 12,
      fontSize: 16,
      fontWeight: 'bold',
      textAlign: 'center',
      startTime: 0,
      duration: activeSlide.duration || 10,
      animation: {
        entrance: 'pop-bounce',
        emphasis: 'pulse',
        durationMs: 520,
        delayMs: 0,
      },
    };
    updateActiveSlide((slide) => ({
      ...slide,
      layers: slide.layers.map((l) =>
        l.id === activeLayer.id ? { ...l, elements: [...l.elements, newEl] } : l
      ),
    }));
    handleSelectSingleElement(id);
    if (workspaceMode !== 'slide') setWorkspaceMode('slide');
    notify(`Tombol 3D Berdenyut ditambahkan ke slide ${activeSlide.numberLabel}.`);
  };

  const handleAddPulsingArrow = () => {
    const id = `el-arrow-${Date.now().toString(36)}`;
    const inherited = extractInheritedSlideDesign(course, activeSlide);
    const newEl: CanvasElement = {
      id,
      type: 'shape',
      shapeVariant: 'click-pointer-cursor',
      name: 'Panah Klik Modern',
      x: 240,
      y: 360,
      width: 84,
      height: 84,
      lockAspectRatio: true,
      text: '',
      bgColor: inherited.accentColor || '#0EA5E9',
      borderColor: '#FFFFFF',
      borderWidth: 3,
      textColor: '#FFFFFF',
      shadow: 'none',
      fontSize: 13,
      fontWeight: 'bold',
      textAlign: 'center',
      startTime: 0,
      duration: activeSlide.duration || 10,
      animation: {
        entrance: 'pop-bounce',
        emphasis: 'bounce-gentle',
        easing: 'spring',
        durationMs: 520,
        delayMs: 0,
      },
      soundEffect: {
        sfxId: 'ui-pop-soft',
        trigger: 'on-appear',
        volume: 0.7,
      },
    };
    updateActiveSlide((slide) => ({
      ...slide,
      layers: slide.layers.map((l) =>
        l.id === activeLayer.id ? { ...l, elements: [...l.elements, newEl] } : l
      ),
    }));
    handleSelectSingleElement(id);
    if (workspaceMode !== 'slide') setWorkspaceMode('slide');
    notify(`Panah Klik Modern ditambahkan — Anda bisa ganti 4 gaya & arahnya di Properti kanan.`);
  };

  const handleDeleteQuizFromActiveSlide = () => {
    if (!activeSlide.quiz) return;
    updateActiveSlide((slide) => {
      const { quiz: _removed, ...rest } = slide;
      return {
        ...rest,
        layoutType: 'content',
      };
    });
    if (workspaceMode === 'quiz-form') {
      setWorkspaceMode('slide');
    }
    notify(`Kuis dihapus dari slide ${activeSlide.numberLabel} (tekan Undo untuk mengembalikan).`);
  };

  const handleSelectSingleElement = useCallback((id: string | null) => {
    setSelectedElementId(id);
    setSelectedElementIds(id ? [id] : []);
  }, []);

  const handleSelectMultipleElements = useCallback((ids: string[]) => {
    const unique = Array.from(new Set(ids));
    setSelectedElementIds(unique);
    setSelectedElementId(unique.length > 0 ? unique[unique.length - 1] : null);
  }, []);

  const handleUpdateElement = useCallback(
    (elementId: string, patch: Partial<CanvasElement>) => {
      const patchKeys = Object.keys(patch).sort().join(',');
      updateActiveSlide(
        (slide) => ({
          ...slide,
          layers: slide.layers.map((l) =>
            l.id === activeLayer.id
              ? {
                  ...l,
                  elements: l.elements.map((el) =>
                    el.id === elementId ? { ...el, ...patch } : el
                  ),
                }
              : l
          ),
        }),
        `el:${elementId}:${patchKeys}`
      );
    },
    [activeLayer.id, updateActiveSlide]
  );

  const handleUpdateElementsBatch = useCallback(
    (patches: Record<string, Partial<CanvasElement>>) => {
      const ids = Object.keys(patches).sort();
      if (ids.length === 0) return;
      updateActiveSlide(
        (slide) => ({
          ...slide,
          layers: slide.layers.map((l) =>
            l.id === activeLayer.id
              ? {
                  ...l,
                  elements: l.elements.map((el) =>
                    patches[el.id] ? { ...el, ...patches[el.id] } : el
                  ),
                }
              : l
          ),
        }),
        `batch:${ids.join(',')}`
      );
    },
    [activeLayer.id, updateActiveSlide]
  );

  const handleDeleteElement = useCallback(
    (elementId: string) => {
      updateActiveSlide((slide) => ({
        ...slide,
        layers: slide.layers.map((l) =>
          l.id === activeLayer.id
            ? { ...l, elements: l.elements.filter((el) => el.id !== elementId) }
            : l
        ),
        triggers: slide.triggers.filter((t) => t.sourceElementId !== elementId),
      }));
      setSelectedElementId(null);
      setSelectedElementIds([]);
    },
    [activeLayer.id, updateActiveSlide]
  );

  const handleDeleteElements = useCallback(
    (elementIds: string[]) => {
      const idSet = new Set(elementIds);
      if (idSet.size === 0) return;
      updateActiveSlide((slide) => ({
        ...slide,
        layers: slide.layers.map((l) =>
          l.id === activeLayer.id
            ? { ...l, elements: l.elements.filter((el) => !idSet.has(el.id)) }
            : l
        ),
        triggers: slide.triggers.filter((t) => !idSet.has(t.sourceElementId)),
      }));
      setSelectedElementId(null);
      setSelectedElementIds([]);
      notify(`${idSet.size} objek dihapus.`);
    },
    [activeLayer.id, notify, updateActiveSlide]
  );

  const handleDuplicateElement = useCallback(
    (elementId: string) => {
      const source = activeLayer.elements.find((el) => el.id === elementId);
      if (!source) return;
      const cloned = cloneCanvasElement(source, 22);
      updateActiveSlide((slide) => ({
        ...slide,
        layers: slide.layers.map((l) =>
          l.id === activeLayer.id ? { ...l, elements: [...l.elements, cloned] } : l
        ),
      }));
      handleSelectSingleElement(cloned.id);
      notify(`Objek "${source.name}" diduplikasi.`);
    },
    [activeLayer, handleSelectSingleElement, notify, updateActiveSlide]
  );

  const handleDuplicateElements = useCallback(
    (elementIds: string[]) => {
      const idSet = new Set(elementIds);
      const sources = activeLayer.elements.filter((el) => idSet.has(el.id));
      if (sources.length === 0) return;
      const clonedGroupIds = new Map<string, string>();
      const clones = sources.map((src) => {
        const c = cloneCanvasElement(src, 22);
        if (src.groupId) {
          let nextGrp = clonedGroupIds.get(src.groupId);
          if (!nextGrp) {
            nextGrp = `grp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
            clonedGroupIds.set(src.groupId, nextGrp);
          }
          c.groupId = nextGrp;
        }
        return c;
      });
      updateActiveSlide((slide) => ({
        ...slide,
        layers: slide.layers.map((l) =>
          l.id === activeLayer.id ? { ...l, elements: [...l.elements, ...clones] } : l
        ),
      }));
      handleSelectMultipleElements(clones.map((c) => c.id));
      notify(`${clones.length} objek diduplikasi sekaligus.`);
    },
    [activeLayer.elements, activeLayer.id, handleSelectMultipleElements, notify, updateActiveSlide]
  );

  const handleGroupSelected = useCallback(() => {
    const res = createGroupPatches(activeLayer.elements, selectedElementIds);
    if (!res) {
      notify('Pilih minimal 2 objek (Shift+Klik) untuk digabungkan ke dalam Grup.');
      return;
    }
    updateActiveSlide((slide) => ({
      ...slide,
      layers: slide.layers.map((l) =>
        l.id === activeLayer.id
          ? {
              ...l,
              elements: l.elements.map((el) =>
                res.patches[el.id] ? { ...el, ...res.patches[el.id] } : el
              ),
            }
          : l
      ),
    }));
    notify(`${Object.keys(res.patches).length} objek berhasil digabungkan menjadi 1 Grup.`);
  }, [activeLayer.elements, activeLayer.id, notify, selectedElementIds, updateActiveSlide]);

  const handleUngroupSelected = useCallback(() => {
    const patches = createUngroupPatches(activeLayer.elements, selectedElementIds);
    const count = patches ? Object.keys(patches).length : 0;
    if (!patches || count === 0) {
      notify('Objek terpilih belum berada di dalam Grup.');
      return;
    }
    updateActiveSlide((slide) => ({
      ...slide,
      layers: slide.layers.map((l) =>
        l.id === activeLayer.id
          ? {
              ...l,
              elements: l.elements.map((el) =>
                patches[el.id] ? { ...el, ...patches[el.id] } : el
              ),
            }
          : l
      ),
    }));
    notify(`Grup dipisahkan (${count} objek kini kembali mandiri).`);
  }, [activeLayer.elements, activeLayer.id, notify, selectedElementIds, updateActiveSlide]);

  const handleUpdateSlideCuePoints = useCallback(
    (cuePoints: SlideCuePoint[]) => {
      updateActiveSlide((slide) => ({ ...slide, cuePoints }));
    },
    [updateActiveSlide]
  );

  const registerMediaAsset = useCallback(
    (item: Omit<MediaLibraryItem, 'id' | 'addedAt'>) => {
      const trimmedSrc = item.src?.trim();
      if (!trimmedSrc) return;
      commitCourse((prev) => {
        const list = prev.mediaLibrary ?? [];
        if (list.some((m) => m.src === trimmedSrc)) return prev;
        const entry: MediaLibraryItem = {
          ...item,
          src: trimmedSrc,
          id: `media-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
          addedAt: new Date().toISOString(),
        };
        return {
          ...prev,
          mediaLibrary: [entry, ...list],
        };
      }, false);
    },
    [commitCourse]
  );

  const handleCopyElement = useCallback(
    (elementId: string) => {
      const source = activeLayer.elements.find((el) => el.id === elementId);
      if (!source) return;
      setCopiedElement(JSON.parse(JSON.stringify(source)) as CanvasElement);
      notify(`Objek "${source.name}" disalin (Ctrl+V untuk tempel ke slide mana saja).`);
    },
    [activeLayer, notify]
  );

  const handlePasteElement = useCallback(() => {
    if (!copiedElement) return;
    const pasted = cloneCanvasElement(copiedElement, 22);
    updateActiveSlide((slide) => ({
      ...slide,
      layers: slide.layers.map((l) =>
        l.id === activeLayer.id ? { ...l, elements: [...l.elements, pasted] } : l
      ),
    }));
    handleSelectSingleElement(pasted.id);
    notify(`Objek "${copiedElement.name}" ditempel ke slide ${activeSlide.numberLabel}.`);
  }, [activeLayer.id, activeSlide.numberLabel, copiedElement, handleSelectSingleElement, notify, updateActiveSlide]);

  const insertImageDataUrl = useCallback(
    (dataUrl: string, name: string, coords?: { x: number; y: number }) => {
      const proceed = (finalSrc: string, savedNote?: string) => {
        registerMediaAsset({ kind: 'image', name, src: finalSrc });
        const placeImage = (naturalW?: number, naturalH?: number) => {
          const maxW = 540;
          const maxH = 380;
          let width = 360;
          let height = 240;
          if (naturalW && naturalH && naturalW > 0 && naturalH > 0) {
            const scale = Math.min(1, maxW / naturalW, maxH / naturalH);
            width = Math.max(60, Math.round(naturalW * scale));
            height = Math.max(48, Math.round(naturalH * scale));
          }
          const x = coords
            ? Math.max(0, Math.min(960 - width, Math.round(coords.x)))
            : Math.max(20, Math.round((960 - width) / 2));
          const y = coords
            ? Math.max(0, Math.min(540 - height, Math.round(coords.y)))
            : Math.max(20, Math.round((540 - height) / 2));

          const newEl: CanvasElement = {
            id: `el-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
            type: 'image',
            name,
            x,
            y,
            width,
            height,
            lockAspectRatio: false,
            imageFit: 'contain',
            src: finalSrc,
            alt: name,
            borderRadius: 0,
            shadow: 'none',
            startTime: 0,
            duration: 10,
            animation: { entrance: 'fade', durationMs: 420, delayMs: 0 },
          };
          updateActiveSlide((slide) => ({
            ...slide,
            layers: slide.layers.map((l) =>
              l.id === activeLayer.id ? { ...l, elements: [...l.elements, newEl] } : l
            ),
          }));
          handleSelectSingleElement(newEl.id);
          notify(
            savedNote
              ? `Gambar "${name}" disisipkan (${width}×${height}px) · ${savedNote}.`
              : `Gambar "${name}" disisipkan utuh (${width}×${height}px) tanpa terpotong.`
          );
        };

        const img = new Image();
        img.onload = () => placeImage(img.naturalWidth, img.naturalHeight);
        img.onerror = () => placeImage();
        img.src = finalSrc;
      };

      if (dataUrl.startsWith('data:image/') && !dataUrl.startsWith('data:image/svg+xml')) {
        void compressImageDataUrl(dataUrl).then((res) => {
          const note = res.wasCompressed
            ? `otomatis dikompres hemat ${res.savedPercent}% (${formatBytes(res.savedBytes)})`
            : undefined;
          proceed(res.dataUrl, note);
        });
      } else {
        proceed(dataUrl);
      }
    },
    [activeLayer.id, handleSelectSingleElement, notify, registerMediaAsset, updateActiveSlide]
  );

  const insertVideoDataUrl = useCallback(
    (dataUrl: string, name: string, coords?: { x: number; y: number }) => {
      registerMediaAsset({ kind: 'video', name, src: dataUrl });
      void probeVideoMetadata(dataUrl).then(({ width: natW, height: natH }) => {
        const { width, height } = computeFittedAspectSize(natW, natH, 540, 380, 420, 236);
        const x = coords
          ? Math.max(0, Math.min(960 - width, Math.round(coords.x)))
          : Math.round((960 - width) / 2);
        const y = coords
          ? Math.max(0, Math.min(540 - height, Math.round(coords.y)))
          : Math.round((540 - height) / 2);
        const newEl: CanvasElement = {
          id: `el-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
          type: 'video',
          name,
          x,
          y,
          width,
          height,
          lockAspectRatio: true,
          src: dataUrl,
          videoControls: true,
          borderRadius: 6,
          shadow: 'soft',
          startTime: 0,
          duration: Math.max(10, activeSlide.duration || 10),
          animation: { entrance: 'fade', durationMs: 420, delayMs: 0 },
        };
        updateActiveSlide((slide) => ({
          ...slide,
          layers: slide.layers.map((l) =>
            l.id === activeLayer.id ? { ...l, elements: [...l.elements, newEl] } : l
          ),
        }));
        handleSelectSingleElement(newEl.id);
        const ratioNote = natW && natH ? ` (${natW}×${natH}, rasio asli)` : '';
        notify(`Video "${name}"${ratioNote} berhasil disisipkan ke slide ${activeSlide.numberLabel}.`);
      });
    },
    [
      activeLayer.id,
      activeSlide.duration,
      activeSlide.numberLabel,
      handleSelectSingleElement,
      notify,
      registerMediaAsset,
      updateActiveSlide,
    ]
  );

  const attachSlideAudioDataUrl = useCallback(
    (dataUrl: string, name: string, knownDurationSec?: number) => {
      const applyAudio = (dur?: number) => {
        const cleanDur =
          typeof dur === 'number' && Number.isFinite(dur) && dur > 0 ? Number(dur.toFixed(1)) : undefined;
        registerMediaAsset({ kind: 'audio', name, src: dataUrl, durationSeconds: cleanDur });

        if (activeLayer.kind !== 'base') {
          const nextLayerAudio: SlideAudio = {
            id: `laud-${Date.now().toString(36)}`,
            name,
            src: dataUrl,
            durationSeconds: cleanDur,
            startTime: 0,
            trimStart: 0,
            trimEnd: cleanDur,
            volume: 0.9,
            autostart: true,
            loop: false,
            muted: false,
          };
          updateActiveSlide((slide) => ({
            ...slide,
            layers: slide.layers.map((l) =>
              l.id === activeLayer.id ? { ...l, audio: nextLayerAudio } : l
            ),
          }));
          notify(`Audio "${name}" dipasang ke layer "${activeLayer.name}".`);
          return;
        }

        const prevDur = activeSlide.duration || 10;
        const syncedDur =
          cleanDur && cleanDur > prevDur - 0.5 ? Math.min(180, Math.ceil(cleanDur + 1)) : prevDur;
        updateActiveSlide((slide) => ({
          ...slide,
          duration: syncedDur,
          audio: {
            id: `aud-${Date.now().toString(36)}`,
            name,
            src: dataUrl,
            durationSeconds: cleanDur,
            startTime: 0,
            trimStart: 0,
            trimEnd: cleanDur,
            volume: 0.85,
            autostart: true,
            loop: false,
            muted: false,
          },
        }));
        notify(`Audio "${name}" dipasang ke slide ${activeSlide.numberLabel}.`);
      };

      if (knownDurationSec && knownDurationSec > 0) {
        applyAudio(knownDurationSec);
        return;
      }
      const probe = new Audio();
      probe.preload = 'metadata';
      probe.onloadedmetadata = () => applyAudio(probe.duration);
      probe.onerror = () => applyAudio(undefined);
      probe.src = dataUrl;
    },
    [
      activeLayer.id,
      activeLayer.kind,
      activeLayer.name,
      activeSlide.duration,
      activeSlide.numberLabel,
      notify,
      registerMediaAsset,
      updateActiveSlide,
    ]
  );

  const handleDropFileToCanvas = useCallback(
    (file: File, coords: { x: number; y: number }) => {
      const cleanName = file.name.replace(/\.[^.]+$/, '') || file.name;
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            insertImageDataUrl(reader.result, cleanName || 'Foto Kanvas', coords);
          }
        };
        reader.readAsDataURL(file);
        return;
      }
      if (file.type.startsWith('audio/')) {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            attachSlideAudioDataUrl(reader.result, file.name);
          }
        };
        reader.readAsDataURL(file);
        return;
      }
      if (file.type.startsWith('video/')) {
        if (file.size > 14 * 1024 * 1024) {
          notify('Ukuran video melebihi 14 MB untuk penyimpanan browser. Kompres MP4 atau pakai tautan video.');
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            insertVideoDataUrl(reader.result, cleanName || 'Video Slide', coords);
          }
        };
        reader.readAsDataURL(file);
        return;
      }
      notify('Format file belum didukung. Lepaskan file gambar (PNG/JPG/WebP), audio (MP3/WAV), atau video (MP4/WebM).');
    },
    [attachSlideAudioDataUrl, insertImageDataUrl, insertVideoDataUrl, notify]
  );

  const handleUploadFilesToLibrary = useCallback(
    (files: File[]) => {
      let accepted = 0;
      files.forEach((file) => {
        const cleanName = file.name.replace(/\.[^.]+$/, '') || file.name;
        if (file.type.startsWith('image/')) {
          accepted += 1;
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === 'string') {
              const rawSrc = reader.result;
              void compressImageDataUrl(rawSrc).then((res) => {
                registerMediaAsset({ kind: 'image', name: cleanName, src: res.dataUrl });
              });
            }
          };
          reader.readAsDataURL(file);
        } else if (file.type.startsWith('audio/')) {
          accepted += 1;
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === 'string') {
              const src = reader.result;
              const probe = new Audio();
              probe.preload = 'metadata';
              probe.onloadedmetadata = () =>
                registerMediaAsset({
                  kind: 'audio',
                  name: file.name,
                  src,
                  durationSeconds: Number.isFinite(probe.duration) ? Number(probe.duration.toFixed(1)) : undefined,
                });
              probe.onerror = () => registerMediaAsset({ kind: 'audio', name: file.name, src });
              probe.src = src;
            }
          };
          reader.readAsDataURL(file);
        } else if (file.type.startsWith('video/')) {
          if (file.size > 14 * 1024 * 1024) {
            notify(`Video "${file.name}" melebihi batas 14 MB.`);
            return;
          }
          accepted += 1;
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === 'string') {
              registerMediaAsset({ kind: 'video', name: cleanName, src: reader.result });
            }
          };
          reader.readAsDataURL(file);
        }
      });
      if (accepted > 0) {
        notify(`${accepted} aset media ditambahkan ke Pustaka Media proyek.`);
      }
    },
    [notify, registerMediaAsset]
  );

  const handleJumpToSlideFromQc = useCallback(
    (slideId: string, elementId?: string) => {
      const targetSlide = course.slides.find((s) => s.id === slideId);
      if (!targetSlide) return;
      setShowPublish(false);
      setWorkspaceMode('slide');
      setActiveSlideId(targetSlide.id);
      if (elementId) {
        const containingLayer =
          targetSlide.layers.find((l) => l.elements.some((el) => el.id === elementId)) ??
          targetSlide.layers.find((l) => l.kind === 'base') ??
          targetSlide.layers[0];
        if (containingLayer) setActiveLayerId(containingLayer.id);
        setSelectedElementId(elementId);
        setSelectedElementIds([elementId]);
      } else {
        const base = targetSlide.layers.find((l) => l.kind === 'base') ?? targetSlide.layers[0];
        if (base) setActiveLayerId(base.id);
        setSelectedElementId(null);
        setSelectedElementIds([]);
      }
    },
    [course.slides]
  );

  const handleAutoFixQcIssue = useCallback(
    (issue: QcAuditIssue) => {
      if (!issue.autoFixKind || !issue.slideId) return;
      if (issue.autoFixKind === 'remove-broken-trigger' && issue.triggerId) {
        commitCourse((prev) => ({
          ...prev,
          slides: prev.slides.map((s) =>
            s.id === issue.slideId
              ? { ...s, triggers: s.triggers.filter((t) => t.id !== issue.triggerId) }
              : s
          ),
        }));
        notify(`Trigger rusak pada slide ${issue.slideLabel ?? ''} telah dibersihkan.`);
        return;
      }
      if (issue.autoFixKind === 'clamp-to-stage' && issue.elementId) {
        commitCourse((prev) => ({
          ...prev,
          slides: prev.slides.map((s) =>
            s.id === issue.slideId
              ? {
                  ...s,
                  layers: s.layers.map((l) => ({
                    ...l,
                    elements: l.elements.map((el) => {
                      if (el.id !== issue.elementId) return el;
                      const w = Math.min(940, Math.max(20, el.width));
                      const h = Math.min(520, Math.max(20, el.height));
                      const x = Math.max(8, Math.min(960 - w - 8, el.x));
                      const y = Math.max(8, Math.min(540 - h - 8, el.y));
                      return { ...el, x: Math.round(x), y: Math.round(y), width: Math.round(w), height: Math.round(h) };
                    }),
                  })),
                }
              : s
          ),
        }));
        notify(`Objek pada slide ${issue.slideLabel ?? ''} telah dikembalikan ke dalam area kanvas.`);
        return;
      }
      if (issue.autoFixKind === 'auto-cc') {
        commitCourse((prev) => ({
          ...prev,
          slides: prev.slides.map((s) => {
            if (s.id !== issue.slideId || !s.audio) return s;
            const fallbackText =
              s.audio.transcript?.trim() ||
              s.notes?.trim() ||
              s.layers
                .flatMap((l) => l.elements)
                .map((e) => e.text || e.markerTitle || '')
                .filter(Boolean)
                .join('. ') ||
              s.title;
            const cues = generateCaptionCuesFromNotes(
              fallbackText,
              s.audio.durationSeconds ?? s.duration ?? 6
            );
            return {
              ...s,
              audio: {
                ...s.audio,
                captionAnimation: s.audio.captionAnimation ?? 'karaoke-pop',
                captionStyle: s.audio.captionStyle ?? 'clean-dark',
                captions: cues,
              },
            };
          }),
        }));
        notify(`Subtitle / Closed Captions otomatis dibuat untuk slide ${issue.slideLabel ?? ''}.`);
      }
    },
    [commitCourse, notify]
  );

  const handleRecordRecentColor = useCallback((hex: string) => {
    const norm = hex.trim().toUpperCase();
    if (!/^#[0-9A-F]{6}$/.test(norm)) return;
    setRecentColors((prev) => [norm, ...prev.filter((c) => c !== norm)].slice(0, 8));
  }, []);

  const handleArrangeElement = useCallback(
    (elementId: string, action: LayerArrangeAction) => {
      updateActiveSlide((slide) => ({
        ...slide,
        layers: slide.layers.map((l) =>
          l.id === activeLayer.id
            ? { ...l, elements: reorderElementInLayer(l.elements, elementId, action) }
            : l
        ),
      }));
    },
    [activeLayer.id, updateActiveSlide]
  );

  const handleMoveSlide = useCallback(
    (slideId: string, direction: 'up' | 'down') => {
      commitCourse((prev) => {
        const target = prev.slides.find((s) => s.id === slideId);
        if (!target) return prev;
        const sceneIndices: number[] = [];
        prev.slides.forEach((s, i) => {
          if (s.sceneId === target.sceneId) sceneIndices.push(i);
        });
        const pos = sceneIndices.findIndex((idx) => prev.slides[idx].id === slideId);
        const swapPos = direction === 'up' ? pos - 1 : pos + 1;
        if (pos === -1 || swapPos < 0 || swapPos >= sceneIndices.length) return prev;

        const nextSlides = [...prev.slides];
        const a = sceneIndices[pos];
        const b = sceneIndices[swapPos];
        [nextSlides[a], nextSlides[b]] = [nextSlides[b], nextSlides[a]];
        const next = { ...prev, slides: nextSlides };
        return { ...next, slides: reindexSlides(next) };
      });
    },
    [commitCourse]
  );

  const handleRenameActiveSlide = useCallback(
    (newTitle: string) => {
      updateActiveSlide((slide) => ({ ...slide, title: newTitle }), 'slide-title');
    },
    [updateActiveSlide]
  );

  const handleUpdateSlideBackground = useCallback(
    (patch: {
      backgroundColor?: string;
      backgroundGradient?: string;
      backgroundImage?: string;
    }) => {
      updateActiveSlide((slide) => ({
        ...slide,
        ...(patch.backgroundColor !== undefined
          ? { backgroundColor: patch.backgroundColor }
          : {}),
        ...(patch.backgroundGradient !== undefined
          ? { backgroundGradient: patch.backgroundGradient }
          : {}),
        ...(patch.backgroundImage !== undefined
          ? { backgroundImage: patch.backgroundImage }
          : {}),
      }));
    },
    [updateActiveSlide]
  );

  const handleUpdateSlideDuration = useCallback(
    (nextSeconds: number) => {
      const clamped = Math.max(5, Math.min(600, Math.round(nextSeconds)));
      updateActiveSlide((slide) => {
        const prevDur = Math.max(5, slide.duration || 10);
        return {
          ...slide,
          duration: clamped,
          layers: slide.layers.map((l) => ({
            ...l,
            elements: l.elements.map((el) => {
              const startTime = Math.min(el.startTime, Math.max(0, clamped - 0.5));
              if (clamped > prevDur && el.startTime + el.duration >= prevDur - 0.5) {
                return {
                  ...el,
                  duration: Number(Math.max(0.5, clamped - el.startTime).toFixed(1)),
                };
              }
              if (clamped < prevDur && startTime + el.duration > clamped) {
                return {
                  ...el,
                  startTime,
                  duration: Number(Math.max(0.5, clamped - startTime).toFixed(1)),
                };
              }
              return el;
            }),
          })),
        };
      }, 'slide-duration');
      setPlayheadTime((t) => Math.min(t, clamped));
    },
    [updateActiveSlide]
  );

  const handleCopyStyle = useCallback(
    (elementId: string) => {
      const source = activeLayer.elements.find((el) => el.id === elementId);
      if (!source) return;
      if (isFormatPainterActive) {
        setIsFormatPainterActive(false);
        return;
      }
      setCopiedStyle(extractElementStyle(source));
      setIsAnimationPainterActive(false);
      setIsFormatPainterActive(true);
      notify(`Gaya dari "${source.name}" disalin — klik objek lain di kanvas untuk menempel gaya.`);
    },
    [activeLayer.elements, isFormatPainterActive, notify]
  );

  const handleApplyCopiedStyle = useCallback(
    (elementId: string) => {
      if (!copiedStyle) return;
      const target = activeLayer.elements.find((el) => el.id === elementId);
      const patch = buildFormatPainterPatch(copiedStyle);
      updateActiveSlide((slide) => ({
        ...slide,
        layers: slide.layers.map((l) =>
          l.id === activeLayer.id
            ? {
                ...l,
                elements: l.elements.map((el) =>
                  el.id === elementId ? { ...el, ...patch } : el
                ),
              }
            : l
        ),
      }));
      setIsFormatPainterActive(false);
      notify(`Gaya berhasil ditempel ke "${target?.name ?? 'objek'}".`);
    },
    [activeLayer.elements, activeLayer.id, copiedStyle, notify, updateActiveSlide]
  );

  const handleCopyAnimation = useCallback(
    (elementId: string) => {
      const source = activeLayer.elements.find((el) => el.id === elementId);
      if (!source) return;
      if (isAnimationPainterActive) {
        setIsAnimationPainterActive(false);
        return;
      }
      setCopiedAnimation({ ...source.animation });
      setIsFormatPainterActive(false);
      setIsAnimationPainterActive(true);
      notify(
        `Animasi dari "${source.name}" disalin — klik objek lain di kanvas untuk menempel efek animasi.`
      );
    },
    [activeLayer.elements, isAnimationPainterActive, notify]
  );

  const handleApplyCopiedAnimation = useCallback(
    (elementId: string) => {
      if (!copiedAnimation) return;
      const target = activeLayer.elements.find((el) => el.id === elementId);
      updateActiveSlide((slide) => ({
        ...slide,
        layers: slide.layers.map((l) =>
          l.id === activeLayer.id
            ? {
                ...l,
                elements: l.elements.map((el) =>
                  el.id === elementId
                    ? {
                        ...el,
                        animation: {
                          ...el.animation,
                          entrance: copiedAnimation.entrance,
                          emphasis: copiedAnimation.emphasis,
                          durationMs: copiedAnimation.durationMs,
                          easing: copiedAnimation.easing,
                        },
                      }
                    : el
                ),
              }
            : l
        ),
      }));
      setIsAnimationPainterActive(false);
      setAnimationKey((k) => k + 1);
      notify(`Efek animasi ditempel ke "${target?.name ?? 'objek'}".`);
    },
    [activeLayer.elements, activeLayer.id, copiedAnimation, notify, updateActiveSlide]
  );

  const handleAutoStaggerElements = useCallback(() => {
    const stepSec = 0.5;
    let visibleCount = 0;
    updateActiveSlide((slide) => {
      const targetLayer = slide.layers.find((l) => l.id === activeLayer.id);
      const count = targetLayer
        ? targetLayer.elements.filter((el) => !el.hidden && !el.locked).length
        : 0;
      const requiredDuration = Math.max(
        slide.duration || 10,
        Math.ceil(Math.max(1, count) * stepSec + 4)
      );
      return {
        ...slide,
        duration: requiredDuration,
        layers: slide.layers.map((l) => {
          if (l.id !== activeLayer.id) return l;
          let idx = 0;
          return {
            ...l,
            elements: l.elements.map((el) => {
              if (el.hidden || el.locked) return el;
              const nextStart = Number((idx * stepSec).toFixed(1));
              idx += 1;
              visibleCount = idx;
              return {
                ...el,
                startTime: nextStart,
                duration: Math.max(2, Number((requiredDuration - nextStart).toFixed(1))),
                animation: {
                  ...el.animation,
                  entrance: el.animation.entrance === 'none' ? 'fade' : el.animation.entrance,
                  delayMs: Math.round(nextStart * 1000),
                },
              };
            }),
          };
        }),
      };
    });
    setAnimationKey((k) => k + 1);
    if (visibleCount > 0) {
      notify(`${visibleCount} objek disusun muncul berurutan dengan jeda 0,5 detik.`);
    }
  }, [activeLayer.id, notify, updateActiveSlide]);

  const handleToggleLockImages = useCallback(() => {
    const images = activeLayer.elements.filter((el) => el.type === 'image');
    if (images.length === 0) return;
    const allLocked = images.every((el) => Boolean(el.locked));
    const nextLocked = !allLocked;
    updateActiveSlide((slide) => ({
      ...slide,
      layers: slide.layers.map((l) =>
        l.id === activeLayer.id
          ? {
              ...l,
              elements: l.elements.map((el) =>
                el.type === 'image' ? { ...el, locked: nextLocked } : el
              ),
            }
          : l
      ),
    }));
    notify(
      nextLocked
        ? `${images.length} gambar pada slide dikunci agar tidak ikut tergeser.`
        : `Kunci pada ${images.length} gambar dibuka.`
    );
  }, [activeLayer.elements, activeLayer.id, notify, updateActiveSlide]);

  const handleReorderElements = useCallback(
    (fromIndex: number, toIndex: number) => {
      if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;
      updateActiveSlide((slide) => ({
        ...slide,
        layers: slide.layers.map((l) => {
          if (l.id !== activeLayer.id) return l;
          if (fromIndex >= l.elements.length || toIndex >= l.elements.length) return l;
          const next = [...l.elements];
          const [moved] = next.splice(fromIndex, 1);
          next.splice(toIndex, 0, moved);
          return { ...l, elements: next };
        }),
      }));
      notify('Urutan tumpukan (layer) objek diperbarui.');
    },
    [activeLayer.id, notify, updateActiveSlide]
  );

  const handleRenameScene = useCallback(
    (sceneId: string, title: string) => {
      commitCourse((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        scenes: prev.scenes.map((sc) => (sc.id === sceneId ? { ...sc, title } : sc)),
      }));
      notify(`Nama scene diubah menjadi "${title}".`);
    },
    [commitCourse, notify]
  );

  const handleDeleteScene = useCallback(
    (sceneId: string) => {
      if (course.scenes.length <= 1) return;
      const targetScene = course.scenes.find((sc) => sc.id === sceneId);
      const remainingScenes = course.scenes
        .filter((sc) => sc.id !== sceneId)
        .map((sc, idx) => ({ ...sc, order: idx + 1 }));
      const remainingSlides = course.slides.filter((sl) => sl.sceneId !== sceneId);
      if (remainingSlides.length === 0) return;

      commitCourse((prev) => {
        const next = {
          ...prev,
          updatedAt: new Date().toISOString(),
          scenes: remainingScenes,
          slides: remainingSlides,
        };
        return { ...next, slides: reindexSlides(next) };
      });
      if (!remainingSlides.some((sl) => sl.id === activeSlideId)) {
        const fallback = remainingSlides[0];
        setActiveSlideId(fallback.id);
        const base = fallback.layers.find((l) => l.kind === 'base') ?? fallback.layers[0];
        setActiveLayerId(base?.id ?? '');
        handleSelectSingleElement(null);
        if (!fallback.quiz && workspaceMode === 'quiz-form') {
          setWorkspaceMode('slide');
        }
      }
      notify(`Scene "${targetScene?.title ?? ''}" dihapus (tekan Ctrl+Z untuk membatalkan).`);
    },
    [activeSlideId, commitCourse, course.scenes, course.slides, handleSelectSingleElement, notify, workspaceMode]
  );

  const handleAddSlide = (
    sceneId: string,
    isQuiz = false,
    quizKind: QuizType = 'multiple-choice'
  ) => {
    const newSlideId = `slide-${Date.now().toString(36)}`;
    const inheritedDesign = extractInheritedSlideDesign(course, activeSlide);
    const quizMeta = getQuizTypeMeta(quizKind);
    const quizPayload = isQuiz
      ? createDefaultQuizData(quizKind, `q-${Date.now().toString(36)}`)
      : undefined;
    const isPoll = isQuiz && quizKind === 'poll';

    const newSlide: Slide = {
      id: newSlideId,
      sceneId,
      numberLabel: '1.x',
      title: isPoll
        ? 'Polling Interaktif Baru'
        : isQuiz
        ? `Kuis ${quizMeta.shortLabel}`
        : 'Slide Konten Baru',
      layoutType: isQuiz ? 'quiz' : 'content',
      backgroundColor: isQuiz ? inheritedDesign.backgroundColor : '#FFFFFF',
      ...(isQuiz && inheritedDesign.backgroundGradient
        ? { backgroundGradient: inheritedDesign.backgroundGradient }
        : {}),
      duration: 10,
      notes: '',
      layers: [
        {
          id: `base-${Date.now().toString(36)}`,
          name: 'Base Layer',
          kind: 'base',
          elements: isQuiz
            ? []
            : [
                {
                  id: `t-${Date.now().toString(36)}`,
                  type: 'heading',
                  name: 'Judul Slide',
                  x: 56,
                  y: 48,
                  width: 640,
                  height: 56,
                  text: 'Judul Slide Interaktif',
                  textColor: '#0F172A',
                  fontSize: 28,
                  fontWeight: 'bold',
                  textAlign: 'left',
                  startTime: 0,
                  duration: 10,
                  animation: { entrance: 'fly-left', durationMs: 450, delayMs: 0 },
                },
              ],
        },
      ],
      triggers: [],
      ...(quizPayload ? { quiz: quizPayload } : {}),
    };

    const finalNewSlide =
      course.slideMaster?.enabled && course.slideMaster.autoApplyToNewSlides !== false
        ? applyGlobalSlideMasterToSlide(newSlide, course.slideMaster, {
            applyColors: true,
            applyBackground: !isQuiz,
            applyFonts: true,
            syncQuizTheme: true,
          })
        : newSlide;

    commitCourse((prev) => {
      const next = { ...prev, slides: [...prev.slides, finalNewSlide] };
      return { ...next, slides: reindexSlides(next) };
    });
    setActiveSlideId(newSlideId);
    setWorkspaceMode(isQuiz ? 'quiz-form' : 'slide');
    if (isQuiz) {
      notify(
        isPoll
          ? 'Slide Polling ditambahkan dengan nuansa warna desain materi.'
          : `Slide Kuis (${quizMeta.shortLabel}) ditambahkan mengikuti warna desain materi.`
      );
    }
  };

  const handleDuplicateSlide = (slideId: string) => {
    const src = course.slides.find((s) => s.id === slideId);
    if (!src) return;
    const clone: Slide = JSON.parse(JSON.stringify(src));
    clone.id = `slide-${Date.now().toString(36)}`;
    clone.title = `${src.title} (Salinan)`;
    commitCourse((prev) => {
      const idx = prev.slides.findIndex((s) => s.id === slideId);
      const nextSlides = [...prev.slides];
      nextSlides.splice(idx + 1, 0, clone);
      const next = { ...prev, slides: nextSlides };
      return { ...next, slides: reindexSlides(next) };
    });
    setActiveSlideId(clone.id);
  };

  const handleDeleteSlide = (slideId: string) => {
    if (course.slides.length <= 1) return;
    const remaining = course.slides.filter((s) => s.id !== slideId);
    commitCourse((prev) => {
      const next = { ...prev, slides: remaining };
      return { ...next, slides: reindexSlides(next) };
    });
    if (activeSlideId === slideId) {
      const fallback = remaining[0];
      setActiveSlideId(fallback.id);
      const base = fallback.layers.find((l) => l.kind === 'base') ?? fallback.layers[0];
      setActiveLayerId(base?.id ?? '');
      handleSelectSingleElement(null);
      if (!fallback.quiz && workspaceMode === 'quiz-form') {
        setWorkspaceMode('slide');
      }
    }
  };

  const handleAddScene = () => {
    const order = course.scenes.length + 1;
    const stamp = Date.now().toString(36);
    const newSceneId = `scene-${stamp}`;
    const newSlideId = `slide-${stamp}`;
    const baseLayerId = `base-${stamp}`;
    const newSlide: Slide = {
      id: newSlideId,
      sceneId: newSceneId,
      numberLabel: `${order}.1`,
      title: 'Slide Konten Baru',
      layoutType: 'content',
      backgroundColor: '#FFFFFF',
      duration: 10,
      notes: '',
      layers: [
        {
          id: baseLayerId,
          name: 'Base Layer',
          kind: 'base',
          elements: [
            {
              id: `t-${stamp}`,
              type: 'heading',
              name: 'Judul Slide',
              x: 56,
              y: 48,
              width: 640,
              height: 56,
              text: 'Judul Slide Interaktif',
              textColor: '#0F172A',
              fontSize: 28,
              fontWeight: 'bold',
              textAlign: 'left',
              startTime: 0,
              duration: 10,
              animation: { entrance: 'fly-left', durationMs: 450, delayMs: 0 },
            },
          ],
        },
      ],
      triggers: [],
    };
    commitCourse((prev) => {
      const next = {
        ...prev,
        updatedAt: new Date().toISOString(),
        scenes: [...prev.scenes, { id: newSceneId, title: `${order}. Scene Baru`, order }],
        slides: [...prev.slides, newSlide],
      };
      return { ...next, slides: reindexSlides(next) };
    });
    setActiveSlideId(newSlideId);
    setActiveLayerId(baseLayerId);
    handleSelectSingleElement(null);
    setWorkspaceMode('slide');
  };

  const handleAddLayer = (templateOrEvent?: LayerTemplateId | unknown) => {
    const templateId: LayerTemplateId =
      typeof templateOrEvent === 'string' &&
      (['modal-card', 'right-drawer', 'bottom-banner', 'fullscreen-focus', 'blank'] as const).includes(
        templateOrEvent as LayerTemplateId
      )
        ? (templateOrEvent as LayerTemplateId)
        : 'modal-card';
    const { layer, triggers } = buildLayerFromTemplate(templateId, activeSlide.layers.length);
    updateActiveSlide((slide) => ({
      ...slide,
      layers: [...slide.layers, layer],
      triggers: [...slide.triggers, ...triggers],
    }));
    setActiveLayerId(layer.id);
    handleSelectSingleElement(null);
    notify(`Layer "${layer.name}" ditambahkan.`);
  };

  const handleDuplicateLayer = (layerId: string) => {
    const source = activeSlide.layers.find((l) => l.id === layerId);
    if (!source || source.kind === 'base') return;
    const { layer, triggers } = duplicateSlideLayer(source, activeSlide.triggers);
    updateActiveSlide((slide) => ({
      ...slide,
      layers: [...slide.layers, layer],
      triggers: [...slide.triggers, ...triggers],
    }));
    setActiveLayerId(layer.id);
    handleSelectSingleElement(null);
    notify(`Layer "${source.name}" diduplikat.`);
  };

  const handleRenameLayer = (layerId: string, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    updateActiveSlide((slide) => ({
      ...slide,
      layers: slide.layers.map((l) => (l.id === layerId ? { ...l, name: trimmed } : l)),
    }));
  };

  const handleLinkElementToLayer = (elementId: string, targetLayerIdOrCreate: string) => {
    const el = activeLayer.elements.find((e) => e.id === elementId);
    if (targetLayerIdOrCreate === 'create-new') {
      const baseName = el?.name ? `Detail ${el.name}` : undefined;
      const { layer, triggers } = buildLayerFromTemplate(
        'modal-card',
        activeSlide.layers.length,
        '#0284C7',
        baseName
      );
      const linkTrigger: SlideTrigger = {
        id: `trg-hs-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        event: 'click',
        sourceElementId: elementId,
        action: 'show-layer',
        targetId: layer.id,
        description: `Tampilkan layer "${layer.name}" saat ${el?.name || 'Hotspot'} diklik`,
      };
      updateActiveSlide((slide) => ({
        ...slide,
        layers: [...slide.layers, layer],
        triggers: [
          ...slide.triggers.filter(
            (t) =>
              !(
                t.sourceElementId === elementId &&
                t.event === 'click' &&
                t.action === 'show-layer'
              )
          ),
          ...triggers,
          linkTrigger,
        ],
      }));
      notify(`Hotspot terhubung ke layer baru "${layer.name}". Klik tombol Edit Layer di kanvas untuk mengisi kontennya.`);
      return;
    }

    if (!targetLayerIdOrCreate) {
      updateActiveSlide((slide) => ({
        ...slide,
        triggers: slide.triggers.filter(
          (t) =>
            !(
              t.sourceElementId === elementId &&
              t.event === 'click' &&
              t.action === 'show-layer'
            )
        ),
      }));
      notify('Hubungan Hotspot ke Layer dilepas.');
      return;
    }

    const targetLayer = activeSlide.layers.find((l) => l.id === targetLayerIdOrCreate);
    const linkTrigger: SlideTrigger = {
      id: `trg-hs-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      event: 'click',
      sourceElementId: elementId,
      action: 'show-layer',
      targetId: targetLayerIdOrCreate,
      description: `Tampilkan layer "${targetLayer?.name || 'Layer'}" saat ${el?.name || 'Hotspot'} diklik`,
    };
    updateActiveSlide((slide) => ({
      ...slide,
      triggers: [
        ...slide.triggers.filter(
          (t) =>
            !(
              t.sourceElementId === elementId &&
              t.event === 'click' &&
              t.action === 'show-layer'
            )
        ),
        linkTrigger,
      ],
    }));
    notify(`Hotspot terhubung ke layer "${targetLayer?.name ?? 'Layer'}".`);
  };

  const handleUpdateLayer = (layerId: string, patch: Partial<SlideLayer>) => {
    if (patch.audio?.src) {
      registerMediaAsset({
        kind: 'audio',
        name: patch.audio.name,
        src: patch.audio.src,
        durationSeconds: patch.audio.durationSeconds,
      });
    }
    updateActiveSlide((slide) => ({
      ...slide,
      layers: slide.layers.map((l) => (l.id === layerId ? { ...l, ...patch } : l)),
    }));
    if ('audio' in patch) {
      notify(
        patch.audio
          ? `Audio khusus "${patch.audio.name}" terpasang pada layer ini.`
          : 'Audio khusus layer dihapus.'
      );
    }
  };

  const handleUpdateSceneAudio = useCallback(
    (sceneId: string, audio: SlideAudio | undefined) => {
      const targetScene = courseRef.current.scenes.find((sc) => sc.id === sceneId);
      const prevAudioId = targetScene?.audio?.id;
      if (audio?.src) {
        registerMediaAsset({
          kind: 'audio',
          name: audio.name,
          src: audio.src,
          durationSeconds: audio.durationSeconds,
        });
      }
      commitCourse((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        scenes: prev.scenes.map((sc) => (sc.id === sceneId ? { ...sc, audio } : sc)),
      }));
      if (audio) {
        if (audio.id !== prevAudioId) {
          notify(`Audio Scene "${audio.name}" dipasang ke "${targetScene?.title ?? 'Scene'}".`);
        }
      } else if (prevAudioId) {
        notify(`Audio Scene dihapus dari "${targetScene?.title ?? 'Scene'}".`);
      }
    },
    [commitCourse, notify, registerMediaAsset]
  );

  const handleOpenAudioForScene = useCallback(
    (sceneId: string) => {
      if (workspaceMode !== 'slide') setWorkspaceMode('slide');
      if (activeSlide.sceneId !== sceneId) {
        const firstSlide = courseRef.current.slides.find((s) => s.sceneId === sceneId);
        if (firstSlide) setActiveSlideId(firstSlide.id);
      }
      setShowRightPanel(true);
      setAudioFocusScope((prev) => ({ nonce: prev.nonce + 1, scope: 'scene' }));
    },
    [activeSlide.sceneId, workspaceMode]
  );

  const handleOpenAudioForSlide = useCallback(
    (slideId: string) => {
      if (workspaceMode !== 'slide') setWorkspaceMode('slide');
      if (activeSlide.id !== slideId) {
        setActiveSlideId(slideId);
      }
      setShowRightPanel(true);
      setAudioFocusScope((prev) => ({ nonce: prev.nonce + 1, scope: 'slide' }));
    },
    [activeSlide.id, workspaceMode]
  );

  const handleSelectVectorIcon = (payload: {
    svgDataUrl: string;
    label: string;
    sizePx: number;
  }) => {
    if (replacingIconElementId) {
      handleUpdateElement(replacingIconElementId, {
        type: 'image',
        name: `Ikon ${payload.label}`,
        src: payload.svgDataUrl,
        alt: payload.label,
        iconName: undefined,
        imageFit: 'contain',
        imageMask: 'none',
        borderRadius: 0,
        shadow: 'none',
        bgColor: 'transparent',
        lockAspectRatio: true,
      });
      setReplacingIconElementId(null);
      setShowIconLibrary(false);
      notify(`Ikon diganti menjadi "${payload.label}".`);
      return;
    }

    const sz = Math.max(64, Math.min(240, Math.round(payload.sizePx || 112)));
    const newEl: CanvasElement = {
      id: `icon-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      type: 'image',
      name: `Ikon ${payload.label}`,
      src: payload.svgDataUrl,
      alt: payload.label,
      imageFit: 'contain',
      imageMask: 'none',
      lockAspectRatio: true,
      x: Math.round((960 - sz) / 2),
      y: Math.round((540 - sz) / 2),
      width: sz,
      height: sz,
      borderRadius: 0,
      shadow: 'none',
      startTime: 0,
      duration: Math.max(8, activeSlide.duration || 10),
      animation: { entrance: 'pop-bounce', durationMs: 420, delayMs: 0 },
    };
    updateActiveSlide((slide) => ({
      ...slide,
      layers: slide.layers.map((l) =>
        l.id === activeLayer.id ? { ...l, elements: [...l.elements, newEl] } : l
      ),
    }));
    handleSelectSingleElement(newEl.id);
    setShowIconLibrary(false);
    notify(`Ikon "${payload.label}" disisipkan langsung ke slide.`);
  };

  const handlePurgeUnusedMedia = () => {
    const res = purgeUnusedMediaAssets(course);
    if (res.removedCount === 0) {
      notify('Tidak ada aset media tidak terpakai untuk dibersihkan.');
      return;
    }
    commitCourse(() => res.course);
    notify(
      `${res.removedCount} aset media tidak terpakai dibersihkan (hemat ~${formatBytes(
        res.reclaimedBytes
      )}).`
    );
  };

  const handleOptimizeAllImages = async () => {
    const res = await optimizeAllCourseImages(course);
    if (res.compressedCount === 0) {
      notify('Semua foto di proyek ini sudah optimal dan ringan.');
      return;
    }
    commitCourse(() => res.course);
    notify(
      `${res.compressedCount} foto berhasil dikompres otomatis — total hemat ${formatBytes(
        res.totalSavedBytes
      )}!`
    );
  };

  const handleInsertTemplate = (tpl: CourseTemplate) => {
    const built = tpl.buildSlide(activeSlide.sceneId, '1.x');
    commitCourse((prev) => {
      const next = { ...prev, slides: [...prev.slides, built] };
      return { ...next, slides: reindexSlides(next) };
    });
    setActiveSlideId(built.id);
    setWorkspaceMode('slide');
    notify(`Template "${tpl.name}" ditambahkan ke kursus.`);
  };

  const handleInsertMultiSlides = (
    newSlides: Slide[],
    courseMeta?: { title: string; subtitle: string }
  ) => {
    if (newSlides.length === 0) return;
    commitCourse((prev) => {
      const next: Course = {
        ...prev,
        ...(courseMeta ? { title: courseMeta.title, subtitle: courseMeta.subtitle } : {}),
        slides: [...prev.slides, ...newSlides],
      };
      return { ...next, slides: reindexSlides(next) };
    });
    setActiveSlideId(newSlides[0].id);
    setWorkspaceMode('slide');
    notify(`${newSlides.length} slide berhasil ditambahkan.`);
  };

  const handleEmitAnalytics = useCallback(
    (event: AnalyticsEvent, session: LearnerSession) => {
      setEvents((prev) => {
        if (prev.some((e) => e.id === event.id)) return prev;
        return [event, ...prev].slice(0, 100);
      });
      setSessions((prev) => {
        const idx = prev.findIndex((s) => s.id === session.id);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = session;
          return copy;
        }
        return [session, ...prev];
      });

      // Push live event via WebSocket to other collaborators viewing Analytics
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({
            type: 'analytics:push',
            event,
            session,
          })
        );
      }

      // Persist to REST API log without triggering a duplicate room broadcast
      fetch('/api/analytics/event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...event, roomId: roomCode, skipBroadcast: true }),
      }).catch(() => {});

      // If signed into Firebase, record completed/passed session to Firestore
      if (firebaseUser && (session.status === 'passed' || session.status === 'failed')) {
        recordLearnerSessionToCloud(course.id, session).catch(() => {});
      }
    },
    [course.id, firebaseUser, roomCode]
  );

  // Firebase Auth + Cloud Save handlers
  const handleGoogleSignIn = async () => {
    try {
      await signInWithGoogle();
      notify('Berhasil masuk dengan akun Google.');
    } catch {
      notify('Login Google dibatalkan atau popup diblokir browser.');
    }
  };

  const handleGoogleSignOut = async () => {
    await signOutUser();
    notify('Berhasil keluar dari akun Google.');
  };

  const handleSaveCloud = async () => {
    if (!firebaseUser) {
      await handleGoogleSignIn();
      return;
    }
    setIsSavingCloud(true);
    try {
      const stats = await saveCourseToCloud(course, roomCode);
      const list = await loadUserCloudCourses();
      setCloudCourses(list);
      setHasUnsavedChanges(false);
      const notes: string[] = [`${formatBytes(stats.savedBytes)}`];
      if (stats.compressedImages > 0) {
        notes.push(`${stats.compressedImages} gambar dioptimalkan`);
      }
      if (stats.strippedAudio > 0) {
        notes.push(`${stats.strippedAudio} audio besar tetap aman di file .story lokal`);
      }
      if (stats.strippedImages > 0) {
        notes.push(`${stats.strippedImages} gambar berlebih diringkas untuk batas 1 MB Cloud`);
      }
      notify(`Kursus tersimpan ke Cloud (${notes.join(' · ')}).`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menyimpan ke Cloud.');
    } finally {
      setIsSavingCloud(false);
    }
  };

  const projectFileInputRef = useRef<HTMLInputElement | null>(null);

  const triggerBlobDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const saveProjectArchive = useCallback(
    async (forceSaveAs: boolean): Promise<boolean> => {
      const filename = buildProjectFilename(course.title);
      try {
        const { blob, compressedBytes, uncompressedBytes, mediaCount } =
          await buildProjectArchiveBlob(course);
        const savedRatio =
          uncompressedBytes > 0
            ? Math.max(0, Math.round((1 - compressedBytes / uncompressedBytes) * 100))
            : 0;

        // 1. Direct overwrite when Save (Ctrl+S) is pressed and a local file handle is already linked
        if (!forceSaveAs && activeFileHandleRef.current) {
          try {
            const writable = await activeFileHandleRef.current.createWritable();
            await writable.write(blob);
            await writable.close();
            setHasUnsavedChanges(false);
            notify(
              `Tersimpan ke "${activeFileHandleRef.current.name || filename}" (${formatBytes(compressedBytes)}${savedRatio > 5 ? `, hemat ${savedRatio}%` : ''}).`
            );
            return true;
          } catch {
            // Handle permission expired — fall through to picker/download
            activeFileHandleRef.current = null;
            setActiveLinkedFilename(null);
          }
        }

        // 2. Try File System Access API Save Picker when supported outside restricted iframes
        const pickerFn = (
          window as unknown as {
            showSaveFilePicker?: (opts: {
              suggestedName: string;
              types: { description: string; accept: Record<string, string[]> }[];
            }) => Promise<LocalFileHandle>;
          }
        ).showSaveFilePicker;

        if (typeof pickerFn === 'function') {
          try {
            const handle = await pickerFn({
              suggestedName: filename,
              types: [
                {
                  description: 'KaryaLine 360 Project (.story)',
                  accept: { 'application/zip': ['.story'] },
                },
              ],
            });
            const writable = await handle.createWritable();
            await writable.write(blob);
            await writable.close();
            activeFileHandleRef.current = handle;
            setActiveLinkedFilename(handle.name || filename);
            setHasUnsavedChanges(false);
            notify(
              `Proyek "${handle.name || filename}" tersimpan (${formatBytes(compressedBytes)}${mediaCount > 0 ? `, ${mediaCount} media terkompresi` : ''}). Ctrl+S berikutnya akan menimpa file ini langsung.`
            );
            return true;
          } catch (err) {
            if (err instanceof DOMException && err.name === 'AbortError') {
              return false;
            }
            // Cross-origin iframe SecurityError or unsupported picker -> fallback to download
          }
        }

        // 3. Universal browser download fallback (compressed .story archive)
        triggerBlobDownload(blob, filename);
        setHasUnsavedChanges(false);
        notify(
          `Proyek "${filename}" diunduh (${formatBytes(compressedBytes)}${savedRatio > 5 ? `, terkompresi hemat ${savedRatio}%` : ''}).`
        );
        return true;
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Gagal mengemas berkas proyek .story.');
        return false;
      }
    },
    [course, notify]
  );

  const handleSaveProject = useCallback(() => {
    return saveProjectArchive(false);
  }, [saveProjectArchive]);

  const handleSaveProjectAs = useCallback(() => {
    return saveProjectArchive(true);
  }, [saveProjectArchive]);

  const runWithUnsavedGuard = useCallback(
    (actionLabel: string, action: () => void) => {
      if (!hasUnsavedChanges) {
        action();
        return;
      }
      setPendingUnsavedAction({ label: actionLabel, run: action });
    },
    [hasUnsavedChanges]
  );

  const handleTriggerOpenProjectFile = useCallback(() => {
    runWithUnsavedGuard('membuka berkas proyek .story baru', () => {
      projectFileInputRef.current?.click();
    });
  }, [runWithUnsavedGuard]);

  const applyLoadedCourseState = useCallback(
    (loaded: Course, message: string) => {
      // Save safety snapshot of previous course before replacing workspace
      createProjectSnapshot(course, {
        kind: 'auto',
        note: `Cadangan sebelum membuka "${loaded.title}"`,
      })
        .then(() => listProjectSnapshots())
        .then((list) => setSnapshots(list))
        .catch(() => {});

      userEditedBeforeHydrationRef.current = true;
      activeFileHandleRef.current = null;
      setActiveLinkedFilename(null);
      setCourse(loaded);
      setHistoryPast([]);
      setHistoryFuture([]);
      setHasUnsavedChanges(false);
      if (loaded.slides[0]) {
        setActiveSlideId(loaded.slides[0].id);
        const base =
          loaded.slides[0].layers.find((l) => l.kind === 'base') ??
          loaded.slides[0].layers[0];
        setActiveLayerId(base?.id ?? '');
      }
      setSelectedElementId(null);
      setSelectedElementIds([]);
      setWorkspaceMode('slide');
      notify(message);
    },
    [course, notify]
  );

  const handleOpenProjectFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;
      try {
        const buffer = await file.arrayBuffer();
        const loaded = await parseProjectArchiveInput(buffer);
        applyLoadedCourseState(
          loaded,
          `Proyek "${loaded.title}" (${loaded.slides.length} slide) berhasil dibuka.`
        );
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Gagal membuka berkas proyek.');
      }
    },
    [applyLoadedCourseState, notify]
  );

  const handleCreateManualSnapshot = useCallback(
    async (note: string) => {
      await createProjectSnapshot(course, { kind: 'manual', note });
      const list = await listProjectSnapshots();
      setSnapshots(list);
      notify(`Titik cadangan "${note}" berhasil disimpan di Riwayat Versi.`);
    },
    [course, notify]
  );

  const handleDeleteSnapshot = useCallback(
    async (id: string) => {
      await deleteProjectSnapshot(id);
      const list = await listProjectSnapshots();
      setSnapshots(list);
      notify('Titik cadangan dihapus.');
    },
    [notify]
  );

  const handleRestoreSnapshot = useCallback(
    (snap: ProjectSnapshot) => {
      applyLoadedCourseState(
        JSON.parse(JSON.stringify(snap.course)) as Course,
        `Versi "${snap.note}" (${snap.slidesCount} slide) berhasil dipulihkan.`
      );
    },
    [applyLoadedCourseState]
  );

  // Global clipboard image paste (Ctrl+V screenshot directly onto active slide!)
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (!file) continue;
          e.preventDefault();
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === 'string') {
              insertImageDataUrl(reader.result, 'Tangkapan Layar');
            }
          };
          reader.readAsDataURL(file);
          return;
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [insertImageDataUrl]);

  // Toggle Timeline Play/Pause (restarts cleanly from 0 if playhead reached end)
  const handleToggleTimelinePlay = useCallback(() => {
    const dur = Math.max(1, activeSlide.duration || 10);
    setIsPlayingTimeline((playing) => {
      if (!playing) {
        if (playheadTime >= dur - 0.15) {
          setPlayheadTime(0);
          setAnimationKey((k) => k + 1);
        } else if (playheadTime <= 0.05) {
          setAnimationKey((k) => k + 1);
        }
        return true;
      }
      return false;
    });
  }, [activeSlide.duration, playheadTime]);

  // Direct Timeline waveform drag/trim/mute audio update (quiet — avoids toast spam & history flood)
  const handleUpdateSlideAudioFromTimeline = useCallback(
    (audio: SlideAudio | undefined) => {
      const prevDur = activeSlide.duration || 10;
      const startTime = Math.max(0, audio?.startTime ?? 0);
      const rawDur = audio?.durationSeconds ?? 0;
      const trimStart = Math.max(0, audio?.trimStart ?? 0);
      const trimEnd = audio?.trimEnd ?? rawDur;
      const clipEndSec = audio ? startTime + Math.max(0.4, trimEnd - trimStart) : 0;
      const syncedDur =
        audio && clipEndSec > prevDur - 0.3
          ? Math.min(180, Math.ceil(clipEndSec + 0.5))
          : prevDur;
      updateActiveSlide(
        (s) => ({
          ...s,
          audio,
          duration: syncedDur,
        }),
        false
      );
    },
    [activeSlide.duration, updateActiveSlide]
  );

  // Direct Timeline drag/trim/mute update for custom Slide Layer voiceover (alongside Base Layer)
  const handleUpdateLayerAudioFromTimeline = useCallback(
    (layerId: string, audio: SlideAudio | undefined) => {
      updateActiveSlide(
        (s) => ({
          ...s,
          layers: s.layers.map((l) => (l.id === layerId ? { ...l, audio } : l)),
        }),
        false
      );
    },
    [updateActiveSlide]
  );

  const handleReplayExitAnimation = useCallback(
    (elementId?: string) => {
      const targetId = elementId || selectedElementId;
      if (!targetId) return;
      setPreviewExitTrigger((prev) => ({
        elementId: targetId,
        nonce: (prev?.nonce ?? 0) + 1,
      }));
    },
    [selectedElementId]
  );

  // 1-Click Auto Animation Director (Instant Deterministic for Active Slide)
  const handleApplyAutoChoreographSlide = useCallback(
    (options: {
      styleId: ChoreographyStyleId;
      syncWithAudio: boolean;
      applyTransition: boolean;
      autoPlayPreview: boolean;
    }) => {
      const result = choreographSlideDeterministic(activeSlide, {
        style: options.styleId,
        syncWithAudio: options.syncWithAudio,
        applyTransition: options.applyTransition,
      });
      updateActiveSlide(() => result.slide, true);
      setPlayheadTime(0);
      setAnimationKey((k) => k + 1);
      if (options.autoPlayPreview) {
        setIsPlayingTimeline(true);
      }
      notify(
        `Auto Animasi (${result.animatedCount} objek) diterapkan ke Slide ${activeSlide.numberLabel}!`
      );
    },
    [activeSlide, notify, updateActiveSlide]
  );

  // 1-Click AI Director (Gemini reads canvas visuals + narration captions to synchronize In/Stay/Out)
  const handleApplyAiChoreographSlide = useCallback(
    async (options: {
      styleId: ChoreographyStyleId;
      applyTransition: boolean;
      autoPlayPreview: boolean;
    }) => {
      const baseLayer =
        activeSlide.layers.find((l) => l.kind === 'base') ?? activeSlide.layers[0];
      if (!baseLayer || baseLayer.elements.length === 0) {
        throw new Error('Slide aktif belum memiliki objek untuk dianimasikan.');
      }

      const captureImageThumbnail = async (
        src: string
      ): Promise<{ mimeType: string; data: string } | null> => {
        if (!src || src.startsWith('blob:') === false && !src.startsWith('data:') && !src.startsWith('/') && !src.startsWith('http')) {
          return null;
        }
        return new Promise((resolve) => {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          let settled = false;
          const finish = (val: { mimeType: string; data: string } | null) => {
            if (settled) return;
            settled = true;
            window.clearTimeout(timer);
            resolve(val);
          };
          const timer = window.setTimeout(() => finish(null), 1500);
          img.onload = () => {
            try {
              const natW = img.naturalWidth || img.width || 240;
              const natH = img.naturalHeight || img.height || 160;
              const maxSide = 280;
              const ratio = Math.min(1, maxSide / Math.max(natW, natH));
              const w = Math.max(32, Math.round(natW * ratio));
              const h = Math.max(32, Math.round(natH * ratio));
              const canvas = document.createElement('canvas');
              canvas.width = w;
              canvas.height = h;
              const ctx = canvas.getContext('2d');
              if (!ctx) {
                finish(null);
                return;
              }
              ctx.fillStyle = '#FFFFFF';
              ctx.fillRect(0, 0, w, h);
              ctx.drawImage(img, 0, 0, w, h);
              const dataUrl = canvas.toDataURL('image/jpeg', 0.62);
              const base64 = dataUrl.split(',')[1];
              if (base64 && base64.length < 180_000) {
                finish({ mimeType: 'image/jpeg', data: base64 });
              } else {
                finish(null);
              }
            } catch {
              finish(null);
            }
          };
          img.onerror = () => finish(null);
          img.src = src;
        });
      };

      const elementsPayload = baseLayer.elements.map((el) => ({
        id: el.id,
        type: el.type,
        name: el.name,
        text: (el.text || el.markerTitle || '').slice(0, 140),
        alt: (el.alt || '').slice(0, 140),
        shapeVariant: el.shapeVariant,
        iconName: el.iconName,
        x: Math.round(el.x),
        y: Math.round(el.y),
        width: Math.round(el.width),
        height: Math.round(el.height),
        fontSize: el.fontSize,
        groupId: el.groupId,
      }));

      const imageCandidates = baseLayer.elements
        .filter((el) => el.type === 'image' && !el.hidden && Boolean(el.src))
        .slice(0, 8);
      const rawThumbs = await Promise.all(
        imageCandidates.map(async (el) => {
          const captured = await captureImageThumbnail(el.src || '');
          if (!captured) return null;
          return {
            id: el.id,
            name: el.name,
            mimeType: captured.mimeType,
            data: captured.data,
          };
        })
      );
      const imageThumbnails = rawThumbs.filter(
        (t): t is { id: string; name: string; mimeType: string; data: string } => t !== null
      );

      const narrationText =
        activeSlide.audio?.transcript?.trim() ||
        activeSlide.audio?.captions?.map((c) => c.text).join(' ') ||
        activeSlide.notes?.trim() ||
        '';
      const audioDurationSec = activeSlide.audio?.durationSeconds ?? 0;

      const res = await fetch('/api/ai/choreograph-slide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slideTitle: activeSlide.title,
          styleId: options.styleId,
          narrationText,
          audioDurationSec,
          slideDurationSec: activeSlide.duration || 10,
          cuePoints: activeSlide.cuePoints ?? [],
          captions: activeSlide.audio?.captions ?? [],
          elements: elementsPayload,
          imageThumbnails,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !Array.isArray(data.plan)) {
        throw new Error(data.error || 'AI Sutradara gagal menyusun koreografi slide ini.');
      }

      const aiRes = applyAiChoreographyPlan(activeSlide, {
        plan: data.plan,
        transition: options.applyTransition ? data.transition : undefined,
        summary: data.summary,
      });
      updateActiveSlide(() => aiRes.slide, true);
      setPlayheadTime(0);
      setAnimationKey((k) => k + 1);
      if (options.autoPlayPreview) {
        setIsPlayingTimeline(true);
      }
      notify(aiRes.summary);
    },
    [activeSlide, notify, updateActiveSlide]
  );

  // 1-Click Auto Animation Director across Entire Course
  const handleApplyAutoChoreographAll = useCallback(
    (options: {
      styleId: ChoreographyStyleId;
      syncWithAudio: boolean;
      applyTransition: boolean;
      autoPlayPreview: boolean;
    }) => {
      const res = choreographEntireCourse(course, {
        style: options.styleId,
        syncWithAudio: options.syncWithAudio,
        applyTransition: options.applyTransition,
      });
      commitCourse(() => res.course, true);
      setPlayheadTime(0);
      setAnimationKey((k) => k + 1);
      if (options.autoPlayPreview) {
        setIsPlayingTimeline(true);
      }
      notify(
        `Auto Animasi diterapkan ke ${res.slidesUpdated} slide (${res.totalAnimated} objek sekaligus)!`
      );
    },
    [commitCourse, course, notify]
  );

  // Global keyboard shortcuts: Space (Play/Pause Timeline), Ctrl+S, Ctrl+O, Ctrl+Z/Y, Ctrl+H (Find & Replace), Ctrl+0 (Fit), ? (Shortcuts Help)
  useEffect(() => {
    const anyModalOpen =
      showPreview ||
      showPublish ||
      showAiModal ||
      showTemplates ||
      showPptxModal ||
      showCollabDrawer ||
      Boolean(triggerWizardSlideId) ||
      showVariablesModal ||
      showCharacterLibrary ||
      showQuestionBank ||
      showPlayerProperties ||
      showVersionHistory ||
      showFindReplace ||
      showShortcutsHelp ||
      showMediaLibrary ||
      showIconLibrary ||
      showAutoChoreograph ||
      showSlideMasterModal ||
      Boolean(pendingUnsavedAction);

    const onShortcut = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      const isTyping =
        tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || Boolean(target?.isContentEditable);

      // Spacebar toggles Timeline Play / Pause when editing slide canvas
      if (
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        e.code === 'Space' &&
        !isTyping &&
        workspaceMode === 'slide' &&
        !anyModalOpen
      ) {
        e.preventDefault();
        handleToggleTimelinePlay();
        return;
      }

      if (!e.ctrlKey && !e.metaKey && !e.altKey && e.key === '?' && !isTyping) {
        e.preventDefault();
        setShowShortcutsHelp((v) => !v);
        return;
      }

      if (!(e.ctrlKey || e.metaKey)) return;
      const key = e.key.toLowerCase();
      if (key === 's') {
        e.preventDefault();
        if (e.shiftKey) {
          void handleSaveProjectAs();
        } else {
          void handleSaveProject();
        }
        return;
      }
      if (key === 'o') {
        e.preventDefault();
        handleTriggerOpenProjectFile();
        return;
      }
      if (key === 'h') {
        e.preventDefault();
        setShowFindReplace(true);
        return;
      }
      if (key === '0' && !isTyping) {
        e.preventDefault();
        setZoomOverride(null);
        return;
      }
      if ((key === '=' || key === '+') && !isTyping) {
        e.preventDefault();
        const curr = zoomOverride ?? fitScale;
        setZoomOverride(Number(Math.min(2.0, curr + 0.12).toFixed(2)));
        return;
      }
      if (key === '-' && !isTyping) {
        e.preventDefault();
        const curr = zoomOverride ?? fitScale;
        setZoomOverride(Number(Math.max(0.35, curr - 0.12).toFixed(2)));
        return;
      }
      if (key === '\\' && !isTyping && workspaceMode === 'slide') {
        e.preventDefault();
        handleToggleWideCanvasMode();
        return;
      }
      if (isTyping) return;
      if (key === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if (key === 'y' || (key === 'z' && e.shiftKey)) {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', onShortcut);
    return () => window.removeEventListener('keydown', onShortcut);
  }, [
    handleSaveProject,
    handleSaveProjectAs,
    handleTriggerOpenProjectFile,
    handleUndo,
    handleRedo,
    handleToggleTimelinePlay,
    handleToggleWideCanvasMode,
    zoomOverride,
    fitScale,
    workspaceMode,
    showPreview,
    showPublish,
    showAiModal,
    showTemplates,
    showPptxModal,
    showCollabDrawer,
    triggerWizardSlideId,
    showVariablesModal,
    showCharacterLibrary,
    showQuestionBank,
    showPlayerProperties,
    showVersionHistory,
    showFindReplace,
    showShortcutsHelp,
    showMediaLibrary,
    showIconLibrary,
    showAutoChoreograph,
    showSlideMasterModal,
    pendingUnsavedAction,
  ]);

  const selectedElement =
    activeLayer.elements.find((e) => e.id === selectedElementId) ?? null;

  const selectedElements = useMemo(
    () => activeLayer.elements.filter((e) => selectedElementIds.includes(e.id)),
    [activeLayer.elements, selectedElementIds]
  );

  const readingStats = useMemo(() => computeCourseReadingStats(course), [course]);
  const storageBreakdown = useMemo(() => estimateCourseStorageBreakdown(course), [course]);
  const courseColorSwatches = useMemo(
    () => extractCourseColorSwatches(course, recentColors),
    [course, recentColors]
  );

  const remoteCollaborators = collaborators.filter(
    (c) => c.clientId !== clientIdRef.current
  );

  const activeSlideIndex = Math.max(
    0,
    course.slides.findIndex((s) => s.id === activeSlide.id)
  );

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#D8DDE3]">
      <input
        ref={projectFileInputRef}
        type="file"
        accept=".story,.json,application/zip,application/json"
        aria-label="Pilih berkas proyek .story dari komputer"
        className="hidden"
        onChange={handleOpenProjectFileChange}
      />
      {/* Authentic Articulate Storyline 360 Ribbon & Document Tabs */}
      <RibbonHeader
        courseTitle={course.title}
        onChangeCourseTitle={(title) =>
          commitCourse((prev) => ({ ...prev, title }), 'course-title')
        }
        activeSlideLabel={activeSlide.numberLabel}
        activeSlideTitle={activeSlide.title}
        activeSlideIsQuiz={Boolean(activeSlide.quiz)}
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          if (tab === 'quiz' && activeSlide.quiz) {
            setWorkspaceMode('quiz-form');
          }
        }}
        workspaceMode={workspaceMode}
        onChangeWorkspaceMode={(mode) => {
          setWorkspaceMode(mode);
          if (mode === 'quiz-form' && !activeSlide.quiz) {
            updateActiveSlide((s) => ({
              ...s,
              layoutType: 'quiz',
              quiz: {
                quizType: 'multiple-choice',
                question: 'Tulis pertanyaan kuis untuk slide ini...',
                instruction: 'Pilih satu jawaban benar.',
                points: 25,
                attemptsAllowed: 1,
                shuffleOptions: false,
                options: [
                  { id: 'q1', text: 'Jawaban Benar', isCorrect: true },
                  { id: 'q2', text: 'Pilihan Lain', isCorrect: false },
                ],
                correctFeedback: 'Benar! Jawaban Anda tepat.',
                incorrectFeedback: 'Belum tepat, silakan coba kembali.',
              },
            }));
          }
        }}
        canUndo={historyPast.length > 0}
        canRedo={historyFuture.length > 0}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onAddElement={handleAddElement}
        onAddShape={handleAddShape}
        onAdd3dButton={handleAdd3dButton}
        onAddPulsingArrow={handleAddPulsingArrow}
        onAddBlankSlide={() => handleAddSlide(activeSlide.sceneId, false)}
        onAddQuizSlide={() => handleAddSlide(activeSlide.sceneId, true, 'multiple-choice')}
        onAddDragDropQuizSlide={() => handleAddSlide(activeSlide.sceneId, true, 'drag-drop')}
        onAddQuizOfType={(quizType) => handleAddSlide(activeSlide.sceneId, true, quizType)}
        onDeleteQuiz={handleDeleteQuizFromActiveSlide}
        onAddLayer={handleAddLayer}
        onOpenCharacterLibrary={() => setShowCharacterLibrary(true)}
        onOpenMediaLibrary={() => setShowMediaLibrary(true)}
        onOpenAutoChoreograph={() => setShowAutoChoreograph(true)}
        onOpenIconLibrary={() => {
          setReplacingIconElementId(null);
          setShowIconLibrary(true);
        }}
        onOpenQuestionBank={() => setShowQuestionBank(true)}
        onOpenPlayerProperties={() => setShowPlayerProperties(true)}
        navigationMode={course.settings.navigationMode ?? 'free'}
        onOpenTemplates={() => setShowTemplates(true)}
        onOpenPptxImport={() => setShowPptxModal(true)}
        onOpenAiGenerator={() => setShowAiModal(true)}
        onOpenPreview={() => {
          setPreviewSingleSlide(false);
          setShowPreview(true);
        }}
        onOpenPreviewThisSlide={() => {
          setPreviewSingleSlide(true);
          setShowPreview(true);
        }}
        onOpenPublish={() => {
          setPublishInitialFormat('scorm12');
          setShowPublish(true);
        }}
        onOpenExportMp4={() => {
          setPublishInitialFormat('mp4');
          setShowPublish(true);
        }}
        onOpenAudioPanel={() => {
          if (workspaceMode !== 'slide') setWorkspaceMode('slide');
          setShowRightPanel(true);
          setAudioFocusScope((prev) => ({
            nonce: prev.nonce + 1,
            scope: activeLayer.kind === 'base' ? 'slide' : 'layer',
            layerId: activeLayer.id,
          }));
        }}
        onOpenCollaboration={() => setShowCollabDrawer(true)}
        onOpenTriggerWizard={() => setTriggerWizardSlideId(activeSlide.id)}
        onOpenVariables={() => setShowVariablesModal(true)}
        onChangeSlideBg={(color) => {
          const isGrad = color.includes('gradient');
          updateActiveSlide((s) => ({
            ...s,
            backgroundColor: isGrad ? '#0F172A' : color,
            backgroundGradient: isGrad ? color : undefined,
            backgroundImage: undefined,
            backgroundOverlayOpacity: 0,
          }));
        }}
        onApplyBgToAllSlides={(color) => {
          const effectiveBg = color || activeSlide.backgroundGradient || activeSlide.backgroundColor;
          const isGrad = effectiveBg.includes('gradient');
          commitCourse((prev) => ({
            ...prev,
            updatedAt: new Date().toISOString(),
            slides: prev.slides.map((s) => ({
              ...s,
              backgroundColor: isGrad ? activeSlide.backgroundColor || '#0F172A' : effectiveBg,
              backgroundGradient: isGrad ? effectiveBg : undefined,
              backgroundImage: activeSlide.backgroundImage,
              backgroundOverlayColor: activeSlide.backgroundOverlayColor,
              backgroundOverlayOpacity: activeSlide.backgroundOverlayOpacity,
              backgroundPattern: activeSlide.backgroundPattern,
            })),
          }));
          notify('Latar slide (warna/gradien/gambar/pola) diterapkan ke seluruh slide kursus.');
        }}
        onApplyTheme={(theme: SlideThemePreset, allSlides: boolean) => {
          if (allSlides) {
            commitCourse((prev) => applyThemeToAllSlides(prev, theme));
            notify(`Tema "${theme.name}" diterapkan ke semua slide.`);
          } else {
            updateActiveSlide((s) => applySlideTheme(s, theme));
            notify(`Tema "${theme.name}" diterapkan ke slide ${activeSlide.numberLabel}.`);
          }
        }}
        onApplyPalette={(colors: readonly string[], allSlides?: boolean) => {
          if (allSlides) {
            commitCourse((prev) => applyColorPaletteToCourse(prev, colors));
            notify('Palet warna tema diterapkan ke seluruh slide kursus.');
          } else {
            updateActiveSlide((s) => applyColorPaletteToSlide(s, colors));
            notify(`Palet warna diterapkan ke slide ${activeSlide.numberLabel}.`);
          }
        }}
        onApplyFontPairing={(
          headingFont: ElementFontFamily,
          bodyFont: ElementFontFamily,
          allSlides: boolean
        ) => {
          if (allSlides) {
            commitCourse((prev) => applyFontPairingToCourse(prev, headingFont, bodyFont));
            notify('Kombinasi Font Tema diterapkan ke seluruh slide kursus.');
          } else {
            updateActiveSlide((s) => applyFontPairingToSlide(s, headingFont, bodyFont));
            notify(`Kombinasi Font Tema diterapkan ke slide ${activeSlide.numberLabel}.`);
          }
        }}
        onUpdateSlideBackgroundDesign={(patch, allSlides) => {
          const applyPatch = (s: Slide): Slide => ({
            ...s,
            ...(patch.backgroundImage !== undefined
              ? { backgroundImage: patch.backgroundImage || undefined }
              : {}),
            ...(patch.backgroundOverlayColor !== undefined
              ? { backgroundOverlayColor: patch.backgroundOverlayColor }
              : {}),
            ...(patch.backgroundOverlayOpacity !== undefined
              ? { backgroundOverlayOpacity: patch.backgroundOverlayOpacity }
              : {}),
            ...(patch.backgroundPattern !== undefined
              ? { backgroundPattern: patch.backgroundPattern }
              : {}),
          });
          if (allSlides) {
            commitCourse((prev) => ({
              ...prev,
              updatedAt: new Date().toISOString(),
              slides: prev.slides.map(applyPatch),
            }));
            notify('Pola & latar diterapkan ke seluruh slide kursus.');
          } else {
            updateActiveSlide(applyPatch);
          }
        }}
        onUpdateSlideMaster={(patch: Partial<SlideMasterConfig>) => {
          commitCourse((prev) => ({
            ...prev,
            updatedAt: new Date().toISOString(),
            slideMaster: {
              ...DEFAULT_SLIDE_MASTER,
              ...(prev.slideMaster ?? {}),
              ...patch,
            },
          }));
        }}
        onOpenSlideMasterModal={() => setShowSlideMasterModal(true)}
        onExtractBrandKitToAll={() => {
          const inherited = extractInheritedSlideDesign(course, activeSlide);
          const brandPalette = [
            '#0F172A',
            inherited.accentColor,
            inherited.accentColor,
            inherited.accentColor,
            '#F8FAFC',
            '#FFFFFF',
          ] as const;
          commitCourse((prev) => {
            const withPal = applyColorPaletteToCourse(prev, brandPalette);
            return {
              ...withPal,
              slideMaster: {
                ...DEFAULT_SLIDE_MASTER,
                ...(prev.slideMaster ?? {}),
                accentBarColor: inherited.accentColor,
              },
              slides: withPal.slides.map((s) =>
                s.quiz
                  ? {
                      ...s,
                      backgroundColor: inherited.backgroundColor,
                      backgroundGradient: inherited.backgroundGradient,
                      quiz: { ...s.quiz, followDesignTheme: true },
                    }
                  : s
              ),
            };
          });
          notify(
            `Brand Kit (${inherited.accentColor}) diambil dari slide ${activeSlide.numberLabel} & diselaraskan ke seluruh tombol, shape, dan kuis!`
          );
        }}
        onResetSlideDesign={() => {
          updateActiveSlide((s) => resetSlideDesign(s));
          notify(`Desain latar slide ${activeSlide.numberLabel} di-reset ke putih bersih.`);
        }}
        slideMaster={course.slideMaster}
        currentSlideBg={activeSlide.backgroundGradient || activeSlide.backgroundColor}
        currentSlideBgImage={activeSlide.backgroundImage}
        currentSlideOverlayColor={activeSlide.backgroundOverlayColor || '#0F172A'}
        currentSlideOverlayOpacity={activeSlide.backgroundOverlayOpacity ?? 0}
        currentSlidePattern={activeSlide.backgroundPattern ?? 'none'}
        currentSlideTransition={activeSlide.transition ?? 'none'}
        onChangeSlideTransition={(transition: SlideTransitionType) =>
          updateActiveSlide((s) => ({ ...s, transition }))
        }
        onApplyTransitionToAllSlides={(transition: SlideTransitionType) => {
          commitCourse((prev) => ({
            ...prev,
            updatedAt: new Date().toISOString(),
            slides: prev.slides.map((s) => ({ ...s, transition })),
          }));
          setAnimationKey((k) => k + 1);
          notify(`Transisi "${transition}" diterapkan ke seluruh slide kursus.`);
        }}
        onApplyAnimation={(anim: AnimationType) => {
          if (!selectedElementId) return;
          handleUpdateElement(selectedElementId, {
            animation: {
              ...(selectedElement?.animation ?? { durationMs: 550, delayMs: 0 }),
              entrance: anim,
            },
          });
          setAnimationKey((k) => k + 1);
        }}
        onApplyExitAnimation={(exit: ExitAnimationType) => {
          if (!selectedElementId) return;
          handleUpdateElement(selectedElementId, {
            animation: {
              ...(selectedElement?.animation ?? {
                entrance: 'fade',
                durationMs: 550,
                delayMs: 0,
              }),
              exit,
              exitDurationMs: selectedElement?.animation.exitDurationMs ?? 420,
            },
          });
          if (exit !== 'none') {
            handleReplayExitAnimation(selectedElementId);
          }
        }}
        onApplyEmphasis={(emphasis: EmphasisAnimationType) => {
          if (!selectedElementId) return;
          handleUpdateElement(selectedElementId, {
            animation: {
              ...(selectedElement?.animation ?? {
                entrance: 'fade',
                durationMs: 550,
                delayMs: 0,
              }),
              emphasis,
            },
          });
        }}
        onUpdateAnimationTiming={(patch: Partial<ElementAnimation>) => {
          if (!selectedElementId || !selectedElement) return;
          const nextDelayMs =
            patch.delayMs !== undefined
              ? Math.max(0, Math.round(patch.delayMs))
              : selectedElement.animation.delayMs;
          const syncedStartTime =
            patch.delayMs !== undefined
              ? Number((nextDelayMs / 1000).toFixed(2))
              : selectedElement.startTime;
          updateActiveSlide((slide) => {
            const curSlideDur = slide.duration || 10;
            const nextSlideDur =
              patch.delayMs !== undefined && syncedStartTime + 1 > curSlideDur
                ? Math.ceil(syncedStartTime + 2)
                : curSlideDur;
            return {
              ...slide,
              duration: nextSlideDur,
              layers: slide.layers.map((l) =>
                l.id !== activeLayer.id
                  ? l
                  : {
                      ...l,
                      elements: l.elements.map((el) => {
                        if (el.id !== selectedElementId) return el;
                        const nextDur =
                          patch.delayMs !== undefined
                            ? Math.max(1, Number((nextSlideDur - syncedStartTime).toFixed(1)))
                            : el.duration;
                        return {
                          ...el,
                          startTime: syncedStartTime,
                          duration: nextDur,
                          animation: {
                            ...el.animation,
                            ...patch,
                            delayMs: nextDelayMs,
                          },
                        };
                      }),
                    }
              ),
            };
          });
          setAnimationKey((k) => k + 1);
        }}
        onCopyAnimation={() => {
          if (selectedElementId) handleCopyAnimation(selectedElementId);
        }}
        isAnimationPainterActive={isAnimationPainterActive}
        selectedElementAnim={selectedElement?.animation ?? null}
        selectedElementStartTime={selectedElement?.startTime ?? 0}
        activeSlideDuration={activeSlide.duration || 10}
        hasSelectedElement={Boolean(selectedElement)}
        showGrid={showGrid}
        onToggleGrid={() => setShowGrid((v) => !v)}
        showRulers={showRulers}
        onToggleRulers={() => setShowRulers((v) => !v)}
        onFitZoom={() => setZoomOverride(null)}
        onReplayAnimations={() => setAnimationKey((k) => k + 1)}
        onReplayExitAnimation={() => handleReplayExitAnimation()}
        collaboratorCount={Math.max(1, collaborators.length)}
        wsConnected={wsConnected}
        userDisplayName={firebaseUser?.displayName ?? null}
        onSignIn={handleGoogleSignIn}
        onSignOut={handleGoogleSignOut}
        onSaveCloud={handleSaveCloud}
        isSavingCloud={isSavingCloud}
        onSaveProjectFile={() => {
          void handleSaveProject();
        }}
        onSaveProjectFileAs={() => {
          void handleSaveProjectAs();
        }}
        onOpenProjectFile={handleTriggerOpenProjectFile}
        onOpenVersionHistory={() => setShowVersionHistory(true)}
        snapshotCount={snapshots.length}
        activeLinkedFilename={activeLinkedFilename}
        projectSizeLabel={storageBreakdown.formattedTotal}
        autoSaveStatus={autoSaveStatus}
        lastAutoSavedAt={lastAutoSavedAt}
        hasUnsavedChanges={hasUnsavedChanges}
        onOpenFindReplace={() => setShowFindReplace(true)}
        onOpenShortcutsHelp={() => setShowShortcutsHelp(true)}
      />

      {/* Main Studio Body */}
      {workspaceMode === 'analytics' ? (
        <AnalyticsDashboard
          course={course}
          sessions={sessions}
          events={events}
          wsConnected={wsConnected}
          onBackToStudio={() => setWorkspaceMode('slide')}
          onOpenPreview={() => setShowPreview(true)}
        />
      ) : workspaceMode === 'story' ? (
        <StoryView
          scenes={course.scenes}
          slides={course.slides}
          activeSlideId={activeSlide.id}
          onSelectSlide={(slideId) => setActiveSlideId(slideId)}
          onOpenSlide={(slideId) => {
            setActiveSlideId(slideId);
            setWorkspaceMode('slide');
          }}
          onAddSlide={(sceneId) => handleAddSlide(sceneId, false)}
          onAddScene={handleAddScene}
          onDeleteTrigger={(slideId, triggerId) => {
            commitCourse((prev) => ({
              ...prev,
              updatedAt: new Date().toISOString(),
              slides: prev.slides.map((s) =>
                s.id === slideId
                  ? { ...s, triggers: s.triggers.filter((t) => t.id !== triggerId) }
                  : s
              ),
            }));
          }}
          onOpenTriggerWizard={(slideId) => {
            setActiveSlideId(slideId);
            setTriggerWizardSlideId(slideId);
          }}
          onOpenVariables={() => setShowVariablesModal(true)}
          onOpenAiGenerator={() => setShowAiModal(true)}
        />
      ) : (
        <div className="flex-1 flex min-h-0 overflow-hidden">
          {/* Left Panel: Scenes & Slides (hidden on narrow mobile screens or when collapsed) */}
          {showLeftPanel && (
            <div className="hidden lg:flex min-h-0">
              <ScenesPanel
                scenes={course.scenes}
                slides={course.slides}
                activeSlideId={activeSlide.id}
                onSelectSlide={(id) => setActiveSlideId(id)}
                onAddSlide={(sceneId) => handleAddSlide(sceneId, false)}
                onDuplicateSlide={handleDuplicateSlide}
                onDeleteSlide={handleDeleteSlide}
                onMoveSlide={handleMoveSlide}
                onAddScene={handleAddScene}
                onRenameScene={handleRenameScene}
                onDeleteScene={handleDeleteScene}
                onOpenSceneAudio={handleOpenAudioForScene}
                onOpenSlideAudio={handleOpenAudioForSlide}
                onOpenPptxImport={() => setShowPptxModal(true)}
              />
            </div>
          )}

          {/* Center Column: Canvas (or Quiz Form View) + Timeline Dock */}
          <div className="flex-1 flex flex-col min-w-0 min-h-0">
            {workspaceMode === 'quiz-form' ? (
              <QuizFormView
                course={course}
                slide={activeSlide}
                onUpdateQuiz={(quiz: QuizData) =>
                  updateActiveSlide((s) => ({ ...s, layoutType: 'quiz', quiz }), 'quiz-edit')
                }
                onSwitchToSlideView={() => setWorkspaceMode('slide')}
                onDeleteQuiz={handleDeleteQuizFromActiveSlide}
              />
            ) : (
              <>
                <SlideCanvas
                  slide={activeSlide}
                  slideIndex={Math.max(
                    0,
                    course.slides.findIndex((s) => s.id === activeSlide.id)
                  )}
                  totalSlides={course.slides.length}
                  slideMaster={course.slideMaster}
                  quizTheme={
                    activeSlide.quiz
                      ? resolveQuizVisualTheme(course, activeSlide)
                      : undefined
                  }
                  activeLayer={activeLayer}
                  onSelectLayer={(layerId) => {
                    setActiveLayerId(layerId);
                    handleSelectSingleElement(null);
                  }}
                  onAddLayer={() => handleAddLayer('modal-card')}
                  selectedElementId={selectedElementId}
                  selectedElementIds={selectedElementIds}
                  onSelectElement={handleSelectSingleElement}
                  onSelectElements={handleSelectMultipleElements}
                  onUpdateElement={handleUpdateElement}
                  onUpdateElementsBatch={handleUpdateElementsBatch}
                  onDeleteElement={handleDeleteElement}
                  onDeleteElements={handleDeleteElements}
                  onDuplicateElement={handleDuplicateElement}
                  onDuplicateElements={handleDuplicateElements}
                  onGroupSelected={handleGroupSelected}
                  onUngroupSelected={handleUngroupSelected}
                  onCopyElement={handleCopyElement}
                  onPasteElement={handlePasteElement}
                  hasCopiedElement={Boolean(copiedElement)}
                  onArrangeElement={handleArrangeElement}
                  onCopyStyle={handleCopyStyle}
                  onApplyCopiedStyle={handleApplyCopiedStyle}
                  hasCopiedStyle={Boolean(copiedStyle)}
                  isFormatPainterActive={isFormatPainterActive}
                  onCancelFormatPainter={() => setIsFormatPainterActive(false)}
                  isAnimationPainterActive={isAnimationPainterActive}
                  onApplyCopiedAnimation={handleApplyCopiedAnimation}
                  onCancelAnimationPainter={() => setIsAnimationPainterActive(false)}
                  onDropFileToCanvas={handleDropFileToCanvas}
                  onZoomChange={setZoomOverride}
                  onCursorMove={handleCanvasCursorMove}
                  remoteCollaborators={remoteCollaborators}
                  showGrid={showGrid}
                  showRulers={showRulers}
                  zoomOverride={zoomOverride}
                  onComputedScaleChange={setFitScale}
                  playheadTime={playheadTime}
                  isPlayingTimeline={isPlayingTimeline}
                  animationKey={animationKey}
                  previewExitTrigger={previewExitTrigger}
                  onOpenQuizForm={() => setWorkspaceMode('quiz-form')}
                  onDeleteQuiz={handleDeleteQuizFromActiveSlide}
                  showLeftPanel={showLeftPanel}
                  onToggleLeftPanel={() => setShowLeftPanel((v) => !v)}
                  showRightPanel={showRightPanel}
                  onToggleRightPanel={() => setShowRightPanel((v) => !v)}
                  isTimelineCollapsed={isTimelineCollapsed}
                  onToggleTimelineCollapsed={() => setIsTimelineCollapsed((v) => !v)}
                  isWideCanvasMode={isWideCanvasMode}
                  onToggleWideCanvasMode={handleToggleWideCanvasMode}
                />
                <TimelineDock
                  slide={activeSlide}
                  activeLayer={activeLayer}
                  selectedElementId={selectedElementId}
                  onSelectElement={handleSelectSingleElement}
                  onUpdateElement={handleUpdateElement}
                  onAutoStaggerElements={handleAutoStaggerElements}
                  onToggleLockImages={handleToggleLockImages}
                  onReorderElements={handleReorderElements}
                  onUpdateCuePoints={handleUpdateSlideCuePoints}
                  onUpdateSlideNotes={(notes) =>
                    updateActiveSlide((s) => ({ ...s, notes }), 'slide-notes')
                  }
                  onConvertNotesToAudio={() => {
                    setShowRightPanel(true);
                    setAudioFocusNonce((n) => n + 1);
                    notify('Naskah Notes telah dimuat ke panel AI Voice di sebelah kanan — klik Buat Suara AI.');
                  }}
                  onUpdateSlideAudio={handleUpdateSlideAudioFromTimeline}
                  onUpdateLayerAudio={handleUpdateLayerAudioFromTimeline}
                  sceneAudio={activeScene?.audio}
                  sceneTitle={activeScene?.title}
                  onOpenAudioPanel={() => {
                    setShowRightPanel(true);
                    setAudioFocusScope((prev) => ({
                      nonce: prev.nonce + 1,
                      scope: activeLayer.kind === 'base' ? 'slide' : 'layer',
                      layerId: activeLayer.id,
                    }));
                  }}
                  onOpenAutoChoreograph={() => setShowAutoChoreograph(true)}
                  playheadTime={playheadTime}
                  onChangePlayhead={setPlayheadTime}
                  isPlaying={isPlayingTimeline}
                  onTogglePlay={handleToggleTimelinePlay}
                  isCollapsed={isTimelineCollapsed}
                  onToggleCollapsed={() => setIsTimelineCollapsed((v) => !v)}
                  heightPx={timelineHeightPx}
                  onChangeHeightPx={setTimelineHeightPx}
                  onUpdateSlideDuration={handleUpdateSlideDuration}
                />
              </>
            )}
          </div>

          {/* Right Panel: Properties, Triggers, Slide Layers */}
          {showRightPanel && (
          <div className="hidden xl:flex min-h-0">
            <RightInspector
              slide={activeSlide}
              allScenes={course.scenes}
              allSlides={course.slides}
              variables={course.variables}
              activeLayerId={activeLayer.id}
              onSelectLayer={(layerId) => {
                setActiveLayerId(layerId);
                handleSelectSingleElement(null);
              }}
              onAddLayer={handleAddLayer}
              onDeleteLayer={(layerId) => {
                updateActiveSlide((s) => ({
                  ...s,
                  layers: s.layers.filter((l) => l.id !== layerId),
                  triggers: s.triggers.filter((t) => t.targetId !== layerId),
                }));
                const base = activeSlide.layers.find((l) => l.kind === 'base');
                if (base) setActiveLayerId(base.id);
              }}
              onDuplicateLayer={handleDuplicateLayer}
              onRenameLayer={handleRenameLayer}
              onToggleDimLayer={(layerId) => {
                updateActiveSlide((s) => ({
                  ...s,
                  layers: s.layers.map((l) =>
                    l.id === layerId ? { ...l, dimBaseLayer: !l.dimBaseLayer } : l
                  ),
                }));
              }}
              onUpdateLayer={handleUpdateLayer}
              onLinkElementToLayer={handleLinkElementToLayer}
              selectedElement={selectedElement}
              selectedElements={selectedElements}
              onUpdateElement={handleUpdateElement}
              onUpdateElementsBatch={handleUpdateElementsBatch}
              onDeleteElement={handleDeleteElement}
              onDeleteElements={handleDeleteElements}
              onDuplicateElement={handleDuplicateElement}
              onDuplicateElements={handleDuplicateElements}
              onGroupSelected={handleGroupSelected}
              onUngroupSelected={handleUngroupSelected}
              onOpenMediaLibrary={() => setShowMediaLibrary(true)}
              onOpenIconLibrary={() => {
                const isEditableIcon = Boolean(
                  selectedElement &&
                    (selectedElement.iconName ||
                      (selectedElement.type === 'image' &&
                        selectedElement.src?.startsWith('data:image/svg+xml')))
                );
                setReplacingIconElementId(isEditableIcon && selectedElement ? selectedElement.id : null);
                setShowIconLibrary(true);
              }}
              slideMasterLogoSrc={course.slideMaster?.logoSrc}
              onArrangeElement={handleArrangeElement}
              onCopyStyle={handleCopyStyle}
              onApplyCopiedStyle={handleApplyCopiedStyle}
              hasCopiedStyle={Boolean(copiedStyle)}
              isFormatPainterActive={isFormatPainterActive}
              onCopyAnimation={handleCopyAnimation}
              isAnimationPainterActive={isAnimationPainterActive}
              courseColorSwatches={courseColorSwatches}
              onRecordRecentColor={handleRecordRecentColor}
              onRenameSlide={handleRenameActiveSlide}
              onUpdateSlideDuration={handleUpdateSlideDuration}
              onUpdateSlideBackground={handleUpdateSlideBackground}
              onAddTrigger={(trg: Omit<SlideTrigger, 'id'>) => {
                updateActiveSlide((s) => ({
                  ...s,
                  triggers: [
                    ...s.triggers,
                    { ...trg, id: `trg-${Date.now().toString(36)}` },
                  ],
                }));
              }}
              onDeleteTrigger={(triggerId) => {
                updateActiveSlide((s) => ({
                  ...s,
                  triggers: s.triggers.filter((t) => t.id !== triggerId),
                }));
              }}
              onOpenTriggerWizard={() => setTriggerWizardSlideId(activeSlide.id)}
              onOpenVariables={() => setShowVariablesModal(true)}
              onUpdateSlideAudio={(audio: SlideAudio | undefined) => {
                const prevAudioId = activeSlide.audio?.id;
                const prevDur = activeSlide.duration || 10;
                const startTime = Math.max(0, audio?.startTime ?? 0);
                const rawDur = audio?.durationSeconds ?? 0;
                const trimStart = Math.max(0, audio?.trimStart ?? 0);
                const trimEnd = audio?.trimEnd ?? rawDur;
                const effectiveEnd = audio ? startTime + Math.max(0, trimEnd - trimStart) : 0;
                const syncedDur =
                  audio && effectiveEnd > prevDur - 0.5
                    ? Math.min(180, Math.ceil(effectiveEnd + 1))
                    : prevDur;
                updateActiveSlide((s) => ({
                  ...s,
                  audio,
                  duration: syncedDur,
                  layers:
                    syncedDur > prevDur
                      ? s.layers.map((l) => ({
                          ...l,
                          elements: l.elements.map((el) =>
                            el.startTime + el.duration >= prevDur - 0.5
                              ? {
                                  ...el,
                                  duration: Number(
                                    Math.max(el.duration, syncedDur - el.startTime).toFixed(1)
                                  ),
                                }
                              : el
                          ),
                        }))
                      : s.layers,
                }));
                if (audio) {
                  const isNewAudio = audio.id !== prevAudioId;
                  if (syncedDur > prevDur) {
                    notify(
                      `Audio "${audio.name}" terpasang — durasi Timeline slide otomatis disesuaikan menjadi ${syncedDur}s.`
                    );
                  } else if (isNewAudio) {
                    notify(`Audio "${audio.name}" terpasang pada slide ${activeSlide.numberLabel}.`);
                  }
                } else if (prevAudioId) {
                  notify(`Audio dihapus dari slide ${activeSlide.numberLabel}.`);
                }
              }}
              onUpdateLayerAudio={(layerId, audio) => handleUpdateLayer(layerId, { audio })}
              activeScene={activeScene}
              onUpdateSceneAudio={handleUpdateSceneAudio}
              onReplayExitAnimation={(elId) => handleReplayExitAnimation(elId)}
              audioFocusNonce={audioFocusNonce}
              audioFocusScope={audioFocusScope}
              onDeleteQuiz={handleDeleteQuizFromActiveSlide}
            />
          </div>
          )}
        </div>
      )}

      {/* Authentic Storyline 360 Bottom Status Bar & Zoom Slider */}
      <StudioStatusBar
        currentSlideIndex={activeSlideIndex}
        totalSlides={course.slides.length}
        slideNumberLabel={activeSlide.numberLabel}
        activeLayerName={activeLayer.name}
        readingStats={readingStats}
        onOpenShortcutsHelp={() => setShowShortcutsHelp(true)}
        workspaceMode={workspaceMode}
        onChangeWorkspaceMode={setWorkspaceMode}
        effectiveScale={zoomOverride ?? fitScale}
        zoomOverride={zoomOverride}
        onChangeZoom={setZoomOverride}
        isWideCanvasMode={isWideCanvasMode}
        onToggleWideCanvasMode={handleToggleWideCanvasMode}
      />

      {/* Interactive Modals & Drawers */}
      {showPreview && (
        <PreviewPlayerModal
          course={course}
          initialSlideId={activeSlide.id}
          singleSlideOnly={previewSingleSlide}
          learnerName={displayName}
          onClose={() => {
            setShowPreview(false);
            setPreviewSingleSlide(false);
          }}
          onEmitAnalytics={handleEmitAnalytics}
        />
      )}

      {showPublish && (
        <PublishModal
          course={course}
          initialFormat={publishInitialFormat}
          onClose={() => setShowPublish(false)}
          onUpdateSettings={(patch) =>
            commitCourse((prev) => ({
              ...prev,
              settings: { ...prev.settings, ...patch },
            }))
          }
          onJumpToSlide={handleJumpToSlideFromQc}
          onAutoFixQcIssue={handleAutoFixQcIssue}
          onPurgeUnusedMedia={handlePurgeUnusedMedia}
          onOptimizeAllImages={handleOptimizeAllImages}
        />
      )}

      {showMediaLibrary && (
        <MediaLibraryModal
          course={course}
          hasSelectedImage={selectedElement?.type === 'image'}
          onClose={() => setShowMediaLibrary(false)}
          onInsertImage={(src, name) => {
            insertImageDataUrl(src, name);
            setShowMediaLibrary(false);
          }}
          onReplaceSelectedImage={
            selectedElement?.type === 'image'
              ? (src, name) => {
                  handleUpdateElement(selectedElement.id, { src, alt: name });
                  notify(`Foto "${selectedElement.name}" diganti dari Pustaka Media.`);
                  setShowMediaLibrary(false);
                }
              : undefined
          }
          onAttachSlideAudio={(src, name, dur) => {
            attachSlideAudioDataUrl(src, name, dur);
            setShowMediaLibrary(false);
          }}
          onInsertVideo={(src, name) => {
            insertVideoDataUrl(src, name);
            setShowMediaLibrary(false);
          }}
          onUploadFilesToLibrary={handleUploadFilesToLibrary}
          onPurgeUnusedMedia={handlePurgeUnusedMedia}
          onOptimizeAllImages={handleOptimizeAllImages}
        />
      )}

      {showIconLibrary && (
        <IconLibraryModal
          courseColorSwatches={courseColorSwatches}
          initialEditIcon={(() => {
            if (!replacingIconElementId) return null;
            const target = activeLayer.elements.find((el) => el.id === replacingIconElementId);
            if (!target || target.type !== 'image') return null;
            const rawSvg = decodeSvgDataUrl(target.src);
            if (!rawSvg) return null;
            return {
              id: target.id,
              label: (target.alt || target.name || 'Ikon').replace(/^Ikon\s+/i, ''),
              rawSvg,
            };
          })()}
          onClose={() => {
            setReplacingIconElementId(null);
            setShowIconLibrary(false);
          }}
          onSelectIcon={handleSelectVectorIcon}
        />
      )}

      {showAiModal && (
        <AiGeneratorModal
          targetSceneId={activeSlide.sceneId}
          onClose={() => setShowAiModal(false)}
          onInsertGeneratedSlides={handleInsertMultiSlides}
        />
      )}

      {showTemplates && (
        <TemplatesModal
          onClose={() => setShowTemplates(false)}
          onSelectTemplate={handleInsertTemplate}
        />
      )}

      {showPptxModal && (
        <PptxImportModal
          targetSceneId={activeSlide.sceneId}
          startingSlideNum={course.slides.length + 1}
          onClose={() => setShowPptxModal(false)}
          onImportSlides={(imported) => handleInsertMultiSlides(imported)}
        />
      )}

      {showCollabDrawer && (
        <CollaborationDrawer
          roomCode={roomCode}
          displayName={displayName}
          onJoinRoom={(nextRoom, nextName) => {
            setRoomCode(nextRoom);
            setDisplayName(nextName);
            notify(`Bergabung ke ruang kolaborasi ${nextRoom}.`);
          }}
          wsConnected={wsConnected}
          collaborators={collaborators}
          userDisplayName={firebaseUser?.displayName ?? null}
          cloudCourses={cloudCourses}
          isLoadingCloud={isLoadingCloud}
          isSavingCloud={isSavingCloud}
          storageBreakdown={storageBreakdown}
          onSignIn={handleGoogleSignIn}
          onSaveCloud={handleSaveCloud}
          onRefreshCloud={() => {
            if (!firebaseUser) return;
            setIsLoadingCloud(true);
            loadUserCloudCourses()
              .then((list) => setCloudCourses(list))
              .catch(() => {})
              .finally(() => setIsLoadingCloud(false));
          }}
          onLoadCloudCourse={(loadedCourse, loadedRoom) => {
            runWithUnsavedGuard(`memuat "${loadedCourse.title}" dari Cloud`, () => {
              setRoomCode(loadedRoom);
              applyLoadedCourseState(
                loadedCourse,
                `Kursus "${loadedCourse.title}" dimuat dari Cloud.`
              );
            });
          }}
          onClose={() => setShowCollabDrawer(false)}
        />
      )}

      {triggerWizardSlideId && (
        <TriggerWizardModal
          slide={course.slides.find((s) => s.id === triggerWizardSlideId) ?? activeSlide}
          allScenes={course.scenes}
          allSlides={course.slides}
          variables={course.variables}
          defaultSourceElementId={selectedElementId}
          onAddTrigger={(trg) => {
            const targetId = triggerWizardSlideId;
            commitCourse((prev) => ({
              ...prev,
              updatedAt: new Date().toISOString(),
              slides: prev.slides.map((s) =>
                s.id === targetId
                  ? {
                      ...s,
                      triggers: [
                        ...s.triggers,
                        { ...trg, id: `trg-${Date.now().toString(36)}` },
                      ],
                    }
                  : s
              ),
            }));
            notify('Trigger baru berhasil ditambahkan.');
          }}
          onClose={() => setTriggerWizardSlideId(null)}
        />
      )}

      {showVariablesModal && (
        <VariablesModal
          variables={course.variables}
          onUpdateVariables={(nextVars) => {
            commitCourse((prev) => ({
              ...prev,
              updatedAt: new Date().toISOString(),
              variables: nextVars,
            }));
          }}
          onClose={() => setShowVariablesModal(false)}
        />
      )}

      {showCharacterLibrary && (
        <CharacterLibraryModal
          onInsertCharacter={handleInsertCharacter}
          onClose={() => setShowCharacterLibrary(false)}
        />
      )}

      {showQuestionBank && (
        <QuestionBankModal
          banks={course.questionBanks ?? createDefaultQuestionBanks()}
          targetSceneId={activeSlide.sceneId}
          activeSlideQuiz={activeSlide.quiz ? activeSlide : undefined}
          onUpdateBanks={(nextBanks: QuestionBank[]) => {
            commitCourse((prev) => ({
              ...prev,
              updatedAt: new Date().toISOString(),
              questionBanks: nextBanks,
            }));
          }}
          onInsertDrawnSlides={(drawnSlides) => {
            const inherited = extractInheritedSlideDesign(course, activeSlide);
            const themedSlides = drawnSlides.map((s) => ({
              ...s,
              backgroundColor: inherited.backgroundColor,
              ...(inherited.backgroundGradient
                ? { backgroundGradient: inherited.backgroundGradient }
                : {}),
              layers: s.layers.map((l) => ({
                ...l,
                elements: l.elements.map((el) =>
                  el.type === 'text' ? { ...el, textColor: inherited.headerTextColor } : el
                ),
              })),
            }));
            handleInsertMultiSlides(themedSlides);
          }}
          onClose={() => setShowQuestionBank(false)}
        />
      )}

      {showPlayerProperties && (
        <PlayerPropertiesModal
          settings={course.settings}
          onSave={(patch) => {
            commitCourse((prev) => ({
              ...prev,
              updatedAt: new Date().toISOString(),
              settings: { ...prev.settings, ...patch },
            }));
            notify(
              `Pengaturan Player disimpan (Mode Navigasi: ${(
                patch.navigationMode ??
                course.settings.navigationMode ??
                'free'
              ).toUpperCase()}).`
            );
          }}
          onClose={() => setShowPlayerProperties(false)}
        />
      )}

      {showFindReplace && (
        <FindReplaceModal
          course={course}
          onJumpToSlide={(slideId) => {
            setActiveSlideId(slideId);
            setWorkspaceMode('slide');
          }}
          onReplaceAll={(query, replacement, matchCase) => {
            let replacedTotal = 0;
            commitCourse((prev) => {
              const res = replaceTextInCourse(prev, query, replacement, matchCase);
              replacedTotal = res.replacedCount;
              return res.course;
            });
            if (replacedTotal > 0) {
              notify(`Berhasil mengganti ${replacedTotal} teks di seluruh kursus.`);
            }
            return replacedTotal;
          }}
          onClose={() => setShowFindReplace(false)}
        />
      )}

      {showShortcutsHelp && (
        <ShortcutsHelpModal onClose={() => setShowShortcutsHelp(false)} />
      )}

      {showVersionHistory && (
        <VersionHistoryModal
          course={course}
          storageBreakdown={storageBreakdown}
          lastAutoSavedAt={lastAutoSavedAt}
          autoSaveStatus={autoSaveStatus}
          snapshots={snapshots}
          onCreateManualSnapshot={handleCreateManualSnapshot}
          onRestoreSnapshot={handleRestoreSnapshot}
          onDeleteSnapshot={handleDeleteSnapshot}
          onClose={() => setShowVersionHistory(false)}
        />
      )}

      {pendingUnsavedAction && (
        <UnsavedConfirmModal
          actionLabel={pendingUnsavedAction.label}
          courseTitle={course.title}
          onSaveAndContinue={async () => {
            const action = pendingUnsavedAction.run;
            const ok = await handleSaveProject();
            if (ok) {
              setPendingUnsavedAction(null);
              action();
            }
          }}
          onContinueWithoutSaving={() => {
            const action = pendingUnsavedAction.run;
            setPendingUnsavedAction(null);
            action();
          }}
          onCancel={() => setPendingUnsavedAction(null)}
        />
      )}

      {showAutoChoreograph && (
        <AutoChoreographModal
          isOpen={showAutoChoreograph}
          onClose={() => setShowAutoChoreograph(false)}
          activeSlide={activeSlide}
          activeSlideLabel={activeSlide.numberLabel}
          totalSlides={course.slides.length}
          onApplyCurrentSlide={handleApplyAutoChoreographSlide}
          onApplyAiDirectorCurrentSlide={handleApplyAiChoreographSlide}
          onApplyAllSlides={handleApplyAutoChoreographAll}
        />
      )}

      {showSlideMasterModal && (
        <SlideMasterModal
          course={course}
          activeSlide={activeSlide}
          onClose={() => setShowSlideMasterModal(false)}
          onApplyGlobalMaster={(master, options) => {
            commitCourse((prev) => applyGlobalSlideMaster(prev, master, options));
            notify(
              `Slide Master & Tema Warna Global diterapkan ke seluruh ${course.slides.length} slide! (Tekan Ctrl+Z untuk membatalkan)`
            );
          }}
          onSaveMasterOverlayOnly={(master) => {
            commitCourse((prev) => ({
              ...prev,
              updatedAt: new Date().toISOString(),
              slideMaster: master,
            }));
            notify('Pengaturan Logo Header, Garis Aksen & Footer Slide Master disimpan.');
          }}
        />
      )}

      {/* Transient Studio Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-16 right-4 z-50 pointer-events-none bg-[#0F172A] text-white text-xs font-medium px-4 py-2.5 rounded-lg shadow-xl border border-slate-700"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
