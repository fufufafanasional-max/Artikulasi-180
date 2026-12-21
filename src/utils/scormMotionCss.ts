/**
 * Auto-synced Broadcast & Cinema-Grade Motion Engine:
 * - 53 Advanced Multi-Stage Entrance Animations (.anim-*)
 * - 44 Multi-Harmonic 3D & Luminous Emphasis Loops (.emph-*)
 * - 30 Cinema / Broadcast Slide Transitions with Optical Light Shaders (.trans-*)
 * - 30 Anticipation-Driven Kinetic Exit Animations (.exit-*)
 *
 * Exported as a pure string constant so both Vite browser bundles, SCORM/HTML5
 * packages, and Node tsx unit tests import it without Vite-only ?raw loaders.
 */
export const SCORM_MOTION_CSS = `
/* ============================================================================
   ADVANCED MULTI-STAGE ENTRANCE ANIMATIONS (53 Presets — Cinema & 3D Physics)
   ============================================================================ */

/* --- 1. Halus & Sinematik (Optical Depth, Spring Settle & Light Bloom) --- */
@keyframes slFadeIn {
  0% {
    opacity: 0;
    transform: perspective(1000px) translate3d(0, 10px, -24px) scale(0.978);
    filter: blur(5px) brightness(1.18) saturate(1.12);
  }
  58% {
    opacity: 0.96;
    transform: perspective(1000px) translate3d(0, -1px, 4px) scale(1.004);
    filter: blur(0px) brightness(1.03) saturate(1.03);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slFloatIn {
  0% {
    opacity: 0;
    transform: perspective(1100px) translate3d(0, 34px, -36px) rotateX(11deg) scale(0.93);
    filter: blur(7px) brightness(1.15);
  }
  56% {
    opacity: 1;
    transform: perspective(1100px) translate3d(0, -4px, 8px) rotateX(-2deg) scale(1.014);
    filter: blur(0px) brightness(1.04) drop-shadow(0 10px 18px rgba(15, 23, 42, 0.14));
  }
  82% {
    transform: perspective(1100px) translate3d(0, 1.5px, 0) rotateX(0.6deg) scale(0.997);
    filter: none;
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slFloatDown {
  0% {
    opacity: 0;
    transform: perspective(1100px) translate3d(0, -36px, -34px) rotateX(-12deg) scale(0.93);
    filter: blur(7px) brightness(1.16);
  }
  58% {
    opacity: 1;
    transform: perspective(1100px) translate3d(0, 4px, 6px) rotateX(2.2deg) scale(1.012);
    filter: blur(0px) brightness(1.03) drop-shadow(0 8px 16px rgba(15, 23, 42, 0.12));
  }
  82% {
    transform: perspective(1100px) translate3d(0, -1.5px, 0) rotateX(-0.6deg) scale(0.998);
    filter: none;
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slBlurReveal {
  0% {
    opacity: 0;
    transform: perspective(1100px) translate3d(0, 0, -45px) scale(1.12);
    filter: blur(22px) brightness(1.32) saturate(1.45) contrast(0.9);
  }
  48% {
    opacity: 0.92;
    transform: perspective(1100px) translate3d(0, 0, 6px) scale(0.99);
    filter: blur(3px) brightness(1.08) saturate(1.15) contrast(1.04);
  }
  78% {
    opacity: 1;
    transform: scale(1.008);
    filter: blur(0px) brightness(1.02);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slFocusExpand {
  0% {
    opacity: 0;
    letter-spacing: 0.22em;
    transform: perspective(1000px) translate3d(0, 8px, -40px) scale(0.86);
    filter: blur(14px) brightness(1.26) contrast(1.15);
  }
  56% {
    opacity: 1;
    letter-spacing: -0.015em;
    transform: perspective(1000px) translate3d(0, -1px, 8px) scale(1.02);
    filter: blur(0px) brightness(1.05);
  }
  82% {
    letter-spacing: 0.004em;
    transform: scale(0.997);
  }
  100% {
    opacity: 1;
    letter-spacing: normal;
    transform: none;
    filter: none;
  }
}

@keyframes slParallaxRise {
  0% {
    opacity: 0;
    transform: perspective(1200px) translate3d(0, 72px, -90px) rotateX(16deg) scale(0.88);
    filter: blur(9px) brightness(1.14);
  }
  52% {
    opacity: 1;
    transform: perspective(1200px) translate3d(0, -7px, 14px) rotateX(-3deg) scale(1.022);
    filter: blur(0px) brightness(1.04) drop-shadow(0 16px 26px rgba(15, 23, 42, 0.18));
  }
  78% {
    transform: perspective(1200px) translate3d(0, 2.5px, -2px) rotateX(0.8deg) scale(0.995);
    filter: none;
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slZoomIn {
  0% {
    opacity: 0;
    transform: perspective(1100px) translate3d(0, 6px, -110px) scale(0.68);
    filter: blur(10px) brightness(1.24);
  }
  62% {
    opacity: 1;
    transform: perspective(1100px) translate3d(0, -1px, 12px) scale(1.032);
    filter: blur(0px) brightness(1.05) drop-shadow(0 10px 20px rgba(15, 23, 42, 0.14));
  }
  84% {
    transform: scale(0.992);
    filter: none;
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slZoomOutIn {
  0% {
    opacity: 0;
    transform: perspective(1100px) translate3d(0, -6px, 120px) scale(1.48);
    filter: blur(12px) brightness(1.26) saturate(1.25);
  }
  60% {
    opacity: 1;
    transform: perspective(1100px) translate3d(0, 2px, -8px) scale(0.972);
    filter: blur(0px) brightness(1.04);
  }
  84% {
    transform: scale(1.008);
    filter: none;
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slSlideBlurUp {
  0% {
    opacity: 0;
    transform: perspective(1000px) translate3d(0, 66px, 0) scaleY(1.16) scaleX(0.95);
    filter: blur(15px) brightness(1.18);
  }
  58% {
    opacity: 1;
    transform: perspective(1000px) translate3d(0, -6px, 0) scaleY(0.97) scaleX(1.015);
    filter: blur(0px) brightness(1.03);
  }
  82% {
    transform: translate3d(0, 2px, 0) scaleY(1.008);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slSpringUp {
  0% {
    opacity: 0;
    transform: perspective(1000px) translate3d(0, 68px, -30px) rotateX(14deg) scale3d(0.84, 1.14, 1);
    filter: blur(6px);
  }
  46% {
    opacity: 1;
    transform: perspective(1000px) translate3d(0, -14px, 10px) rotateX(-4deg) scale3d(1.04, 0.96, 1);
    filter: blur(0px) drop-shadow(0 16px 24px rgba(15, 23, 42, 0.16));
  }
  68% {
    transform: perspective(1000px) translate3d(0, 6px, 0) rotateX(1.8deg) scale3d(0.98, 1.02, 1);
  }
  85% {
    transform: translate3d(0, -2px, 0) scale3d(1.008, 0.995, 1);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slGravityPrism {
  0% {
    opacity: 0;
    transform: perspective(1200px) translate3d(0, 46px, -70px) rotateX(24deg) rotateY(-8deg) scale(0.82);
    filter: blur(13px) brightness(1.42) saturate(1.65) drop-shadow(0 24px 36px rgba(56, 189, 248, 0.48));
  }
  48% {
    opacity: 1;
    transform: perspective(1200px) translate3d(0, -8px, 16px) rotateX(-4.5deg) rotateY(2deg) scale(1.032);
    filter: blur(0px) brightness(1.12) saturate(1.24) drop-shadow(0 12px 24px rgba(99, 102, 241, 0.32));
  }
  74% {
    transform: perspective(1200px) translate3d(0, 2.5px, -2px) rotateX(1.4deg) scale(0.994);
    filter: brightness(1.04) drop-shadow(0 4px 10px rgba(56, 189, 248, 0.16));
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

/* --- 2. Dinamis (Aerodynamic Whip, Kinetic Skew, Motion Blur & Elastic Brake) --- */
@keyframes slFlyInLeft {
  0% {
    opacity: 0;
    transform: perspective(1100px) translate3d(-118px, 0, -25px) skewX(-11deg) rotateY(16deg) scaleX(1.08);
    filter: blur(9px) brightness(1.12);
  }
  58% {
    opacity: 1;
    transform: perspective(1100px) translate3d(9px, 0, 6px) skewX(2.4deg) rotateY(-2.5deg) scaleX(0.985);
    filter: blur(0px) brightness(1.03);
  }
  82% {
    transform: translate3d(-2.5px, 0, 0) skewX(-0.7deg);
    filter: none;
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slFlyInRight {
  0% {
    opacity: 0;
    transform: perspective(1100px) translate3d(118px, 0, -25px) skewX(11deg) rotateY(-16deg) scaleX(1.08);
    filter: blur(9px) brightness(1.12);
  }
  58% {
    opacity: 1;
    transform: perspective(1100px) translate3d(-9px, 0, 6px) skewX(-2.4deg) rotateY(2.5deg) scaleX(0.985);
    filter: blur(0px) brightness(1.03);
  }
  82% {
    transform: translate3d(2.5px, 0, 0) skewX(0.7deg);
    filter: none;
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slFlyInTop {
  0% {
    opacity: 0;
    transform: perspective(1100px) translate3d(0, -96px, -25px) rotateX(-18deg) scaleY(1.12) scaleX(0.95);
    filter: blur(9px) brightness(1.12);
  }
  58% {
    opacity: 1;
    transform: perspective(1100px) translate3d(0, 8px, 6px) rotateX(3deg) scaleY(0.97) scaleX(1.02);
    filter: blur(0px) brightness(1.03);
  }
  82% {
    transform: translate3d(0, -2.5px, 0) scaleY(1.008);
    filter: none;
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slFlyInBottom {
  0% {
    opacity: 0;
    transform: perspective(1100px) translate3d(0, 96px, -25px) rotateX(18deg) scaleY(1.12) scaleX(0.95);
    filter: blur(9px) brightness(1.12);
  }
  58% {
    opacity: 1;
    transform: perspective(1100px) translate3d(0, -8px, 6px) rotateX(-3deg) scaleY(0.97) scaleX(1.02);
    filter: blur(0px) brightness(1.03);
  }
  82% {
    transform: translate3d(0, 2.5px, 0) scaleY(1.008);
    filter: none;
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slSlideBlurLeft {
  0% {
    opacity: 0;
    transform: perspective(1000px) translate3d(-148px, 0, 0) skewX(-16deg) scaleX(1.18);
    filter: blur(18px) brightness(1.22) contrast(1.08);
  }
  54% {
    opacity: 1;
    transform: perspective(1000px) translate3d(10px, 0, 0) skewX(3deg) scaleX(0.98);
    filter: blur(1px) brightness(1.04);
  }
  80% {
    transform: translate3d(-2px, 0, 0) skewX(-0.8deg);
    filter: none;
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slSlideBlurRight {
  0% {
    opacity: 0;
    transform: perspective(1000px) translate3d(148px, 0, 0) skewX(16deg) scaleX(1.18);
    filter: blur(18px) brightness(1.22) contrast(1.08);
  }
  54% {
    opacity: 1;
    transform: perspective(1000px) translate3d(-10px, 0, 0) skewX(-3deg) scaleX(0.98);
    filter: blur(1px) brightness(1.04);
  }
  80% {
    transform: translate3d(2px, 0, 0) skewX(0.8deg);
    filter: none;
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slGlideDiagonal {
  0% {
    opacity: 0;
    transform: perspective(1100px) translate3d(-96px, 68px, -40px) rotateZ(-7deg) rotateX(10deg) scale(0.86);
    filter: blur(10px) brightness(1.16);
  }
  58% {
    opacity: 1;
    transform: perspective(1100px) translate3d(6px, -5px, 6px) rotateZ(1.4deg) scale(1.018);
    filter: blur(0px) brightness(1.03);
  }
  84% {
    transform: translate3d(-1.5px, 1.5px, 0) rotateZ(-0.4deg);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slSkewSlide {
  0% {
    opacity: 0;
    transform: perspective(1100px) translate3d(-110px, 0, 0) skewX(-24deg) scaleX(1.14);
    filter: blur(11px) contrast(1.1);
  }
  56% {
    opacity: 1;
    transform: perspective(1100px) translate3d(12px, 0, 0) skewX(7deg) scaleX(0.96);
    filter: blur(0px);
  }
  78% {
    transform: translate3d(-4px, 0, 0) skewX(-2.5deg) scaleX(1.01);
  }
  92% {
    transform: translate3d(1px, 0, 0) skewX(0.8deg);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slLightspeedIn {
  0% {
    opacity: 0;
    transform: perspective(1000px) translate3d(185px, 0, 0) skewX(-36deg) scaleX(1.32);
    filter: blur(16px) brightness(1.45) saturate(1.4);
  }
  52% {
    opacity: 1;
    transform: perspective(1000px) translate3d(-16px, 0, 0) skewX(13deg) scaleX(0.94);
    filter: blur(1px) brightness(1.1);
  }
  74% {
    transform: translate3d(6px, 0, 0) skewX(-5deg) scaleX(1.02);
    filter: none;
  }
  88% {
    transform: translate3d(-2px, 0, 0) skewX(1.6deg);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slBoomerangIn {
  0% {
    opacity: 0;
    transform: perspective(1100px) translate3d(-150px, -18px, -40px) scale(0.76) rotateZ(-12deg) skewX(14deg);
    filter: blur(11px) brightness(1.18);
  }
  48% {
    opacity: 1;
    transform: perspective(1100px) translate3d(32px, 4px, 12px) scale(1.055) rotateZ(4.5deg) skewX(-6deg);
    filter: blur(0px) drop-shadow(0 12px 22px rgba(15, 23, 42, 0.16));
  }
  74% {
    transform: translate3d(-10px, -1px, 0) scale(0.985) rotateZ(-1.6deg) skewX(2deg);
    filter: none;
  }
  89% {
    transform: translate3d(3px, 0, 0) scale(1.005) rotateZ(0.5deg);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

/* --- 3. Reveal & Masking (Counter-Parallax Glide + Luminous Edge Bloom) --- */
@keyframes slWipeRight {
  0% {
    opacity: 0.12;
    clip-path: inset(0 100% 0 0 round 12px);
    transform: perspective(1000px) translate3d(-26px, 0, 0) scale(1.04);
    filter: brightness(1.32) saturate(1.28) blur(3px);
  }
  64% {
    opacity: 1;
    clip-path: inset(0 0 0 0 round 2px);
    transform: translate3d(2px, 0, 0) scale(1.004);
    filter: brightness(1.06) blur(0px);
  }
  100% {
    opacity: 1;
    clip-path: none;
    transform: none;
    filter: none;
  }
}

@keyframes slWipeLeft {
  0% {
    opacity: 0.12;
    clip-path: inset(0 0 0 100% round 12px);
    transform: perspective(1000px) translate3d(26px, 0, 0) scale(1.04);
    filter: brightness(1.32) saturate(1.28) blur(3px);
  }
  64% {
    opacity: 1;
    clip-path: inset(0 0 0 0 round 2px);
    transform: translate3d(-2px, 0, 0) scale(1.004);
    filter: brightness(1.06) blur(0px);
  }
  100% {
    opacity: 1;
    clip-path: none;
    transform: none;
    filter: none;
  }
}

@keyframes slWipeUp {
  0% {
    opacity: 0.12;
    clip-path: inset(100% 0 0 0 round 12px);
    transform: perspective(1000px) translate3d(0, 24px, 0) scale(1.04);
    filter: brightness(1.32) saturate(1.28) blur(3px);
  }
  64% {
    opacity: 1;
    clip-path: inset(0 0 0 0 round 2px);
    transform: translate3d(0, -2px, 0) scale(1.004);
    filter: brightness(1.06) blur(0px);
  }
  100% {
    opacity: 1;
    clip-path: none;
    transform: none;
    filter: none;
  }
}

@keyframes slWipeDown {
  0% {
    opacity: 0.12;
    clip-path: inset(0 0 100% 0 round 12px);
    transform: perspective(1000px) translate3d(0, -24px, 0) scale(1.04);
    filter: brightness(1.32) saturate(1.28) blur(3px);
  }
  64% {
    opacity: 1;
    clip-path: inset(0 0 0 0 round 2px);
    transform: translate3d(0, 2px, 0) scale(1.004);
    filter: brightness(1.06) blur(0px);
  }
  100% {
    opacity: 1;
    clip-path: none;
    transform: none;
    filter: none;
  }
}

@keyframes slSplitReveal {
  0% {
    opacity: 0.08;
    clip-path: inset(0 50% 0 50%);
    transform: perspective(1100px) scaleX(0.9) scaleY(1.06);
    filter: brightness(1.4) saturate(1.35) blur(4px);
  }
  62% {
    opacity: 1;
    clip-path: inset(0 0 0 0);
    transform: scaleX(1.018) scaleY(0.992);
    filter: brightness(1.06) blur(0px);
  }
  100% {
    opacity: 1;
    clip-path: none;
    transform: none;
    filter: none;
  }
}

@keyframes slSplitVertical {
  0% {
    opacity: 0.08;
    clip-path: inset(50% 0 50% 0);
    transform: perspective(1100px) scaleY(0.88) scaleX(1.05);
    filter: brightness(1.4) saturate(1.35) blur(4px);
  }
  62% {
    opacity: 1;
    clip-path: inset(0 0 0 0);
    transform: scaleY(1.02) scaleX(0.992);
    filter: brightness(1.06) blur(0px);
  }
  100% {
    opacity: 1;
    clip-path: none;
    transform: none;
    filter: none;
  }
}

@keyframes slIrisCircle {
  0% {
    opacity: 0.1;
    clip-path: circle(0% at 50% 50%);
    transform: perspective(1100px) scale(1.18) rotate(-3deg);
    filter: brightness(1.45) saturate(1.4) blur(5px);
  }
  64% {
    opacity: 1;
    clip-path: circle(78% at 50% 50%);
    transform: scale(0.992) rotate(0.4deg);
    filter: brightness(1.05) blur(0px);
  }
  100% {
    opacity: 1;
    clip-path: none;
    transform: none;
    filter: none;
  }
}

@keyframes slDiamondReveal {
  0% {
    opacity: 0.08;
    clip-path: polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%);
    transform: perspective(1100px) scale(1.14) rotate(8deg);
    filter: brightness(1.48) saturate(1.45) blur(4px);
  }
  65% {
    opacity: 1;
    clip-path: polygon(50% -55%, 155% 50%, 50% 155%, -55% 50%);
    transform: scale(0.995) rotate(-0.6deg);
    filter: brightness(1.06) blur(0px);
  }
  100% {
    opacity: 1;
    clip-path: none;
    transform: none;
    filter: none;
  }
}

@keyframes slCurtainLeft {
  0% {
    opacity: 0.1;
    clip-path: polygon(0 0, 0 0, -18% 100%, 0 100%);
    transform: perspective(1100px) translate3d(-34px, 0, 0) rotateY(14deg) scale(1.04);
    filter: brightness(1.32) blur(4px);
  }
  66% {
    opacity: 1;
    clip-path: polygon(0 0, 118% 0, 100% 100%, 0 100%);
    transform: translate3d(3px, 0, 0) rotateY(-1deg);
    filter: brightness(1.05) blur(0px);
  }
  100% {
    opacity: 1;
    clip-path: none;
    transform: none;
    filter: none;
  }
}

@keyframes slCurtainRight {
  0% {
    opacity: 0.1;
    clip-path: polygon(118% 0, 100% 0, 100% 100%, 100% 100%);
    transform: perspective(1100px) translate3d(34px, 0, 0) rotateY(-14deg) scale(1.04);
    filter: brightness(1.32) blur(4px);
  }
  66% {
    opacity: 1;
    clip-path: polygon(0 0, 100% 0, 100% 100%, -18% 100%);
    transform: translate3d(-3px, 0, 0) rotateY(1deg);
    filter: brightness(1.05) blur(0px);
  }
  100% {
    opacity: 1;
    clip-path: none;
    transform: none;
    filter: none;
  }
}

@keyframes slUnfoldHorizontal {
  0% {
    opacity: 0;
    transform: perspective(1100px) scale3d(0.08, 0.88, 1) rotateY(-28deg);
    filter: brightness(1.32) blur(6px);
  }
  58% {
    opacity: 1;
    transform: perspective(1100px) scale3d(1.045, 1.015, 1) rotateY(4deg);
    filter: brightness(1.05) blur(0px);
  }
  82% {
    transform: scale3d(0.99, 0.998, 1) rotateY(-1deg);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

/* --- 4. 3D & Ekspresif (12-Principles Squash/Stretch, True 3D Shading & Mechanical Brake) --- */
@keyframes slPopBounce {
  0% {
    opacity: 0;
    transform: perspective(1000px) scale3d(0.32, 0.32, 1) translate3d(0, 22px, -60px);
    filter: blur(8px) brightness(1.3);
  }
  44% {
    opacity: 1;
    transform: perspective(1000px) scale3d(1.13, 0.93, 1) translate3d(0, -6px, 14px);
    filter: blur(0px) brightness(1.06) drop-shadow(0 14px 22px rgba(15, 23, 42, 0.16));
  }
  66% {
    transform: scale3d(0.94, 1.05, 1) translate3d(0, 2px, 0);
    filter: none;
  }
  84% {
    transform: scale3d(1.025, 0.988, 1);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slElasticDrop {
  0% {
    opacity: 0;
    transform: perspective(1000px) translate3d(0, -110px, 0) scale3d(0.84, 1.24, 1);
    filter: blur(8px);
  }
  44% {
    opacity: 1;
    transform: perspective(1000px) translate3d(0, 14px, 0) scale3d(1.14, 0.84, 1);
    filter: blur(0px) drop-shadow(0 6px 12px rgba(15, 23, 42, 0.16));
  }
  64% {
    transform: translate3d(0, -9px, 0) scale3d(0.95, 1.07, 1);
  }
  80% {
    transform: translate3d(0, 3.5px, 0) scale3d(1.03, 0.97, 1);
  }
  92% {
    transform: translate3d(0, -1.5px, 0) scale3d(0.995, 1.008, 1);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slBounceLeft {
  0% {
    opacity: 0;
    transform: perspective(1000px) translate3d(-135px, 0, 0) scale3d(1.12, 0.9, 1) skewX(-10deg);
    filter: blur(9px);
  }
  48% {
    opacity: 1;
    transform: translate3d(18px, 0, 0) scale3d(0.92, 1.07, 1) skewX(4deg);
    filter: blur(0px);
  }
  68% {
    transform: translate3d(-9px, 0, 0) scale3d(1.04, 0.97, 1) skewX(-2deg);
  }
  84% {
    transform: translate3d(3.5px, 0, 0) scale3d(0.99, 1.01, 1);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slBounceRight {
  0% {
    opacity: 0;
    transform: perspective(1000px) translate3d(135px, 0, 0) scale3d(1.12, 0.9, 1) skewX(10deg);
    filter: blur(9px);
  }
  48% {
    opacity: 1;
    transform: translate3d(-18px, 0, 0) scale3d(0.92, 1.07, 1) skewX(-4deg);
    filter: blur(0px);
  }
  68% {
    transform: translate3d(9px, 0, 0) scale3d(1.04, 0.97, 1) skewX(2deg);
  }
  84% {
    transform: translate3d(-3.5px, 0, 0) scale3d(0.99, 1.01, 1);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slBounceUp {
  0% {
    opacity: 0;
    transform: perspective(1000px) translate3d(0, 118px, 0) scale3d(0.88, 1.18, 1);
    filter: blur(8px);
  }
  48% {
    opacity: 1;
    transform: translate3d(0, -18px, 0) scale3d(1.09, 0.91, 1);
    filter: blur(0px) drop-shadow(0 16px 24px rgba(15, 23, 42, 0.16));
  }
  68% {
    transform: translate3d(0, 8px, 0) scale3d(0.96, 1.04, 1);
    filter: none;
  }
  84% {
    transform: translate3d(0, -3px, 0) scale3d(1.015, 0.99, 1);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slRubberPop {
  0% {
    opacity: 0;
    transform: perspective(1000px) scale3d(0.35, 0.35, 1) rotate(-4deg);
    filter: blur(7px) brightness(1.22);
  }
  36% {
    opacity: 1;
    transform: scale3d(1.24, 0.78, 1) rotate(1.5deg);
    filter: blur(0px) brightness(1.05);
  }
  56% {
    transform: scale3d(0.86, 1.16, 1) rotate(-1deg);
  }
  72% {
    transform: scale3d(1.09, 0.93, 1) rotate(0.5deg);
  }
  86% {
    transform: scale3d(0.97, 1.03, 1);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slFlipUp {
  0% {
    opacity: 0;
    transform: perspective(1100px) translate3d(0, 40px, -70px) rotateX(82deg) scale(0.88);
    filter: brightness(0.68) blur(5px);
  }
  58% {
    opacity: 1;
    transform: perspective(1100px) translate3d(0, -4px, 12px) rotateX(-11deg) scale(1.02);
    filter: brightness(1.12) blur(0px) drop-shadow(0 14px 22px rgba(15, 23, 42, 0.16));
  }
  82% {
    transform: perspective(1100px) translate3d(0, 1px, 0) rotateX(3deg) scale(0.996);
    filter: brightness(1.02);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slFlipDown {
  0% {
    opacity: 0;
    transform: perspective(1100px) translate3d(0, -40px, -70px) rotateX(-82deg) scale(0.88);
    filter: brightness(0.68) blur(5px);
  }
  58% {
    opacity: 1;
    transform: perspective(1100px) translate3d(0, 4px, 12px) rotateX(11deg) scale(1.02);
    filter: brightness(1.12) blur(0px) drop-shadow(0 14px 22px rgba(15, 23, 42, 0.16));
  }
  82% {
    transform: perspective(1100px) translate3d(0, -1px, 0) rotateX(-3deg) scale(0.996);
    filter: brightness(1.02);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slFlipLeft {
  0% {
    opacity: 0;
    transform: perspective(1100px) translate3d(-44px, 0, -70px) rotateY(88deg) scale(0.88);
    filter: brightness(0.68) blur(5px);
  }
  58% {
    opacity: 1;
    transform: perspective(1100px) translate3d(5px, 0, 12px) rotateY(-12deg) scale(1.02);
    filter: brightness(1.12) blur(0px) drop-shadow(0 14px 22px rgba(15, 23, 42, 0.16));
  }
  82% {
    transform: perspective(1100px) translate3d(-1px, 0, 0) rotateY(3.2deg);
    filter: brightness(1.02);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slFlipRight {
  0% {
    opacity: 0;
    transform: perspective(1100px) translate3d(44px, 0, -70px) rotateY(-88deg) scale(0.88);
    filter: brightness(0.68) blur(5px);
  }
  58% {
    opacity: 1;
    transform: perspective(1100px) translate3d(-5px, 0, 12px) rotateY(12deg) scale(1.02);
    filter: brightness(1.12) blur(0px) drop-shadow(0 14px 22px rgba(15, 23, 42, 0.16));
  }
  82% {
    transform: perspective(1100px) translate3d(1px, 0, 0) rotateY(-3.2deg);
    filter: brightness(1.02);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slFoldOpen {
  0% {
    opacity: 0;
    transform-origin: top center;
    transform: perspective(1100px) rotateX(-96deg) scaleY(0.76);
    filter: brightness(0.64) blur(4px);
  }
  56% {
    opacity: 1;
    transform-origin: top center;
    transform: perspective(1100px) rotateX(12deg) scaleY(1.02);
    filter: brightness(1.1) blur(0px) drop-shadow(0 16px 24px rgba(15, 23, 42, 0.16));
  }
  78% {
    transform-origin: top center;
    transform: perspective(1100px) rotateX(-4deg) scaleY(0.995);
    filter: none;
  }
  100% {
    opacity: 1;
    transform-origin: top center;
    transform: none;
    filter: none;
  }
}

@keyframes slSwivel {
  0% {
    opacity: 0;
    transform: perspective(1100px) rotateY(-128deg) rotateZ(-4deg) scale(0.78);
    filter: brightness(0.65) blur(5px);
  }
  54% {
    opacity: 1;
    transform: perspective(1100px) rotateY(16deg) rotateZ(1deg) scale(1.03);
    filter: brightness(1.14) blur(0px) drop-shadow(0 14px 24px rgba(15, 23, 42, 0.18));
  }
  78% {
    transform: perspective(1100px) rotateY(-5deg) scale(0.995);
    filter: brightness(1.02);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slDoorSwing {
  0% {
    opacity: 0;
    transform-origin: left center;
    transform: perspective(1200px) rotateY(-98deg) scale(0.94);
    filter: brightness(0.62) blur(3px);
  }
  58% {
    opacity: 1;
    transform-origin: left center;
    transform: perspective(1200px) rotateY(10deg) scale(1.01);
    filter: brightness(1.1) blur(0px) drop-shadow(12px 14px 24px rgba(15, 23, 42, 0.18));
  }
  80% {
    transform-origin: left center;
    transform: perspective(1200px) rotateY(-3deg);
    filter: none;
  }
  100% {
    opacity: 1;
    transform-origin: left center;
    transform: none;
    filter: none;
  }
}

@keyframes slSpinIn {
  0% {
    opacity: 0;
    transform: perspective(1100px) rotateZ(-230deg) rotateX(18deg) scale(0.32);
    filter: blur(9px) brightness(1.25);
  }
  62% {
    opacity: 1;
    transform: perspective(1100px) rotateZ(12deg) rotateX(-3deg) scale(1.04);
    filter: blur(0px) brightness(1.06) drop-shadow(0 10px 20px rgba(15, 23, 42, 0.14));
  }
  84% {
    transform: rotateZ(-3deg) scale(0.992);
    filter: none;
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slSpiralIn {
  0% {
    opacity: 0;
    transform: perspective(1100px) translate3d(-78px, -54px, -80px) rotateZ(-310deg) scale(0.24);
    filter: blur(11px) brightness(1.28) saturate(1.3);
  }
  58% {
    opacity: 1;
    transform: perspective(1100px) translate3d(7px, 5px, 10px) rotateZ(14deg) scale(1.045);
    filter: blur(0px) brightness(1.06);
  }
  82% {
    transform: translate3d(-2px, -1px, 0) rotateZ(-3.5deg) scale(0.992);
    filter: none;
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slVortexIn {
  0% {
    opacity: 0;
    transform: perspective(1100px) scale(0.14) rotateZ(-460deg) rotateX(22deg);
    filter: blur(14px) brightness(1.42) saturate(1.6);
  }
  56% {
    opacity: 1;
    transform: perspective(1100px) scale(1.065) rotateZ(14deg) rotateX(-3deg);
    filter: blur(0px) brightness(1.1) drop-shadow(0 14px 26px rgba(56, 189, 248, 0.24));
  }
  80% {
    transform: scale(0.985) rotateZ(-3.5deg);
    filter: none;
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slNewspaperIn {
  0% {
    opacity: 0;
    transform: perspective(1100px) scale(0.08) rotateZ(-720deg) rotateY(24deg);
    filter: blur(12px) contrast(1.18);
  }
  62% {
    opacity: 1;
    transform: perspective(1100px) scale(1.05) rotateZ(10deg) rotateY(-2deg);
    filter: blur(0px) drop-shadow(0 12px 24px rgba(15, 23, 42, 0.2));
  }
  84% {
    transform: scale(0.99) rotateZ(-2.5deg);
    filter: none;
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slDropScale {
  0% {
    opacity: 0;
    transform: perspective(1100px) translate3d(0, -48px, 160px) scale(2.05);
    filter: blur(14px) brightness(1.36);
  }
  52% {
    opacity: 1;
    transform: perspective(1100px) translate3d(0, 6px, -8px) scale3d(1.06, 0.91, 1);
    filter: blur(0px) brightness(1.06) drop-shadow(0 18px 28px rgba(15, 23, 42, 0.24));
  }
  74% {
    transform: translate3d(0, -3px, 0) scale3d(0.975, 1.03, 1);
    filter: none;
  }
  88% {
    transform: scale3d(1.01, 0.994, 1);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slRollInLeft {
  0% {
    opacity: 0;
    transform: perspective(1100px) translate3d(-148px, 10px, 0) rotateZ(-58deg) scale(0.86);
    filter: blur(10px);
  }
  58% {
    opacity: 1;
    transform: perspective(1100px) translate3d(12px, -2px, 0) rotateZ(6.5deg) scale(1.02);
    filter: blur(0px) drop-shadow(0 10px 18px rgba(15, 23, 42, 0.14));
  }
  82% {
    transform: translate3d(-3px, 0, 0) rotateZ(-1.8deg);
    filter: none;
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slRollInRight {
  0% {
    opacity: 0;
    transform: perspective(1100px) translate3d(148px, 10px, 0) rotateZ(58deg) scale(0.86);
    filter: blur(10px);
  }
  58% {
    opacity: 1;
    transform: perspective(1100px) translate3d(-12px, -2px, 0) rotateZ(-6.5deg) scale(1.02);
    filter: blur(0px) drop-shadow(0 10px 18px rgba(15, 23, 42, 0.14));
  }
  82% {
    transform: translate3d(3px, 0, 0) rotateZ(1.8deg);
    filter: none;
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slRouletteIn {
  0% {
    opacity: 0;
    transform: perspective(1100px) scale(0.32) rotateX(28deg) rotateZ(-900deg);
    filter: blur(8px) brightness(1.36) saturate(1.35);
  }
  26% {
    opacity: 1;
    transform: perspective(1100px) scale(0.86) rotateX(12deg) rotateZ(-310deg);
    filter: blur(3px) brightness(1.18) drop-shadow(0 14px 26px rgba(245, 158, 11, 0.28));
  }
  58% {
    opacity: 1;
    transform: perspective(1100px) scale(1.045) rotateX(-3deg) rotateZ(-48deg);
    filter: blur(0px) brightness(1.08) drop-shadow(0 8px 18px rgba(15, 23, 42, 0.16));
  }
  78% {
    transform: perspective(1100px) scale(1.015) rotateX(1deg) rotateZ(12deg);
    filter: brightness(1.03);
  }
  90% {
    transform: perspective(1100px) scale(0.994) rotateZ(-3.2deg);
    filter: none;
  }
  96% {
    transform: rotateZ(0.8deg);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

.anim-fade { animation: slFadeIn calc(var(--anim-dur, 580ms) * 1.08) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-fly-left { animation: slFlyInLeft calc(var(--anim-dur, 580ms) * 1.1) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-fly-right { animation: slFlyInRight calc(var(--anim-dur, 580ms) * 1.1) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-fly-top { animation: slFlyInTop calc(var(--anim-dur, 580ms) * 1.1) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-fly-bottom { animation: slFlyInBottom calc(var(--anim-dur, 580ms) * 1.1) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-zoom { animation: slZoomIn calc(var(--anim-dur, 560ms) * 1.1) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-float { animation: slFloatIn calc(var(--anim-dur, 640ms) * 1.12) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-blur-reveal { animation: slBlurReveal calc(var(--anim-dur, 680ms) * 1.12) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-pop-bounce { animation: slPopBounce calc(var(--anim-dur, 660ms) * 1.12) var(--anim-ease, cubic-bezier(0.22, 1, 0.36, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-wipe-right { animation: slWipeRight calc(var(--anim-dur, 640ms) * 1.1) var(--anim-ease, cubic-bezier(0.22, 1, 0.36, 1)) var(--anim-delay, 0ms) both; will-change: clip-path, transform, opacity, filter; }
.anim-wipe-left { animation: slWipeLeft calc(var(--anim-dur, 640ms) * 1.1) var(--anim-ease, cubic-bezier(0.22, 1, 0.36, 1)) var(--anim-delay, 0ms) both; will-change: clip-path, transform, opacity, filter; }
.anim-wipe-up { animation: slWipeUp calc(var(--anim-dur, 640ms) * 1.1) var(--anim-ease, cubic-bezier(0.22, 1, 0.36, 1)) var(--anim-delay, 0ms) both; will-change: clip-path, transform, opacity, filter; }
.anim-wipe-down { animation: slWipeDown calc(var(--anim-dur, 640ms) * 1.1) var(--anim-ease, cubic-bezier(0.22, 1, 0.36, 1)) var(--anim-delay, 0ms) both; will-change: clip-path, transform, opacity, filter; }
.anim-split-reveal { animation: slSplitReveal calc(var(--anim-dur, 620ms) * 1.1) var(--anim-ease, cubic-bezier(0.22, 1, 0.36, 1)) var(--anim-delay, 0ms) both; will-change: clip-path, transform, opacity, filter; }
.anim-split-vertical { animation: slSplitVertical calc(var(--anim-dur, 620ms) * 1.1) var(--anim-ease, cubic-bezier(0.22, 1, 0.36, 1)) var(--anim-delay, 0ms) both; will-change: clip-path, transform, opacity, filter; }
.anim-skew-slide { animation: slSkewSlide calc(var(--anim-dur, 620ms) * 1.12) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-iris-circle { animation: slIrisCircle calc(var(--anim-dur, 680ms) * 1.12) var(--anim-ease, cubic-bezier(0.22, 1, 0.36, 1)) var(--anim-delay, 0ms) both; will-change: clip-path, transform, opacity, filter; }
.anim-flip-up { animation: slFlipUp calc(var(--anim-dur, 680ms) * 1.14) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-flip-down { animation: slFlipDown calc(var(--anim-dur, 680ms) * 1.14) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-swivel { animation: slSwivel calc(var(--anim-dur, 720ms) * 1.14) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-door-swing { animation: slDoorSwing calc(var(--anim-dur, 720ms) * 1.14) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-elastic-drop { animation: slElasticDrop calc(var(--anim-dur, 760ms) * 1.15) var(--anim-ease, cubic-bezier(0.22, 1, 0.36, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-bounce-left { animation: slBounceLeft calc(var(--anim-dur, 720ms) * 1.14) var(--anim-ease, cubic-bezier(0.22, 1, 0.36, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-bounce-right { animation: slBounceRight calc(var(--anim-dur, 720ms) * 1.14) var(--anim-ease, cubic-bezier(0.22, 1, 0.36, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-bounce-up { animation: slBounceUp calc(var(--anim-dur, 720ms) * 1.14) var(--anim-ease, cubic-bezier(0.22, 1, 0.36, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-spin-in { animation: slSpinIn calc(var(--anim-dur, 700ms) * 1.14) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-spiral-in { animation: slSpiralIn calc(var(--anim-dur, 760ms) * 1.15) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-zoom-out-in { animation: slZoomOutIn calc(var(--anim-dur, 620ms) * 1.12) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-drop-scale { animation: slDropScale calc(var(--anim-dur, 620ms) * 1.14) var(--anim-ease, cubic-bezier(0.22, 1, 0.36, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-float-down { animation: slFloatDown calc(var(--anim-dur, 640ms) * 1.12) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-glide-diagonal { animation: slGlideDiagonal calc(var(--anim-dur, 660ms) * 1.12) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-roll-in-left { animation: slRollInLeft calc(var(--anim-dur, 700ms) * 1.14) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-roll-in-right { animation: slRollInRight calc(var(--anim-dur, 700ms) * 1.14) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-rubber-pop { animation: slRubberPop calc(var(--anim-dur, 760ms) * 1.15) var(--anim-ease, cubic-bezier(0.22, 1, 0.36, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-lightspeed-in { animation: slLightspeedIn calc(var(--anim-dur, 640ms) * 1.12) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-slide-blur-left { animation: slSlideBlurLeft calc(var(--anim-dur, 640ms) * 1.12) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-slide-blur-right { animation: slSlideBlurRight calc(var(--anim-dur, 640ms) * 1.12) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-slide-blur-up { animation: slSlideBlurUp calc(var(--anim-dur, 640ms) * 1.12) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-focus-expand { animation: slFocusExpand calc(var(--anim-dur, 680ms) * 1.12) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-parallax-rise { animation: slParallaxRise calc(var(--anim-dur, 720ms) * 1.14) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-curtain-left { animation: slCurtainLeft calc(var(--anim-dur, 660ms) * 1.12) var(--anim-ease, cubic-bezier(0.22, 1, 0.36, 1)) var(--anim-delay, 0ms) both; will-change: clip-path, transform, opacity, filter; }
.anim-curtain-right { animation: slCurtainRight calc(var(--anim-dur, 660ms) * 1.12) var(--anim-ease, cubic-bezier(0.22, 1, 0.36, 1)) var(--anim-delay, 0ms) both; will-change: clip-path, transform, opacity, filter; }
.anim-diamond-reveal { animation: slDiamondReveal calc(var(--anim-dur, 720ms) * 1.14) var(--anim-ease, cubic-bezier(0.22, 1, 0.36, 1)) var(--anim-delay, 0ms) both; will-change: clip-path, transform, opacity, filter; }
.anim-fold-open { animation: slFoldOpen calc(var(--anim-dur, 700ms) * 1.14) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-unfold-horizontal { animation: slUnfoldHorizontal calc(var(--anim-dur, 640ms) * 1.12) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-flip-left { animation: slFlipLeft calc(var(--anim-dur, 700ms) * 1.14) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-flip-right { animation: slFlipRight calc(var(--anim-dur, 700ms) * 1.14) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-vortex-in { animation: slVortexIn calc(var(--anim-dur, 800ms) * 1.16) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-boomerang-in { animation: slBoomerangIn calc(var(--anim-dur, 740ms) * 1.14) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-spring-up { animation: slSpringUp calc(var(--anim-dur, 700ms) * 1.14) var(--anim-ease, cubic-bezier(0.22, 1, 0.36, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-newspaper-in { animation: slNewspaperIn calc(var(--anim-dur, 800ms) * 1.16) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-gravity-prism { animation: slGravityPrism calc(var(--anim-dur, 800ms) * 1.16) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-roulette { animation: slRouletteIn calc(var(--anim-dur, 980ms) * 1.24) var(--anim-ease, cubic-bezier(0.12, 0.88, 0.22, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }

/* --- 5. Kinetic Typography, Image Motion, Infographics, Organic Physics & Special FX --- */
@keyframes slMaskRevealUp {
  0% { opacity: 0.01; clip-path: inset(100% 0 0 0); transform: translate3d(0, 38px, 0); }
  58% { opacity: 1; clip-path: inset(0 0 0 0); transform: translate3d(0, -2px, 0); }
  100% { opacity: 1; clip-path: none; transform: none; }
}

@keyframes slTypewriterReveal {
  0% { opacity: 1; clip-path: inset(0 100% 0 0); }
  20% { clip-path: inset(0 78% 0 0); }
  45% { clip-path: inset(0 52% 0 0); }
  72% { clip-path: inset(0 24% 0 0); }
  94% { clip-path: inset(0 0 0 0); }
  100% { opacity: 1; clip-path: none; }
}
@keyframes slTypewriterCaret {
  0%, 100% { opacity: 0; }
  10%, 35%, 60%, 82% { opacity: 1; }
  22%, 48%, 72%, 94% { opacity: 0; }
}

@keyframes slTextScramble {
  0% { opacity: 0; letter-spacing: 0.26em; filter: blur(6px) contrast(1.6) hue-rotate(45deg); transform: skewX(-16deg) scaleX(1.08); }
  24% { opacity: 0.85; letter-spacing: -0.05em; filter: blur(1px) contrast(1.4) drop-shadow(-3px 0 0 rgba(6, 182, 212, 0.7)) drop-shadow(3px 0 0 rgba(236, 72, 153, 0.7)); transform: skewX(10deg) translate3d(4px, 0, 0); }
  48% { opacity: 1; letter-spacing: 0.08em; filter: contrast(1.25) drop-shadow(2px 0 0 rgba(56, 189, 248, 0.55)); transform: skewX(-6deg) translate3d(-3px, 0, 0); }
  74% { letter-spacing: -0.015em; filter: brightness(1.12); transform: skewX(2deg) translate3d(1px, 0, 0); }
  100% { opacity: 1; letter-spacing: normal; filter: none; transform: none; }
}

@keyframes slWordPop {
  0% { opacity: 0; transform: perspective(900px) translate3d(0, 22px, 0) scale(0.72) rotate(-2.5deg); filter: blur(5px); }
  38% { opacity: 1; transform: perspective(900px) translate3d(0, -6px, 0) scale(1.1) rotate(1.2deg); filter: blur(0px) brightness(1.06); }
  62% { transform: translate3d(0, 3px, 0) scale(0.95) rotate(-0.6deg); }
  82% { transform: translate3d(0, -1.5px, 0) scale(1.03); }
  100% { opacity: 1; transform: none; filter: none; }
}

@keyframes slHighlighterEnter {
  0% { opacity: 0; transform: translate3d(-12px, 0, 0); }
  32% { opacity: 1; transform: translate3d(0, 0, 0); }
  100% { opacity: 1; transform: none; }
}
@keyframes slHighlighterBar {
  0% { opacity: 0; transform: scaleX(0); transform-origin: left center; }
  18% { opacity: 0.82; transform: scaleX(0.32); transform-origin: left center; }
  64% { opacity: 0.72; transform: scaleX(1.02); transform-origin: left center; }
  84% { opacity: 0.28; transform: scaleX(1); transform-origin: right center; }
  100% { opacity: 0; transform: scaleX(0); transform-origin: right center; }
}

@keyframes slKenBurns {
  0% { opacity: 0; transform: scale(1.18) translate3d(-3%, -2%, 0); filter: brightness(0.92) contrast(1.04); }
  22% { opacity: 1; }
  100% { opacity: 1; transform: scale(1) translate3d(0, 0, 0); filter: none; }
}

@keyframes slPolaroidDrop {
  0% { opacity: 0; transform: perspective(1200px) translate3d(18px, -110px, 80px) rotateZ(-14deg) rotateX(18deg) scale(1.22); filter: blur(6px) drop-shadow(0 36px 40px rgba(15, 23, 42, 0.34)); }
  56% { opacity: 1; transform: perspective(1200px) translate3d(-4px, 7px, 0) rotateZ(3.5deg) rotateX(-3deg) scale(0.985); filter: blur(0px) drop-shadow(0 10px 18px rgba(15, 23, 42, 0.22)); }
  80% { transform: perspective(1200px) translate3d(1px, -2px, 0) rotateZ(-1.2deg) scale(1.005); filter: drop-shadow(0 8px 14px rgba(15, 23, 42, 0.14)); }
  100% { opacity: 1; transform: none; filter: none; }
}

@keyframes slTiltCard3d {
  0% { opacity: 0; transform: perspective(1100px) translate3d(-24px, 34px, -60px) rotateX(20deg) rotateY(-22deg) scale(0.88); filter: blur(6px) drop-shadow(0 28px 34px rgba(15, 23, 42, 0.26)); }
  62% { opacity: 1; transform: perspective(1100px) translate3d(3px, -4px, 12px) rotateX(-3deg) rotateY(4deg) scale(1.02); filter: blur(0px) drop-shadow(0 14px 24px rgba(15, 23, 42, 0.18)); }
  100% { opacity: 1; transform: none; filter: none; }
}

@keyframes slColorWashShift {
  0% { opacity: 0; transform: scale(1.05); filter: grayscale(1) contrast(1.22) brightness(0.92); }
  38% { opacity: 1; transform: scale(1.015); filter: grayscale(1) contrast(1.12) brightness(1.02); }
  74% { opacity: 1; transform: scale(1.004); filter: grayscale(0.32) saturate(1.18) brightness(1.04); }
  100% { opacity: 1; transform: none; filter: none; }
}

@keyframes slTrimPathsReveal {
  0% { opacity: 0.2; clip-path: inset(0 100% 0 0); filter: drop-shadow(0 0 8px rgba(56, 189, 248, 0.45)); }
  70% { opacity: 1; clip-path: inset(0 0 0 0); filter: drop-shadow(0 0 4px rgba(56, 189, 248, 0.25)); }
  100% { opacity: 1; clip-path: none; filter: none; }
}
@keyframes slTrimPathsStroke {
  0% { stroke-dasharray: 1200; stroke-dashoffset: 1200; }
  85% { stroke-dasharray: 1200; stroke-dashoffset: 0; }
  100% { stroke-dasharray: none; stroke-dashoffset: 0; }
}

@keyframes slLiquidBlob {
  0% { opacity: 0; transform: scale3d(0.45, 0.65, 1) rotate(-8deg); border-radius: 62% 38% 58% 42% / 44% 62% 38% 56%; filter: blur(8px); }
  45% { opacity: 1; transform: scale3d(1.1, 0.9, 1) rotate(3deg); border-radius: 42% 58% 40% 60% / 56% 40% 60% 44%; filter: blur(0px); }
  72% { transform: scale3d(0.96, 1.05, 1) rotate(-1.5deg); border-radius: 54% 46% 52% 48% / 48% 54% 46% 52%; }
  100% { opacity: 1; transform: none; border-radius: inherit; filter: none; }
}

@keyframes slCounterRollup {
  0% { opacity: 0; transform: perspective(900px) translate3d(0, 38px, 0) rotateX(-55deg) scale(0.92); filter: blur(7px); }
  32% { opacity: 1; transform: perspective(900px) translate3d(0, -8px, 0) rotateX(16deg) scale(1.04); filter: blur(2px); }
  62% { transform: perspective(900px) translate3d(0, 4px, 0) rotateX(-6deg) scale(0.99); filter: blur(0px); }
  82% { transform: translate3d(0, -1.5px, 0) scale(1.015); }
  100% { opacity: 1; transform: none; filter: none; }
}

@keyframes slStaggerCascade {
  0% { opacity: 0; transform: perspective(1000px) translate3d(-28px, 24px, -36px) rotateY(-24deg) rotateX(10deg) scale(0.86); filter: blur(6px); }
  60% { opacity: 1; transform: perspective(1000px) translate3d(3px, -3px, 6px) rotateY(3deg) scale(1.02); filter: blur(0px); }
  100% { opacity: 1; transform: none; filter: none; }
}

@keyframes slChartGrow {
  0% { opacity: 0.15; transform-origin: center bottom; transform: scaleY(0.04) scaleX(0.92); filter: brightness(1.22); }
  68% { opacity: 1; transform-origin: center bottom; transform: scaleY(1.045) scaleX(1.01); filter: brightness(1.04); }
  86% { transform-origin: center bottom; transform: scaleY(0.988) scaleX(1); filter: none; }
  100% { opacity: 1; transform-origin: center bottom; transform: none; filter: none; }
}

@keyframes slRadialBurstPop {
  0% { opacity: 0; transform: scale(0.32); filter: blur(6px) brightness(1.4); }
  52% { opacity: 1; transform: scale(1.12); filter: blur(0px) brightness(1.12); }
  78% { transform: scale(0.96); filter: brightness(1.02); }
  100% { opacity: 1; transform: none; filter: none; }
}
@keyframes slRadialSparkRing {
  0% { opacity: 0; transform: scale(0.25) rotate(0deg); }
  28% { opacity: 0.95; transform: scale(1.05) rotate(24deg); }
  100% { opacity: 0; transform: scale(1.85) rotate(56deg); }
}

@keyframes slPendulumSwing {
  0% { opacity: 0; transform-origin: top center; transform: perspective(1000px) translate3d(0, -24px, 0) rotateZ(-28deg); filter: blur(5px); }
  36% { opacity: 1; transform-origin: top center; transform: perspective(1000px) rotateZ(14deg); filter: blur(0px); }
  60% { transform-origin: top center; transform: rotateZ(-7deg); }
  78% { transform-origin: top center; transform: rotateZ(3deg); }
  91% { transform-origin: top center; transform: rotateZ(-1deg); }
  100% { opacity: 1; transform-origin: top center; transform: none; filter: none; }
}

@keyframes slMagneticSnap {
  0% { opacity: 0; transform: translate3d(96px, -42px, 0) scale(0.72) rotate(11deg); filter: blur(10px); }
  54% { opacity: 1; transform: translate3d(-10px, 4px, 0) scale(1.06) rotate(-2deg); filter: blur(0px) brightness(1.14); }
  74% { transform: translate3d(4px, -1.5px, 0) scale(0.985) rotate(0.6deg); filter: none; }
  88% { transform: translate3d(-1.5px, 0.5px, 0) scale(1.005); }
  100% { opacity: 1; transform: none; filter: none; }
}

@keyframes slGlitchJitter {
  0% { opacity: 0; transform: translate3d(-14px, 4px, 0) skewX(-18deg); filter: drop-shadow(-5px 0 0 rgba(6, 182, 212, 0.9)) drop-shadow(5px 0 0 rgba(244, 63, 94, 0.9)) contrast(1.4); }
  18% { opacity: 1; transform: translate3d(12px, -3px, 0) skewX(14deg); filter: drop-shadow(5px 0 0 rgba(6, 182, 212, 0.9)) drop-shadow(-5px 0 0 rgba(244, 63, 94, 0.9)) hue-rotate(24deg); }
  36% { opacity: 0.72; transform: translate3d(-8px, 2px, 0) skewX(-9deg); filter: drop-shadow(-4px 0 0 rgba(34, 211, 238, 0.85)) drop-shadow(4px 0 0 rgba(236, 72, 153, 0.85)); }
  56% { opacity: 1; transform: translate3d(6px, -1px, 0) skewX(5deg); filter: drop-shadow(2px 0 0 rgba(56, 189, 248, 0.6)) drop-shadow(-2px 0 0 rgba(244, 63, 94, 0.6)); }
  78% { transform: translate3d(-2px, 0, 0) skewX(-2deg); filter: none; }
  100% { opacity: 1; transform: none; filter: none; }
}

@keyframes slStopMotionBoil {
  0% { opacity: 0; transform: translate3d(0, 12px, 0) rotate(-2.5deg) scale(0.92); }
  20% { opacity: 1; transform: translate3d(-2px, 2px, 0) rotate(2.1deg) scale(1.02); }
  40% { transform: translate3d(2.5px, -2px, 0) rotate(-1.8deg) scale(0.985); }
  60% { transform: translate3d(-1.5px, 1.5px, 0) rotate(1.4deg) scale(1.015); }
  80% { transform: translate3d(1.5px, -1px, 0) rotate(-0.9deg) scale(0.995); }
  100% { opacity: 1; transform: none; }
}

@keyframes slNeonFlicker {
  0% { opacity: 0; filter: brightness(0.4); }
  12% { opacity: 0.92; filter: brightness(1.45) drop-shadow(0 0 18px rgba(56, 189, 248, 0.85)); }
  22% { opacity: 0.14; filter: brightness(0.6); }
  36% { opacity: 0.98; filter: brightness(1.55) drop-shadow(0 0 24px rgba(168, 85, 247, 0.9)); }
  48% { opacity: 0.28; filter: brightness(0.8); }
  64% { opacity: 1; filter: brightness(1.38) drop-shadow(0 0 20px rgba(56, 189, 248, 0.78)); }
  82% { opacity: 0.86; filter: brightness(1.12) drop-shadow(0 0 10px rgba(56, 189, 248, 0.4)); }
  100% { opacity: 1; filter: none; }
}

@keyframes slLiquidFill {
  0% { opacity: 0.25; clip-path: polygon(0 100%, 25% 96%, 50% 100%, 75% 96%, 100% 100%, 100% 100%, 0 100%); filter: saturate(1.3) brightness(1.15); }
  35% { opacity: 1; clip-path: polygon(0 68%, 25% 60%, 50% 69%, 75% 61%, 100% 67%, 100% 100%, 0 100%); }
  68% { opacity: 1; clip-path: polygon(0 28%, 25% 34%, 50% 24%, 75% 33%, 100% 26%, 100% 100%, 0 100%); }
  92% { opacity: 1; clip-path: polygon(0 0, 25% 3%, 50% 0, 75% 2%, 100% 0, 100% 100%, 0 100%); filter: brightness(1.04); }
  100% { opacity: 1; clip-path: none; filter: none; }
}

.anim-mask-reveal-up { animation: slMaskRevealUp calc(var(--anim-dur, 620ms) * 1.08) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: clip-path, transform, opacity; }
.anim-typewriter-cursor { position: relative; animation: slTypewriterReveal calc(var(--anim-dur, 860ms) * 1.25) steps(24, end) var(--anim-delay, 0ms) both; will-change: clip-path; }
.anim-typewriter-cursor::after { content: ''; position: absolute; top: 10%; bottom: 10%; right: 2px; width: 2.5px; border-radius: 2px; background: currentColor; pointer-events: none; animation: slTypewriterCaret calc(var(--anim-dur, 860ms) * 1.4) linear var(--anim-delay, 0ms) both; }
.anim-text-scramble { animation: slTextScramble calc(var(--anim-dur, 720ms) * 1.15) steps(10, end) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter, letter-spacing; }
.anim-word-pop { animation: slWordPop calc(var(--anim-dur, 640ms) * 1.12) var(--anim-ease, cubic-bezier(0.34, 1.56, 0.64, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-highlighter-swipe { position: relative; animation: slHighlighterEnter calc(var(--anim-dur, 680ms) * 1.12) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; }
.anim-highlighter-swipe::after { content: ''; position: absolute; inset: -3px -6px; border-radius: 8px; background: linear-gradient(95deg, rgba(250, 204, 21, 0.58) 0%, rgba(253, 224, 71, 0.68) 70%, rgba(56, 189, 248, 0.42) 100%); mix-blend-mode: multiply; pointer-events: none; z-index: 5; animation: slHighlighterBar calc(var(--anim-dur, 680ms) * 1.35) cubic-bezier(0.22, 1, 0.36, 1) var(--anim-delay, 0ms) both; }
.anim-ken-burns { animation: slKenBurns calc(var(--anim-dur, 1800ms) * 2.1) cubic-bezier(0.25, 0.46, 0.45, 0.94) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-polaroid-drop { animation: slPolaroidDrop calc(var(--anim-dur, 760ms) * 1.16) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-tilt-card-3d { animation: slTiltCard3d calc(var(--anim-dur, 720ms) * 1.14) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-color-wash-shift { animation: slColorWashShift calc(var(--anim-dur, 920ms) * 1.25) ease-out var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-trim-paths { animation: slTrimPathsReveal calc(var(--anim-dur, 880ms) * 1.2) cubic-bezier(0.22, 1, 0.36, 1) var(--anim-delay, 0ms) both; will-change: clip-path, opacity, filter; }
.anim-trim-paths svg path, .anim-trim-paths svg line, .anim-trim-paths svg polyline, .anim-trim-paths svg polygon, .anim-trim-paths svg circle, .anim-trim-paths svg rect { animation: slTrimPathsStroke calc(var(--anim-dur, 880ms) * 1.2) cubic-bezier(0.22, 1, 0.36, 1) var(--anim-delay, 0ms) both; }
.anim-liquid-blob { animation: slLiquidBlob calc(var(--anim-dur, 760ms) * 1.15) var(--anim-ease, cubic-bezier(0.22, 1, 0.36, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, border-radius, filter; }
.anim-counter-rollup { animation: slCounterRollup calc(var(--anim-dur, 740ms) * 1.16) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-stagger-cascade { animation: slStaggerCascade calc(var(--anim-dur, 660ms) * 1.12) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-chart-grow { animation: slChartGrow calc(var(--anim-dur, 780ms) * 1.15) var(--anim-ease, cubic-bezier(0.16, 1, 0.3, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-radial-burst { position: relative; animation: slRadialBurstPop calc(var(--anim-dur, 680ms) * 1.12) var(--anim-ease, cubic-bezier(0.34, 1.56, 0.64, 1)) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-radial-burst::after { content: ''; position: absolute; inset: -18px; border-radius: 9999px; background: repeating-conic-gradient(from 0deg, rgba(250, 204, 21, 0.72) 0deg 8deg, transparent 8deg 30deg); -webkit-mask-image: radial-gradient(circle, transparent 42%, #000 54%, transparent 74%); mask-image: radial-gradient(circle, transparent 42%, #000 54%, transparent 74%); pointer-events: none; z-index: 4; animation: slRadialSparkRing calc(var(--anim-dur, 680ms) * 1.15) ease-out var(--anim-delay, 0ms) both; }
.anim-pendulum-swing { animation: slPendulumSwing calc(var(--anim-dur, 880ms) * 1.2) cubic-bezier(0.22, 1, 0.36, 1) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-magnetic-snap { animation: slMagneticSnap calc(var(--anim-dur, 620ms) * 1.1) cubic-bezier(0.16, 1, 0.3, 1) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-glitch-jitter { animation: slGlitchJitter calc(var(--anim-dur, 620ms) * 1.1) steps(6, end) var(--anim-delay, 0ms) both; will-change: transform, opacity, filter; }
.anim-stop-motion-boil { animation: slStopMotionBoil calc(var(--anim-dur, 720ms) * 1.15) steps(5, end) var(--anim-delay, 0ms) both; will-change: transform, opacity; }
.anim-neon-flicker { animation: slNeonFlicker calc(var(--anim-dur, 760ms) * 1.15) linear var(--anim-delay, 0ms) both; will-change: opacity, filter; }
.anim-liquid-fill { animation: slLiquidFill calc(var(--anim-dur, 840ms) * 1.18) cubic-bezier(0.22, 1, 0.36, 1) var(--anim-delay, 0ms) both; will-change: clip-path, opacity, filter; }

/* ============================================================================
   ADVANCED MULTI-HARMONIC EMPHASIS LOOPS (44 Presets — Coupled 3D & Lighting)
   ============================================================================ */
@keyframes slPulseSoft {
  0%, 100% {
    transform: perspective(900px) scale3d(1, 1, 1);
    filter: drop-shadow(0 2px 6px rgba(15, 23, 42, 0.08));
  }
  45% {
    transform: perspective(900px) scale3d(1.06, 1.06, 1) translate3d(0, -1.5px, 10px);
    filter: brightness(1.05) drop-shadow(0 12px 22px rgba(2, 132, 199, 0.22));
  }
  70% {
    transform: perspective(900px) scale3d(0.992, 0.992, 1);
    filter: drop-shadow(0 4px 10px rgba(15, 23, 42, 0.1));
  }
}

@keyframes slFloatLoop {
  0%, 100% {
    transform: perspective(900px) translate3d(0, 0, 0) rotateX(0deg);
    filter: drop-shadow(0 4px 8px rgba(15, 23, 42, 0.1));
  }
  50% {
    transform: perspective(900px) translate3d(0, -10px, 14px) rotateX(3deg) scale(1.015);
    filter: brightness(1.03) drop-shadow(0 18px 22px rgba(15, 23, 42, 0.2));
  }
}

@keyframes slLevitate {
  0%, 100% {
    transform: perspective(1000px) translate3d(0, 0, 0) rotateX(0deg) rotateZ(0deg);
    filter: drop-shadow(0 6px 10px rgba(15, 23, 42, 0.14));
  }
  33% {
    transform: perspective(1000px) translate3d(2px, -13px, 18px) rotateX(4.5deg) rotateZ(1deg) scale(1.022);
    filter: brightness(1.05) drop-shadow(0 24px 28px rgba(15, 23, 42, 0.26));
  }
  68% {
    transform: perspective(1000px) translate3d(-2px, -8px, 10px) rotateX(-2deg) rotateZ(-0.8deg) scale(1.012);
    filter: brightness(1.02) drop-shadow(0 16px 20px rgba(15, 23, 42, 0.2));
  }
}

@keyframes slBreathe {
  0%, 100% {
    transform: perspective(900px) scale3d(1, 1, 1);
    opacity: 1;
    filter: brightness(1);
  }
  42% {
    transform: perspective(900px) scale3d(1.045, 1.045, 1) translate3d(0, -2px, 8px);
    opacity: 0.96;
    filter: brightness(1.06) drop-shadow(0 10px 18px rgba(14, 165, 233, 0.16));
  }
  72% {
    transform: perspective(900px) scale3d(0.99, 0.99, 1);
    opacity: 0.94;
    filter: brightness(0.99);
  }
}

@keyframes slBobSoft {
  0%, 100% {
    transform: translate3d(0, 0, 0) scale3d(1, 1, 1);
    filter: drop-shadow(0 3px 6px rgba(15, 23, 42, 0.08));
  }
  42% {
    transform: translate3d(0, -7px, 0) scale3d(1.022, 1.028, 1);
    filter: drop-shadow(0 14px 18px rgba(15, 23, 42, 0.16));
  }
  74% {
    transform: translate3d(0, 1.5px, 0) scale3d(1.012, 0.988, 1);
    filter: drop-shadow(0 2px 4px rgba(15, 23, 42, 0.1));
  }
}

@keyframes slSway {
  0%, 100% {
    transform: perspective(900px) translate3d(0, 0, 0) rotateZ(0deg) rotateY(0deg);
  }
  25% {
    transform: perspective(900px) translate3d(-7px, -2px, 6px) rotateZ(-2.6deg) rotateY(7deg);
    filter: brightness(1.03);
  }
  75% {
    transform: perspective(900px) translate3d(7px, -2px, 6px) rotateZ(2.6deg) rotateY(-7deg);
    filter: brightness(1.03);
  }
}

@keyframes slZoomPulse {
  0%, 100% {
    transform: perspective(900px) scale3d(0.965, 0.965, 1) translate3d(0, 0, -10px);
    filter: brightness(0.98);
  }
  48% {
    transform: perspective(900px) scale3d(1.075, 1.075, 1) translate3d(0, -2px, 18px);
    filter: brightness(1.07) drop-shadow(0 14px 24px rgba(15, 23, 42, 0.2));
  }
  74% {
    transform: perspective(900px) scale3d(0.99, 0.99, 1);
  }
}

@keyframes slOrbitFloat {
  0%, 100% {
    transform: perspective(950px) translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg);
    filter: drop-shadow(0 6px 12px rgba(15, 23, 42, 0.12));
  }
  25% {
    transform: perspective(950px) translate3d(8px, -6px, 12px) rotateX(4deg) rotateY(-6deg) scale(1.02);
    filter: brightness(1.04) drop-shadow(-6px 14px 18px rgba(15, 23, 42, 0.18));
  }
  50% {
    transform: perspective(950px) translate3d(0, -11px, 18px) rotateX(6deg) rotateY(0deg) scale(1.03);
    filter: brightness(1.06) drop-shadow(0 20px 24px rgba(15, 23, 42, 0.22));
  }
  75% {
    transform: perspective(950px) translate3d(-8px, -6px, 12px) rotateX(4deg) rotateY(6deg) scale(1.02);
    filter: brightness(1.04) drop-shadow(6px 14px 18px rgba(15, 23, 42, 0.18));
  }
}

@keyframes slTeeter {
  0%, 100% { transform: perspective(900px) rotateZ(0deg) rotateY(0deg); }
  22% { transform: perspective(900px) rotateZ(-4.2deg) rotateY(6deg) scale(1.02); filter: brightness(1.04); }
  50% { transform: perspective(900px) rotateZ(0deg) scale(1); }
  72% { transform: perspective(900px) rotateZ(4.2deg) rotateY(-6deg) scale(1.02); filter: brightness(1.04); }
}

@keyframes slShimmerGlow {
  0%, 100% {
    transform: scale(1);
    filter: brightness(1) drop-shadow(0 2px 6px rgba(14, 165, 233, 0.15));
  }
  45% {
    transform: scale(1.024) translateY(-1.5px);
    filter: brightness(1.14) saturate(1.22) drop-shadow(0 0 18px rgba(56, 189, 248, 0.65)) drop-shadow(0 8px 18px rgba(2, 132, 199, 0.35));
  }
  70% {
    transform: scale(1.008);
    filter: brightness(1.05) drop-shadow(0 0 8px rgba(14, 165, 233, 0.32));
  }
}

@keyframes slGlowGold {
  0%, 100% {
    transform: scale(1);
    filter: brightness(1) drop-shadow(0 2px 6px rgba(245, 158, 11, 0.16));
  }
  48% {
    transform: scale(1.028) translateY(-2px);
    filter: brightness(1.14) saturate(1.28) drop-shadow(0 0 22px rgba(251, 191, 36, 0.82)) drop-shadow(0 8px 20px rgba(217, 119, 6, 0.42));
  }
}

@keyframes slGlowEmerald {
  0%, 100% {
    transform: scale(1);
    filter: brightness(1) drop-shadow(0 2px 6px rgba(16, 185, 129, 0.16));
  }
  48% {
    transform: scale(1.028) translateY(-2px);
    filter: brightness(1.14) saturate(1.26) drop-shadow(0 0 22px rgba(52, 211, 153, 0.8)) drop-shadow(0 8px 20px rgba(5, 150, 105, 0.4));
  }
}

@keyframes slGlowRose {
  0%, 100% {
    transform: scale(1);
    filter: brightness(1) drop-shadow(0 2px 6px rgba(244, 63, 94, 0.16));
  }
  48% {
    transform: scale(1.028) translateY(-2px);
    filter: brightness(1.14) saturate(1.26) drop-shadow(0 0 22px rgba(251, 113, 133, 0.82)) drop-shadow(0 8px 20px rgba(225, 29, 72, 0.42));
  }
}

@keyframes slNeonGlow {
  0%, 100% {
    transform: scale(1);
    filter: brightness(1.02) drop-shadow(0 0 5px rgba(34, 211, 238, 0.5)) drop-shadow(0 0 12px rgba(6, 182, 212, 0.3));
  }
  45% {
    transform: scale(1.03);
    filter: brightness(1.18) saturate(1.32) drop-shadow(0 0 10px rgba(103, 232, 249, 0.95)) drop-shadow(0 0 26px rgba(6, 182, 212, 0.85));
  }
  58% {
    filter: brightness(1.08) drop-shadow(0 0 7px rgba(34, 211, 238, 0.65));
  }
  72% {
    filter: brightness(1.16) drop-shadow(0 0 22px rgba(6, 182, 212, 0.82));
  }
}

@keyframes slColorGlow {
  0%, 100% {
    transform: translateY(0) scale(1);
    filter: brightness(1.04) drop-shadow(0 0 14px rgba(14, 165, 233, 0.68));
  }
  25% {
    transform: translateY(-2.5px) scale(1.024);
    filter: brightness(1.1) saturate(1.22) drop-shadow(0 0 20px rgba(139, 92, 246, 0.78));
  }
  50% {
    transform: translateY(0) scale(1.012);
    filter: brightness(1.08) saturate(1.22) drop-shadow(0 0 20px rgba(236, 72, 153, 0.74));
  }
  75% {
    transform: translateY(-2.5px) scale(1.024);
    filter: brightness(1.1) saturate(1.22) drop-shadow(0 0 20px rgba(16, 185, 129, 0.76));
  }
}

@keyframes slRipplePulse {
  0% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(2, 132, 199, 0.62), 0 0 0 0 rgba(56, 189, 248, 0.35);
    filter: brightness(1);
  }
  42% {
    transform: scale(1.04);
    box-shadow: 0 0 0 12px rgba(2, 132, 199, 0.12), 0 0 0 22px rgba(56, 189, 248, 0);
    filter: brightness(1.06);
  }
  75% {
    transform: scale(0.995);
    box-shadow: 0 0 0 18px rgba(2, 132, 199, 0), 0 0 0 28px rgba(56, 189, 248, 0);
  }
  100% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(2, 132, 199, 0), 0 0 0 0 rgba(56, 189, 248, 0);
    filter: brightness(1);
  }
}

@keyframes slSonarRing {
  0% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(14, 165, 233, 0.65), 0 0 0 0 rgba(56, 189, 248, 0.45), 0 0 0 0 rgba(99, 102, 241, 0.3);
  }
  65% {
    transform: scale(1.025);
    box-shadow: 0 0 0 14px rgba(14, 165, 233, 0), 0 0 0 26px rgba(56, 189, 248, 0), 0 0 0 38px rgba(99, 102, 241, 0);
  }
  100% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(14, 165, 233, 0), 0 0 0 0 rgba(56, 189, 248, 0), 0 0 0 0 rgba(99, 102, 241, 0);
  }
}

@keyframes slFlashSoft {
  0%, 100% { opacity: 1; filter: brightness(1); transform: scale(1); }
  25% { opacity: 0.78; filter: brightness(1.22); transform: scale(1.015); }
  50% { opacity: 0.42; filter: brightness(1.38) saturate(1.2); transform: scale(0.992); }
  75% { opacity: 0.85; filter: brightness(1.16); transform: scale(1.01); }
}

@keyframes slTwinkle {
  0%, 100% { opacity: 1; transform: scale(1) rotate(0deg); filter: brightness(1); }
  22% { opacity: 0.78; transform: scale(0.97) rotate(-1.2deg); filter: brightness(1.28) drop-shadow(0 0 12px rgba(250, 204, 21, 0.55)); }
  48% { opacity: 1; transform: scale(1.045) rotate(1.2deg); filter: brightness(1.12) drop-shadow(0 0 16px rgba(56, 189, 248, 0.45)); }
  74% { opacity: 0.84; transform: scale(0.985) rotate(-0.6deg); filter: brightness(1.24); }
}

@keyframes slAuroraPulse {
  0%, 100% {
    transform: perspective(1000px) translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg) scale(1);
    filter: brightness(1.02) drop-shadow(0 6px 14px rgba(14, 165, 233, 0.36));
  }
  33% {
    transform: perspective(1000px) translate3d(0, -8px, 14px) rotateX(5deg) rotateY(-4deg) scale(1.036);
    filter: brightness(1.12) saturate(1.25) drop-shadow(0 18px 28px rgba(99, 102, 241, 0.55));
  }
  66% {
    transform: perspective(1000px) translate3d(0, -4px, 10px) rotateX(-3deg) rotateY(4deg) scale(1.022);
    filter: brightness(1.08) saturate(1.2) drop-shadow(0 14px 24px rgba(16, 185, 129, 0.5));
  }
}

@keyframes slBounceGentle {
  0%, 100% { transform: translate3d(0, 0, 0) scale3d(1, 1, 1); filter: drop-shadow(0 4px 8px rgba(15, 23, 42, 0.1)); }
  14% { transform: translate3d(0, 2px, 0) scale3d(1.05, 0.94, 1); }
  46% { transform: translate3d(0, -12px, 0) scale3d(0.97, 1.04, 1); filter: drop-shadow(0 18px 22px rgba(15, 23, 42, 0.18)); }
  72% { transform: translate3d(0, 2.5px, 0) scale3d(1.03, 0.97, 1); }
  86% { transform: translate3d(0, -2px, 0) scale3d(0.995, 1.008, 1); }
}

@keyframes slJellyBounce {
  0%, 100% { transform: scale3d(1, 1, 1) translate3d(0, 0, 0); }
  18% { transform: scale3d(1.13, 0.86, 1) translate3d(0, 3px, 0); }
  44% { transform: scale3d(0.9, 1.12, 1) translate3d(0, -12px, 0); filter: drop-shadow(0 16px 22px rgba(15, 23, 42, 0.18)); }
  66% { transform: scale3d(1.07, 0.93, 1) translate3d(0, 2px, 0); }
  82% { transform: scale3d(0.97, 1.03, 1) translate3d(0, -2px, 0); }
}

@keyframes slHeartbeat {
  0%, 100% { transform: scale3d(1, 1, 1); filter: brightness(1); }
  12% { transform: scale3d(1.11, 1.11, 1); filter: brightness(1.08) drop-shadow(0 10px 20px rgba(239, 68, 68, 0.28)); }
  24% { transform: scale3d(0.98, 0.98, 1); filter: brightness(1); }
  36% { transform: scale3d(1.08, 1.08, 1); filter: brightness(1.06) drop-shadow(0 8px 16px rgba(239, 68, 68, 0.22)); }
  54% { transform: scale3d(0.995, 0.995, 1); filter: brightness(1); }
}

@keyframes slPopBeat {
  0%, 100% { transform: scale3d(1, 1, 1); }
  16% { transform: scale3d(0.94, 0.94, 1); }
  34% { transform: scale3d(1.13, 1.13, 1) translateY(-3px); filter: brightness(1.08) drop-shadow(0 12px 22px rgba(15, 23, 42, 0.18)); }
  52% { transform: scale3d(0.96, 0.96, 1); filter: none; }
  68% { transform: scale3d(1.045, 1.045, 1); }
  82% { transform: scale3d(1, 1, 1); }
}

@keyframes slFocusPop {
  0%, 100% { transform: perspective(900px) scale(1); filter: contrast(1) brightness(1); }
  28% { transform: perspective(900px) translate3d(0, -3px, 18px) scale(1.1); filter: contrast(1.12) brightness(1.08) drop-shadow(0 14px 24px rgba(2, 132, 199, 0.25)); }
  56% { transform: perspective(900px) scale(0.975); filter: contrast(1.02); }
  76% { transform: perspective(900px) scale(1.02); }
}

@keyframes slSwing {
  0%, 100% { transform: perspective(900px) rotateZ(0deg); transform-origin: top center; }
  18% { transform: perspective(900px) rotateZ(9deg) rotateY(4deg); transform-origin: top center; filter: drop-shadow(4px 10px 16px rgba(15, 23, 42, 0.14)); }
  38% { transform: perspective(900px) rotateZ(-7.5deg) rotateY(-4deg); transform-origin: top center; }
  58% { transform: perspective(900px) rotateZ(4.8deg); transform-origin: top center; }
  76% { transform: perspective(900px) rotateZ(-2.5deg); transform-origin: top center; }
  90% { transform: perspective(900px) rotateZ(1deg); transform-origin: top center; }
}

@keyframes slPendulum {
  0%, 100% { transform: perspective(900px) rotateZ(-6.5deg) rotateY(4deg); transform-origin: top center; }
  50% { transform: perspective(900px) rotateZ(6.5deg) rotateY(-4deg); transform-origin: top center; filter: brightness(1.03); }
}

@keyframes slBellRing {
  0%, 76%, 100% { transform: rotateZ(0deg) scale(1); transform-origin: top center; }
  8% { transform: rotateZ(13deg) scale(1.04); transform-origin: top center; filter: brightness(1.06); }
  18% { transform: rotateZ(-12deg) scale(1.04); transform-origin: top center; }
  28% { transform: rotateZ(10deg) scale(1.03); transform-origin: top center; }
  38% { transform: rotateZ(-9deg) scale(1.02); transform-origin: top center; }
  48% { transform: rotateZ(6deg) scale(1.01); transform-origin: top center; }
  58% { transform: rotateZ(-4deg); transform-origin: top center; }
  68% { transform: rotateZ(2deg); transform-origin: top center; }
}

@keyframes slWobble {
  0%, 100% { transform: translate3d(0, 0, 0) rotateZ(0deg); }
  15% { transform: translate3d(-10px, -2px, 0) rotateZ(-5deg) skewX(-3deg); }
  32% { transform: translate3d(9px, 1px, 0) rotateZ(4.2deg) skewX(3deg); }
  48% { transform: translate3d(-6px, -1px, 0) rotateZ(-2.8deg) skewX(-2deg); }
  64% { transform: translate3d(4px, 0, 0) rotateZ(1.8deg); }
  80% { transform: translate3d(-2px, 0, 0) rotateZ(-0.8deg); }
}

@keyframes slTada {
  0%, 100% { transform: perspective(900px) scale3d(1, 1, 1) rotateZ(0deg); }
  10%, 20% { transform: perspective(900px) scale3d(0.92, 0.92, 1) rotateZ(-4.5deg); }
  30%, 50%, 70% { transform: perspective(900px) scale3d(1.1, 1.1, 1) translate3d(0, -3px, 14px) rotateZ(4.5deg); filter: brightness(1.1) drop-shadow(0 12px 22px rgba(245, 158, 11, 0.3)); }
  40%, 60% { transform: perspective(900px) scale3d(1.1, 1.1, 1) translate3d(0, -3px, 14px) rotateZ(-4.5deg); filter: brightness(1.1) drop-shadow(0 12px 22px rgba(56, 189, 248, 0.3)); }
  84% { transform: scale3d(1, 1, 1) rotateZ(0deg); filter: none; }
}

@keyframes slJello {
  0%, 100% { transform: skewX(0deg) skewY(0deg) scale3d(1, 1, 1); }
  18% { transform: skewX(-11deg) skewY(-8deg) scale3d(1.06, 0.94, 1); }
  36% { transform: skewX(8.5deg) skewY(6deg) scale3d(0.95, 1.05, 1); }
  54% { transform: skewX(-5.5deg) skewY(-3.5deg) scale3d(1.03, 0.98, 1); }
  72% { transform: skewX(3deg) skewY(2deg) scale3d(0.99, 1.01, 1); }
  86% { transform: skewX(-1.2deg) skewY(-0.8deg); }
}

@keyframes slRubberLoop {
  0%, 100% { transform: scale3d(1, 1, 1); }
  18% { transform: scale3d(1.18, 0.84, 1); }
  34% { transform: scale3d(0.88, 1.14, 1) translateY(-3px); }
  50% { transform: scale3d(1.08, 0.93, 1); }
  66% { transform: scale3d(0.97, 1.04, 1); }
  80% { transform: scale3d(1.02, 0.99, 1); }
}

@keyframes slSquashStretch {
  0%, 100% { transform: scale3d(1, 1, 1) translate3d(0, 0, 0); }
  20% { transform: scale3d(1.16, 0.84, 1) translate3d(0, 4px, 0); }
  46% { transform: scale3d(0.88, 1.16, 1) translate3d(0, -10px, 0); filter: drop-shadow(0 16px 20px rgba(15, 23, 42, 0.16)); }
  70% { transform: scale3d(1.07, 0.94, 1) translate3d(0, 2px, 0); }
  86% { transform: scale3d(0.98, 1.02, 1); }
}

@keyframes slTiltShake {
  0%, 100% { transform: perspective(900px) rotateZ(0deg) scale(1); }
  14% { transform: perspective(900px) rotateZ(6deg) scale(1.03); filter: brightness(1.05); }
  28% { transform: perspective(900px) rotateZ(-6deg) scale(1.03); }
  42% { transform: perspective(900px) rotateZ(4.5deg) scale(1.02); }
  56% { transform: perspective(900px) rotateZ(-3deg) scale(1.01); }
  70% { transform: perspective(900px) rotateZ(1.5deg); }
  84% { transform: perspective(900px) rotateZ(0deg); }
}

@keyframes slVibrate {
  0%, 76%, 100% { transform: translate3d(0, 0, 0) scale(1); }
  79% { transform: translate3d(-3px, 1.5px, 0) rotate(-0.8deg) scale(1.015); filter: brightness(1.05); }
  82% { transform: translate3d(3px, -1.5px, 0) rotate(0.8deg) scale(1.015); }
  85% { transform: translate3d(-3px, -1.5px, 0) rotate(-0.6deg); }
  88% { transform: translate3d(3px, 1.5px, 0) rotate(0.6deg); }
  91% { transform: translate3d(-2px, 1px, 0); }
  94% { transform: translate3d(2px, -1px, 0); }
  97% { transform: translate3d(-1px, 0, 0); }
}

@keyframes slSpinSlow {
  0% { transform: perspective(1000px) rotateZ(0deg) scale(1); }
  25% { transform: perspective(1000px) rotateZ(90deg) scale(1.015); }
  50% { transform: perspective(1000px) rotateZ(180deg) scale(1); }
  75% { transform: perspective(1000px) rotateZ(270deg) scale(1.015); }
  100% { transform: perspective(1000px) rotateZ(360deg) scale(1); }
}

@keyframes slFlipGentle {
  0%, 100% { transform: perspective(950px) rotateY(0deg) scale(1); filter: brightness(1); }
  35% { transform: perspective(950px) rotateY(22deg) translate3d(0, -2px, 12px) scale(1.025); filter: brightness(1.08) drop-shadow(-8px 12px 18px rgba(15, 23, 42, 0.16)); }
  70% { transform: perspective(950px) rotateY(-12deg) translate3d(0, -1px, 6px) scale(1.01); filter: brightness(1.04); }
}

@keyframes slFlipCardPeek {
  0%, 100% { transform: perspective(1000px) rotateY(0deg) rotateX(0deg) scale(1); filter: brightness(1); }
  32% { transform: perspective(1000px) rotateY(34deg) rotateX(4deg) translate3d(0, -4px, 18px) scale(1.045); filter: brightness(1.12) drop-shadow(-14px 16px 24px rgba(15, 23, 42, 0.22)); }
  64% { transform: perspective(1000px) rotateY(-16deg) rotateX(-2deg) translate3d(0, -2px, 8px) scale(1.018); filter: brightness(1.05) drop-shadow(8px 10px 16px rgba(15, 23, 42, 0.14)); }
}

@keyframes slTilt3d {
  0%, 100% { transform: perspective(950px) rotateX(0deg) rotateY(0deg) scale(1); filter: drop-shadow(0 4px 10px rgba(15, 23, 42, 0.1)); }
  25% { transform: perspective(950px) rotateX(9deg) rotateY(-10deg) translate3d(0, -3px, 12px) scale(1.025); filter: brightness(1.07) drop-shadow(8px 14px 20px rgba(15, 23, 42, 0.18)); }
  50% { transform: perspective(950px) rotateX(-7deg) rotateY(10deg) translate3d(0, -4px, 14px) scale(1.03); filter: brightness(1.05) drop-shadow(-8px 14px 20px rgba(15, 23, 42, 0.18)); }
  75% { transform: perspective(950px) rotateX(5deg) rotateY(6deg) translate3d(0, -2px, 8px) scale(1.015); filter: brightness(1.03); }
}

@keyframes slSwing3d {
  0%, 100% { transform: perspective(1000px) rotateY(0deg) rotateZ(0deg) translate3d(0, 0, 0); }
  25% { transform: perspective(1000px) rotateY(22deg) rotateZ(3.2deg) translate3d(4px, -4px, 14px) scale(1.025); filter: brightness(1.08) drop-shadow(-10px 14px 20px rgba(15, 23, 42, 0.18)); }
  75% { transform: perspective(1000px) rotateY(-22deg) rotateZ(-3.2deg) translate3d(-4px, -4px, 14px) scale(1.025); filter: brightness(1.08) drop-shadow(10px 14px 20px rgba(15, 23, 42, 0.18)); }
}

@keyframes slBounce3d {
  0%, 100% { transform: perspective(950px) translate3d(0, 0, 0) rotateX(0deg) scale(1); filter: drop-shadow(0 4px 8px rgba(15, 23, 42, 0.12)); }
  20% { transform: perspective(950px) translate3d(0, 2px, -4px) rotateX(-5deg) scale3d(1.05, 0.95, 1); }
  48% { transform: perspective(950px) translate3d(0, -14px, 24px) rotateX(14deg) scale(1.06); filter: brightness(1.08) drop-shadow(0 22px 28px rgba(15, 23, 42, 0.24)); }
  72% { transform: perspective(950px) translate3d(0, 2px, 0) rotateX(-4deg) scale(0.99); }
}

@keyframes slHeadShake {
  0%, 100% { transform: perspective(900px) translate3d(0, 0, 0) rotateY(0deg); }
  12% { transform: perspective(900px) translate3d(-9px, 0, 0) rotateY(-14deg); }
  26% { transform: perspective(900px) translate3d(8px, 0, 0) rotateY(12deg); }
  40% { transform: perspective(900px) translate3d(-5px, 0, 0) rotateY(-8deg); }
  54% { transform: perspective(900px) translate3d(3px, 0, 0) rotateY(4deg); }
  68% { transform: perspective(900px) translate3d(0, 0, 0) rotateY(0deg); }
}

@keyframes slWaveSkew {
  0%, 100% { transform: perspective(900px) skewX(0deg) translate3d(0, 0, 0); }
  25% { transform: perspective(900px) skewX(-6.5deg) translate3d(-3px, -4px, 8px) rotateY(5deg); filter: brightness(1.04); }
  50% { transform: perspective(900px) skewX(0deg) translate3d(0, -2px, 4px); }
  75% { transform: perspective(900px) skewX(6.5deg) translate3d(3px, 3px, 8px) rotateY(-5deg); filter: brightness(1.04); }
}

@keyframes slGlitchMicro {
  0%, 78%, 100% { transform: translate3d(0, 0, 0) skewX(0deg); filter: none; }
  81% { transform: translate3d(-5px, 1.5px, 0) skewX(7deg); filter: hue-rotate(42deg) saturate(1.6) drop-shadow(3px 0 0 rgba(239, 68, 68, 0.7)) drop-shadow(-3px 0 0 rgba(6, 182, 212, 0.7)); }
  84% { transform: translate3d(5px, -1.5px, 0) skewX(-8deg); filter: hue-rotate(-42deg) contrast(1.2) drop-shadow(-3px 0 0 rgba(239, 68, 68, 0.7)) drop-shadow(3px 0 0 rgba(6, 182, 212, 0.7)); }
  88% { transform: translate3d(-3px, 0, 0) skewX(3deg); filter: brightness(1.16); }
  92% { transform: translate3d(2px, 1px, 0) skewX(-2deg); filter: none; }
}

@keyframes slRouletteLoop {
  0% {
    transform: perspective(1000px) rotateX(0deg) rotateZ(0deg) scale(1);
    filter: none;
  }
  7% {
    transform: perspective(1000px) rotateX(6deg) rotateZ(-22deg) scale(0.95);
    filter: brightness(0.97);
  }
  28% {
    transform: perspective(1000px) rotateX(12deg) rotateZ(450deg) scale(1.06);
    filter: blur(1.4px) brightness(1.12) drop-shadow(0 12px 24px rgba(245, 158, 11, 0.28));
  }
  52% {
    transform: perspective(1000px) rotateX(6deg) rotateZ(880deg) scale(1.04);
    filter: blur(0.6px) brightness(1.06);
  }
  72% {
    transform: perspective(1000px) rotateX(0deg) rotateZ(1062deg) scale(1.015);
    filter: none;
  }
  81% {
    transform: perspective(1000px) rotateZ(1091deg) scale(1.005);
  }
  87% {
    transform: perspective(1000px) rotateZ(1076deg) scale(1);
  }
  92% {
    transform: perspective(1000px) rotateZ(1082deg) scale(1);
  }
  96%, 100% {
    transform: perspective(1000px) rotateZ(1080deg) scale(1);
    filter: none;
  }
}

@keyframes slMarkerRipple {
  0% { transform: scale(1); opacity: 0.78; }
  75% { transform: scale(1.85); opacity: 0; }
  100% { transform: scale(1.85); opacity: 0; }
}
@keyframes slHotspotClickRipple {
  0% { transform: scale(0.42); opacity: 0.85; }
  100% { transform: scale(1.65); opacity: 0; }
}

.anim-pulse-hotspot,
.emph-pulse { animation: slPulseSoft 2.3s cubic-bezier(0.37, 0, 0.63, 1) infinite; }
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
.emph-float-loop { animation: slFloatLoop 2.9s ease-in-out infinite; }
.emph-teeter { animation: slTeeter 2.2s ease-in-out infinite; }
.emph-shimmer { animation: slShimmerGlow 2.4s ease-in-out infinite; }
.emph-bounce-gentle { animation: slBounceGentle 2s cubic-bezier(0.34, 1.2, 0.64, 1) infinite; }
.emph-heartbeat { animation: slHeartbeat 1.85s ease-in-out infinite; }
.emph-swing { animation: slSwing 2.5s ease-in-out infinite; }
.emph-wobble { animation: slWobble 2.2s ease-in-out infinite; }
.emph-tada { animation: slTada 2.35s ease-in-out infinite; }
.emph-jello { animation: slJello 2.15s ease-in-out infinite; }
.emph-spin-slow { animation: slSpinSlow 8.5s linear infinite; }
.emph-breathe { animation: slBreathe 3.2s ease-in-out infinite; }
.emph-bob-soft { animation: slBobSoft 2.5s ease-in-out infinite; }
.emph-sway { animation: slSway 3s ease-in-out infinite; }
.emph-pendulum { animation: slPendulum 2.6s ease-in-out infinite; }
.emph-flash-soft { animation: slFlashSoft 2.1s ease-in-out infinite; }
.emph-neon-glow { animation: slNeonGlow 2.2s ease-in-out infinite; }
.emph-tilt-shake { animation: slTiltShake 2.1s ease-in-out infinite; }
.emph-pop-beat { animation: slPopBeat 1.9s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
.emph-zoom-pulse { animation: slZoomPulse 2.4s ease-in-out infinite; }
.emph-flip-gentle { animation: slFlipGentle 3.2s ease-in-out infinite; }
.emph-head-shake { animation: slHeadShake 2.2s ease-in-out infinite; }
.emph-vibrate { animation: slVibrate 2.2s linear infinite; }
.emph-rubber-loop { animation: slRubberLoop 2.4s ease-in-out infinite; }
.emph-glow-gold { animation: slGlowGold 2.4s ease-in-out infinite; }
.emph-ripple-pulse { animation: slRipplePulse 2.1s ease-out infinite; }
.emph-orbit-float { animation: slOrbitFloat 3.4s ease-in-out infinite; }
.emph-tilt-3d { animation: slTilt3d 3.6s ease-in-out infinite; }
.emph-wave-skew { animation: slWaveSkew 2.8s ease-in-out infinite; }
.emph-color-glow { animation: slColorGlow 3.4s ease-in-out infinite; }
.emph-glow-emerald { animation: slGlowEmerald 2.4s ease-in-out infinite; }
.emph-glow-rose { animation: slGlowRose 2.4s ease-in-out infinite; }
.emph-twinkle { animation: slTwinkle 2.2s ease-in-out infinite; }
.emph-sonar-ring { animation: slSonarRing 2.15s ease-out infinite; }
.emph-levitate { animation: slLevitate 3.2s ease-in-out infinite; }
.emph-bounce-3d { animation: slBounce3d 2.4s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
.emph-squash-stretch { animation: slSquashStretch 2.2s ease-in-out infinite; }
.emph-glitch-micro { animation: slGlitchMicro 2.8s linear infinite; }
.emph-bell-ring { animation: slBellRing 2.5s ease-in-out infinite; }
.emph-flip-card-peek { animation: slFlipCardPeek 3.2s ease-in-out infinite; }
.emph-jelly-bounce { animation: slJellyBounce 2.15s ease-in-out infinite; }
.emph-focus-pop { animation: slFocusPop 2.2s ease-in-out infinite; }
.emph-swing-3d { animation: slSwing3d 3.4s ease-in-out infinite; }
.emph-aurora-pulse { animation: slAuroraPulse 3.4s ease-in-out infinite; }
.emph-roulette { animation: slRouletteLoop 3.6s cubic-bezier(0.22, 0.78, 0.28, 1) infinite; }

@keyframes slGlossySheenSweep {
  0%, 100% { opacity: 0; transform: translateX(-140%) skewX(-24deg); }
  16% { opacity: 0.75; }
  48% { opacity: 0.75; transform: translateX(160%) skewX(-24deg); }
  54% { opacity: 0; transform: translateX(160%) skewX(-24deg); }
}
@keyframes slBreathingGlow {
  0%, 100% { filter: drop-shadow(0 0 4px rgba(56, 189, 248, 0.22)) drop-shadow(0 4px 10px rgba(15, 23, 42, 0.14)); }
  50% { filter: drop-shadow(0 0 22px rgba(56, 189, 248, 0.78)) drop-shadow(0 0 38px rgba(99, 102, 241, 0.46)); }
}
@keyframes slHandDrawnBoil {
  0%, 100% { transform: translate3d(0px, 0px, 0) rotate(0deg); }
  20% { transform: translate3d(-1.4px, 0.9px, 0) rotate(-0.55deg); }
  40% { transform: translate3d(1.3px, -1.1px, 0) rotate(0.5deg); }
  60% { transform: translate3d(-1.1px, -0.8px, 0) rotate(0.35deg); }
  80% { transform: translate3d(1.5px, 1.1px, 0) rotate(-0.45deg); }
}
@keyframes slAggressiveRumble {
  0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
  10% { transform: translate3d(-5px, -3px, 0) rotate(-2.2deg); }
  20% { transform: translate3d(5px, 3px, 0) rotate(2.4deg); }
  30% { transform: translate3d(-6px, 2px, 0) rotate(-1.8deg); }
  40% { transform: translate3d(4px, -4px, 0) rotate(2.1deg); }
  50% { transform: translate3d(-5px, 3px, 0) rotate(-2.4deg); }
  60% { transform: translate3d(6px, -2px, 0) rotate(1.9deg); }
  70% { transform: translate3d(-4px, -3px, 0) rotate(-1.6deg); }
  80% { transform: translate3d(4px, 3px, 0) rotate(1.5deg); }
  90% { transform: translate3d(-2px, 1px, 0) rotate(-0.8deg); }
}

.emph-shimmer { position: relative; animation: slShimmerGlow 2.8s ease-in-out infinite; }
.emph-shimmer::after { content: ''; position: absolute; inset: 0; border-radius: inherit; background: linear-gradient(112deg, transparent 24%, rgba(255, 255, 255, 0.72) 48%, rgba(255, 255, 255, 0.14) 58%, transparent 74%); pointer-events: none; z-index: 6; clip-path: inset(0 round 8px); animation: slGlossySheenSweep 2.8s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
.emph-breathing-glow { animation: slBreathingGlow 3s ease-in-out infinite; }
.emph-hand-drawn-boil { animation: slHandDrawnBoil 0.52s steps(1, end) infinite; }
.emph-aggressive-rumble { animation: slAggressiveRumble 0.42s linear infinite; }

/* ============================================================================
   ADVANCED CINEMA & BROADCAST SLIDE TRANSITIONS (30 Presets + Optical Shaders)
   ============================================================================ */

/* Shared optical sweep & shader helper keyframes */
@keyframes slTransPrismBeam {
  0% { opacity: 0; transform: translateX(-130%) skewX(-24deg); }
  24% { opacity: 0.96; }
  74% { opacity: 0.48; }
  100% { opacity: 0; transform: translateX(155%) skewX(-24deg); }
}
@keyframes slTransLightFlareSweep {
  0% { opacity: 0; transform: translateX(-125%) skewX(-18deg) scaleY(1.2); }
  30% { opacity: 0.92; }
  100% { opacity: 0; transform: translateX(145%) skewX(-18deg) scaleY(1); }
}
@keyframes slTransLaserEdgeLeft {
  0% { opacity: 0.95; transform: translateX(102%); }
  85% { opacity: 0.85; }
  100% { opacity: 0; transform: translateX(-12%); }
}
@keyframes slTransDiagonalBlade {
  0% { opacity: 0; transform: translateX(-135%) skewX(-28deg); }
  22% { opacity: 0.95; }
  80% { opacity: 0.75; }
  100% { opacity: 0; transform: translateX(165%) skewX(-28deg); }
}
@keyframes slTransCenterSplitFlash {
  0% { opacity: 0.92; transform: scaleX(0.04); }
  45% { opacity: 0.75; transform: scaleX(0.65); }
  100% { opacity: 0; transform: scaleX(1.35); }
}
@keyframes slTransApertureRing {
  0% { opacity: 0.92; transform: scale(0.12) rotate(0deg); }
  65% { opacity: 0.65; transform: scale(1.22) rotate(65deg); }
  100% { opacity: 0; transform: scale(1.65) rotate(110deg); }
}
@keyframes slTransFilmBurnOverlay {
  0% { opacity: 0.95; transform: scale(1.1); }
  36% { opacity: 0.72; transform: scale(1.03); }
  100% { opacity: 0; transform: scale(1); }
}
@keyframes slTransVenetianLouvers {
  0% { opacity: 0.94; transform: scaleX(1.04); background-position: 0 0; }
  55% { opacity: 0.52; transform: scaleX(1.01); background-position: 42px 0; }
  100% { opacity: 0; transform: scaleX(1); background-position: 84px 0; }
}
@keyframes slTransPageGloss {
  0% { opacity: 0.85; transform: translateX(-45%) skewX(-8deg); }
  55% { opacity: 0.55; transform: translateX(35%) skewX(-4deg); }
  100% { opacity: 0; transform: translateX(135%) skewX(0deg); }
}
@keyframes slTransSpeedStreaks {
  0% { opacity: 0.9; transform: translateX(40%) scaleX(1.4); }
  60% { opacity: 0.45; transform: translateX(-20%) scaleX(1.1); }
  100% { opacity: 0; transform: translateX(-110%) scaleX(1); }
}
@keyframes slTransWarpTunnel {
  0% { opacity: 0.88; transform: scale(0.65); }
  60% { opacity: 0.45; transform: scale(1.25); }
  100% { opacity: 0; transform: scale(1.75); }
}
@keyframes slTransVortexHalo {
  0% { opacity: 0.9; transform: scale(0.35) rotate(-140deg); }
  65% { opacity: 0.55; transform: scale(1.25) rotate(25deg); }
  100% { opacity: 0; transform: scale(1.65) rotate(80deg); }
}

/* 1. Original Signature: Prisma Waktu */
@keyframes slTransPrismFold {
  0% {
    opacity: 0.06;
    clip-path: polygon(45% 0%, 55% 0%, 55% 100%, 45% 100%);
    transform: perspective(1600px) rotateY(-24deg) rotateX(6deg) scale(1.12);
    filter: brightness(1.52) contrast(1.18) saturate(1.72) blur(8px);
  }
  36% {
    opacity: 0.96;
    clip-path: polygon(12% 0%, 96% 0%, 88% 100%, 4% 100%);
    transform: perspective(1600px) rotateY(-7deg) rotateX(2deg) scale(1.032);
    filter: brightness(1.22) contrast(1.08) saturate(1.32) blur(1.5px);
  }
  74% {
    opacity: 1;
    clip-path: polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%);
    transform: perspective(1600px) rotateY(1.8deg) rotateX(-0.6deg) scale(1.006);
    filter: brightness(1.05) saturate(1.06) blur(0px);
  }
  100% {
    opacity: 1;
    clip-path: none;
    transform: none;
    filter: none;
  }
}

/* 2. Halus & Sinematik */
@keyframes slTransFade {
  0% {
    opacity: 0;
    transform: scale(1.022);
    filter: blur(5px) brightness(1.14) saturate(1.1);
  }
  58% {
    opacity: 0.96;
    transform: scale(0.998);
    filter: blur(0px) brightness(1.02);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slTransBlurMorph {
  0% {
    opacity: 0;
    transform: perspective(1500px) translate3d(0, 0, -90px) scale(1.1);
    filter: blur(22px) brightness(1.26) saturate(1.38) contrast(0.92);
  }
  48% {
    opacity: 0.92;
    transform: perspective(1500px) translate3d(0, 0, 12px) scale(0.992);
    filter: blur(3px) brightness(1.07) saturate(1.12);
  }
  78% {
    opacity: 1;
    transform: scale(1.005);
    filter: blur(0px);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slTransCrossGlow {
  0% {
    opacity: 0;
    transform: perspective(1500px) scale(1.06);
    filter: brightness(2.05) saturate(1.65) contrast(1.1) blur(11px);
  }
  42% {
    opacity: 0.96;
    transform: perspective(1500px) scale(1.012);
    filter: brightness(1.28) saturate(1.25) blur(1.5px);
  }
  76% {
    opacity: 1;
    transform: scale(0.998);
    filter: brightness(1.05) blur(0px);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slTransSoftDrift {
  0% {
    opacity: 0;
    transform: perspective(1500px) translate3d(72px, 24px, -60px) rotateY(-8deg) rotateX(3deg) scale(0.95);
    filter: blur(9px) brightness(1.14);
  }
  62% {
    opacity: 1;
    transform: perspective(1500px) translate3d(-6px, -2px, 8px) rotateY(1.2deg) scale(1.006);
    filter: blur(0px) brightness(1.03);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slTransCinemaIris {
  0% {
    opacity: 0.1;
    clip-path: circle(0% at 50% 50%);
    transform: perspective(1500px) scale(1.16) rotateZ(-2.5deg);
    filter: brightness(1.42) saturate(1.3) blur(6px);
  }
  58% {
    opacity: 1;
    clip-path: circle(76% at 50% 50%);
    transform: perspective(1500px) scale(0.994) rotateZ(0.4deg);
    filter: brightness(1.05) blur(0px);
  }
  100% {
    opacity: 1;
    clip-path: none;
    transform: none;
    filter: none;
  }
}

@keyframes slTransFilmFlash {
  0% {
    opacity: 0;
    transform: scale(1.08);
    filter: brightness(2.8) contrast(0.78) saturate(1.6) blur(7px);
  }
  28% {
    opacity: 1;
    transform: scale(1.02);
    filter: brightness(1.85) contrast(1.08) saturate(1.35) blur(1px);
  }
  68% {
    opacity: 1;
    transform: scale(0.997);
    filter: brightness(1.1) blur(0px);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slTransHorizonMist {
  0% {
    opacity: 0;
    clip-path: inset(34% 0 34% 0);
    transform: perspective(1500px) scale(1.09) rotateX(6deg);
    filter: blur(16px) brightness(1.35) saturate(1.25);
  }
  55% {
    opacity: 0.96;
    clip-path: inset(0 0 0 0);
    transform: perspective(1500px) scale(1.01) rotateX(-1deg);
    filter: blur(1.5px) brightness(1.08);
  }
  100% {
    opacity: 1;
    clip-path: none;
    transform: none;
    filter: none;
  }
}

@keyframes slTransDepthFocus {
  0% {
    opacity: 0;
    transform: perspective(1500px) translate3d(0, 18px, -280px) rotateX(8deg) scale(0.84);
    filter: blur(18px) brightness(1.22) contrast(0.92);
  }
  58% {
    opacity: 1;
    transform: perspective(1500px) translate3d(0, -3px, 16px) rotateX(-1.4deg) scale(1.015);
    filter: blur(0px) brightness(1.04);
  }
  84% {
    transform: scale(0.996);
    filter: none;
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

/* 3. Dinamis & Reveal */
@keyframes slTransPushLeft {
  0% {
    opacity: 0.25;
    transform: perspective(1500px) translate3d(260px, 0, -60px) rotateY(-14deg) skewX(-5deg) scale(0.94);
    filter: blur(9px) brightness(0.92);
  }
  62% {
    opacity: 1;
    transform: perspective(1500px) translate3d(-12px, 0, 8px) rotateY(1.8deg) skewX(1deg) scale(1.008);
    filter: blur(0px) brightness(1.03);
  }
  86% {
    transform: translate3d(3px, 0, 0);
    filter: none;
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slTransPushRight {
  0% {
    opacity: 0.25;
    transform: perspective(1500px) translate3d(-260px, 0, -60px) rotateY(14deg) skewX(5deg) scale(0.94);
    filter: blur(9px) brightness(0.92);
  }
  62% {
    opacity: 1;
    transform: perspective(1500px) translate3d(12px, 0, 8px) rotateY(-1.8deg) skewX(-1deg) scale(1.008);
    filter: blur(0px) brightness(1.03);
  }
  86% {
    transform: translate3d(-3px, 0, 0);
    filter: none;
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slTransPushUp {
  0% {
    opacity: 0.25;
    transform: perspective(1500px) translate3d(0, 195px, -60px) rotateX(14deg) scale(0.94);
    filter: blur(9px) brightness(0.92);
  }
  62% {
    opacity: 1;
    transform: perspective(1500px) translate3d(0, -10px, 8px) rotateX(-1.8deg) scale(1.008);
    filter: blur(0px) brightness(1.03);
  }
  86% {
    transform: translate3d(0, 2.5px, 0);
    filter: none;
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slTransPushDown {
  0% {
    opacity: 0.25;
    transform: perspective(1500px) translate3d(0, -195px, -60px) rotateX(-14deg) scale(0.94);
    filter: blur(9px) brightness(0.92);
  }
  62% {
    opacity: 1;
    transform: perspective(1500px) translate3d(0, 10px, 8px) rotateX(1.8deg) scale(1.008);
    filter: blur(0px) brightness(1.03);
  }
  86% {
    transform: translate3d(0, -2.5px, 0);
    filter: none;
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slTransUncover {
  0% {
    opacity: 0.15;
    clip-path: inset(0 0 100% 0);
    transform: perspective(1500px) translate3d(0, -34px, -40px) rotateX(-8deg) scale(1.05);
    filter: brightness(1.26) blur(5px);
  }
  64% {
    opacity: 1;
    clip-path: inset(0 0 0 0);
    transform: translate3d(0, 3px, 0) scale(1.004);
    filter: brightness(1.04) blur(0px);
  }
  100% {
    opacity: 1;
    clip-path: none;
    transform: none;
    filter: none;
  }
}

@keyframes slTransWipeLeft {
  0% {
    opacity: 0.18;
    clip-path: inset(0 0 0 100%);
    transform: perspective(1500px) translate3d(42px, 0, 0) scale(1.04);
    filter: brightness(1.28) saturate(1.22) blur(4px);
  }
  68% {
    opacity: 1;
    clip-path: inset(0 0 0 0);
    transform: translate3d(-3px, 0, 0) scale(1.002);
    filter: brightness(1.05) blur(0px);
  }
  100% {
    opacity: 1;
    clip-path: none;
    transform: none;
    filter: none;
  }
}

@keyframes slTransWipeDiagonal {
  0% {
    opacity: 0.15;
    clip-path: polygon(0 0, 0 0, -40% 100%, -40% 100%);
    transform: perspective(1500px) translate3d(-36px, 0, 0) rotateY(8deg) scale(1.06);
    filter: brightness(1.36) saturate(1.3) blur(4px);
  }
  64% {
    opacity: 1;
    clip-path: polygon(0 0, 140% 0, 100% 100%, 0 100%);
    transform: translate3d(4px, 0, 0) rotateY(-0.8deg) scale(1.005);
    filter: brightness(1.06) blur(0px);
  }
  100% {
    opacity: 1;
    clip-path: none;
    transform: none;
    filter: none;
  }
}

@keyframes slTransCurtainSplit {
  0% {
    opacity: 0.1;
    clip-path: inset(0 50% 0 50%);
    transform: perspective(1500px) scaleX(0.9) scaleY(1.06);
    filter: brightness(1.42) saturate(1.32) blur(5px);
  }
  62% {
    opacity: 1;
    clip-path: inset(0 0 0 0);
    transform: scaleX(1.015) scaleY(0.996);
    filter: brightness(1.06) blur(0px);
  }
  100% {
    opacity: 1;
    clip-path: none;
    transform: none;
    filter: none;
  }
}

@keyframes slTransBlindsSweep {
  0% {
    opacity: 0.14;
    clip-path: inset(0 0 0 100%);
    transform: perspective(1500px) rotateY(-18deg) scaleX(1.08) skewX(-8deg);
    filter: brightness(1.26) contrast(1.12) blur(4px);
  }
  58% {
    opacity: 0.96;
    clip-path: inset(0 0 0 0);
    transform: perspective(1500px) rotateY(2.5deg) scaleX(1.008) skewX(1deg);
    filter: brightness(1.06) blur(0px);
  }
  100% {
    opacity: 1;
    clip-path: none;
    transform: none;
    filter: none;
  }
}

@keyframes slTransDiamondBloom {
  0% {
    opacity: 0.08;
    clip-path: polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%);
    transform: perspective(1500px) scale(1.18) rotateZ(7deg);
    filter: brightness(1.5) saturate(1.45) blur(5px);
  }
  64% {
    opacity: 1;
    clip-path: polygon(50% -55%, 155% 50%, 50% 155%, -55% 50%);
    transform: scale(0.995) rotateZ(-0.6deg);
    filter: brightness(1.06) blur(0px);
  }
  100% {
    opacity: 1;
    clip-path: none;
    transform: none;
    filter: none;
  }
}

@keyframes slTransWhipPan {
  0% {
    opacity: 0.15;
    transform: perspective(1400px) translate3d(340px, 0, 0) skewX(-22deg) scaleX(1.22);
    filter: blur(20px) brightness(1.28) contrast(1.14);
  }
  52% {
    opacity: 1;
    transform: perspective(1400px) translate3d(-22px, 0, 0) skewX(6deg) scaleX(0.97);
    filter: blur(2px) brightness(1.05);
  }
  78% {
    transform: translate3d(6px, 0, 0) skewX(-1.8deg) scaleX(1.006);
    filter: none;
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

/* 4. 3D & Perspektif */
@keyframes slTransZoom {
  0% {
    opacity: 0;
    transform: perspective(1500px) translate3d(0, 0, -200px) scale(0.8);
    filter: blur(12px) brightness(1.25);
  }
  62% {
    opacity: 1;
    transform: perspective(1500px) translate3d(0, 0, 14px) scale(1.018);
    filter: blur(0px) brightness(1.04);
  }
  86% {
    transform: scale(0.996);
    filter: none;
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slTransZoomThrough {
  0% {
    opacity: 0;
    transform: perspective(1500px) translate3d(0, 0, 260px) scale(1.62);
    filter: blur(16px) brightness(1.42) saturate(1.45);
  }
  58% {
    opacity: 1;
    transform: perspective(1500px) translate3d(0, 0, -14px) scale(0.978);
    filter: blur(0px) brightness(1.06);
  }
  84% {
    transform: scale(1.006);
    filter: none;
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slTransRotateZoom {
  0% {
    opacity: 0;
    transform: perspective(1500px) translate3d(0, 16px, -180px) scale(0.72) rotateZ(-14deg) rotateY(18deg);
    filter: blur(11px) brightness(1.24) saturate(1.25);
  }
  62% {
    opacity: 1;
    transform: perspective(1500px) translate3d(0, -2px, 12px) scale(1.022) rotateZ(2deg) rotateY(-2.5deg);
    filter: blur(0px) brightness(1.04);
  }
  86% {
    transform: scale(0.996) rotateZ(-0.5deg);
    filter: none;
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slTransCubeSpin {
  0% {
    opacity: 0.14;
    transform: perspective(1500px) translate3d(120px, 0, -260px) rotateY(-94deg) scale(0.84);
    filter: brightness(0.56) contrast(1.14) blur(3px);
  }
  52% {
    opacity: 0.98;
    transform: perspective(1500px) translate3d(-14px, 0, 16px) rotateY(7deg) scale(1.015);
    filter: brightness(1.12) blur(0px);
  }
  78% {
    transform: perspective(1500px) translate3d(4px, 0, 0) rotateY(-2deg) scale(0.997);
    filter: brightness(1.02);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slTransCardFlip {
  0% {
    opacity: 0.08;
    transform: perspective(1600px) translate3d(0, 0, -160px) rotateY(180deg) scale(0.82);
    filter: brightness(0.62) blur(4px);
  }
  48% {
    opacity: 0.85;
    transform: perspective(1600px) translate3d(0, 0, 20px) rotateY(14deg) scale(1.03);
    filter: brightness(1.18) blur(0px);
  }
  76% {
    opacity: 1;
    transform: perspective(1600px) rotateY(-5deg) scale(0.995);
    filter: brightness(1.03);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slTransFlipVertical {
  0% {
    opacity: 0.12;
    transform: perspective(1500px) translate3d(0, -40px, -180px) rotateX(-96deg) scale(0.86);
    filter: brightness(0.58) blur(4px);
  }
  56% {
    opacity: 1;
    transform: perspective(1500px) translate3d(0, 8px, 16px) rotateX(9deg) scale(1.018);
    filter: brightness(1.12) blur(0px);
  }
  80% {
    transform: perspective(1500px) rotateX(-2.5deg) scale(0.997);
    filter: brightness(1.02);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes slTransPageCurl {
  0% {
    opacity: 0.14;
    transform-origin: left center;
    transform: perspective(1600px) rotateY(-88deg) skewY(5deg) scale(0.94);
    filter: brightness(0.64) contrast(1.12) blur(2px);
  }
  58% {
    opacity: 1;
    transform-origin: left center;
    transform: perspective(1600px) rotateY(6deg) skewY(-0.8deg) scale(1.008);
    filter: brightness(1.1) blur(0px);
  }
  82% {
    transform-origin: left center;
    transform: perspective(1600px) rotateY(-1.6deg);
    filter: brightness(1.02);
  }
  100% {
    opacity: 1;
    transform-origin: left center;
    transform: none;
    filter: none;
  }
}

@keyframes slTransOrigamiFold {
  0% {
    opacity: 0.1;
    transform-origin: top left;
    transform: perspective(1600px) rotateX(-68deg) rotateY(52deg) rotateZ(-6deg) scale(0.8);
    filter: brightness(0.62) contrast(1.14) blur(4px);
  }
  56% {
    opacity: 0.98;
    transform-origin: top left;
    transform: perspective(1600px) rotateX(7deg) rotateY(-5deg) rotateZ(1deg) scale(1.018);
    filter: brightness(1.14) blur(0px);
  }
  80% {
    transform-origin: top left;
    transform: perspective(1600px) rotateX(-2deg) rotateY(1.5deg) scale(0.998);
    filter: brightness(1.03);
  }
  100% {
    opacity: 1;
    transform-origin: top left;
    transform: none;
    filter: none;
  }
}

@keyframes slTransDoorwayOpen {
  0% {
    opacity: 0.08;
    clip-path: inset(0 46% 0 46%);
    transform: perspective(1600px) translate3d(0, 0, -240px) rotateX(12deg) scale(0.76);
    filter: brightness(1.45) contrast(1.12) blur(6px);
  }
  56% {
    opacity: 1;
    clip-path: inset(0 0 0 0);
    transform: perspective(1600px) translate3d(0, 0, 14px) rotateX(-2deg) scale(1.018);
    filter: brightness(1.1) blur(0px);
  }
  84% {
    transform: scale(0.996);
    filter: none;
  }
  100% {
    opacity: 1;
    clip-path: none;
    transform: none;
    filter: none;
  }
}

@keyframes slTransVortexPortal {
  0% {
    opacity: 0;
    clip-path: circle(8% at 50% 50%);
    transform: perspective(1500px) scale(0.52) rotateZ(-28deg) rotateX(14deg);
    filter: blur(14px) brightness(1.48) saturate(1.65);
  }
  58% {
    opacity: 1;
    clip-path: circle(78% at 50% 50%);
    transform: perspective(1500px) scale(1.024) rotateZ(2.8deg) rotateX(-2deg);
    filter: blur(0px) brightness(1.1) saturate(1.16);
  }
  84% {
    transform: scale(0.996) rotateZ(-0.6deg);
    filter: none;
  }
  100% {
    opacity: 1;
    clip-path: none;
    transform: none;
    filter: none;
  }
}

/* Transition Classes & Synchronized Optical Shader Pseudo-Elements */
.trans-prism-fold {
  position: relative;
  animation: slTransPrismFold 860ms cubic-bezier(0.16, 1, 0.3, 1) both;
  will-change: transform, opacity, clip-path, filter;
}
.trans-prism-fold::after {
  content: '';
  position: absolute;
  inset: -12% -22%;
  width: 52%;
  pointer-events: none;
  z-index: 95;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(56, 189, 248, 0.34) 24%,
    rgba(255, 255, 255, 0.88) 50%,
    rgba(167, 139, 250, 0.38) 76%,
    transparent 100%
  );
  mix-blend-mode: screen;
  animation: slTransPrismBeam 840ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.trans-fade {
  animation: slTransFade 540ms cubic-bezier(0.16, 1, 0.3, 1) both;
  will-change: transform, opacity, filter;
}

.trans-blur-morph {
  position: relative;
  animation: slTransBlurMorph 680ms cubic-bezier(0.16, 1, 0.3, 1) both;
  will-change: transform, opacity, filter;
}
.trans-blur-morph::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 95;
  background: radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.42) 0%, rgba(56, 189, 248, 0.16) 45%, transparent 78%);
  mix-blend-mode: screen;
  animation: slTransFilmBurnOverlay 660ms ease-out both;
}

.trans-cross-glow {
  position: relative;
  animation: slTransCrossGlow 760ms cubic-bezier(0.16, 1, 0.3, 1) both;
  will-change: transform, opacity, filter;
}
.trans-cross-glow::after {
  content: '';
  position: absolute;
  inset: -15% -25%;
  width: 58%;
  pointer-events: none;
  z-index: 95;
  background: linear-gradient(90deg, transparent 0%, rgba(254, 240, 138, 0.42) 32%, rgba(255, 255, 255, 0.92) 50%, rgba(56, 189, 248, 0.38) 70%, transparent 100%);
  mix-blend-mode: screen;
  animation: slTransLightFlareSweep 740ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.trans-soft-drift {
  position: relative;
  animation: slTransSoftDrift 700ms cubic-bezier(0.16, 1, 0.3, 1) both;
  will-change: transform, opacity, filter;
}
.trans-soft-drift::after {
  content: '';
  position: absolute;
  inset: 0;
  width: 44%;
  pointer-events: none;
  z-index: 95;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.45), transparent);
  mix-blend-mode: screen;
  animation: slTransLightFlareSweep 680ms ease-out both;
}

.trans-cinema-iris {
  position: relative;
  animation: slTransCinemaIris 760ms cubic-bezier(0.22, 1, 0.36, 1) both;
  will-change: clip-path, transform, opacity, filter;
}
.trans-cinema-iris::after {
  content: '';
  position: absolute;
  inset: -18%;
  pointer-events: none;
  z-index: 95;
  border-radius: 50%;
  background: radial-gradient(circle, transparent 42%, rgba(56, 189, 248, 0.32) 56%, rgba(255, 255, 255, 0.72) 60%, transparent 66%);
  mix-blend-mode: screen;
  animation: slTransApertureRing 740ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.trans-film-flash {
  position: relative;
  animation: slTransFilmFlash 660ms cubic-bezier(0.16, 1, 0.3, 1) both;
  will-change: transform, opacity, filter;
}
.trans-film-flash::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 95;
  background: radial-gradient(ellipse at 32% 35%, rgba(255, 255, 255, 0.95) 0%, rgba(253, 186, 116, 0.62) 45%, rgba(249, 115, 22, 0.24) 75%, transparent 100%);
  mix-blend-mode: screen;
  animation: slTransFilmBurnOverlay 640ms cubic-bezier(0.16, 1, 0.3, 1) both;
}

.trans-horizon-mist {
  position: relative;
  animation: slTransHorizonMist 760ms cubic-bezier(0.16, 1, 0.3, 1) both;
  will-change: clip-path, transform, opacity, filter;
}
.trans-horizon-mist::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 95;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.45) 0%, transparent 24%, rgba(255, 255, 255, 0.52) 50%, transparent 76%, rgba(15, 23, 42, 0.45) 100%);
  animation: slTransFilmBurnOverlay 740ms ease-out both;
}

.trans-depth-focus {
  position: relative;
  animation: slTransDepthFocus 720ms cubic-bezier(0.16, 1, 0.3, 1) both;
  will-change: transform, opacity, filter;
}
.trans-depth-focus::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 95;
  background: radial-gradient(circle at 50% 50%, transparent 45%, rgba(15, 23, 42, 0.42) 100%);
  animation: slTransFilmBurnOverlay 700ms ease-out both;
}

.trans-push-left {
  position: relative;
  animation: slTransPushLeft 620ms cubic-bezier(0.16, 1, 0.3, 1) both;
  will-change: transform, opacity, filter;
}
.trans-push-left::after {
  content: '';
  position: absolute;
  inset: 0;
  width: 28%;
  pointer-events: none;
  z-index: 95;
  background: linear-gradient(90deg, rgba(255, 255, 255, 0.52), rgba(56, 189, 248, 0.16), transparent);
  mix-blend-mode: screen;
  animation: slTransSpeedStreaks 600ms ease-out both;
}

.trans-push-right {
  position: relative;
  animation: slTransPushRight 620ms cubic-bezier(0.16, 1, 0.3, 1) both;
  will-change: transform, opacity, filter;
}
.trans-push-right::after {
  content: '';
  position: absolute;
  inset: 0;
  width: 34%;
  pointer-events: none;
  z-index: 95;
  background: linear-gradient(90deg, transparent, rgba(56, 189, 248, 0.2), rgba(255, 255, 255, 0.55), transparent);
  mix-blend-mode: screen;
  animation: slTransLightFlareSweep 600ms ease-out both;
}

.trans-push-up {
  animation: slTransPushUp 620ms cubic-bezier(0.16, 1, 0.3, 1) both;
  will-change: transform, opacity, filter;
}
.trans-push-down {
  animation: slTransPushDown 620ms cubic-bezier(0.16, 1, 0.3, 1) both;
  will-change: transform, opacity, filter;
}

.trans-uncover {
  position: relative;
  animation: slTransUncover 640ms cubic-bezier(0.22, 1, 0.36, 1) both;
  will-change: clip-path, transform, opacity, filter;
}
.trans-uncover::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 95;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.42) 0%, transparent 45%, rgba(15, 23, 42, 0.28) 100%);
  animation: slTransFilmBurnOverlay 620ms ease-out both;
}

.trans-wipe-left {
  position: relative;
  animation: slTransWipeLeft 660ms cubic-bezier(0.22, 1, 0.36, 1) both;
  will-change: clip-path, transform, opacity, filter;
}
.trans-wipe-left::after {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 14%;
  pointer-events: none;
  z-index: 95;
  background: linear-gradient(90deg, transparent 0%, rgba(56, 189, 248, 0.5) 45%, rgba(255, 255, 255, 0.92) 55%, transparent 100%);
  mix-blend-mode: screen;
  animation: slTransLaserEdgeLeft 650ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.trans-wipe-diagonal {
  position: relative;
  animation: slTransWipeDiagonal 720ms cubic-bezier(0.22, 1, 0.36, 1) both;
  will-change: clip-path, transform, opacity, filter;
}
.trans-wipe-diagonal::after {
  content: '';
  position: absolute;
  inset: -12% -25%;
  width: 36%;
  pointer-events: none;
  z-index: 95;
  background: linear-gradient(90deg, transparent 0%, rgba(14, 165, 233, 0.45) 35%, rgba(255, 255, 255, 0.95) 52%, rgba(99, 102, 241, 0.42) 72%, transparent 100%);
  mix-blend-mode: screen;
  animation: slTransDiagonalBlade 710ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.trans-curtain-split {
  position: relative;
  animation: slTransCurtainSplit 700ms cubic-bezier(0.22, 1, 0.36, 1) both;
  will-change: clip-path, transform, opacity, filter;
}
.trans-curtain-split::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 95;
  background: linear-gradient(90deg, transparent 0%, rgba(56, 189, 248, 0.34) 44%, rgba(255, 255, 255, 0.88) 50%, rgba(56, 189, 248, 0.34) 56%, transparent 100%);
  mix-blend-mode: screen;
  animation: slTransCenterSplitFlash 680ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.trans-blinds-sweep {
  position: relative;
  animation: slTransBlindsSweep 740ms cubic-bezier(0.22, 1, 0.36, 1) both;
  will-change: clip-path, transform, opacity, filter;
}
.trans-blinds-sweep::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 95;
  background: repeating-linear-gradient(
    90deg,
    rgba(15, 23, 42, 0.52) 0px,
    rgba(255, 255, 255, 0.36) 8px,
    transparent 20px,
    transparent 68px
  );
  animation: slTransVenetianLouvers 730ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.trans-diamond-bloom {
  position: relative;
  animation: slTransDiamondBloom 760ms cubic-bezier(0.22, 1, 0.36, 1) both;
  will-change: clip-path, transform, opacity, filter;
}
.trans-diamond-bloom::after {
  content: '';
  position: absolute;
  inset: -15%;
  pointer-events: none;
  z-index: 95;
  background: conic-gradient(from 45deg, transparent 0deg, rgba(255, 255, 255, 0.65) 20deg, transparent 45deg, rgba(56, 189, 248, 0.45) 110deg, transparent 135deg, rgba(255, 255, 255, 0.65) 200deg, transparent 225deg, rgba(129, 140, 248, 0.45) 290deg, transparent 360deg);
  mix-blend-mode: screen;
  animation: slTransApertureRing 740ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.trans-whip-pan {
  position: relative;
  animation: slTransWhipPan 580ms cubic-bezier(0.16, 1, 0.3, 1) both;
  will-change: transform, opacity, filter;
}
.trans-whip-pan::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 95;
  background: repeating-linear-gradient(
    0deg,
    transparent 0px,
    transparent 26px,
    rgba(255, 255, 255, 0.28) 28px,
    transparent 34px
  );
  mix-blend-mode: screen;
  animation: slTransSpeedStreaks 560ms cubic-bezier(0.16, 1, 0.3, 1) both;
}

.trans-zoom {
  position: relative;
  animation: slTransZoom 600ms cubic-bezier(0.16, 1, 0.3, 1) both;
  will-change: transform, opacity, filter;
}
.trans-zoom::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 95;
  background: radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.42) 0%, transparent 62%);
  mix-blend-mode: screen;
  animation: slTransWarpTunnel 590ms ease-out both;
}

.trans-zoom-through {
  position: relative;
  animation: slTransZoomThrough 700ms cubic-bezier(0.16, 1, 0.3, 1) both;
  will-change: transform, opacity, filter;
}
.trans-zoom-through::after {
  content: '';
  position: absolute;
  inset: -12%;
  pointer-events: none;
  z-index: 95;
  background: radial-gradient(circle at 50% 50%, transparent 28%, rgba(56, 189, 248, 0.38) 54%, rgba(255, 255, 255, 0.72) 66%, transparent 86%);
  mix-blend-mode: screen;
  animation: slTransWarpTunnel 690ms cubic-bezier(0.16, 1, 0.3, 1) both;
}

.trans-rotate-zoom {
  position: relative;
  animation: slTransRotateZoom 700ms cubic-bezier(0.16, 1, 0.3, 1) both;
  will-change: transform, opacity, filter;
}
.trans-rotate-zoom::after {
  content: '';
  position: absolute;
  inset: -10% -20%;
  width: 48%;
  pointer-events: none;
  z-index: 95;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.56), transparent);
  mix-blend-mode: screen;
  animation: slTransLightFlareSweep 680ms ease-out both;
}

.trans-cube-spin {
  position: relative;
  animation: slTransCubeSpin 820ms cubic-bezier(0.22, 1, 0.36, 1) both;
  will-change: transform, opacity, filter;
}
.trans-cube-spin::after {
  content: '';
  position: absolute;
  inset: 0;
  width: 42%;
  pointer-events: none;
  z-index: 95;
  background: linear-gradient(90deg, rgba(15, 23, 42, 0.32) 0%, rgba(255, 255, 255, 0.65) 48%, transparent 100%);
  mix-blend-mode: overlay;
  animation: slTransPageGloss 800ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.trans-card-flip {
  position: relative;
  animation: slTransCardFlip 840ms cubic-bezier(0.22, 1, 0.36, 1) both;
  will-change: transform, opacity, filter;
}
.trans-card-flip::after {
  content: '';
  position: absolute;
  inset: -8% -18%;
  width: 46%;
  pointer-events: none;
  z-index: 95;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.78), rgba(56, 189, 248, 0.25), transparent);
  mix-blend-mode: screen;
  animation: slTransLightFlareSweep 820ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.trans-flip-vertical {
  position: relative;
  animation: slTransFlipVertical 780ms cubic-bezier(0.22, 1, 0.36, 1) both;
  will-change: transform, opacity, filter;
}
.trans-flip-vertical::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 95;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.58) 0%, transparent 48%, rgba(15, 23, 42, 0.35) 100%);
  animation: slTransFilmBurnOverlay 760ms ease-out both;
}

.trans-page-curl {
  position: relative;
  animation: slTransPageCurl 820ms cubic-bezier(0.16, 1, 0.3, 1) both;
  will-change: transform, opacity, filter;
}
.trans-page-curl::after {
  content: '';
  position: absolute;
  inset: 0;
  width: 56%;
  pointer-events: none;
  z-index: 95;
  background: linear-gradient(90deg, rgba(15, 23, 42, 0.38) 0%, rgba(255, 255, 255, 0.74) 38%, rgba(15, 23, 42, 0.14) 72%, transparent 100%);
  animation: slTransPageGloss 800ms cubic-bezier(0.16, 1, 0.3, 1) both;
}

.trans-origami-fold {
  position: relative;
  animation: slTransOrigamiFold 840ms cubic-bezier(0.16, 1, 0.3, 1) both;
  will-change: transform, opacity, filter;
}
.trans-origami-fold::after {
  content: '';
  position: absolute;
  inset: -12% -20%;
  width: 48%;
  pointer-events: none;
  z-index: 95;
  background: linear-gradient(125deg, rgba(15, 23, 42, 0.3) 0%, rgba(255, 255, 255, 0.72) 48%, transparent 100%);
  mix-blend-mode: overlay;
  animation: slTransDiagonalBlade 820ms cubic-bezier(0.16, 1, 0.3, 1) both;
}

.trans-doorway-open {
  position: relative;
  animation: slTransDoorwayOpen 800ms cubic-bezier(0.22, 1, 0.36, 1) both;
  will-change: clip-path, transform, opacity, filter;
}
.trans-doorway-open::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 95;
  background: radial-gradient(ellipse at 50% 50%, rgba(255, 255, 255, 0.85) 0%, rgba(56, 189, 248, 0.32) 42%, transparent 74%);
  mix-blend-mode: screen;
  animation: slTransCenterSplitFlash 780ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.trans-vortex-portal {
  position: relative;
  animation: slTransVortexPortal 820ms cubic-bezier(0.16, 1, 0.3, 1) both;
  will-change: clip-path, transform, opacity, filter;
}
.trans-vortex-portal::after {
  content: '';
  position: absolute;
  inset: -18%;
  pointer-events: none;
  z-index: 95;
  border-radius: 50%;
  background: conic-gradient(from 0deg, rgba(56, 189, 248, 0.45), rgba(255, 255, 255, 0.8), rgba(139, 92, 246, 0.45), transparent 55%, rgba(56, 189, 248, 0.45));
  mix-blend-mode: screen;
  animation: slTransVortexHalo 800ms cubic-bezier(0.16, 1, 0.3, 1) both;
}

/* --- New Cinema, Storytelling, Camera & Visual Trick Slide Transitions --- */
@keyframes slTransMorph {
  0% { opacity: 0; transform: perspective(1300px) scale(0.92) translate3d(0, 14px, -40px); filter: blur(8px) brightness(1.08) saturate(1.12); }
  54% { opacity: 1; transform: perspective(1300px) scale(1.015) translate3d(0, -2px, 8px); filter: blur(0px) brightness(1.02); }
  100% { opacity: 1; transform: none; filter: none; }
}
@keyframes slTransParallaxSlide {
  0% { opacity: 0.15; transform: perspective(1400px) translate3d(18%, 0, -95px) rotateY(-10deg) scale(0.92); filter: blur(6px) brightness(0.94); }
  60% { opacity: 1; transform: perspective(1400px) translate3d(-1.5%, 0, 14px) rotateY(1.4deg) scale(1.012); filter: blur(0px) brightness(1.03); }
  100% { opacity: 1; transform: none; filter: none; }
}
@keyframes slTransDirectionalBlur {
  0% { opacity: 0; transform: translate3d(6%, 0, 0) scaleX(1.09); filter: blur(18px) brightness(1.16) contrast(1.06); }
  52% { opacity: 0.96; transform: translate3d(-0.6%, 0, 0) scaleX(0.995); filter: blur(2.5px) brightness(1.04); }
  100% { opacity: 1; transform: none; filter: none; }
}
@keyframes slTransMatchCut {
  0% { opacity: 0.1; transform: perspective(1200px) scale(1.22) rotateZ(-14deg); filter: blur(10px) brightness(1.28) saturate(1.25); }
  48% { opacity: 1; transform: perspective(1200px) scale(0.985) rotateZ(2deg); filter: blur(0px) brightness(1.06); }
  100% { opacity: 1; transform: none; filter: none; }
}
@keyframes slTransMatchRing {
  0% { opacity: 0; transform: scale(0.35) rotate(-45deg); }
  36% { opacity: 0.85; transform: scale(1.02) rotate(0deg); }
  100% { opacity: 0; transform: scale(1.55) rotate(28deg); }
}
@keyframes slTransMatchAction {
  0% { opacity: 0.15; transform: translate3d(100%, 0, 0) skewX(-6deg); filter: blur(7px) brightness(1.1); }
  62% { opacity: 1; transform: translate3d(-1.5%, 0, 0) skewX(1deg); filter: blur(0px); }
  100% { opacity: 1; transform: none; filter: none; }
}
@keyframes slTransJCut {
  0% { opacity: 0; transform: scale(1.03); filter: brightness(0.9) blur(3px); }
  32% { opacity: 0.28; transform: scale(1.015); filter: brightness(0.96) blur(1.5px); }
  72% { opacity: 0.96; transform: scale(1.003); filter: brightness(1.02); }
  100% { opacity: 1; transform: none; filter: none; }
}
@keyframes slTransLCut {
  0% { opacity: 0.12; transform: scale(0.985); filter: brightness(1.06) blur(2px); }
  42% { opacity: 1; transform: scale(1.004); filter: brightness(1.02); }
  100% { opacity: 1; transform: none; filter: none; }
}
@keyframes slTransSpeedRamp {
  0% { opacity: 0; transform: perspective(1200px) translate3d(42%, 0, -40px) skewX(-18deg) scaleX(1.24); filter: blur(18px) brightness(1.32) saturate(1.35); }
  22% { opacity: 0.95; transform: perspective(1200px) translate3d(8%, 0, 0) skewX(-9deg) scaleX(1.1); filter: blur(9px) brightness(1.14); }
  58% { opacity: 1; transform: perspective(1200px) translate3d(-1.2%, 0, 8px) skewX(1.8deg) scaleX(0.99); filter: blur(0px) brightness(1.03); }
  100% { opacity: 1; transform: none; filter: none; }
}
@keyframes slTransWhipZoomBW {
  0% { opacity: 0; transform: scale(1.55); filter: blur(16px) brightness(0.12) contrast(1.4); }
  36% { opacity: 0.85; transform: scale(1.12); filter: blur(6px) brightness(0.55) contrast(1.2); }
  68% { opacity: 1; transform: scale(0.992); filter: blur(0px) brightness(1.06); }
  100% { opacity: 1; transform: none; filter: none; }
}
@keyframes slTransBWVeil {
  0% { opacity: 0.95; }
  38% { opacity: 0.72; }
  100% { opacity: 0; }
}
@keyframes slTransKineticTypeWipe {
  0% { opacity: 0.2; clip-path: polygon(0 0, 0 0, -16% 100%, 0 100%); transform: translate3d(-24px, 0, 0) scale(1.03); }
  66% { opacity: 1; clip-path: polygon(0 0, 118% 0, 102% 100%, 0 100%); transform: translate3d(2px, 0, 0); }
  100% { opacity: 1; clip-path: none; transform: none; }
}
@keyframes slTransKineticBarSweep {
  0% { opacity: 0.96; transform: translateX(-115%) skewX(-16deg); }
  52% { opacity: 0.98; transform: translateX(0%) skewX(-16deg); }
  100% { opacity: 0; transform: translateX(125%) skewX(-16deg); }
}
@keyframes slTransColorWash {
  0% { opacity: 0.1; clip-path: inset(0 100% 0 0); }
  55% { opacity: 1; clip-path: inset(0 0 0 0); }
  100% { opacity: 1; clip-path: none; }
}
@keyframes slTransColorWashBlock {
  0% { opacity: 1; transform: translateX(-100%); }
  45% { opacity: 1; transform: translateX(0%); }
  100% { opacity: 0; transform: translateX(105%); }
}
@keyframes slTransCanvasZoom {
  0% { opacity: 0; transform: perspective(1400px) translate3d(-14%, 10%, -220px) scale(0.56) rotateZ(-4deg); filter: blur(9px) brightness(1.1); }
  48% { opacity: 1; transform: perspective(1400px) translate3d(2%, -2%, 18px) scale(1.04) rotateZ(0.8deg); filter: blur(0px) brightness(1.03); }
  78% { transform: perspective(1400px) translate3d(-0.4%, 0.4%, 0) scale(0.994); filter: none; }
  100% { opacity: 1; transform: none; filter: none; }
}
@keyframes slTransDepthPush {
  0% { opacity: 0; transform: perspective(1200px) translate3d(0, 0, 260px) scale(1.52); filter: blur(16px) brightness(1.28); }
  56% { opacity: 1; transform: perspective(1200px) translate3d(0, 0, -12px) scale(0.975); filter: blur(0px) brightness(1.04); }
  82% { transform: scale(1.008); filter: none; }
  100% { opacity: 1; transform: none; filter: none; }
}
@keyframes slTransSpinSwirl {
  0% { opacity: 0; transform: perspective(1200px) scale(0.45) rotateZ(-220deg); filter: blur(16px) brightness(1.32) saturate(1.3); }
  58% { opacity: 1; transform: perspective(1200px) scale(1.04) rotateZ(8deg); filter: blur(0px) brightness(1.06); }
  82% { transform: scale(0.992) rotateZ(-2deg); filter: none; }
  100% { opacity: 1; transform: none; filter: none; }
}

.trans-morph { position: relative; animation: slTransMorph 720ms cubic-bezier(0.22, 1, 0.36, 1) both; will-change: transform, opacity, filter; }
.trans-morph::after { content: ''; position: absolute; inset: 0; pointer-events: none; z-index: 95; background: radial-gradient(circle at 50% 48%, rgba(255, 255, 255, 0.42), transparent 68%); mix-blend-mode: screen; animation: slTransLightFlareSweep 680ms ease-out both; }

.trans-parallax-slide { position: relative; animation: slTransParallaxSlide 760ms cubic-bezier(0.16, 1, 0.3, 1) both; will-change: transform, opacity, filter; }
.trans-parallax-slide::after { content: ''; position: absolute; inset: 0; pointer-events: none; z-index: 95; background: linear-gradient(90deg, transparent 0%, rgba(15, 23, 42, 0.22) 50%, transparent 100%); animation: slTransPrismBeam 720ms cubic-bezier(0.16, 1, 0.3, 1) both; }

.trans-directional-blur { position: relative; animation: slTransDirectionalBlur 700ms cubic-bezier(0.22, 1, 0.36, 1) both; will-change: transform, opacity, filter; }
.trans-directional-blur::after { content: ''; position: absolute; inset: 0; pointer-events: none; z-index: 95; background: linear-gradient(90deg, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.36) 50%, rgba(255, 255, 255, 0) 100%); mix-blend-mode: screen; animation: slTransPrismBeam 660ms ease-out both; }

.trans-match-cut { position: relative; animation: slTransMatchCut 640ms cubic-bezier(0.16, 1, 0.3, 1) both; will-change: transform, opacity, filter; }
.trans-match-cut::after { content: ''; position: absolute; inset: 14%; border-radius: 9999px; border: 3px solid rgba(56, 189, 248, 0.72); box-shadow: 0 0 36px rgba(56, 189, 248, 0.45); pointer-events: none; z-index: 95; animation: slTransMatchRing 620ms cubic-bezier(0.16, 1, 0.3, 1) both; }

.trans-match-action { position: relative; animation: slTransMatchAction 640ms cubic-bezier(0.16, 1, 0.3, 1) both; will-change: transform, opacity, filter; }
.trans-match-action::after { content: ''; position: absolute; top: 48%; left: 0; right: 0; height: 4px; pointer-events: none; z-index: 95; background: linear-gradient(90deg, transparent, rgba(56, 189, 248, 0.95), rgba(255, 255, 255, 0.95), transparent); box-shadow: 0 0 22px rgba(56, 189, 248, 0.65); animation: slTransPrismBeam 600ms cubic-bezier(0.16, 1, 0.3, 1) both; }

.trans-j-cut { position: relative; animation: slTransJCut 680ms cubic-bezier(0.22, 1, 0.36, 1) both; will-change: transform, opacity, filter; }
.trans-j-cut::after { content: ''; position: absolute; inset: 0; pointer-events: none; z-index: 95; background: linear-gradient(180deg, rgba(14, 165, 233, 0.14) 0%, transparent 40%, rgba(15, 23, 42, 0.18) 100%); animation: slTransLightFlareSweep 640ms ease-out both; }

.trans-l-cut { position: relative; animation: slTransLCut 620ms cubic-bezier(0.22, 1, 0.36, 1) both; will-change: transform, opacity, filter; }
.trans-l-cut::after { content: ''; position: absolute; inset: 0; pointer-events: none; z-index: 95; background: linear-gradient(0deg, rgba(99, 102, 241, 0.14) 0%, transparent 45%, rgba(255, 255, 255, 0.16) 100%); animation: slTransLightFlareSweep 580ms ease-out both; }

.trans-speed-ramp { position: relative; animation: slTransSpeedRamp 680ms cubic-bezier(0.08, 0.92, 0.2, 1) both; will-change: transform, opacity, filter; }
.trans-speed-ramp::after { content: ''; position: absolute; inset: 0; pointer-events: none; z-index: 95; background: linear-gradient(90deg, transparent 10%, rgba(255, 255, 255, 0.68) 46%, rgba(56, 189, 248, 0.45) 60%, transparent 90%); mix-blend-mode: screen; animation: slTransPrismBeam 540ms cubic-bezier(0.08, 0.92, 0.2, 1) both; }

.trans-whip-zoom-bw { position: relative; animation: slTransWhipZoomBW 760ms cubic-bezier(0.16, 1, 0.3, 1) both; will-change: transform, opacity, filter; }
.trans-whip-zoom-bw::after { content: ''; position: absolute; inset: 0; pointer-events: none; z-index: 95; background: radial-gradient(circle at 50% 50%, rgba(15, 23, 42, 0.92) 0%, rgba(2, 6, 23, 0.98) 100%); animation: slTransBWVeil 720ms ease-out both; }

.trans-kinetic-type-wipe { position: relative; animation: slTransKineticTypeWipe 740ms cubic-bezier(0.16, 1, 0.3, 1) both; will-change: clip-path, transform, opacity; }
.trans-kinetic-type-wipe::after { content: 'NEXT ››'; display: flex; align-items: center; justify-content: center; font-size: 120px; font-weight: 900; letter-spacing: -0.05em; color: rgba(255, 255, 255, 0.92); position: absolute; inset: -10% -20%; pointer-events: none; z-index: 95; background: linear-gradient(125deg, #0f172a 0%, #0284c7 55%, #4f46e5 100%); animation: slTransKineticBarSweep 700ms cubic-bezier(0.16, 1, 0.3, 1) both; }

.trans-color-wash { position: relative; animation: slTransColorWash 700ms cubic-bezier(0.22, 1, 0.36, 1) both; will-change: clip-path, opacity; }
.trans-color-wash::after { content: ''; position: absolute; inset: 0; pointer-events: none; z-index: 95; background: linear-gradient(120deg, var(--theme-accent, #0284c7) 0%, #0ea5e9 55%, #38bdf8 100%); animation: slTransColorWashBlock 680ms cubic-bezier(0.22, 1, 0.36, 1) both; }

.trans-canvas-zoom { position: relative; animation: slTransCanvasZoom 820ms cubic-bezier(0.16, 1, 0.3, 1) both; will-change: transform, opacity, filter; }
.trans-canvas-zoom::after { content: ''; position: absolute; inset: 0; pointer-events: none; z-index: 95; background: radial-gradient(circle at 50% 50%, transparent 45%, rgba(15, 23, 42, 0.24) 100%); animation: slTransLightFlareSweep 760ms ease-out both; }

.trans-depth-push { position: relative; animation: slTransDepthPush 720ms cubic-bezier(0.16, 1, 0.3, 1) both; will-change: transform, opacity, filter; }
.trans-depth-push::after { content: ''; position: absolute; inset: 0; pointer-events: none; z-index: 95; background: radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.65) 0%, rgba(56, 189, 248, 0.22) 45%, transparent 78%); mix-blend-mode: screen; animation: slTransLightFlareSweep 680ms ease-out both; }

.trans-spin-swirl { position: relative; animation: slTransSpinSwirl 740ms cubic-bezier(0.16, 1, 0.3, 1) both; will-change: transform, opacity, filter; }
.trans-spin-swirl::after { content: ''; position: absolute; inset: -16%; border-radius: 50%; pointer-events: none; z-index: 95; background: conic-gradient(from 0deg, rgba(255, 255, 255, 0.62), rgba(14, 165, 233, 0.38), transparent 45%, rgba(99, 102, 241, 0.35), transparent 85%); mix-blend-mode: screen; animation: slTransVortexHalo 720ms cubic-bezier(0.16, 1, 0.3, 1) both; }

/* ============================================================================
   ADVANCED ANTICIPATION-DRIVEN KINETIC EXIT ANIMATIONS (30 Presets)
   ============================================================================ */
@keyframes slExitFadeOut {
  0% { opacity: 1; transform: none; filter: none; }
  30% { opacity: 0.85; transform: perspective(1000px) translate3d(0, -3px, -8px) scale(1.012); filter: blur(1.5px) brightness(1.08); }
  100% { opacity: 0; transform: perspective(1000px) translate3d(0, 8px, -36px) scale(0.95); filter: blur(8px) brightness(1.22); }
}
@keyframes slExitFlyLeft {
  0% { opacity: 1; transform: none; filter: none; }
  22% { opacity: 1; transform: translate3d(10px, 0, 0) skewX(4deg); filter: none; }
  100% { opacity: 0; transform: perspective(1000px) translate3d(-135px, 0, -24px) skewX(-14deg) scaleX(1.1); filter: blur(10px); }
}
@keyframes slExitFlyRight {
  0% { opacity: 1; transform: none; filter: none; }
  22% { opacity: 1; transform: translate3d(-10px, 0, 0) skewX(-4deg); filter: none; }
  100% { opacity: 0; transform: perspective(1000px) translate3d(135px, 0, -24px) skewX(14deg) scaleX(1.1); filter: blur(10px); }
}
@keyframes slExitFlyTop {
  0% { opacity: 1; transform: none; filter: none; }
  22% { opacity: 1; transform: translate3d(0, 9px, 0) scaleY(0.96); }
  100% { opacity: 0; transform: perspective(1000px) translate3d(0, -110px, -24px) rotateX(-16deg) scaleY(1.14); filter: blur(10px); }
}
@keyframes slExitFlyBottom {
  0% { opacity: 1; transform: none; filter: none; }
  22% { opacity: 1; transform: translate3d(0, -9px, 0) scaleY(0.96); }
  100% { opacity: 0; transform: perspective(1000px) translate3d(0, 110px, -24px) rotateX(16deg) scaleY(1.14); filter: blur(10px); }
}
@keyframes slExitZoomOut {
  0% { opacity: 1; transform: none; filter: none; }
  26% { opacity: 1; transform: perspective(1000px) scale(1.06); filter: brightness(1.08); }
  100% { opacity: 0; transform: perspective(1000px) translate3d(0, 0, -120px) scale(0.58); filter: blur(10px); }
}
@keyframes slExitFloatOut {
  0% { opacity: 1; transform: none; filter: none; }
  30% { opacity: 0.92; transform: perspective(1000px) translate3d(0, -8px, 6px) rotateX(4deg) scale(1.015); filter: blur(1px); }
  100% { opacity: 0; transform: perspective(1000px) translate3d(0, -48px, -40px) rotateX(14deg) scale(0.9); filter: blur(9px) brightness(1.16); }
}
@keyframes slExitPopOut {
  0% { opacity: 1; transform: scale3d(1, 1, 1); filter: none; }
  28% { opacity: 1; transform: scale3d(1.14, 0.92, 1); filter: brightness(1.14); }
  52% { opacity: 0.85; transform: scale3d(0.94, 1.08, 1); }
  100% { opacity: 0; transform: scale3d(0.32, 0.32, 1); filter: blur(8px); }
}
@keyframes slExitBlurOut {
  0% { opacity: 1; transform: none; filter: none; }
  35% { opacity: 0.82; transform: scale(1.03); filter: blur(6px) brightness(1.16); }
  100% { opacity: 0; transform: perspective(1000px) translate3d(0, 0, 50px) scale(1.14); filter: blur(20px) brightness(1.36) saturate(1.4); }
}
@keyframes slExitFloatDown {
  0% { opacity: 1; transform: none; filter: none; }
  28% { opacity: 0.92; transform: translate3d(0, -4px, 0) scale(1.01); }
  100% { opacity: 0; transform: perspective(1000px) translate3d(0, 52px, -36px) rotateX(-14deg) scale(0.9); filter: blur(9px); }
}
@keyframes slExitGlideDiagonal {
  0% { opacity: 1; transform: none; filter: none; }
  24% { opacity: 1; transform: translate3d(-8px, -6px, 0) rotateZ(-2deg); }
  100% { opacity: 0; transform: perspective(1000px) translate3d(104px, 72px, -36px) rotateZ(10deg) scale(0.82); filter: blur(10px); }
}
@keyframes slExitSkewLeft {
  0% { opacity: 1; transform: none; filter: none; }
  24% { opacity: 1; transform: translate3d(10px, 0, 0) skewX(-6deg); }
  100% { opacity: 0; transform: translate3d(-130px, 0, 0) skewX(24deg) scaleX(1.14); filter: blur(11px); }
}
@keyframes slExitSkewRight {
  0% { opacity: 1; transform: none; filter: none; }
  24% { opacity: 1; transform: translate3d(-10px, 0, 0) skewX(6deg); }
  100% { opacity: 0; transform: translate3d(130px, 0, 0) skewX(-24deg) scaleX(1.14); filter: blur(11px); }
}
@keyframes slExitLightspeedOut {
  0% { opacity: 1; transform: none; filter: none; }
  20% { opacity: 1; transform: translate3d(-14px, 0, 0) skewX(8deg) scaleX(0.95); }
  100% { opacity: 0; transform: translate3d(195px, 0, 0) skewX(-36deg) scaleX(1.36); filter: blur(16px) brightness(1.42); }
}
@keyframes slExitWipeLeft {
  0% { opacity: 1; clip-path: inset(0 0 0 0); transform: none; filter: none; }
  35% { opacity: 0.92; clip-path: inset(0 28% 0 0); transform: translate3d(-6px, 0, 0); filter: brightness(1.12); }
  100% { opacity: 0; clip-path: inset(0 100% 0 0); transform: translate3d(-24px, 0, 0) scale(0.97); filter: brightness(1.3) blur(3px); }
}
@keyframes slExitWipeRight {
  0% { opacity: 1; clip-path: inset(0 0 0 0); transform: none; filter: none; }
  35% { opacity: 0.92; clip-path: inset(0 0 0 28%); transform: translate3d(6px, 0, 0); filter: brightness(1.12); }
  100% { opacity: 0; clip-path: inset(0 0 0 100%); transform: translate3d(24px, 0, 0) scale(0.97); filter: brightness(1.3) blur(3px); }
}
@keyframes slExitWipeUp {
  0% { opacity: 1; clip-path: inset(0 0 0 0); transform: none; filter: none; }
  35% { opacity: 0.92; clip-path: inset(0 0 28% 0); transform: translate3d(0, -6px, 0); filter: brightness(1.12); }
  100% { opacity: 0; clip-path: inset(0 0 100% 0); transform: translate3d(0, -24px, 0) scale(0.97); filter: brightness(1.3) blur(3px); }
}
@keyframes slExitWipeDown {
  0% { opacity: 1; clip-path: inset(0 0 0 0); transform: none; filter: none; }
  35% { opacity: 0.92; clip-path: inset(28% 0 0 0); transform: translate3d(0, 6px, 0); filter: brightness(1.12); }
  100% { opacity: 0; clip-path: inset(100% 0 0 0); transform: translate3d(0, 24px, 0) scale(0.97); filter: brightness(1.3) blur(3px); }
}
@keyframes slExitSplitH {
  0% { opacity: 1; clip-path: inset(0 0 0 0); transform: none; filter: none; }
  40% { opacity: 0.88; clip-path: inset(0 18% 0 18%); transform: scaleX(0.97); filter: brightness(1.16); }
  100% { opacity: 0; clip-path: inset(0 50% 0 50%); transform: scaleX(0.88); filter: brightness(1.38) blur(4px); }
}
@keyframes slExitSplitV {
  0% { opacity: 1; clip-path: inset(0 0 0 0); transform: none; filter: none; }
  40% { opacity: 0.88; clip-path: inset(18% 0 18% 0); transform: scaleY(0.97); filter: brightness(1.16); }
  100% { opacity: 0; clip-path: inset(50% 0 50% 0); transform: scaleY(0.88); filter: brightness(1.38) blur(4px); }
}
@keyframes slExitIrisOut {
  0% { opacity: 1; clip-path: circle(78% at 50% 50%); transform: none; filter: none; }
  42% { opacity: 0.88; clip-path: circle(44% at 50% 50%); transform: scale(1.03) rotate(2deg); filter: brightness(1.18); }
  100% { opacity: 0; clip-path: circle(0% at 50% 50%); transform: scale(1.14) rotate(8deg); filter: brightness(1.42) blur(5px); }
}
@keyframes slExitShrinkSpin {
  0% { opacity: 1; transform: none; filter: none; }
  22% { opacity: 1; transform: scale(1.06) rotate(-14deg); }
  100% { opacity: 0; transform: perspective(1000px) scale(0.22) rotateZ(260deg) rotateX(18deg); filter: blur(10px); }
}
@keyframes slExitSpiralOut {
  0% { opacity: 1; transform: none; filter: none; }
  24% { opacity: 1; transform: translate3d(-8px, 6px, 0) scale(1.05) rotateZ(-16deg); }
  100% { opacity: 0; transform: perspective(1000px) translate3d(78px, -54px, -70px) scale(0.18) rotateZ(340deg); filter: blur(11px); }
}
@keyframes slExitFlipUp {
  0% { opacity: 1; transform: none; filter: none; }
  26% { opacity: 1; transform: perspective(1100px) rotateX(-10deg) scale(1.02); filter: brightness(1.08); }
  100% { opacity: 0; transform: perspective(1100px) translate3d(0, -38px, -70px) rotateX(86deg) scale(0.86); filter: brightness(0.65) blur(5px); }
}
@keyframes slExitFlipDown {
  0% { opacity: 1; transform: none; filter: none; }
  26% { opacity: 1; transform: perspective(1100px) rotateX(10deg) scale(1.02); filter: brightness(1.08); }
  100% { opacity: 0; transform: perspective(1100px) translate3d(0, 38px, -70px) rotateX(-86deg) scale(0.86); filter: brightness(0.65) blur(5px); }
}
@keyframes slExitSwivelOut {
  0% { opacity: 1; transform: none; filter: none; }
  24% { opacity: 1; transform: perspective(1100px) rotateY(-12deg) scale(1.03); filter: brightness(1.1); }
  100% { opacity: 0; transform: perspective(1100px) rotateY(120deg) scale(0.76); filter: brightness(0.62) blur(5px); }
}
@keyframes slExitDoorClose {
  0% { opacity: 1; transform-origin: right center; transform: none; filter: none; }
  24% { opacity: 1; transform-origin: right center; transform: perspective(1200px) rotateY(-8deg); filter: brightness(1.08); }
  100% { opacity: 0; transform-origin: right center; transform: perspective(1200px) rotateY(96deg) scale(0.92); filter: brightness(0.6) blur(4px); }
}
@keyframes slExitDropOut {
  0% { opacity: 1; transform: none; filter: none; }
  26% { opacity: 1; transform: translate3d(0, -14px, 0) rotateZ(-5deg) scale(1.03); }
  100% { opacity: 0; transform: perspective(1000px) translate3d(0, 120px, -30px) rotateZ(18deg) rotateX(14deg) scale(0.88); filter: blur(9px); }
}
@keyframes slExitRollRight {
  0% { opacity: 1; transform: none; filter: none; }
  24% { opacity: 1; transform: translate3d(-12px, 0, 0) rotateZ(-8deg); }
  100% { opacity: 0; transform: translate3d(140px, 14px, 0) rotateZ(64deg) scale(0.84); filter: blur(10px); }
}
@keyframes slExitPrismDissolve {
  0% { opacity: 1; transform: none; filter: none; }
  38% {
    opacity: 0.84;
    transform: perspective(1100px) translate3d(0, -12px, 12px) rotateX(-10deg) skewX(-6deg) scale(1.045);
    filter: brightness(1.42) saturate(1.62) blur(3px) drop-shadow(0 16px 28px rgba(56, 189, 248, 0.52));
  }
  100% {
    opacity: 0;
    transform: perspective(1100px) translate3d(0, -38px, -50px) rotateX(-22deg) skewX(-16deg) scale(0.88);
    filter: brightness(1.8) saturate(1.8) blur(16px);
  }
}

.exit-fade-out { animation: slExitFadeOut calc(var(--exit-dur, 480ms) * 1.1) cubic-bezier(0.32, 0, 0.67, 0) var(--exit-delay, 0ms) forwards; will-change: transform, opacity, filter; }
.exit-fly-out-left { animation: slExitFlyLeft calc(var(--exit-dur, 480ms) * 1.1) cubic-bezier(0.32, 0, 0.67, 0) var(--exit-delay, 0ms) forwards; will-change: transform, opacity, filter; }
.exit-fly-out-right { animation: slExitFlyRight calc(var(--exit-dur, 480ms) * 1.1) cubic-bezier(0.32, 0, 0.67, 0) var(--exit-delay, 0ms) forwards; will-change: transform, opacity, filter; }
.exit-fly-out-top { animation: slExitFlyTop calc(var(--exit-dur, 480ms) * 1.1) cubic-bezier(0.32, 0, 0.67, 0) var(--exit-delay, 0ms) forwards; will-change: transform, opacity, filter; }
.exit-fly-out-bottom { animation: slExitFlyBottom calc(var(--exit-dur, 480ms) * 1.1) cubic-bezier(0.32, 0, 0.67, 0) var(--exit-delay, 0ms) forwards; will-change: transform, opacity, filter; }
.exit-zoom-out { animation: slExitZoomOut calc(var(--exit-dur, 480ms) * 1.1) cubic-bezier(0.32, 0, 0.67, 0) var(--exit-delay, 0ms) forwards; will-change: transform, opacity, filter; }
.exit-float-out { animation: slExitFloatOut calc(var(--exit-dur, 500ms) * 1.1) cubic-bezier(0.32, 0, 0.67, 0) var(--exit-delay, 0ms) forwards; will-change: transform, opacity, filter; }
.exit-pop-out { animation: slExitPopOut calc(var(--exit-dur, 500ms) * 1.1) cubic-bezier(0.32, 0, 0.67, 0) var(--exit-delay, 0ms) forwards; will-change: transform, opacity, filter; }
.exit-blur-out { animation: slExitBlurOut calc(var(--exit-dur, 520ms) * 1.1) cubic-bezier(0.32, 0, 0.67, 0) var(--exit-delay, 0ms) forwards; will-change: transform, opacity, filter; }
.exit-float-out-down { animation: slExitFloatDown calc(var(--exit-dur, 500ms) * 1.1) cubic-bezier(0.32, 0, 0.67, 0) var(--exit-delay, 0ms) forwards; will-change: transform, opacity, filter; }
.exit-glide-out-diagonal { animation: slExitGlideDiagonal calc(var(--exit-dur, 500ms) * 1.1) cubic-bezier(0.32, 0, 0.67, 0) var(--exit-delay, 0ms) forwards; will-change: transform, opacity, filter; }
.exit-skew-out-left { animation: slExitSkewLeft calc(var(--exit-dur, 480ms) * 1.1) cubic-bezier(0.32, 0, 0.67, 0) var(--exit-delay, 0ms) forwards; will-change: transform, opacity, filter; }
.exit-skew-out-right { animation: slExitSkewRight calc(var(--exit-dur, 480ms) * 1.1) cubic-bezier(0.32, 0, 0.67, 0) var(--exit-delay, 0ms) forwards; will-change: transform, opacity, filter; }
.exit-lightspeed-out { animation: slExitLightspeedOut calc(var(--exit-dur, 460ms) * 1.1) cubic-bezier(0.32, 0, 0.67, 0) var(--exit-delay, 0ms) forwards; will-change: transform, opacity, filter; }
.exit-wipe-out-left { animation: slExitWipeLeft calc(var(--exit-dur, 500ms) * 1.1) cubic-bezier(0.32, 0, 0.67, 0) var(--exit-delay, 0ms) forwards; will-change: clip-path, transform, opacity, filter; }
.exit-wipe-out-right { animation: slExitWipeRight calc(var(--exit-dur, 500ms) * 1.1) cubic-bezier(0.32, 0, 0.67, 0) var(--exit-delay, 0ms) forwards; will-change: clip-path, transform, opacity, filter; }
.exit-wipe-out-up { animation: slExitWipeUp calc(var(--exit-dur, 500ms) * 1.1) cubic-bezier(0.32, 0, 0.67, 0) var(--exit-delay, 0ms) forwards; will-change: clip-path, transform, opacity, filter; }
.exit-wipe-out-down { animation: slExitWipeDown calc(var(--exit-dur, 500ms) * 1.1) cubic-bezier(0.32, 0, 0.67, 0) var(--exit-delay, 0ms) forwards; will-change: clip-path, transform, opacity, filter; }
.exit-split-out-h { animation: slExitSplitH calc(var(--exit-dur, 500ms) * 1.1) cubic-bezier(0.32, 0, 0.67, 0) var(--exit-delay, 0ms) forwards; will-change: clip-path, transform, opacity, filter; }
.exit-split-out-v { animation: slExitSplitV calc(var(--exit-dur, 500ms) * 1.1) cubic-bezier(0.32, 0, 0.67, 0) var(--exit-delay, 0ms) forwards; will-change: clip-path, transform, opacity, filter; }
.exit-iris-out { animation: slExitIrisOut calc(var(--exit-dur, 520ms) * 1.1) cubic-bezier(0.32, 0, 0.67, 0) var(--exit-delay, 0ms) forwards; will-change: clip-path, transform, opacity, filter; }
.exit-shrink-spin-out { animation: slExitShrinkSpin calc(var(--exit-dur, 540ms) * 1.1) cubic-bezier(0.32, 0, 0.67, 0) var(--exit-delay, 0ms) forwards; will-change: transform, opacity, filter; }
.exit-spiral-out { animation: slExitSpiralOut calc(var(--exit-dur, 560ms) * 1.12) cubic-bezier(0.32, 0, 0.67, 0) var(--exit-delay, 0ms) forwards; will-change: transform, opacity, filter; }
.exit-flip-out-up { animation: slExitFlipUp calc(var(--exit-dur, 520ms) * 1.1) cubic-bezier(0.32, 0, 0.67, 0) var(--exit-delay, 0ms) forwards; will-change: transform, opacity, filter; }
.exit-flip-out-down { animation: slExitFlipDown calc(var(--exit-dur, 520ms) * 1.1) cubic-bezier(0.32, 0, 0.67, 0) var(--exit-delay, 0ms) forwards; will-change: transform, opacity, filter; }
.exit-swivel-out { animation: slExitSwivelOut calc(var(--exit-dur, 540ms) * 1.12) cubic-bezier(0.32, 0, 0.67, 0) var(--exit-delay, 0ms) forwards; will-change: transform, opacity, filter; }
.exit-door-close { animation: slExitDoorClose calc(var(--exit-dur, 560ms) * 1.12) cubic-bezier(0.32, 0, 0.67, 0) var(--exit-delay, 0ms) forwards; will-change: transform, opacity, filter; }
.exit-drop-out { animation: slExitDropOut calc(var(--exit-dur, 560ms) * 1.12) cubic-bezier(0.32, 0, 0.67, 0) var(--exit-delay, 0ms) forwards; will-change: transform, opacity, filter; }
.exit-roll-out-right { animation: slExitRollRight calc(var(--exit-dur, 540ms) * 1.12) cubic-bezier(0.32, 0, 0.67, 0) var(--exit-delay, 0ms) forwards; will-change: transform, opacity, filter; }
.exit-prism-dissolve { animation: slExitPrismDissolve calc(var(--exit-dur, 620ms) * 1.14) cubic-bezier(0.22, 1, 0.36, 1) var(--exit-delay, 0ms) forwards; will-change: transform, opacity, filter; }

@media (prefers-reduced-motion: reduce) {
  [class*="anim-"],
  [class*="exit-"],
  [class*="emph-"],
  [class*="trans-"],
  [class*="trans-"]::after,
  [class*="cc-anim-"] {
    animation: none !important;
  }
  [class*="trans-"]::after {
    opacity: 0 !important;
  }
}
`;
