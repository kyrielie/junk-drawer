/**
 * js/drawer.js
 *
 * DRAWER PULL MECHANIC — shared by every chapter page.
 *
 * Extracted from the inline IIFE that used to be copy-pasted into every
 * page's <body> (see CLAUDE.md → "Drawer mechanic" for the history). Every
 * chapter page now loads this one module instead of carrying its own copy.
 *
 * Requires the page to contain the standard drawer shell markup:
 *   #drawer, #pull-tab, #drawer-interior
 * (see index.html for the canonical shell — copy it exactly for new pages).
 *
 * Not currently exported/imported by other modules — it is entirely
 * self-contained and only needs the DOM to be ready, so it isn't wired
 * into the loader.js / rustle.js 'mailLoaded' sequence. It runs
 * independently of whether mail has finished loading.
 */

import { setStageProgress } from './parallax.js';

function initDrawer() {
  const drawer   = document.getElementById('drawer');
  const tab      = document.getElementById('pull-tab');
  const interior = document.getElementById('drawer-interior');
  const chrome   = document.getElementById('stage-chrome');

  if (!drawer || !tab || !interior) {
    console.error('[drawer] Expected #drawer, #pull-tab, and #drawer-interior in the DOM.');
    return;
  }

  let isOpen = false;

  function killBob(el) { el.style.animation = 'none'; }

  function syncChrome(open) {
    if (!chrome) return;
    chrome.classList.toggle('is-visible', open);
    chrome.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (open) {
      chrome.removeAttribute('inert');
    } else {
      chrome.setAttribute('inert', '');
    }
  }

  // Shared threshold-drag state machine: track pointer travel from
  // pointerdown, commit once the drag crosses `threshold` px on release,
  // spring back (transition/transform reset) otherwise. Powers both the
  // pull tab (open) and the retract handle (close) below — they only
  // differ in which direction counts as "pulling" and how far the drawer
  // should visually track the pointer, which is why those two bits are
  // passed in rather than hardcoded here.
  function bindPullDrag(handle, { canStart, getDragAmount, getOffset, threshold = 80, onCommit }) {
    let start    = null;
    let amount   = 0;
    let dragging = false;

    handle.addEventListener('pointerdown', (e) => {
      if (canStart && !canStart()) return;
      start    = e.clientY;
      amount   = 0;
      dragging = false;
      handle.setPointerCapture(e.pointerId);
    });

    handle.addEventListener('pointermove', (e) => {
      if (start === null) return;
      const delta = e.clientY - start;
      if (Math.abs(delta) > 6) dragging = true;
      if (!dragging) return;
      amount = getDragAmount(delta);
      const offset = getOffset(delta);
      drawer.style.transition = 'none';
      drawer.style.transform  = `translateY(${offset}px)`;
      const maxTravel = window.innerHeight + 80;
      setStageProgress(Math.max(0, Math.min(1, offset / maxTravel)));
    });

    handle.addEventListener('pointerup', () => {
      if (start === null) return;
      const didDrag = dragging;
      dragging = false;
      start    = null;
      drawer.style.transition = '';
      drawer.style.transform  = '';
      if (didDrag && amount > threshold) {
        onCommit();
      } else {
        setStageProgress(isOpen ? 1 : 0);
      }
    });

    return { isDragging: () => dragging };
  }

  function openDrawer(animate) {
    if (isOpen) return;
    isOpen = true;
    setStageProgress(1);
    drawer.classList.add(animate === false ? 'drawer--open-instant' : 'drawer--open');
    drawer.setAttribute('aria-hidden', 'true');
    interior.setAttribute('aria-hidden', 'false');
    interior.classList.add('is-unfolded');
    tab.setAttribute('aria-expanded', 'true');
    syncChrome(true);
    document.dispatchEvent(new CustomEvent('drawer:open'));
    setTimeout(function () { addRetractHandle(); }, animate === false ? 0 : 700);
  }

  function closeDrawer() {
    if (!isOpen) return;
    isOpen = false;
    setStageProgress(0);
    drawer.classList.remove('drawer--open', 'drawer--open-instant');
    drawer.classList.add('drawer--closing');
    drawer.setAttribute('aria-hidden', 'false');
    interior.setAttribute('aria-hidden', 'true');
    interior.classList.remove('is-unfolded');
    tab.setAttribute('aria-expanded', 'false');
    syncChrome(false);
    document.dispatchEvent(new CustomEvent('drawer:close'));
    const handleWrapper = document.getElementById('retract-handle-wrapper');
    if (handleWrapper) handleWrapper.remove();
    setTimeout(function () {
      drawer.classList.remove('drawer--closing');
      window.scrollTo({ top: 0, behavior: 'instant' });
    }, 900);
  }

  function addRetractHandle() {
    if (document.getElementById('retract-handle-wrapper')) return;

    const wrapper = document.createElement('div');
    wrapper.id = 'retract-handle-wrapper';

    const handle = document.createElement('button');
    handle.id = 'retract-handle';
    handle.innerHTML = '<span>▲ close drawer</span>';
    handle.setAttribute('aria-label', 'Pull up to close the mail drawer');
    handle.setAttribute('aria-expanded', 'true');
    handle.setAttribute('aria-controls', 'drawer-interior');

    wrapper.appendChild(handle);
    document.body.appendChild(wrapper);

    bindRetractHandle(handle);
  }

  function bindRetractHandle(handle) {
    // The drawer rests at translateY(100vh + 80px) while open. Pulling UP
    // (negative delta) should drag it back toward 0 — i.e. subtract the
    // pull distance from the open offset, clamped so it never overshoots
    // past fully closed or back past fully open.
    const handleDrag = bindPullDrag(handle, {
      getDragAmount: (delta) => Math.max(0, -delta),
      getOffset:     (delta) => Math.max(0, (window.innerHeight + 80) - Math.max(0, -delta)),
      onCommit:      () => { killBob(handle); closeDrawer(); },
    });

    handle.addEventListener('click', function () {
      if (handleDrag.isDragging()) return;
      killBob(handle);
      closeDrawer();
    });

    handle.addEventListener('keydown', function (e) {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        killBob(handle);
        closeDrawer();
      }
    });
  }

  const tabDrag = bindPullDrag(tab, {
    canStart:      () => !isOpen,
    getDragAmount: (delta) => Math.max(0, delta),
    getOffset:     (delta) => Math.max(0, delta),
    onCommit:      () => { killBob(tab); openDrawer(true); },
  });

  tab.addEventListener('click', function () {
    if (tabDrag.isDragging()) return;
    killBob(tab);
    openDrawer(true);
  });

  tab.addEventListener('keydown', function (e) {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      killBob(tab);
      isOpen ? closeDrawer() : openDrawer(true);
    }
  });

  const homeBtn = document.getElementById('chrome-home');
  if (homeBtn) {
    homeBtn.addEventListener('click', () => {
      if (isOpen) closeDrawer();
    });
  }

  // Deterministic QA / direct-open support (?open=1 or ?p=1)
  const params = new URLSearchParams(window.location.search);
  const pParam = parseFloat(params.get('p'));
  if (params.get('open') === '1' || (!Number.isNaN(pParam) && pParam >= 0.5)) {
    openDrawer(false);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initDrawer);
} else {
  initDrawer();
}
