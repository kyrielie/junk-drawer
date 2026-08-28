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

function initDrawer() {
  const drawer   = document.getElementById('drawer');
  const tab      = document.getElementById('pull-tab');
  const interior = document.getElementById('drawer-interior');

  if (!drawer || !tab || !interior) {
    console.error('[drawer] Expected #drawer, #pull-tab, and #drawer-interior in the DOM.');
    return;
  }

  let isOpen = false;

  let dragStart   = null;
  let dragCurrent = 0;
  let dragging    = false;

  function openDrawer(animate) {
    if (isOpen) return;
    isOpen = true;
    drawer.classList.add(animate === false ? 'drawer--open-instant' : 'drawer--open');
    drawer.setAttribute('aria-hidden', 'true');
    interior.setAttribute('aria-hidden', 'false');
    tab.setAttribute('aria-expanded', 'true');
    document.dispatchEvent(new CustomEvent('drawer:open'));
    setTimeout(function () { addRetractHandle(); }, animate === false ? 0 : 1100);
  }

  function closeDrawer() {
    if (!isOpen) return;
    isOpen = false;
    drawer.classList.remove('drawer--open', 'drawer--open-instant');
    drawer.classList.add('drawer--closing');
    drawer.setAttribute('aria-hidden', 'false');
    interior.setAttribute('aria-hidden', 'true');
    tab.setAttribute('aria-expanded', 'false');
    document.dispatchEvent(new CustomEvent('drawer:close'));
    const handleWrapper = document.getElementById('retract-handle-wrapper');
    if (handleWrapper) handleWrapper.remove();
    setTimeout(function () {
      drawer.classList.remove('drawer--closing');
      window.scrollTo({ top: 0, behavior: 'instant' });
    }, 1100);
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

  function killRetractBob(handle) { handle.style.animation = 'none'; }

  function bindRetractHandle(handle) {
    let closeDragStart   = null;
    let closeDragCurrent = 0;
    let closeDragging    = false;

    handle.addEventListener('click', function () {
      if (closeDragging) return;
      killRetractBob(handle);
      closeDrawer();
    });

    handle.addEventListener('keydown', function (e) {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        killRetractBob(handle);
        closeDrawer();
      }
    });

    handle.addEventListener('pointerdown', function (e) {
      closeDragStart   = e.clientY;
      closeDragCurrent = 0;
      closeDragging    = false;
      handle.setPointerCapture(e.pointerId);
    });

    handle.addEventListener('pointermove', function (e) {
      if (closeDragStart === null) return;
      const delta = e.clientY - closeDragStart;
      if (Math.abs(delta) > 6) closeDragging = true;
      if (!closeDragging) return;
      // The drawer rests at translateY(100vh + 80px) while open.
      // Pulling UP (negative delta) should drag it back toward 0 —
      // i.e. subtract the pull distance from the open offset, clamped
      // so it never overshoots past fully closed or back past fully open.
      const openOffset = window.innerHeight + 80;
      const pulled      = Math.max(0, -delta);
      closeDragCurrent  = pulled;
      const clamped     = Math.max(0, openOffset - pulled);
      drawer.style.transition = 'none';
      drawer.style.transform  = 'translateY(' + clamped + 'px)';
    });

    handle.addEventListener('pointerup', function () {
      if (closeDragStart === null) return;
      const didDrag  = closeDragging;
      closeDragging  = false;
      closeDragStart = null;
      drawer.style.transition = '';
      drawer.style.transform  = '';
      if (didDrag && closeDragCurrent > 80) { killRetractBob(handle); closeDrawer(); }
    });
  }

  function killBob() { tab.style.animation = 'none'; }

  tab.addEventListener('click', function () {
    if (dragging) return;
    killBob();
    openDrawer(true);
  });

  tab.addEventListener('keydown', function (e) {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      killBob();
      isOpen ? closeDrawer() : openDrawer(true);
    }
  });

  tab.addEventListener('pointerdown', function (e) {
    if (isOpen) return;
    dragStart   = e.clientY;
    dragCurrent = 0;
    dragging    = false;
    tab.setPointerCapture(e.pointerId);
  });

  tab.addEventListener('pointermove', function (e) {
    if (dragStart === null) return;
    const delta = e.clientY - dragStart;
    if (Math.abs(delta) > 6) dragging = true;
    if (!dragging) return;
    const clamped = Math.max(0, delta);
    dragCurrent = clamped;
    drawer.style.transition = 'none';
    drawer.style.transform  = 'translateY(' + clamped + 'px)';
  });

  tab.addEventListener('pointerup', function () {
    if (dragStart === null) return;
    const didDrag = dragging;
    dragging  = false;
    dragStart = null;
    drawer.style.transition = '';
    drawer.style.transform  = '';
    if (didDrag && dragCurrent > 80) { killBob(); openDrawer(true); }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initDrawer);
} else {
  initDrawer();
}
