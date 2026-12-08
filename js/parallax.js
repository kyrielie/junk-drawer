/**
 * js/parallax.js
 *
 * 2.5D Pop-Up Stage Parallax & Open-Progress Controller.
 *
 * Implements a 3-plane depth system (z-scene, z-mid, z-near) inspired by
 * multi-plane cut-paper / pop-up book staging:
 *   - Fine-pointer parallax (disabled on coarse pointers & reduced-motion)
 *   - Pure 0..1 progress hook `setStageProgress(p)` for reversible drawer/cover
 *     unfolding without fighting CSS transitions
 */

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
  new URLSearchParams(window.location.search).get('reducedMotion') === '1';

const hasFinePointer = () =>
  window.matchMedia('(pointer: fine)').matches;

let targetX = 0;
let targetY = 0;
let currentX = 0;
let currentY = 0;
let rafId = null;

function applyParallaxVars(x, y) {
  const root = document.documentElement;
  root.style.setProperty('--px', x.toFixed(4));
  root.style.setProperty('--py', y.toFixed(4));
}

function tick() {
  const ease = 0.12;
  currentX += (targetX - currentX) * ease;
  currentY += (targetY - currentY) * ease;

  applyParallaxVars(currentX, currentY);

  if (Math.abs(targetX - currentX) > 0.0008 || Math.abs(targetY - currentY) > 0.0008) {
    rafId = requestAnimationFrame(tick);
  } else {
    currentX = targetX;
    currentY = targetY;
    applyParallaxVars(currentX, currentY);
    rafId = null;
  }
}

function scheduleTick() {
  if (!rafId) {
    rafId = requestAnimationFrame(tick);
  }
}

/**
 * Set normalized open progress (0 = cover/drawer closed, 1 = fully unfolded).
 * Allows drag gestures to drive 3D pop-up cover tilt and depth smoothly.
 */
export function setStageProgress(p) {
  const clamped = Math.max(0, Math.min(1, p));
  document.documentElement.style.setProperty('--drawer-p', clamped.toFixed(4));
}

export function initParallax() {
  applyParallaxVars(0, 0);
  setStageProgress(0);

  if (prefersReducedMotion() || !hasFinePointer()) {
    return;
  }

  window.addEventListener('pointermove', (e) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    targetX = Math.max(-1, Math.min(1, nx));
    targetY = Math.max(-1, Math.min(1, ny));
    scheduleTick();
  }, { passive: true });

  window.addEventListener('pointerleave', () => {
    targetX = 0;
    targetY = 0;
    scheduleTick();
  }, { passive: true });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initParallax);
} else {
  initParallax();
}
