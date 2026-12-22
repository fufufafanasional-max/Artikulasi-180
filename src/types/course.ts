export type ElementType =
  | 'heading'
  | 'text'
  | 'shape'
  | 'button'
  | 'hotspot'
  | 'callout'
  | 'image'
  | 'marker'
  | 'slider'
  | 'input-field'
  | 'character'
  | 'video'
  | 'audio';

export type AnimationType =
  | 'none'
  | 'fade'
  | 'fly-left'
  | 'fly-right'
  | 'fly-top'
  | 'fly-bottom'
  | 'zoom'
  | 'float'
  | 'blur-reveal'
  | 'pop-bounce'
  | 'wipe-right'
  | 'wipe-left'
  | 'wipe-up'
  | 'wipe-down'
  | 'split-reveal'
  | 'split-vertical'
  | 'skew-slide'
  | 'iris-circle'
  | 'flip-up'
  | 'flip-down'
  | 'swivel'
  | 'door-swing'
  | 'elastic-drop'
  | 'bounce-left'
  | 'bounce-right'
  | 'bounce-up'
  | 'spin-in'
  | 'spiral-in'
  | 'zoom-out-in'
  | 'drop-scale'
  | 'float-down'
  | 'glide-diagonal'
  | 'roll-in-left'
  | 'roll-in-right'
  | 'rubber-pop'
  | 'lightspeed-in'
  | 'slide-blur-left'
  | 'slide-blur-right'
  | 'slide-blur-up'
  | 'focus-expand'
  | 'parallax-rise'
  | 'curtain-left'
  | 'curtain-right'
  | 'diamond-reveal'
  | 'fold-open'
  | 'unfold-horizontal'
  | 'flip-left'
  | 'flip-right'
  | 'vortex-in'
  | 'boomerang-in'
  | 'spring-up'
  | 'newspaper-in'
  | 'gravity-prism'
  | 'roulette'
  | 'mask-reveal-up'
  | 'typewriter-cursor'
  | 'text-scramble'
  | 'word-pop'
  | 'highlighter-swipe'
  | 'ken-burns'
  | 'polaroid-drop'
  | 'tilt-card-3d'
  | 'color-wash-shift'
  | 'trim-paths'
  | 'liquid-blob'
  | 'counter-rollup'
  | 'stagger-cascade'
  | 'chart-grow'
  | 'radial-burst'
  | 'pendulum-swing'
  | 'magnetic-snap'
  | 'glitch-jitter'
  | 'stop-motion-boil'
  | 'neon-flicker'
  | 'liquid-fill';

export type EmphasisAnimationType =
  | 'none'
  | 'pulse'
  | 'float-loop'
  | 'teeter'
  | 'shimmer'
  | 'bounce-gentle'
  | 'heartbeat'
  | 'swing'
  | 'wobble'
  | 'tada'
  | 'jello'
  | 'spin-slow'
  | 'breathe'
  | 'bob-soft'
  | 'sway'
  | 'pendulum'
  | 'flash-soft'
  | 'neon-glow'
  | 'tilt-shake'
  | 'pop-beat'
  | 'zoom-pulse'
  | 'flip-gentle'
  | 'head-shake'
  | 'vibrate'
  | 'rubber-loop'
  | 'glow-gold'
  | 'ripple-pulse'
  | 'orbit-float'
  | 'tilt-3d'
  | 'wave-skew'
  | 'color-glow'
  | 'glow-emerald'
  | 'glow-rose'
  | 'twinkle'
  | 'sonar-ring'
  | 'levitate'
  | 'bounce-3d'
  | 'squash-stretch'
  | 'glitch-micro'
  | 'bell-ring'
  | 'flip-card-peek'
  | 'jelly-bounce'
  | 'focus-pop'
  | 'swing-3d'
  | 'aurora-pulse'
  | 'roulette'
  | 'breathing-glow'
  | 'hand-drawn-boil'
  | 'aggressive-rumble';

