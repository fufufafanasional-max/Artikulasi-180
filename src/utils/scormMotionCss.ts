/**
 * Auto-synced Slide Transitions (all 30 incl. Prisma Waktu) & Object Animations
 * (Entrance, Emphasis, Exit) exported as a pure string constant so both Vite
 * browser bundles and Node tsx unit tests import it without Vite-only ?raw loaders.
 */
export const SCORM_MOTION_CSS = `
/* ============================================================================
   Storyline 360 Modern Entrance Animations (36 Presets across 4 Categories)
   ============================================================================ */
@keyframes slFadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes slFlyInLeft {
  from { opacity: 0; transform: translateX(-44px); }
  to { opacity: 1; transform: translateX(0); }
}
@keyframes slFlyInRight {
  from { opacity: 0; transform: translateX(44px); }
  to { opacity: 1; transform: translateX(0); }
}
@keyframes slFlyInTop {
  from { opacity: 0; transform: translateY(-38px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes slFlyInBottom {
  from { opacity: 0; transform: translateY(38px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes slZoomIn {
  from { opacity: 0; transform: scale(0.8); }
  to { opacity: 1; transform: scale(1); }
}
@keyframes slFloatIn {
  from { opacity: 0; transform: translateY(18px) scale(0.97); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes slBlurReveal {
  from { opacity: 0; filter: blur(14px); transform: scale(1.04); }
  to { opacity: 1; filter: blur(0); transform: scale(1); }
}
@keyframes slPopBounce {
  0% { opacity: 0; transform: scale(0.55); }
  65% { opacity: 1; transform: scale(1.07); }
  85% { transform: scale(0.97); }
  100% { opacity: 1; transform: scale(1); }
}
@keyframes slWipeRight {
  from { opacity: 0.2; clip-path: inset(0 100% 0 0); }
  to { opacity: 1; clip-path: inset(0 0 0 0); }
}
@keyframes slWipeLeft {
  from { opacity: 0.2; clip-path: inset(0 0 0 100%); }
  to { opacity: 1; clip-path: inset(0 0 0 0); }
}
@keyframes slWipeUp {
  from { opacity: 0.2; clip-path: inset(100% 0 0 0); }
  to { opacity: 1; clip-path: inset(0 0 0 0); }
}
@keyframes slWipeDown {
  from { opacity: 0.2; clip-path: inset(0 0 100% 0); }
  to { opacity: 1; clip-path: inset(0 0 0 0); }
}
@keyframes slSplitReveal {
  from { opacity: 0.1; clip-path: inset(0 50% 0 50%); }
  to { opacity: 1; clip-path: inset(0 0 0 0); }
}
@keyframes slSplitVertical {
  from { opacity: 0.1; clip-path: inset(50% 0 50% 0); }
  to { opacity: 1; clip-path: inset(0 0 0 0); }
}
@keyframes slSkewSlide {
  0% { opacity: 0; transform: translateX(-48px) skewX(-12deg); }
  75% { opacity: 1; transform: translateX(4px) skewX(2deg); }
  100% { opacity: 1; transform: translateX(0) skewX(0deg); }
}
@keyframes slIrisCircle {
  from { opacity: 0.15; clip-path: circle(0% at 50% 50%); }
  to { opacity: 1; clip-path: circle(75% at 50% 50%); }
}
@keyframes slFlipUp {
  from { opacity: 0; transform: perspective(700px) rotateX(55deg) translateY(20px); }
  to { opacity: 1; transform: perspective(700px) rotateX(0deg) translateY(0); }
}
@keyframes slFlipDown {
  from { opacity: 0; transform: perspective(700px) rotateX(-55deg) translateY(-20px); }
  to { opacity: 1; transform: perspective(700px) rotateX(0deg) translateY(0); }
}
@keyframes slSwivel {
  from { opacity: 0; transform: perspective(700px) rotateY(-80deg) scale(0.9); }
  to { opacity: 1; transform: perspective(700px) rotateY(0deg) scale(1); }
}
@keyframes slDoorSwing {
  from { opacity: 0; transform-origin: left center; transform: perspective(800px) rotateY(-78deg); }
  to { opacity: 1; transform-origin: left center; transform: perspective(800px) rotateY(0deg); }
}
@keyframes slElasticDrop {
  0% { opacity: 0; transform: translateY(-56px) scaleY(1.1); }
  55% { opacity: 1; transform: translateY(8px) scaleY(0.95); }
  78% { transform: translateY(-4px) scaleY(1.02); }
  100% { opacity: 1; transform: translateY(0) scaleY(1); }
}
@keyframes slBounceLeft {
  0% { opacity: 0; transform: translateX(-64px); }
  60% { opacity: 1; transform: translateX(10px); }
  80% { transform: translateX(-4px); }
  100% { opacity: 1; transform: translateX(0); }
}
@keyframes slBounceRight {
  0% { opacity: 0; transform: translateX(64px); }
  60% { opacity: 1; transform: translateX(-10px); }
  80% { transform: translateX(4px); }
  100% { opacity: 1; transform: translateX(0); }
}
@keyframes slBounceUp {
  0% { opacity: 0; transform: translateY(58px); }
  60% { opacity: 1; transform: translateY(-10px); }
  80% { transform: translateY(4px); }
  100% { opacity: 1; transform: translateY(0); }
}
@keyframes slSpinIn {
  from { opacity: 0; transform: rotate(-180deg) scale(0.5); }
  to { opacity: 1; transform: rotate(0deg) scale(1); }
}
@keyframes slSpiralIn {
  0% { opacity: 0; transform: translate(-36px, -28px) rotate(-240deg) scale(0.35); }
  75% { opacity: 1; transform: translate(3px, 2px) rotate(8deg) scale(1.03); }
  100% { opacity: 1; transform: translate(0, 0) rotate(0deg) scale(1); }
}
@keyframes slZoomOutIn {
  from { opacity: 0; transform: scale(1.36); }
  to { opacity: 1; transform: scale(1); }
}
@keyframes slDropScale {
  0% { opacity: 0; transform: scale(1.75) translateY(-18px); filter: blur(4px); }
  70% { opacity: 1; transform: scale(0.95) translateY(2px); filter: blur(0); }
  100% { opacity: 1; transform: scale(1) translateY(0); filter: blur(0); }
}
@keyframes slFloatDown {
  from { opacity: 0; transform: translateY(-22px) scale(0.97); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes slGlideDiagonal {
  from { opacity: 0; transform: translate(-42px, 34px) scale(0.92); }
  to { opacity: 1; transform: translate(0, 0) scale(1); }
}
@keyframes slRollInLeft {
  from { opacity: 0; transform: translateX(-72px) rotate(-28deg); }
  to { opacity: 1; transform: translateX(0) rotate(0deg); }
}
@keyframes slRollInRight {
  from { opacity: 0; transform: translateX(72px) rotate(28deg); }
  to { opacity: 1; transform: translateX(0) rotate(0deg); }
}
@keyframes slRubberPop {
  0% { opacity: 0; transform: scale3d(0.6, 0.6, 1); }
  45% { opacity: 1; transform: scale3d(1.16, 0.86, 1); }
  65% { transform: scale3d(0.92, 1.09, 1); }
  82% { transform: scale3d(1.04, 0.97, 1); }
  100% { opacity: 1; transform: scale3d(1, 1, 1); }
}
@keyframes slLightspeedIn {
  0% { opacity: 0; transform: translateX(88px) skewX(-24deg); }
  65% { opacity: 1; transform: translateX(-6px) skewX(8deg); }
  85% { transform: translateX(2px) skewX(-3deg); }
  100% { opacity: 1; transform: translateX(0) skewX(0deg); }
}

.anim-fade { animation: slFadeIn var(--anim-dur, 550ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-fly-left { animation: slFlyInLeft var(--anim-dur, 550ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-fly-right { animation: slFlyInRight var(--anim-dur, 550ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-fly-top { animation: slFlyInTop var(--anim-dur, 550ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-fly-bottom { animation: slFlyInBottom var(--anim-dur, 550ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-zoom { animation: slZoomIn var(--anim-dur, 500ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-float { animation: slFloatIn var(--anim-dur, 600ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-blur-reveal { animation: slBlurReveal var(--anim-dur, 650ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-pop-bounce { animation: slPopBounce var(--anim-dur, 620ms) var(--anim-ease, cubic-bezier(0.34, 1.56, 0.64, 1)) var(--anim-delay, 0ms) both; }
.anim-wipe-right { animation: slWipeRight var(--anim-dur, 600ms) var(--anim-ease, cubic-bezier(0.22, 1, 0.36, 1)) var(--anim-delay, 0ms) both; }
.anim-wipe-left { animation: slWipeLeft var(--anim-dur, 600ms) var(--anim-ease, cubic-bezier(0.22, 1, 0.36, 1)) var(--anim-delay, 0ms) both; }
.anim-wipe-up { animation: slWipeUp var(--anim-dur, 600ms) var(--anim-ease, cubic-bezier(0.22, 1, 0.36, 1)) var(--anim-delay, 0ms) both; }
.anim-wipe-down { animation: slWipeDown var(--anim-dur, 600ms) var(--anim-ease, cubic-bezier(0.22, 1, 0.36, 1)) var(--anim-delay, 0ms) both; }
.anim-split-reveal { animation: slSplitReveal var(--anim-dur, 580ms) var(--anim-ease, cubic-bezier(0.22, 1, 0.36, 1)) var(--anim-delay, 0ms) both; }
.anim-split-vertical { animation: slSplitVertical var(--anim-dur, 580ms) var(--anim-ease, cubic-bezier(0.22, 1, 0.36, 1)) var(--anim-delay, 0ms) both; }
.anim-skew-slide { animation: slSkewSlide var(--anim-dur, 560ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-iris-circle { animation: slIrisCircle var(--anim-dur, 640ms) var(--anim-ease, cubic-bezier(0.22, 1, 0.36, 1)) var(--anim-delay, 0ms) both; }
.anim-flip-up { animation: slFlipUp var(--anim-dur, 620ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-flip-down { animation: slFlipDown var(--anim-dur, 620ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-swivel { animation: slSwivel var(--anim-dur, 680ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-door-swing { animation: slDoorSwing var(--anim-dur, 680ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-elastic-drop { animation: slElasticDrop var(--anim-dur, 720ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-bounce-left { animation: slBounceLeft var(--anim-dur, 680ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-bounce-right { animation: slBounceRight var(--anim-dur, 680ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-bounce-up { animation: slBounceUp var(--anim-dur, 680ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-spin-in { animation: slSpinIn var(--anim-dur, 640ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-spiral-in { animation: slSpiralIn var(--anim-dur, 720ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-zoom-out-in { animation: slZoomOutIn var(--anim-dur, 580ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-drop-scale { animation: slDropScale var(--anim-dur, 520ms) var(--anim-ease, cubic-bezier(0.22, 1, 0.36, 1)) var(--anim-delay, 0ms) both; }
.anim-float-down { animation: slFloatDown var(--anim-dur, 600ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-glide-diagonal { animation: slGlideDiagonal var(--anim-dur, 620ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-roll-in-left { animation: slRollInLeft var(--anim-dur, 640ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-roll-in-right { animation: slRollInRight var(--anim-dur, 640ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-rubber-pop { animation: slRubberPop var(--anim-dur, 700ms) var(--anim-ease, cubic-bezier(0.22, 1, 0.36, 1)) var(--anim-delay, 0ms) both; }
.anim-lightspeed-in { animation: slLightspeedIn var(--anim-dur, 560ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }

/* Modern Extended Entrance Animations (+16) */
@keyframes slSlideBlurLeft {
  from { opacity: 0; transform: translateX(-58px); filter: blur(10px); }
  to { opacity: 1; transform: translateX(0); filter: blur(0); }
}
@keyframes slSlideBlurRight {
  from { opacity: 0; transform: translateX(58px); filter: blur(10px); }
  to { opacity: 1; transform: translateX(0); filter: blur(0); }
}
@keyframes slSlideBlurUp {
  from { opacity: 0; transform: translateY(36px); filter: blur(9px); }
  to { opacity: 1; transform: translateY(0); filter: blur(0); }
}
@keyframes slFocusExpand {
  from { opacity: 0; letter-spacing: 0.14em; filter: blur(10px); transform: scale(0.92); }
  to { opacity: 1; letter-spacing: normal; filter: blur(0); transform: scale(1); }
}
@keyframes slParallaxRise {
  0% { opacity: 0; transform: translateY(48px) scale(0.94); }
  65% { opacity: 1; transform: translateY(-4px) scale(1.01); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes slCurtainLeft {
  from { opacity: 0.15; clip-path: polygon(0 0, 0 0, 0 100%, 0 100%); transform: translateX(-16px); }
  to { opacity: 1; clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); transform: translateX(0); }
}
@keyframes slCurtainRight {
  from { opacity: 0.15; clip-path: polygon(100% 0, 100% 0, 100% 100%, 100% 100%); transform: translateX(16px); }
  to { opacity: 1; clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); transform: translateX(0); }
}
@keyframes slDiamondReveal {
  from { opacity: 0.15; clip-path: polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%); }
  to { opacity: 1; clip-path: polygon(50% -50%, 150% 50%, 50% 150%, -50% 50%); }
}
@keyframes slFoldOpen {
  from { opacity: 0; transform-origin: top center; transform: perspective(800px) rotateX(-78deg) scaleY(0.8); }
  to { opacity: 1; transform-origin: top center; transform: perspective(800px) rotateX(0deg) scaleY(1); }
}
@keyframes slUnfoldHorizontal {
  from { opacity: 0; transform: scaleX(0.15) scaleY(0.92); }
  to { opacity: 1; transform: scaleX(1) scaleY(1); }
}
@keyframes slFlipLeft {
  from { opacity: 0; transform: perspective(760px) rotateY(72deg) translateX(-24px); }
  to { opacity: 1; transform: perspective(760px) rotateY(0deg) translateX(0); }
}
@keyframes slFlipRight {
  from { opacity: 0; transform: perspective(760px) rotateY(-72deg) translateX(24px); }
  to { opacity: 1; transform: perspective(760px) rotateY(0deg) translateX(0); }
}
@keyframes slVortexIn {
  0% { opacity: 0; transform: scale(0.25) rotate(-320deg); filter: blur(6px); }
  75% { opacity: 1; transform: scale(1.04) rotate(8deg); filter: blur(0); }
  100% { opacity: 1; transform: scale(1) rotate(0deg); filter: blur(0); }
}
@keyframes slBoomerangIn {
  0% { opacity: 0; transform: translateX(-80px) scale(0.85) skewX(10deg); }
  58% { opacity: 1; transform: translateX(18px) scale(1.03) skewX(-4deg); }
  82% { transform: translateX(-5px) scale(0.99) skewX(1deg); }
  100% { opacity: 1; transform: translateX(0) scale(1) skewX(0deg); }
}
@keyframes slSpringUp {
  0% { opacity: 0; transform: translateY(44px) scale(0.88); }
  55% { opacity: 1; transform: translateY(-9px) scale(1.03); }
  78% { transform: translateY(3px) scale(0.99); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes slNewspaperIn {
  from { opacity: 0; transform: scale(0.15) rotate(-540deg); }
  to { opacity: 1; transform: scale(1) rotate(0deg); }
}

.anim-slide-blur-left { animation: slSlideBlurLeft var(--anim-dur, 580ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-slide-blur-right { animation: slSlideBlurRight var(--anim-dur, 580ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-slide-blur-up { animation: slSlideBlurUp var(--anim-dur, 580ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-focus-expand { animation: slFocusExpand var(--anim-dur, 640ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-parallax-rise { animation: slParallaxRise var(--anim-dur, 660ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-curtain-left { animation: slCurtainLeft var(--anim-dur, 620ms) var(--anim-ease, cubic-bezier(0.22, 1, 0.36, 1)) var(--anim-delay, 0ms) both; }
.anim-curtain-right { animation: slCurtainRight var(--anim-dur, 620ms) var(--anim-ease, cubic-bezier(0.22, 1, 0.36, 1)) var(--anim-delay, 0ms) both; }
.anim-diamond-reveal { animation: slDiamondReveal var(--anim-dur, 680ms) var(--anim-ease, cubic-bezier(0.22, 1, 0.36, 1)) var(--anim-delay, 0ms) both; }
.anim-fold-open { animation: slFoldOpen var(--anim-dur, 640ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-unfold-horizontal { animation: slUnfoldHorizontal var(--anim-dur, 560ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-flip-left { animation: slFlipLeft var(--anim-dur, 640ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-flip-right { animation: slFlipRight var(--anim-dur, 640ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-vortex-in { animation: slVortexIn var(--anim-dur, 760ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-boomerang-in { animation: slBoomerangIn var(--anim-dur, 680ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-spring-up { animation: slSpringUp var(--anim-dur, 640ms) var(--anim-ease, cubic-bezier(0.34, 1.56, 0.64, 1)) var(--anim-delay, 0ms) both; }
@keyframes slGravityPrism {
  0% {
    opacity: 0;
    transform: perspective(1100px) translateY(34px) rotateX(18deg) scale(0.86);
    filter: blur(10px) brightness(1.32) saturate(1.45) drop-shadow(0 18px 28px rgba(56, 189, 248, 0.42));
  }
  58% {
    opacity: 1;
    transform: perspective(1100px) translateY(-5px) rotateX(-3deg) scale(1.024);
    filter: blur(0px) brightness(1.08) saturate(1.15) drop-shadow(0 6px 14px rgba(99, 102, 241, 0.24));
  }
  82% {
    transform: perspective(1100px) translateY(1.5px) rotateX(0.8deg) scale(0.996);
    filter: brightness(1.02);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

.anim-newspaper-in { animation: slNewspaperIn var(--anim-dur, 760ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-gravity-prism { animation: slGravityPrism var(--anim-dur, 760ms) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }

/* ============================================================================
   Modern Emphasis / Micro-Interaction Loops (12 Presets, Applied to Inner Wrapper)
   ============================================================================ */
@keyframes slPulseSoft {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}
@keyframes slFloatLoop {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-6px); }
}
@keyframes slTeeter {
  0%, 100% { transform: rotate(0deg); }
  25% { transform: rotate(-2.5deg); }
  75% { transform: rotate(2.5deg); }
}
@keyframes slShimmerGlow {
  0%, 100% { filter: brightness(1) drop-shadow(0 0 0 rgba(14, 165, 233, 0)); }
  50% { filter: brightness(1.08) drop-shadow(0 0 12px rgba(14, 165, 233, 0.45)); }
}
@keyframes slBounceGentle {
  0%, 100% { transform: translateY(0); }
  45% { transform: translateY(-7px); }
  70% { transform: translateY(1px); }
}
@keyframes slHeartbeat {
  0%, 100% { transform: scale(1); }
  14% { transform: scale(1.08); }
  28% { transform: scale(1); }
  42% { transform: scale(1.06); }
  70% { transform: scale(1); }
}
@keyframes slSwing {
  0%, 100% { transform: rotate(0deg); transform-origin: top center; }
  20% { transform: rotate(6deg); transform-origin: top center; }
  40% { transform: rotate(-5deg); transform-origin: top center; }
  60% { transform: rotate(3.5deg); transform-origin: top center; }
  80% { transform: rotate(-2deg); transform-origin: top center; }
}
@keyframes slWobble {
  0%, 100% { transform: translateX(0) rotate(0deg); }
  18% { transform: translateX(-6px) rotate(-3deg); }
  36% { transform: translateX(5px) rotate(2.5deg); }
  54% { transform: translateX(-4px) rotate(-1.5deg); }
  72% { transform: translateX(2px) rotate(1deg); }
}
@keyframes slTada {
  0%, 100% { transform: scale(1) rotate(0deg); }
  12%, 22% { transform: scale(0.95) rotate(-3deg); }
  32%, 52%, 72% { transform: scale(1.06) rotate(3deg); }
  42%, 62% { transform: scale(1.06) rotate(-3deg); }
  82% { transform: scale(1) rotate(0deg); }
}
@keyframes slJello {
  0%, 100% { transform: skewX(0deg) skewY(0deg); }
  22% { transform: skewX(-7deg) skewY(-7deg); }
  42% { transform: skewX(5deg) skewY(5deg); }
  62% { transform: skewX(-3deg) skewY(-3deg); }
  80% { transform: skewX(1.5deg) skewY(1.5deg); }
}
@keyframes slSpinSlow {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
@keyframes slBreathe {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.035); opacity: 0.92; }
}
@keyframes slBobSoft {
  0%, 100% { transform: translateY(0px) scale(1); }
  50% { transform: translateY(-4px) scale(1.015); }
}
@keyframes slSway {
  0%, 100% { transform: translateX(0px) rotate(0deg); }
  25% { transform: translateX(-4px) rotate(-1.5deg); }
  75% { transform: translateX(4px) rotate(1.5deg); }
}
@keyframes slPendulum {
  0%, 100% { transform: rotate(-4deg); transform-origin: top center; }
  50% { transform: rotate(4deg); transform-origin: top center; }
}
@keyframes slFlashSoft {
  0%, 100% { opacity: 1; }
  45%, 55% { opacity: 0.45; }
}
@keyframes slNeonGlow {
  0%, 100% { filter: drop-shadow(0 0 2px rgba(6, 182, 212, 0.35)); }
  50% { filter: brightness(1.12) drop-shadow(0 0 16px rgba(6, 182, 212, 0.85)); }
}
@keyframes slTiltShake {
  0%, 100% { transform: rotate(0deg); }
  15% { transform: rotate(4deg); }
  30% { transform: rotate(-4deg); }
  45% { transform: rotate(3deg); }
  60% { transform: rotate(-2deg); }
  75% { transform: rotate(0deg); }
}
@keyframes slPopBeat {
  0%, 100% { transform: scale(1); }
  20% { transform: scale(1.11); }
  38% { transform: scale(0.96); }
  54% { transform: scale(1.04); }
  72% { transform: scale(1); }
}
@keyframes slZoomPulse {
  0%, 100% { transform: scale(0.97); }
  50% { transform: scale(1.06); }
}
@keyframes slFlipGentle {
  0%, 100% { transform: perspective(700px) rotateY(0deg); }
  50% { transform: perspective(700px) rotateY(16deg); }
}
@keyframes slHeadShake {
  0%, 100% { transform: translateX(0); }
  12% { transform: translateX(-6px) rotateY(-8deg); }
  26% { transform: translateX(5px) rotateY(6deg); }
  40% { transform: translateX(-3px) rotateY(-4deg); }
  54% { transform: translateX(2px) rotateY(2deg); }
  68% { transform: translateX(0); }
}
@keyframes slVibrate {
  0%, 82%, 100% { transform: translate(0, 0); }
  85% { transform: translate(-2px, 1px); }
  88% { transform: translate(2px, -1px); }
  91% { transform: translate(-2px, -1px); }
  94% { transform: translate(2px, 1px); }
  97% { transform: translate(-1px, 0); }
}
@keyframes slRubberLoop {
  0%, 100% { transform: scale3d(1, 1, 1); }
  22% { transform: scale3d(1.12, 0.88, 1); }
  38% { transform: scale3d(0.92, 1.08, 1); }
  54% { transform: scale3d(1.05, 0.96, 1); }
  72% { transform: scale3d(1, 1, 1); }
}
@keyframes slGlowGold {
  0%, 100% { filter: drop-shadow(0 0 0 rgba(245, 158, 11, 0)); }
  50% { filter: brightness(1.09) drop-shadow(0 0 15px rgba(245, 158, 11, 0.72)); }
}
@keyframes slRipplePulse {
  0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(2, 132, 199, 0.55); }
  60% { transform: scale(1.03); box-shadow: 0 0 0 14px rgba(2, 132, 199, 0); }
}
@keyframes slOrbitFloat {
  0%, 100% { transform: translate(0px, 0px); }
  25% { transform: translate(4px, -4px); }
  50% { transform: translate(0px, -7px); }
  75% { transform: translate(-4px, -4px); }
}
@keyframes slTilt3d {
  0%, 100% { transform: perspective(750px) rotateX(0deg) rotateY(0deg); }
  33% { transform: perspective(750px) rotateX(6deg) rotateY(-7deg); }
  66% { transform: perspective(750px) rotateX(-5deg) rotateY(7deg); }
}
@keyframes slWaveSkew {
  0%, 100% { transform: skewX(0deg) translateY(0); }
  25% { transform: skewX(-4deg) translateY(-2px); }
  75% { transform: skewX(4deg) translateY(2px); }
}
@keyframes slColorGlow {
  0%, 100% { filter: drop-shadow(0 0 10px rgba(14, 165, 233, 0.55)); }
  33% { filter: drop-shadow(0 0 12px rgba(139, 92, 246, 0.65)); }
  66% { filter: drop-shadow(0 0 12px rgba(16, 185, 129, 0.6)); }
}

@keyframes slMarkerRipple {
  0% { transform: scale(1); opacity: 0.72; }
  75% { transform: scale(1.75); opacity: 0; }
  100% { transform: scale(1.75); opacity: 0; }
}
@keyframes slHotspotClickRipple {
  0% { transform: scale(0.45); opacity: 0.8; }
  100% { transform: scale(1.55); opacity: 0; }
}

.anim-pulse-hotspot,
.emph-pulse { animation: slPulseSoft 2.2s ease-in-out infinite; }
.anim-marker-ripple::after {
  content: '';
  position: absolute;
  inset: -3px;
  border-radius: 9999px;
  border: 2px solid currentColor;
  animation: slMarkerRipple 2s cubic-bezier(0.16, 1, 0.3, 1) infinite;
  pointer-events: none;
}
.anim-hotspot-click-ripple {
  animation: slHotspotClickRipple 0.55s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
.emph-float-loop { animation: slFloatLoop 2.8s ease-in-out infinite; }
.emph-teeter { animation: slTeeter 2.2s ease-in-out infinite; }
.emph-shimmer { animation: slShimmerGlow 2.4s ease-in-out infinite; }
.emph-bounce-gentle { animation: slBounceGentle 1.9s ease-in-out infinite; }
.emph-heartbeat { animation: slHeartbeat 1.8s ease-in-out infinite; }
.emph-swing { animation: slSwing 2.4s ease-in-out infinite; }
.emph-wobble { animation: slWobble 2.2s ease-in-out infinite; }
.emph-tada { animation: slTada 2.3s ease-in-out infinite; }
.emph-jello { animation: slJello 2.1s ease-in-out infinite; }
.emph-spin-slow { animation: slSpinSlow 9s linear infinite; }
.emph-breathe { animation: slBreathe 3.2s ease-in-out infinite; }
.emph-bob-soft { animation: slBobSoft 2.5s ease-in-out infinite; }
.emph-sway { animation: slSway 3s ease-in-out infinite; }
.emph-pendulum { animation: slPendulum 2.6s ease-in-out infinite; }
.emph-flash-soft { animation: slFlashSoft 2s ease-in-out infinite; }
.emph-neon-glow { animation: slNeonGlow 2.2s ease-in-out infinite; }
.emph-tilt-shake { animation: slTiltShake 2.1s ease-in-out infinite; }
.emph-pop-beat { animation: slPopBeat 1.8s ease-in-out infinite; }
.emph-zoom-pulse { animation: slZoomPulse 2.4s ease-in-out infinite; }
.emph-flip-gentle { animation: slFlipGentle 3.2s ease-in-out infinite; }
.emph-head-shake { animation: slHeadShake 2.2s ease-in-out infinite; }
.emph-vibrate { animation: slVibrate 2.2s linear infinite; }
.emph-rubber-loop { animation: slRubberLoop 2.4s ease-in-out infinite; }
.emph-glow-gold { animation: slGlowGold 2.4s ease-in-out infinite; }
.emph-ripple-pulse { animation: slRipplePulse 2s ease-out infinite; }
.emph-orbit-float { animation: slOrbitFloat 3.4s ease-in-out infinite; }
.emph-tilt-3d { animation: slTilt3d 3.6s ease-in-out infinite; }
.emph-wave-skew { animation: slWaveSkew 2.8s ease-in-out infinite; }
.emph-color-glow { animation: slColorGlow 3.2s ease-in-out infinite; }

/* Modern Extended Emphasis Animations (+13) */
@keyframes slGlowEmerald {
  0%, 100% { filter: drop-shadow(0 0 0 rgba(16, 185, 129, 0)); }
  50% { filter: brightness(1.09) drop-shadow(0 0 15px rgba(16, 185, 129, 0.75)); }
}
@keyframes slGlowRose {
  0%, 100% { filter: drop-shadow(0 0 0 rgba(244, 63, 94, 0)); }
  50% { filter: brightness(1.09) drop-shadow(0 0 15px rgba(244, 63, 94, 0.75)); }
}
@keyframes slTwinkle {
  0%, 100% { opacity: 1; transform: scale(1); filter: brightness(1); }
  25% { opacity: 0.72; transform: scale(0.98); filter: brightness(1.18); }
  50% { opacity: 1; transform: scale(1.03); filter: brightness(1.06); }
  75% { opacity: 0.78; transform: scale(0.99); filter: brightness(1.15); }
}
@keyframes slSonarRing {
  0% { box-shadow: 0 0 0 0 rgba(14, 165, 233, 0.55), 0 0 0 0 rgba(56, 189, 248, 0.35); }
  70% { box-shadow: 0 0 0 12px rgba(14, 165, 233, 0), 0 0 0 22px rgba(56, 189, 248, 0); }
  100% { box-shadow: 0 0 0 0 rgba(14, 165, 233, 0), 0 0 0 0 rgba(56, 189, 248, 0); }
}
@keyframes slLevitate {
  0%, 100% { transform: translateY(0px); filter: drop-shadow(0 4px 6px rgba(15, 23, 42, 0.12)); }
  50% { transform: translateY(-10px); filter: drop-shadow(0 16px 18px rgba(15, 23, 42, 0.24)); }
}
@keyframes slBounce3d {
  0%, 100% { transform: perspective(750px) translateY(0) rotateX(0deg) scale(1); }
  45% { transform: perspective(750px) translateY(-8px) rotateX(10deg) scale(1.04); }
  70% { transform: perspective(750px) translateY(1px) rotateX(-3deg) scale(0.99); }
}
@keyframes slSquashStretch {
  0%, 100% { transform: scale(1, 1); }
  25% { transform: scale(1.1, 0.9); }
  50% { transform: scale(0.92, 1.1) translateY(-4px); }
  75% { transform: scale(1.04, 0.96); }
}
@keyframes slGlitchMicro {
  0%, 84%, 100% { transform: translate(0, 0) skewX(0deg); filter: none; }
  86% { transform: translate(-3px, 1px) skewX(4deg); filter: hue-rotate(25deg); }
  89% { transform: translate(3px, -1px) skewX(-5deg); filter: hue-rotate(-25deg); }
  92% { transform: translate(-2px, 0) skewX(2deg); filter: none; }
  96% { transform: translate(1px, 1px) skewX(0deg); }
}
@keyframes slBellRing {
  0%, 76%, 100% { transform: rotate(0deg); transform-origin: top center; }
  10%, 30%, 50% { transform: rotate(9deg); transform-origin: top center; }
  20%, 40%, 60% { transform: rotate(-9deg); transform-origin: top center; }
  70% { transform: rotate(4deg); transform-origin: top center; }
}
@keyframes slFlipCardPeek {
  0%, 100% { transform: perspective(800px) rotateY(0deg); }
  35% { transform: perspective(800px) rotateY(26deg) scale(1.03); }
  65% { transform: perspective(800px) rotateY(-12deg) scale(1.01); }
}
@keyframes slJellyBounce {
  0%, 100% { transform: scale(1, 1) translateY(0); }
  22% { transform: scale(1.08, 0.92) translateY(2px); }
  48% { transform: scale(0.94, 1.07) translateY(-7px); }
  72% { transform: scale(1.03, 0.97) translateY(1px); }
}
@keyframes slFocusPop {
  0%, 100% { transform: scale(1); filter: contrast(1); }
  30% { transform: scale(1.09); filter: contrast(1.08) brightness(1.05); }
  60% { transform: scale(0.98); filter: contrast(1); }
}
@keyframes slSwing3d {
  0%, 100% { transform: perspective(800px) rotateY(0deg) rotateZ(0deg); }
  25% { transform: perspective(800px) rotateY(14deg) rotateZ(2deg); }
  75% { transform: perspective(800px) rotateY(-14deg) rotateZ(-2deg); }
}

.emph-glow-emerald { animation: slGlowEmerald 2.4s ease-in-out infinite; }
.emph-glow-rose { animation: slGlowRose 2.4s ease-in-out infinite; }
.emph-twinkle { animation: slTwinkle 2.2s ease-in-out infinite; }
.emph-sonar-ring { animation: slSonarRing 2.1s ease-out infinite; }
.emph-levitate { animation: slLevitate 3.1s ease-in-out infinite; }
.emph-bounce-3d { animation: slBounce3d 2.3s ease-in-out infinite; }
.emph-squash-stretch { animation: slSquashStretch 2.2s ease-in-out infinite; }
.emph-glitch-micro { animation: slGlitchMicro 2.8s linear infinite; }
.emph-bell-ring { animation: slBellRing 2.5s ease-in-out infinite; }
.emph-flip-card-peek { animation: slFlipCardPeek 3.2s ease-in-out infinite; }
.emph-jelly-bounce { animation: slJellyBounce 2.1s ease-in-out infinite; }
.emph-focus-pop { animation: slFocusPop 2.2s ease-in-out infinite; }
@keyframes slAuroraPulse {
  0%, 100% {
    transform: perspective(900px) translateY(0px) rotateX(0deg) scale(1);
    filter: drop-shadow(0 4px 12px rgba(14, 165, 233, 0.32));
  }
  33% {
    transform: perspective(900px) translateY(-5px) rotateX(3deg) scale(1.025);
    filter: brightness(1.06) drop-shadow(0 12px 22px rgba(99, 102, 241, 0.48));
  }
  66% {
    transform: perspective(900px) translateY(-2px) rotateX(-2deg) scale(1.015);
    filter: brightness(1.04) drop-shadow(0 10px 20px rgba(16, 185, 129, 0.42));
  }
}

.emph-swing-3d { animation: slSwing3d 3.4s ease-in-out infinite; }
.emph-aurora-pulse { animation: slAuroraPulse 3.4s ease-in-out infinite; }


/* ============================================================================
   Slide Transitions (Dasar, Dinamis & 3D Perspective)
   ============================================================================ */
@keyframes slTransFade {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes slTransPushLeft {
  from { opacity: 0.35; transform: translateX(88px); }
  to { opacity: 1; transform: translateX(0); }
}
@keyframes slTransPushRight {
  from { opacity: 0.35; transform: translateX(-88px); }
  to { opacity: 1; transform: translateX(0); }
}
@keyframes slTransUncover {
  from { opacity: 0.3; clip-path: inset(0 0 100% 0); }
  to { opacity: 1; clip-path: inset(0 0 0 0); }
}
@keyframes slTransWipeLeft {
  from { opacity: 0.25; clip-path: inset(0 0 0 100%); }
  to { opacity: 1; clip-path: inset(0 0 0 0); }
}
@keyframes slTransCurtainSplit {
  from { opacity: 0.2; clip-path: inset(0 50% 0 50%); }
  to { opacity: 1; clip-path: inset(0 0 0 0); }
}
@keyframes slTransZoom {
  from { opacity: 0; transform: scale(0.9); }
  to { opacity: 1; transform: scale(1); }
}
@keyframes slTransRotateZoom {
  from { opacity: 0; transform: scale(0.82) rotate(-5deg); }
  to { opacity: 1; transform: scale(1) rotate(0deg); }
}
@keyframes slTransBlurMorph {
  from { opacity: 0; filter: blur(12px); transform: scale(1.03); }
  to { opacity: 1; filter: blur(0); transform: scale(1); }
}
@keyframes slTransCubeSpin {
  0% {
    opacity: 0.25;
    transform: perspective(1200px) rotateY(-88deg) translateX(48px) scale(0.86);
    filter: brightness(0.76);
  }
  55% {
    opacity: 0.96;
    filter: brightness(0.95);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}
@keyframes slTransCardFlip {
  0% {
    opacity: 0.15;
    transform: perspective(1300px) rotateY(180deg) scale(0.88);
    filter: brightness(0.8);
  }
  49% {
    opacity: 0.65;
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}
@keyframes slTransFlipVertical {
  0% {
    opacity: 0.2;
    transform: perspective(1300px) rotateX(-86deg) scale(0.9);
  }
  100% {
    opacity: 1;
    transform: none;
  }
}
@keyframes slTransPageCurl {
  0% {
    opacity: 0.25;
    transform-origin: left center;
    transform: perspective(1400px) rotateY(-76deg) skewY(3deg);
    filter: brightness(0.82);
  }
  100% {
    opacity: 1;
    transform-origin: left center;
    transform: none;
    filter: none;
  }
}

@keyframes slTransPrismFold {
  0% {
    opacity: 0.08;
    clip-path: polygon(46% 0%, 54% 0%, 54% 100%, 46% 100%);
    transform: perspective(1500px) rotateY(-20deg) rotateX(5deg) scale(1.1);
    filter: brightness(1.42) contrast(1.16) saturate(1.55) blur(7px);
  }
  36% {
    opacity: 0.94;
    clip-path: polygon(14% 0%, 94% 0%, 86% 100%, 6% 100%);
    transform: perspective(1500px) rotateY(-7deg) rotateX(2deg) scale(1.03);
    filter: brightness(1.18) contrast(1.06) saturate(1.25) blur(1.5px);
  }
  74% {
    opacity: 1;
    clip-path: polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%);
    transform: perspective(1500px) rotateY(1.6deg) rotateX(-0.5deg) scale(1.005);
    filter: brightness(1.04) saturate(1.05) blur(0px);
  }
  100% {
    opacity: 1;
    clip-path: polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%);
    transform: none;
    filter: none;
  }
}
@keyframes slTransPrismBeam {
  0% {
    opacity: 0;
    transform: translateX(-115%) skewX(-22deg);
  }
  28% {
    opacity: 0.9;
  }
  75% {
    opacity: 0.45;
  }
  100% {
    opacity: 0;
    transform: translateX(135%) skewX(-22deg);
  }
}
@keyframes slTransCrossGlow {
  0% { opacity: 0; filter: brightness(1.65) saturate(1.35) blur(6px); transform: scale(1.02); }
  55% { opacity: 0.95; filter: brightness(1.14) saturate(1.1) blur(0px); }
  100% { opacity: 1; filter: none; transform: none; }
}
@keyframes slTransSoftDrift {
  0% { opacity: 0; transform: translate3d(38px, 12px, 0) scale(0.985); filter: blur(4px); }
  100% { opacity: 1; transform: none; filter: none; }
}
@keyframes slTransCinemaIris {
  0% { opacity: 0.15; clip-path: circle(0% at 50% 50%); transform: scale(1.06); }
  100% { opacity: 1; clip-path: circle(78% at 50% 50%); transform: none; }
}
@keyframes slTransFilmFlash {
  0% { opacity: 0; filter: brightness(2.4) contrast(0.85); }
  35% { opacity: 1; filter: brightness(1.65); }
  100% { opacity: 1; filter: none; }
}
@keyframes slTransHorizonMist {
  0% { opacity: 0; clip-path: inset(12% 0 12% 0); filter: blur(14px) brightness(1.15); transform: scale(1.04); }
  100% { opacity: 1; clip-path: inset(0 0 0 0); filter: none; transform: none; }
}
@keyframes slTransDepthFocus {
  0% { opacity: 0; transform: perspective(1200px) translateZ(-120px) scale(0.92); filter: blur(12px); }
  100% { opacity: 1; transform: none; filter: none; }
}
@keyframes slTransPushUp {
  from { opacity: 0.35; transform: translateY(84px); }
  to { opacity: 1; transform: none; }
}
@keyframes slTransPushDown {
  from { opacity: 0.35; transform: translateY(-84px); }
  to { opacity: 1; transform: none; }
}
@keyframes slTransWipeDiagonal {
  0% { opacity: 0.25; clip-path: polygon(0 0, 0 0, -35% 100%, -35% 100%); }
  100% { opacity: 1; clip-path: polygon(0 0, 135% 0, 100% 100%, 0 100%); }
}
@keyframes slTransBlindsSweep {
  0% { opacity: 0.2; clip-path: inset(0 0 0 100%); transform: scaleX(1.04) skewX(-6deg); }
  60% { opacity: 0.92; transform: scaleX(1.01) skewX(-1.5deg); }
  100% { opacity: 1; clip-path: inset(0 0 0 0); transform: none; }
}
@keyframes slTransDiamondBloom {
  0% { opacity: 0.15; clip-path: polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%); transform: scale(1.05); }
  100% { opacity: 1; clip-path: polygon(50% -50%, 150% 50%, 50% 150%, -50% 50%); transform: none; }
}
@keyframes slTransWhipPan {
  0% { opacity: 0.2; transform: translateX(130px) skewX(-14deg) scaleX(1.08); filter: blur(10px); }
  70% { opacity: 1; transform: translateX(-8px) skewX(2.5deg) scaleX(1); filter: blur(1px); }
  100% { opacity: 1; transform: none; filter: none; }
}
@keyframes slTransZoomThrough {
  0% { opacity: 0; transform: scale(1.24); filter: blur(6px); }
  100% { opacity: 1; transform: none; filter: none; }
}
@keyframes slTransOrigamiFold {
  0% { opacity: 0.15; transform-origin: top left; transform: perspective(1300px) rotateX(-52deg) rotateY(38deg) scale(0.86); filter: brightness(0.84); }
  65% { opacity: 0.96; transform-origin: top left; transform: perspective(1300px) rotateX(4deg) rotateY(-3deg) scale(1.01); }
  100% { opacity: 1; transform-origin: top left; transform: none; filter: none; }
}
@keyframes slTransDoorwayOpen {
  0% { opacity: 0.12; transform: perspective(1300px) scale(0.82) rotateX(10deg); clip-path: inset(0 46% 0 46%); filter: brightness(0.82); }
  100% { opacity: 1; transform: none; clip-path: inset(0 0 0 0); filter: none; }
}
@keyframes slTransVortexPortal {
  0% { opacity: 0; transform: scale(0.72) rotate(-14deg); filter: blur(9px) saturate(1.4); }
  72% { opacity: 1; transform: scale(1.015) rotate(1.2deg); filter: blur(0px); }
  100% { opacity: 1; transform: none; filter: none; }
}

.trans-prism-fold {
  position: relative;
  animation: slTransPrismFold 780ms cubic-bezier(0.16, 1, 0.3, 1) both;
}
.trans-prism-fold::after {
  content: '';
  position: absolute;
  inset: -10% -20%;
  width: 48%;
  pointer-events: none;
  z-index: 95;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(56, 189, 248, 0.24) 28%,
    rgba(255, 255, 255, 0.72) 50%,
    rgba(129, 140, 248, 0.28) 72%,
    transparent 100%
  );
  mix-blend-mode: screen;
  animation: slTransPrismBeam 760ms cubic-bezier(0.22, 1, 0.36, 1) both;
}
.trans-fade { animation: slTransFade 420ms ease-out both; }
.trans-blur-morph { animation: slTransBlurMorph 520ms cubic-bezier(0.16, 1, 0.3, 1) both; }
.trans-cross-glow { animation: slTransCrossGlow 600ms cubic-bezier(0.16, 1, 0.3, 1) both; }
.trans-soft-drift { animation: slTransSoftDrift 560ms cubic-bezier(0.16, 1, 0.3, 1) both; }
.trans-cinema-iris { animation: slTransCinemaIris 620ms cubic-bezier(0.22, 1, 0.36, 1) both; }
.trans-film-flash { animation: slTransFilmFlash 520ms cubic-bezier(0.16, 1, 0.3, 1) both; }
.trans-horizon-mist { animation: slTransHorizonMist 640ms cubic-bezier(0.16, 1, 0.3, 1) both; }
.trans-depth-focus { animation: slTransDepthFocus 580ms cubic-bezier(0.16, 1, 0.3, 1) both; }
.trans-push-left { animation: slTransPushLeft 460ms cubic-bezier(0.16, 1, 0.3, 1) both; }
.trans-push-right { animation: slTransPushRight 460ms cubic-bezier(0.16, 1, 0.3, 1) both; }
.trans-push-up { animation: slTransPushUp 460ms cubic-bezier(0.16, 1, 0.3, 1) both; }
.trans-push-down { animation: slTransPushDown 460ms cubic-bezier(0.16, 1, 0.3, 1) both; }
.trans-uncover { animation: slTransUncover 480ms cubic-bezier(0.22, 1, 0.36, 1) both; }
.trans-wipe-left { animation: slTransWipeLeft 520ms cubic-bezier(0.22, 1, 0.36, 1) both; }
.trans-wipe-diagonal { animation: slTransWipeDiagonal 580ms cubic-bezier(0.22, 1, 0.36, 1) both; }
.trans-curtain-split { animation: slTransCurtainSplit 560ms cubic-bezier(0.22, 1, 0.36, 1) both; }
.trans-blinds-sweep { animation: slTransBlindsSweep 580ms cubic-bezier(0.22, 1, 0.36, 1) both; }
.trans-diamond-bloom { animation: slTransDiamondBloom 620ms cubic-bezier(0.22, 1, 0.36, 1) both; }
.trans-whip-pan { animation: slTransWhipPan 460ms cubic-bezier(0.16, 1, 0.3, 1) both; }
.trans-zoom { animation: slTransZoom 440ms cubic-bezier(0.16, 1, 0.3, 1) both; }
.trans-zoom-through { animation: slTransZoomThrough 560ms cubic-bezier(0.16, 1, 0.3, 1) both; }
.trans-rotate-zoom { animation: slTransRotateZoom 540ms cubic-bezier(0.16, 1, 0.3, 1) both; }
.trans-cube-spin { animation: slTransCubeSpin 720ms cubic-bezier(0.22, 1, 0.36, 1) both; }
.trans-card-flip { animation: slTransCardFlip 740ms cubic-bezier(0.22, 1, 0.36, 1) both; }
.trans-flip-vertical { animation: slTransFlipVertical 680ms cubic-bezier(0.22, 1, 0.36, 1) both; }
.trans-page-curl { animation: slTransPageCurl 700ms cubic-bezier(0.16, 1, 0.3, 1) both; }
.trans-origami-fold { animation: slTransOrigamiFold 720ms cubic-bezier(0.16, 1, 0.3, 1) both; }
.trans-doorway-open { animation: slTransDoorwayOpen 680ms cubic-bezier(0.22, 1, 0.36, 1) both; }
.trans-vortex-portal { animation: slTransVortexPortal 680ms cubic-bezier(0.16, 1, 0.3, 1) both; }


/* ===== EXIT ANIMATIONS (Audio-Visual Sync Out) ===== */
@keyframes slExitFadeOut {
  from { opacity: 1; }
  to { opacity: 0; }
}
@keyframes slExitFlyLeft {
  from { opacity: 1; transform: translateX(0); }
  to { opacity: 0; transform: translateX(-44px); }
}
@keyframes slExitFlyRight {
  from { opacity: 1; transform: translateX(0); }
  to { opacity: 0; transform: translateX(44px); }
}
@keyframes slExitFlyTop {
  from { opacity: 1; transform: translateY(0); }
  to { opacity: 0; transform: translateY(-38px); }
}
@keyframes slExitFlyBottom {
  from { opacity: 1; transform: translateY(0); }
  to { opacity: 0; transform: translateY(38px); }
}
@keyframes slExitZoomOut {
  from { opacity: 1; transform: scale(1); }
  to { opacity: 0; transform: scale(0.84); }
}
@keyframes slExitFloatOut {
  from { opacity: 1; transform: translateY(0); }
  to { opacity: 0; transform: translateY(-22px); }
}
@keyframes slExitPopOut {
  0% { opacity: 1; transform: scale(1); }
  25% { opacity: 1; transform: scale(1.06); }
  100% { opacity: 0; transform: scale(0.72); }
}
@keyframes slExitBlurOut {
  from { opacity: 1; filter: blur(0px); transform: scale(1); }
  to { opacity: 0; filter: blur(8px); transform: scale(1.03); }
}

.exit-fade-out { animation: slExitFadeOut var(--exit-dur, 420ms) cubic-bezier(0.4, 0, 1, 1) var(--exit-delay, 0ms) forwards; }
.exit-fly-out-left { animation: slExitFlyLeft var(--exit-dur, 420ms) cubic-bezier(0.4, 0, 1, 1) var(--exit-delay, 0ms) forwards; }
.exit-fly-out-right { animation: slExitFlyRight var(--exit-dur, 420ms) cubic-bezier(0.4, 0, 1, 1) var(--exit-delay, 0ms) forwards; }
.exit-fly-out-top { animation: slExitFlyTop var(--exit-dur, 420ms) cubic-bezier(0.4, 0, 1, 1) var(--exit-delay, 0ms) forwards; }
.exit-fly-out-bottom { animation: slExitFlyBottom var(--exit-dur, 420ms) cubic-bezier(0.4, 0, 1, 1) var(--exit-delay, 0ms) forwards; }
.exit-zoom-out { animation: slExitZoomOut var(--exit-dur, 420ms) cubic-bezier(0.4, 0, 1, 1) var(--exit-delay, 0ms) forwards; }
.exit-float-out { animation: slExitFloatOut var(--exit-dur, 420ms) cubic-bezier(0.4, 0, 1, 1) var(--exit-delay, 0ms) forwards; }
.exit-pop-out { animation: slExitPopOut var(--exit-dur, 420ms) cubic-bezier(0.4, 0, 1, 1) var(--exit-delay, 0ms) forwards; }
.exit-blur-out { animation: slExitBlurOut var(--exit-dur, 420ms) cubic-bezier(0.4, 0, 1, 1) var(--exit-delay, 0ms) forwards; }

/* Modern Extended Exit Animations (+20) */
@keyframes slExitFloatDown {
  from { opacity: 1; transform: translateY(0); }
  to { opacity: 0; transform: translateY(26px) scale(0.96); }
}
@keyframes slExitGlideDiagonal {
  from { opacity: 1; transform: translate(0, 0) scale(1); }
  to { opacity: 0; transform: translate(48px, 38px) scale(0.9); }
}
@keyframes slExitSkewLeft {
  from { opacity: 1; transform: translateX(0) skewX(0deg); }
  to { opacity: 0; transform: translateX(-64px) skewX(14deg); }
}
@keyframes slExitSkewRight {
  from { opacity: 1; transform: translateX(0) skewX(0deg); }
  to { opacity: 0; transform: translateX(64px) skewX(-14deg); }
}
@keyframes slExitLightspeedOut {
  from { opacity: 1; transform: translateX(0) skewX(0deg); }
  to { opacity: 0; transform: translateX(96px) skewX(-28deg); }
}
@keyframes slExitWipeLeft {
  from { opacity: 1; clip-path: inset(0 0 0 0); }
  to { opacity: 0.1; clip-path: inset(0 100% 0 0); }
}
@keyframes slExitWipeRight {
  from { opacity: 1; clip-path: inset(0 0 0 0); }
  to { opacity: 0.1; clip-path: inset(0 0 0 100%); }
}
@keyframes slExitWipeUp {
  from { opacity: 1; clip-path: inset(0 0 0 0); }
  to { opacity: 0.1; clip-path: inset(0 0 100% 0); }
}
@keyframes slExitWipeDown {
  from { opacity: 1; clip-path: inset(0 0 0 0); }
  to { opacity: 0.1; clip-path: inset(100% 0 0 0); }
}
@keyframes slExitSplitH {
  from { opacity: 1; clip-path: inset(0 0 0 0); }
  to { opacity: 0.08; clip-path: inset(0 50% 0 50%); }
}
@keyframes slExitSplitV {
  from { opacity: 1; clip-path: inset(0 0 0 0); }
  to { opacity: 0.08; clip-path: inset(50% 0 50% 0); }
}
@keyframes slExitIrisOut {
  from { opacity: 1; clip-path: circle(75% at 50% 50%); }
  to { opacity: 0.05; clip-path: circle(0% at 50% 50%); }
}
@keyframes slExitShrinkSpin {
  from { opacity: 1; transform: scale(1) rotate(0deg); }
  to { opacity: 0; transform: scale(0.35) rotate(180deg); }
}
@keyframes slExitSpiralOut {
  from { opacity: 1; transform: translate(0, 0) scale(1) rotate(0deg); }
  to { opacity: 0; transform: translate(38px, -28px) scale(0.25) rotate(260deg); }
}
@keyframes slExitFlipUp {
  from { opacity: 1; transform: perspective(700px) rotateX(0deg); }
  to { opacity: 0; transform: perspective(700px) rotateX(75deg) translateY(-18px); }
}
@keyframes slExitFlipDown {
  from { opacity: 1; transform: perspective(700px) rotateX(0deg); }
  to { opacity: 0; transform: perspective(700px) rotateX(-75deg) translateY(18px); }
}
@keyframes slExitSwivelOut {
  from { opacity: 1; transform: perspective(700px) rotateY(0deg) scale(1); }
  to { opacity: 0; transform: perspective(700px) rotateY(85deg) scale(0.85); }
}
@keyframes slExitDoorClose {
  from { opacity: 1; transform-origin: right center; transform: perspective(800px) rotateY(0deg); }
  to { opacity: 0; transform-origin: right center; transform: perspective(800px) rotateY(82deg); }
}
@keyframes slExitDropOut {
  0% { opacity: 1; transform: translateY(0) rotate(0deg); }
  30% { opacity: 1; transform: translateY(-8px) rotate(-3deg); }
  100% { opacity: 0; transform: translateY(72px) rotate(12deg); }
}
@keyframes slExitRollRight {
  from { opacity: 1; transform: translateX(0) rotate(0deg); }
  to { opacity: 0; transform: translateX(76px) rotate(36deg); }
}

.exit-float-out-down { animation: slExitFloatDown var(--exit-dur, 420ms) cubic-bezier(0.4, 0, 1, 1) var(--exit-delay, 0ms) forwards; }
.exit-glide-out-diagonal { animation: slExitGlideDiagonal var(--exit-dur, 440ms) cubic-bezier(0.4, 0, 1, 1) var(--exit-delay, 0ms) forwards; }
.exit-skew-out-left { animation: slExitSkewLeft var(--exit-dur, 420ms) cubic-bezier(0.4, 0, 1, 1) var(--exit-delay, 0ms) forwards; }
.exit-skew-out-right { animation: slExitSkewRight var(--exit-dur, 420ms) cubic-bezier(0.4, 0, 1, 1) var(--exit-delay, 0ms) forwards; }
.exit-lightspeed-out { animation: slExitLightspeedOut var(--exit-dur, 400ms) cubic-bezier(0.4, 0, 1, 1) var(--exit-delay, 0ms) forwards; }
.exit-wipe-out-left { animation: slExitWipeLeft var(--exit-dur, 440ms) cubic-bezier(0.4, 0, 1, 1) var(--exit-delay, 0ms) forwards; }
.exit-wipe-out-right { animation: slExitWipeRight var(--exit-dur, 440ms) cubic-bezier(0.4, 0, 1, 1) var(--exit-delay, 0ms) forwards; }
.exit-wipe-out-up { animation: slExitWipeUp var(--exit-dur, 440ms) cubic-bezier(0.4, 0, 1, 1) var(--exit-delay, 0ms) forwards; }
.exit-wipe-out-down { animation: slExitWipeDown var(--exit-dur, 440ms) cubic-bezier(0.4, 0, 1, 1) var(--exit-delay, 0ms) forwards; }
.exit-split-out-h { animation: slExitSplitH var(--exit-dur, 440ms) cubic-bezier(0.4, 0, 1, 1) var(--exit-delay, 0ms) forwards; }
.exit-split-out-v { animation: slExitSplitV var(--exit-dur, 440ms) cubic-bezier(0.4, 0, 1, 1) var(--exit-delay, 0ms) forwards; }
.exit-iris-out { animation: slExitIrisOut var(--exit-dur, 460ms) cubic-bezier(0.4, 0, 1, 1) var(--exit-delay, 0ms) forwards; }
.exit-shrink-spin-out { animation: slExitShrinkSpin var(--exit-dur, 480ms) cubic-bezier(0.4, 0, 1, 1) var(--exit-delay, 0ms) forwards; }
.exit-spiral-out { animation: slExitSpiralOut var(--exit-dur, 520ms) cubic-bezier(0.4, 0, 1, 1) var(--exit-delay, 0ms) forwards; }
.exit-flip-out-up { animation: slExitFlipUp var(--exit-dur, 460ms) cubic-bezier(0.4, 0, 1, 1) var(--exit-delay, 0ms) forwards; }
.exit-flip-out-down { animation: slExitFlipDown var(--exit-dur, 460ms) cubic-bezier(0.4, 0, 1, 1) var(--exit-delay, 0ms) forwards; }
.exit-swivel-out { animation: slExitSwivelOut var(--exit-dur, 480ms) cubic-bezier(0.4, 0, 1, 1) var(--exit-delay, 0ms) forwards; }
.exit-door-close { animation: slExitDoorClose var(--exit-dur, 500ms) cubic-bezier(0.4, 0, 1, 1) var(--exit-delay, 0ms) forwards; }
.exit-drop-out { animation: slExitDropOut var(--exit-dur, 500ms) cubic-bezier(0.4, 0, 1, 1) var(--exit-delay, 0ms) forwards; }
@keyframes slExitPrismDissolve {
  0% {
    opacity: 1;
    transform: none;
    filter: none;
  }
  45% {
    opacity: 0.78;
    transform: perspective(1000px) translateY(-10px) rotateX(-8deg) skewX(-5deg) scale(1.03);
    filter: brightness(1.32) saturate(1.45) blur(3px) drop-shadow(0 12px 24px rgba(56, 189, 248, 0.45));
  }
  100% {
    opacity: 0;
    transform: perspective(1000px) translateY(-28px) rotateX(-16deg) skewX(-12deg) scale(0.92);
    filter: brightness(1.6) blur(12px);
  }
}

.exit-roll-out-right { animation: slExitRollRight var(--exit-dur, 480ms) cubic-bezier(0.4, 0, 1, 1) var(--exit-delay, 0ms) forwards; }
.exit-prism-dissolve { animation: slExitPrismDissolve var(--exit-dur, 560ms) cubic-bezier(0.22, 1, 0.36, 1) var(--exit-delay, 0ms) forwards; }

@media (prefers-reduced-motion: reduce) {
  [class*="anim-"],
  [class*="exit-"],
  [class*="emph-"],
  [class*="trans-"],
  [class*="cc-anim-"] {
    animation: none !important;
  }
}

`;