export type ExitAnimationType =
  | 'none'
  | 'fade-out'
  | 'fly-out-left'
  | 'fly-out-right'
  | 'fly-out-top'
  | 'fly-out-bottom'
  | 'zoom-out'
  | 'float-out'
  | 'pop-out'
  | 'blur-out'
  | 'float-out-down'
  | 'glide-out-diagonal'
  | 'skew-out-left'
  | 'skew-out-right'
  | 'lightspeed-out'
  | 'wipe-out-left'
  | 'wipe-out-right'
  | 'wipe-out-up'
  | 'wipe-out-down'
  | 'split-out-h'
  | 'split-out-v'
  | 'iris-out'
  | 'shrink-spin-out'
  | 'spiral-out'
  | 'flip-out-up'
  | 'flip-out-down'
  | 'swivel-out'
  | 'door-close'
  | 'drop-out'
  | 'roll-out-right'
  | 'prism-dissolve';

export type AnimationEasing = 'smooth' | 'snappy' | 'spring' | 'linear' | 'ease-in-out';

export interface ElementAnimation {
  entrance: AnimationType;
  emphasis?: EmphasisAnimationType;
  exit?: ExitAnimationType;
  easing?: AnimationEasing;
  durationMs: number;
  delayMs: number;
  exitDurationMs?: number;
}

export type SlideTransitionType =
  | 'none'
  | 'prism-fold'
  | 'fade'
  | 'morph'
  | 'parallax-slide'
  | 'directional-blur'
  | 'match-cut'
  | 'match-action'
  | 'j-cut'
  | 'l-cut'
  | 'whip-pan'
  | 'speed-ramp'
  | 'whip-zoom-bw'
  | 'kinetic-type-wipe'
  | 'color-wash'
  | 'curtain-split'
  | 'cinema-iris'
  | 'push-left'
  | 'push-right'
  | 'uncover'
  | 'wipe-left'
  | 'wipe-diagonal'
  | 'blinds-sweep'
  | 'canvas-zoom'
  | 'zoom-through'
  | 'depth-push'
  | 'spin-swirl'
  | 'cube-spin'
  | 'card-flip'
  | 'flip-vertical'
  | 'zoom'
  | 'page-curl'
  | 'origami-fold'
  | 'doorway-open'
  | 'vortex-portal';

export type ElementFontFamily =
  | 'sans'
  | 'body'
  | 'display'
  | 'mono'
  | 'fira-code'
  | 'poppins'
  | 'montserrat'
  | 'nunito'
  | 'outfit'
  | 'bricolage'
  | 'manrope'
  | 'quicksand'
  | 'lexend'
  | 'urbanist'
  | 'figtree'
  | 'raleway'
  | 'space-grotesk'
  | 'serif'
  | 'playfair'
  | 'merriweather'
  | 'lora'
  | 'fraunces'
  | 'cormorant'
  | 'fredoka'
  | 'oswald'
  | 'bebas'
  | 'caveat';

export type ElementShadowPreset = 'none' | 'soft' | 'medium' | 'strong' | 'sm' | 'md' | 'lg' | 'xl' | 'glow';
export type ElementStateName = 'normal' | 'hover' | 'visited' | 'disabled' | 'selected' | 'hidden';
export type SlideBackgroundPattern =
  | 'none'
  | 'dots'
  | 'grid'
  | 'diagonal'
  | 'mesh'
  | 'waves'
  | 'blueprint'
  | 'hexagons'
  | 'isometric'
  | 'batik-kawung'
  | 'terrazzo'
  | 'chevron'
  | 'circuit'
  | 'rings'
  | 'crosshatch'
  | 'notebook';

export type SlideThemeDecorId =
  | 'none'
  | 'crimson-banner-footer'
  | 'geometric-split-diamond'
  | 'diagonal-corporate-wave'
  | 'executive-ribbon-left'
  | 'emerald-curve-header'
  | 'split-hero-arch'
  | 'editorial-frame-badge'
  | 'minimal-swiss-grid'
  | 'organic-blobs-fresh'
  | 'tech-mesh-prism'
  | 'duotone-chevron-right'
  | 'midnight-gold-luxe'
  | 'luminous-aurora-glass'
  | 'bento-modular-grid'
  | 'swiss-editorial-serif'
  | 'keynote-spotlight-glow'
  | 'pitch-diagonal-glass'
  | 'organic-botanical-arch'
  | 'neo-brutal-studio'
  | 'horizon-gradient-band'
  | 'isometric-glass-cards'
  | 'atelier-luxury-border'
  | 'kinetic-stripes-modern'
  | 'blueprint-hud-frame'
  | 'pinterest-liquid-wave'
  | 'pinterest-cloud-scallop'
  | 'pinterest-pill-cutout'
  | 'pinterest-noir-split'
  | 'pinterest-diagonal-slash'
  | 'pinterest-agency-bold'
  | 'pinterest-envelope-fold'
  | 'pinterest-bauhaus-arc'
  | 'pinterest-magazine-frame'
  | 'pinterest-mesh-halo'
  | 'pinterest-ribbon-diagonal'
  | 'pinterest-donut-infographic';

export type LineDashStyle =
  | 'solid'
  | 'dashed'
  | 'long-dash'
  | 'dotted'
  | 'dash-dot'
  | 'long-dash-dot'
  | 'round-dot';
export type LineArrowHead = 'none' | 'triangle' | 'stealth' | 'open' | 'circle' | 'diamond';
export type LineSketchedStyle = 'none' | 'curved' | 'freehand' | 'scribble';
export type HotspotVisualStyle = 'radar-cyan' | 'glow-emerald' | 'pulse-amber' | 'violet-ring' | 'ring-violet';

export interface ShapeEffectConfig {
  preset?: string;
  shadow?: 'none' | 'outer-sm' | 'outer-md' | 'outer-lg' | 'inner' | 'perspective';
  shadowColor?: string;
  glow?: 'none' | 'soft' | 'medium' | 'intense' | 'neon';
  glowColor?: string;
  bevel?: 'none' | 'soft' | 'hard' | 'pillow' | 'ridge';
  reflection?: 'none' | 'subtle' | 'medium' | 'strong';
  preset3d?: 'none' | 'tilt-left' | 'tilt-right' | 'float-up' | 'isometric';
  softEdge?: number;
  softEdges?: number;
  rotation3d?:
    | 'none'
    | 'tilt-left'
    | 'tilt-right'
    | 'float-up'
    | 'isometric'
    | { x?: number; y?: number; z?: number; perspective?: number };
  fillOpacity?: number;
  strokeOpacity?: number;
}

export type HotspotShape = 'rect' | 'oval' | 'rounded' | 'freeform' | 'pin';
export type MarkerIconType =
  | 'info'
  | 'question'
  | 'warning'
  | 'check'
  | 'star'
  | 'lightbulb'
  | 'play'
  | 'pin'
  | 'plus'
  | 'number';
export type MarkerPulseStyle = 'none' | 'ripple' | 'pulse' | 'bounce';
export type MarkerCardTheme = 'light' | 'dark' | 'accent' | 'glass';

export type LayerTemplateId =
  | 'blank'
  | 'modal-card'
  | 'right-drawer'
  | 'bottom-banner'
  | 'fullscreen-focus'
  | 'hotspot-callout'
  | 'carousel-card'
  | 'glass-card'
  | 'lightbox-media';

export interface LayerCarouselStep {
  id: string;
  heading: string;
  body: string;
  tip?: string;
  imageSrc?: string;
}

export interface LayerCarouselConfig {
  title: string;
  accentColor?: string;
  steps: LayerCarouselStep[];
}

export interface LayerLightboxConfig {
  mediaType: 'image' | 'video';
  src: string;
  caption?: string;
  allowZoom?: boolean;
}

export type CharacterId =
  | 'nadia'
  | 'corporate-man'
  | 'corporate-woman'
  | 'safety-engineer'
  | 'medical-doctor'
  | 'tech-specialist'
  | 'educator-mentor';

export type CharacterExpression =
  | 'neutral'
  | 'happy'
  | 'thinking'
  | 'surprised'
  | 'concerned'
  | 'confident';

export type CharacterPose =
  | 'standing'
  | 'greeting'
  | 'pointing-left'
  | 'pointing-right'
  | 'presenting'
  | 'celebrating';

export type SoundEffectTrigger = 'on-appear' | 'on-click' | 'on-hover' | 'on-exit' | 'both';

export interface ElementSoundEffect {
  sfxId: string;
  trigger: SoundEffectTrigger;
  volume?: number;
}

export interface CanvasElement {
  id: string;
  type: ElementType;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
  flipX?: boolean;
  flipY?: boolean;
  opacity?: number;
  locked?: boolean;
  hidden?: boolean;
  groupId?: string;
  text?: string;
  richHtml?: string;
  richTextHtml?: string;
  src?: string;
  alt?: string;
  bgColor?: string;
  bgGradient?: string;
  backgroundGradient?: string;
  bgOpacity?: number;
  glassmorphism?: boolean;
  textColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderStyle?: LineDashStyle;
  borderOpacity?: number;
  borderRadius?: number;
  shadow?: ElementShadowPreset;
  fontSize?: number;
  fontFamily?: ElementFontFamily;
  fontWeight?: 'normal' | 'medium' | 'semibold' | 'bold' | 'extrabold';
  fontStyle?: 'normal' | 'italic';
  textDecoration?: 'none' | 'underline' | 'line-through';
  textAlign?: 'left' | 'center' | 'right' | 'justify';
  verticalAlign?: 'top' | 'middle' | 'bottom';
  lineHeight?: number;
  letterSpacing?: number;
  padding?: number;
  shapeVariant?: string;
  shapeEffect?: ShapeEffectConfig;
  lineStartArrow?: LineArrowHead;
  lineEndArrow?: LineArrowHead;
  lineSketched?: LineSketchedStyle;
  buttonStyle?: 'solid' | 'outline' | 'soft' | '3d' | 'pill' | 'flat';
  buttonPresetId?: string;
  textOverflowMode?: 'visible' | 'clip' | 'auto-fit';
  imageFit?: 'contain' | 'cover' | 'fill';
  imageMask?: string;
  imageCrop?: { top: number; right: number; bottom: number; left: number };
  imageCropX?: number;
  imageCropY?: number;
  imageCropZoom?: number;
  iconName?: string;
  iconBgShape?: string;
  iconStrokeWidth?: number;
  lockAspectRatio?: boolean;
  hotspotShape?: HotspotShape;
  hotspotStyle?: HotspotVisualStyle;
  hotspotInvisible?: boolean;
  hotspotShowHandCursor?: boolean;
  hotspotClickRipple?: boolean;
  hotspotTooltip?: string;
  hotspotLabel?: string;
  markerIcon?: MarkerIconType;
  markerPulse?: MarkerPulseStyle;
  markerTrigger?: 'click' | 'hover';
  markerCardTheme?: MarkerCardTheme;
  markerShowVisited?: boolean;
  markerTitle?: string;
  markerBody?: string;
  markerAudioSrc?: string;
  markerAudioName?: string;
  markerMediaSrc?: string;
  markerPopupOffsetX?: number;
  markerPopupOffsetY?: number;
  variableName?: string;
  sliderMin?: number;
  sliderMax?: number;
  sliderStep?: number;
  sliderUnit?: string;
  sliderTrackColor?: string;
  sliderLowLabel?: string;
  sliderMidLabel?: string;
  sliderHighLabel?: string;
  placeholder?: string;
  inputLabel?: string;
  inputExpectedAnswer?: string;
  inputFeedbackCorrect?: string;
  inputFeedbackIncorrect?: string;
  characterId?: CharacterId;
  characterExpression?: CharacterExpression;
  characterPose?: CharacterPose;
  videoAutoplay?: boolean;
  videoControls?: boolean;
  videoLoop?: boolean;
  videoMuted?: boolean;
  videoPoster?: string;
  videoSourceType?: 'youtube' | 'tiktok' | 'google-drive' | 'vimeo' | 'local';
  videoAspectRatio?: number;
  videoCropTop?: number;
  videoCropRight?: number;
  videoCropBottom?: number;
  videoCropLeft?: number;
  videoTrimStart?: number;
  videoTrimEnd?: number;
  audioVolume?: number;
  audioLoop?: boolean;
  audioMuted?: boolean;
  audioAutostart?: boolean;
  audioDurationSeconds?: number;
  audioTrimStart?: number;
  audioTrimEnd?: number;
  audioSourceType?: 'ai' | 'upload' | 'url' | 'record';
  audioVoiceName?: string;
  initialState?: ElementStateName;
  activeState?: ElementStateName;
  states?: Partial<Record<ElementStateName, Partial<CanvasElement>>>;
  stateColors?: Partial<Record<ElementStateName, string>>;
  startTime: number;
  duration: number;
  animation: ElementAnimation;
  motionPath?: MotionPathConfig;
  soundEffect?: ElementSoundEffect;
}

export type MotionPathType = 'none' | 'line' | 'arc-up' | 'arc-down' | 'wave' | 'circle' | 'bounce-back';

export interface MotionPathConfig {
  type: MotionPathType;
  dx: number;
  dy: number;
  curveHeight?: number;
  durationMs: number;
  delayMs?: number;
  easing?: 'ease-in-out' | 'ease-out' | 'linear';
  repeat?: boolean;
  autoReverse?: boolean;
}

export type TriggerEvent =
  | 'click'
  | 'hover'
  | 'timeline-start'
  | 'timeline-end'
  | 'variable-change'
  | 'keypress'
  | 'quiz-submit';

export type TriggerAction =
  | 'jump-slide'
  | 'jump-scene'
  | 'next-slide'
  | 'prev-slide'
  | 'show-layer'
  | 'hide-layer'
  | 'change-state'
  | 'set-variable'
  | 'play-sfx'
  | 'complete-course';

export interface TriggerCondition {
  variableName: string;
  operator: '==' | '!=' | '>' | '>=' | '<' | '<=' | 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'contains';
  value: string | number | boolean;
}

export interface SlideTrigger {
  id: string;
  sourceElementId: string;
  event: TriggerEvent;
  action: TriggerAction;
  targetId?: string;
  targetState?: ElementStateName;
  variableName?: string;
  variableValue?: string | number | boolean;
  variableOp?: 'set' | 'add' | 'subtract' | 'toggle';
  value?: string | number | boolean;
  sfxId?: string;
  sfxVolume?: number;
  url?: string;
  condition?: TriggerCondition;
  description?: string;
}

export type CaptionAnimationStyle =
  | 'slide-up'
  | 'blur-reveal'
  | 'pop-scale'
  | 'typewriter'
  | 'karaoke-pop'
  | 'kinetic-wave'
  | 'glass-shimmer';

export type CaptionVisualStyle =
  | 'clean-dark'
  | 'minimal-shadow'
  | 'light-card'
  | 'broadcast-classic'
  | 'accent-strip'
  | 'glass';

export interface CaptionCue {
  id: string;
  startSec: number;
  endSec: number;
  text: string;
}

export interface SlideAudio {
  id: string;
  name: string;
  src: string;
  volume: number;
  autostart: boolean;
  loop: boolean;
  muted?: boolean;
  durationSeconds?: number;
  startTime?: number;
  trimStart?: number;
  trimEnd?: number;
  fadeInSec?: number;
  fadeOutSec?: number;
  transcript?: string;
  captions?: CaptionCue[];
  captionAnimation?: CaptionAnimationStyle;
  captionStyle?: CaptionVisualStyle;
  duckOnNarration?: boolean;
}

export interface SlideLayer {
  id: string;
  name: string;
  kind: 'base' | 'overlay';
  elements: CanvasElement[];
  dimBackground?: boolean;
  dimBaseLayer?: boolean;
  hideBaseLayer?: boolean;
  preventBaseClick?: boolean;
  closeOnOutsideClick?: boolean;
  transitionIn?: string;
  transitionDurationMs?: number;
  hideOtherLayers?: boolean;
  pauseBaseTimeline?: boolean;
  audio?: SlideAudio;
  duration?: number;
  cuePoints?: SlideCuePoint[];
  sfxCues?: SlideSfxCue[];
  showCloseButton?: boolean;
  templateType?: LayerTemplateId;
  backdropBlurPx?: number;
  carouselConfig?: LayerCarouselConfig;
  lightboxConfig?: LayerLightboxConfig;
}

export type QuizType =
  | 'multiple-choice'
  | 'multi-select'
  | 'true-false'
  | 'drag-drop'
  | 'matching'
  | 'sequence'
  | 'fill-blank'
  | 'numeric-scale'
  | 'poll';

export interface QuizOption {
  id: string;
  text: string;
  isCorrect: boolean;
  matchTarget?: string;
  dropZone?: string;
  orderIndex?: number;
  feedback?: string;
  votes?: number;
  initialVotes?: number;
}

export interface QuizData {
  quizType: QuizType;
  question: string;
  instruction?: string;
  points: number;
  attemptsAllowed: number;
  shuffleOptions: boolean;
  options: QuizOption[];
  acceptedAnswers?: string[];
  acceptedAnswer?: string;
  caseSensitive?: boolean;
  scaleMin?: number;
  scaleMax?: number;
  scaleStep?: number;
  scaleMinLabel?: string;
  scaleMaxLabel?: string;
  expectedNumericAnswer?: number;
  numericTolerance?: number;
  correctNumberMin?: number;
  correctNumberMax?: number;
  pollAllowMultiple?: boolean;
  pollShowResults?: boolean;
  followDesignTheme?: boolean;
  customAccentColor?: string;
  customSecondaryColor?: string;
  correctFeedback?: string;
  incorrectFeedback?: string;
  themeOverride?: {
    cardBg?: string;
    accentColor?: string;
    textColor?: string;
  };
}

export interface SlideCuePoint {
  id: string;
  timeSec: number;
  label: string;
  color?: string;
}

export interface SlideSfxCue {
  id: string;
  sfxId: string;
  timeSec: number;
  volume?: number;
  label?: string;
}

export interface Slide {
  id: string;
  sceneId: string;
  numberLabel: string;
  title: string;
  layoutType: 'content' | 'quiz' | 'scenario' | 'hotspot' | 'results';
  backgroundColor: string;
  backgroundGradient?: string;
  backgroundImage?: string;
  backgroundOverlayColor?: string;
  backgroundOverlayOpacity?: number;
  backgroundPattern?: SlideBackgroundPattern;
  backgroundPatternOpacity?: number;
  themeDecor?: SlideThemeDecorId;
  themeDecorPrimary?: string;
  themeDecorSecondary?: string;
  themeDecorDark?: boolean;
  transition?: SlideTransitionType;
  duration: number;
  notes: string;
  layers: SlideLayer[];
  triggers: SlideTrigger[];
  quiz?: QuizData;
  audio?: SlideAudio;
  backgroundMusic?: SlideAudio;
  muteGlobalMusic?: boolean;
  cuePoints?: SlideCuePoint[];
  sfxCues?: SlideSfxCue[];
  advanceMode?: 'user' | 'auto';
  lockNextUntilTimelineEnd?: boolean;
  lockNextUntilInteractions?: boolean;
  excludeFromMaster?: boolean;
  focusOrder?: string[];
}

export interface Scene {
  id: string;
  title: string;
  description?: string;
  startSlideId?: string;
  audio?: SlideAudio;
}

export type NavigationMode = 'free' | 'restricted' | 'locked';

export interface SlideMasterConfig {
  enabled: boolean;
  themePresetId?: string;
  brandName: string;
  logoSrc?: string;
  logoDataUrl?: string;
  logoPosition?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  logoX?: number;
  logoY?: number;
  logoWidth?: number;
  logoHeight?: number;
  logoHeightPx?: number;
  primaryColor?: string;
  secondaryColor?: string;
  headingColor?: string;
  bodyColor?: string;
  cardBgColor?: string;
  textColor?: string;
  headerBgColor?: string;
  headerTextColor?: string;
  headerBarEnabled?: boolean;
  showHeaderBar?: boolean;
  showFooterBar?: boolean;
  accentBarPosition?: 'top' | 'bottom' | 'none';
  accentBarColor?: string;
  footerText: string;
  showSlideNumber: boolean;
  hideOnFirstSlide?: boolean;
  autoApplyToNewSlides?: boolean;
  showProgressAccent?: boolean;
  accentColor: string;
  backgroundColor: string;
  backgroundGradient?: string;
  backgroundImage?: string;
  backgroundOverlayColor?: string;
  backgroundOverlayOpacity?: number;
  backgroundPattern?: SlideBackgroundPattern;
  headingFont: ElementFontFamily;
  bodyFont: ElementFontFamily;
  titleColor?: string;
}

export type BottomNavDockMode = 'smart' | 'always' | 'hidden';

export interface CourseSettings {
  passingScore: number;
  themeColor: string;
  playerChrome: 'modern-light' | 'modern-dark' | 'classic' | 'minimal';
  navigationMode: NavigationMode;
  showSidebarMenu: boolean;
  showSeekbar: boolean;
  showNotesTab: boolean;
  showCaptions: boolean;
  showCaptionsByDefault?: boolean;
  showProgressBar: boolean;
  allowSkipSlides: boolean;
  chromelessPlayer?: boolean;
  bottomNavDockMode?: BottomNavDockMode;
  minSlideViewSeconds?: number;
  scormIdentifier?: string;
  resumeBehavior: 'prompt' | 'always' | 'never';
  lmsStandard: ExportFormat;
  lrsEndpoint?: string;
  fontHeading?: ElementFontFamily;
  fontBody?: ElementFontFamily;
  captionFontSize?: 'sm' | 'md' | 'lg';
  captionPosition?: 'bottom' | 'top';
  captionBgOpacity?: number;
}

export interface QuestionBankItem {
  id: string;
  title: string;
  category: string;
  difficulty?: 'mudah' | 'sedang' | 'sulit';
  quiz: QuizData;
}

export interface QuestionBank {
  id: string;
  name: string;
  description?: string;
  drawCount: number;
  randomize?: boolean;
  shuffle?: boolean;
  items: QuestionBankItem[];
}

export interface MediaLibraryItem {
  id: string;
  kind: 'image' | 'audio' | 'video' | 'icon';
  name: string;
  src: string;
  sizeBytes?: number;
  durationSeconds?: number;
  addedAt: string;
}

export interface ReviewPin {
  id: string;
  slideId: string;
  xPercent: number;
  yPercent: number;
  author: string;
  comment: string;
  resolved: boolean;
  createdAt: string;
}

export interface Course {
  id: string;
  title: string;
  subtitle: string;
  author: string;
  updatedAt: string;
  projectStatus?: 'draft' | 'published';
  reviewShareId?: string;
  scenes: Scene[];
  slides: Slide[];
  variables: Record<string, string | number | boolean>;
  settings: CourseSettings;
  slideMaster?: SlideMasterConfig;
  questionBanks?: QuestionBank[];
  mediaLibrary?: MediaLibraryItem[];
  backgroundMusic?: SlideAudio;
  reviewPins?: ReviewPin[];
}

export type ExportFormat = 'scorm12' | 'scorm2004' | 'xapi' | 'html5' | 'mp4' | 'storyboard-pdf';

export interface LearnerSession {
  id: string;
  courseId: string;
  learnerName: string;
  learnerEmail?: string;
  department: string;
  startedAt?: string;
  lastActiveAt: string;
  progressPercent: number;
  slidesViewed: number;
  totalSlides: number;
  quizScore: number;
  passed: boolean;
  status: 'in-progress' | 'completed' | 'passed' | 'failed';
  timeSpentSeconds: number;
  standard: 'SCORM 1.2' | 'xAPI' | 'HTML5';
  currentSlideLabel?: string;
}

export interface AnalyticsEvent {
  id: string;
  courseId: string;
  sessionId?: string;
  learnerName: string;
  type?:
    | 'slide_viewed'
    | 'quiz_answered'
    | 'hotspot_clicked'
    | 'course_completed'
    | 'scorm_commit'
    | 'xapi_statement';
  label?: string;
  verb?: string;
  targetTitle?: string;
  slideId?: string;
  score?: number;
  passed?: boolean;
  success?: boolean;
  standard: 'SCORM 1.2' | 'xAPI' | 'HTML5';
  timestamp: string;
}

export interface CollaboratorPresence {
  clientId: string;
  name: string;
  color: string;
  slideId?: string;
  cursor?: { x: number; y: number } | null;
  lastSeen?: number;
}

export interface VideoAnalysisChapter {
  startTime: string;
  endTime: string;
  title: string;
  summary: string;
  keyPoints: string[];
}

export interface VideoAnalysisQuizItem {
  question: string;
  options: { text: string; isCorrect: boolean }[];
  explanation: string;
}

export interface VideoAnalysisResult {
  title: string;
  overview: string;
  targetAudience: string;
  estimatedDuration: string;
  keyTakeaways: string[];
  chapters: VideoAnalysisChapter[];
  suggestedQuiz: VideoAnalysisQuizItem[];
  narrationSummary: string;
  modelUsed: string;
}
