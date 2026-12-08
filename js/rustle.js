/**
 * rustle.js
 *
 * Handles all direct user interaction with mail pieces.
 * Initialises after 'mailLoaded' is dispatched by loader.js.
 *
 * RESPONSIBILITIES:
 *   — Hover lift & shadow
 *   — Drag & drop (free repositioning within the current container)
 *   — Rustle sounds on pickup and during movement
 *   — Pile z-index management (click-to-top, liftable hints)
 *   — Envelope flap open/close
 *   — Postcard flip
 *   — Pull-tab reveal mechanic
 *   — Mailer open/close
 *   — Letter overlay (modal)
 *   — "Send to drawer" — moves pieces from #drawer-interior into #desk
 *   — POSTNET barcode generation
 *
 * NOTE: parallax.js has been removed. setTransform() no longer reads
 * data-parallaxOffset; it composes only rotation + hover lift.
 *
 * setTransform() is internal-only (no other module imports it) — if a
 * future module needs it, re-add `export` rather than duplicating the
 * transform-compose logic elsewhere.
 */

import { playRustle } from './sound.js';

// ── TRANSFORM ENGINE ──────────────────────────────────────────────────────────
// Single source of truth for all CSS transforms on mail pieces.
// Call whenever hover state changes.

function setTransform(el) {
  if (el.dataset.zoomed === 'true') {
    const tx = parseFloat(el.dataset.zoomTx)    || 0;
    const ty = parseFloat(el.dataset.zoomTy)    || 0;
    const s  = parseFloat(el.dataset.zoomScale) || 1;
    el.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
    return;
  }
  const rot    = parseFloat(el.dataset.rot || '0');
  const liftPx = el.dataset.hover === 'true' ? -4 : 0;
  el.style.transform = `rotate(${rot}deg) translateY(${liftPx}px)`;
}

// ── PILE Z-INDEX MANAGEMENT ───────────────────────────────────────────────────

const LIFT_LIMIT = 10;
const BASE_Z     = 999;
let   pileHighZ  = BASE_Z;

function getLiftablePieces(container) {
  const pieces = [...container.querySelectorAll('.mail-piece')];
  pieces.sort((a, b) =>
    (parseInt(b.style.zIndex, 10) || 0) - (parseInt(a.style.zIndex, 10) || 0)
  );
  return pieces.slice(0, LIFT_LIMIT);
}

function refreshLiftable(container) {
  container.querySelectorAll('.mail-piece')
    .forEach(p => p.classList.remove('is-liftable'));
  getLiftablePieces(container)
    .forEach(p => p.classList.add('is-liftable'));
}

function liftPiece(piece, container) {
  pileHighZ++;
  piece.classList.add('is-lifting');
  piece.style.zIndex  = String(pileHighZ);
  piece.dataset.baseZ = String(pileHighZ);
  setTimeout(() => piece.classList.remove('is-lifting'), 300);
  refreshLiftable(container);
}

// ── HOVER ─────────────────────────────────────────────────────────────────────

const SHADOW_HOVER =
  '5px 8px 16px rgba(80,55,30,0.45), 2px 3px 6px rgba(80,55,30,0.25), inset 0 0 0 1px rgba(255,255,255,0.50)';
const SHADOW_REST =
  '3px 5px 8px rgba(80,55,30,0.35), 1px 2px 3px rgba(80,55,30,0.20), inset 0 0 0 1px rgba(255,255,255,0.40)';

// A handful of pieces need a heavier/lighter shadow than every other piece
// (matching their paper weight/color — see css/main.css § PIECE-SPECIFIC ID
// OVERRIDES for the same values previously declared with !important, which
// is what made their hover state a no-op: JS below sets box-shadow as a
// plain inline style, which loses to an !important external rule but wins
// over a plain one, so !important silently blocked both the rest AND hover
// inline writes once a piece had been hovered once. Looking the piece's own
// pair up here means both states are correct without needing !important.
const PIECE_SHADOW = {
  'circular-grocery-01': {
    rest:  '2px 3px 6px rgba(80,55,30,0.22), 1px 1px 2px rgba(80,55,30,0.12)',
    hover: '4px 6px 12px rgba(80,55,30,0.32), 2px 2px 4px rgba(80,55,30,0.18)',
  },
  'card-wedding-01': {
    rest:  '3px 5px 10px rgba(80,55,30,0.30), 1px 2px 4px rgba(80,55,30,0.18), inset 0 0 0 1px rgba(255,245,220,0.50)',
    hover: '6px 9px 18px rgba(80,55,30,0.42), 2px 4px 8px rgba(80,55,30,0.26), inset 0 0 0 1px rgba(255,245,220,0.60)',
  },
  'mailer-campaign-01': {
    rest:  '4px 6px 14px rgba(80,55,30,0.42), 2px 3px 6px rgba(80,55,30,0.22), inset 0 0 0 1px rgba(255,255,255,0.25)',
    hover: '7px 10px 22px rgba(80,55,30,0.54), 3px 5px 10px rgba(80,55,30,0.30), inset 0 0 0 1px rgba(255,255,255,0.35)',
  },
};

// Desk props (.is-decorative-object) use a shape-following drop-shadow
// instead of box-shadow (see css/main.css's note by the same class) — a
// box-shadow's inset white "paper edge" highlight is exactly what produced
// the rectangle-around-a-circle artifact this is fixing, so these need
// their own filter-based hover/rest pair rather than reusing SHADOW_*.
const FILTER_HOVER = 'drop-shadow(5px 7px 6px rgba(80,55,30,0.50))';

function onPieceEnter(e) {
  const piece = e.currentTarget;
  piece.dataset.hover = 'true';
  if (piece.classList.contains('is-decorative-object')) {
    piece.style.filter = FILTER_HOVER;
  } else {
    piece.style.boxShadow = PIECE_SHADOW[piece.id]?.hover ?? SHADOW_HOVER;
  }
  setTransform(piece);
}

function onPieceLeave(e) {
  const piece = e.currentTarget;
  piece.dataset.hover = 'false';
  if (piece.classList.contains('is-decorative-object')) {
    // Clear the inline override and fall back to the CSS base filter
    // (.mail-piece.is-decorative-object's drop-shadow) rather than
    // duplicating that value here.
    piece.style.filter = '';
  } else {
    piece.style.boxShadow = PIECE_SHADOW[piece.id]?.rest ?? SHADOW_REST;
  }
  setTransform(piece);
}

function bindHover(piece) {
  piece.dataset.baseZ = piece.style.zIndex || '1';
  piece.addEventListener('mouseenter', onPieceEnter);
  piece.addEventListener('mouseleave', onPieceLeave);
}

// ── DRAG & DROP ───────────────────────────────────────────────────────────────
//
// Uses Pointer Events so a single code path handles mouse, touch, and stylus.
// setPointerCapture() keeps events flowing even when the pointer leaves the
// element mid-drag.
//
// Click suppression: if the pointer moved more than 6px we set
// piece._suppressClick so the subsequent 'click' event (which always fires
// after pointerup) is swallowed without reaching onPieceClick().

const TOSS_THRESHOLD = 130; // px of drag, from the zoomed/centered position, that counts as a toss

function bindDrag(piece, container) {
  // A piece gets bindDrag() called on it twice in its lifetime: once in
  // init() while it's in #drawer-interior, and again in sendToDrawer()
  // once it has landed in #desk (see that function's comment). Each call
  // creates a fresh closure over `container`, so without this teardown the
  // piece would end up carrying two independent, fully-live sets of
  // pointer handlers — the stale set still closed over the old container,
  // firing a duplicate (and un-throttled, since pointerdown uses
  // { force: true }) rustle sound on every pickup, and redundantly
  // recomputing lift/z-index state against pieces that aren't even in the
  // piece's current container anymore. Tearing down any previous set
  // before adding the new one keeps exactly one set bound at a time.
  if (piece._dragHandlers) {
    const prev = piece._dragHandlers;
    piece.removeEventListener('pointerdown',   prev.pointerdown);
    piece.removeEventListener('pointermove',   prev.pointermove);
    piece.removeEventListener('pointerup',     prev.pointerup);
    piece.removeEventListener('pointercancel', prev.pointercancel);
  }

  let startX   = null;
  let startY   = null;
  let origLeft = 0;
  let origTop  = 0;
  let maxLeft  = 0;
  let maxTop   = 0;
  let zoomOrigTx = 0;
  let zoomOrigTy = 0;
  let hasMoved = false;
  let rustleAt = 0;
  let rafId = null;
  let pendingLeft = 0;
  let pendingTop  = 0;
  let pendingZoomTx = 0;
  let pendingZoomTy = 0;

  const handlers = {};

  handlers.pointerdown = (e) => {
    // Zoom controls buttons, pull tabs, and trifolds manage their own interactions
    if (e.target.closest('.zoom-controls, .pull-tab, [data-pull-tab], [data-trifold], .menu-gatefold__cover-tap')) return;

    if (e.button !== 0 && e.pointerType === 'mouse') return;

    playRustle({ force: true });

    if (piece.classList.contains('is-zoomed')) {
      // Zoomed pieces don't reposition via left/top — drag adjusts the
      // zoom translate offset directly. No pile clamp, no lift (z-index is
      // already pinned above everything else while zoomed).
      zoomOrigTx = parseFloat(piece.dataset.zoomTx) || 0;
      zoomOrigTy = parseFloat(piece.dataset.zoomTy) || 0;
      pendingZoomTx = zoomOrigTx;
      pendingZoomTy = zoomOrigTy;
    } else {
      liftPiece(piece, container);
      // Read the piece's current layout position.
      origLeft = parseInt(piece.style.left, 10) || 0;
      origTop  = parseInt(piece.style.top,  10) || 0;
      // Precompute bounds once on pointerdown to prevent layout thrashing on pointermove
      maxLeft  = Math.max(0, container.offsetWidth  - piece.offsetWidth);
      maxTop   = Math.max(0, container.offsetHeight - piece.offsetHeight);
      pendingLeft = origLeft;
      pendingTop  = origTop;
    }

    startX   = e.clientX;
    startY   = e.clientY;
    hasMoved = false;

    piece.setPointerCapture(e.pointerId);
  };

  handlers.pointermove = (e) => {
    if (startX === null) return;

    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    if (!hasMoved && Math.hypot(dx, dy) > 6) {
      hasMoved = true;
      piece.classList.add('is-dragging');
      piece.style.cursor = 'grabbing';
    }
    if (!hasMoved) return;

    // Throttled rustle ticks during movement
    const now = Date.now();
    if (now - rustleAt > 120) {
      playRustle({ quiet: true });
      rustleAt = now;
    }

    if (piece.classList.contains('is-zoomed')) {
      pendingZoomTx = zoomOrigTx + dx;
      pendingZoomTy = zoomOrigTy + dy;
    } else {
      pendingLeft = Math.max(0, Math.min(maxLeft, origLeft + dx));
      pendingTop  = Math.max(0, Math.min(maxTop,  origTop  + dy));
    }

    if (!rafId) {
      rafId = requestAnimationFrame(() => {
        rafId = null;
        if (piece.classList.contains('is-zoomed')) {
          piece.dataset.zoomTx = String(pendingZoomTx);
          piece.dataset.zoomTy = String(pendingZoomTy);
          setTransform(piece);
        } else {
          piece.style.left = `${pendingLeft}px`;
          piece.style.top  = `${pendingTop}px`;
          if (piece.id.includes('letter-opener')) {
            checkLetterOpenerSlit(piece, container);
          }
        }
      });
    }
  };

  handlers.pointerup = () => {
    if (startX === null) return;

    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }

    const didMove = hasMoved;
    startX   = null;
    hasMoved = false;

    piece.classList.remove('is-dragging');
    piece.style.cursor = '';

    if (piece.classList.contains('is-zoomed') && didMove) {
      const liveTx   = parseFloat(piece.dataset.zoomTx) || 0;
      const liveTy   = parseFloat(piece.dataset.zoomTy) || 0;
      const distance = Math.hypot(liveTx - zoomOrigTx, liveTy - zoomOrigTy);
      piece._suppressClick = true;
      if (distance > TOSS_THRESHOLD) {
        const isDesk = piece.parentElement && piece.parentElement.id === 'desk';
        exitZoom(piece, { toss: true, returnToPile: isDesk });
      } else {
        // Snap back to centered — the existing transform transition
        // (see --transition-zoom) animates this smoothly.
        piece.dataset.zoomTx = String(zoomOrigTx);
        piece.dataset.zoomTy = String(zoomOrigTy);
        setTransform(piece);
      }
      return;
    }

    if (didMove) {
      piece._suppressClick = true;
    }
  };

  handlers.pointercancel = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    startX   = null;
    hasMoved = false;
    piece.classList.remove('is-dragging');
    piece.style.cursor = '';
  };

  piece.addEventListener('pointerdown',   handlers.pointerdown);
  piece.addEventListener('pointermove',   handlers.pointermove);
  piece.addEventListener('pointerup',     handlers.pointerup);
  piece.addEventListener('pointercancel', handlers.pointercancel);

  piece._dragHandlers = handlers;
}

// ── ENVELOPE FLAP ─────────────────────────────────────────────────────────────

function openEnvelope(envelope) {
  if (envelope.dataset.open === 'true') return;
  envelope.dataset.open = 'true';
  envelope.classList.add('is-open');
  const peek = envelope.querySelector('.letter-peek');
  if (peek && !peek._peekBound) {
    // Not {once:true} — a piece can be zoomed, flipped, flipped back, and
    // flipped again within a single zoom session, and the peek should keep
    // working as an alternate flip trigger (alongside the explicit flip
    // button) every time, not just the first.
    peek.addEventListener('click', onLetterPeekClick);
    peek._peekBound = true;
  }
}

function closeEnvelope(envelope) {
  if (envelope.dataset.open !== 'true') return;
  envelope.dataset.open = 'false';
  envelope.classList.remove('is-open');
}

function onEnvelopeClick(e) {
  const envelope = e.currentTarget.closest('.envelope');
  if (!envelope) return;
  if (e.target.closest('.letter-peek') && envelope.dataset.open === 'true') return;
  const piece = envelope.closest('.mail-piece');
  if (piece) onPieceTap(piece, e);
}

function bindEnvelope(piece) {
  const envelope = piece.querySelector('.envelope');
  if (!envelope) return;
  envelope.dataset.open = 'false';
  const front = envelope.querySelector('.envelope-front');
  if (front) {
    front.style.cursor = 'pointer';
    front.addEventListener('click', onEnvelopeClick);
  }
}

// ── POSTCARD FLIP ─────────────────────────────────────────────────────────────

function onPostcardClick(e) {
  const piece = e.currentTarget.closest('.mail-piece');
  if (piece) onPieceTap(piece, e);
}

function bindPostcard(piece) {
  const postcard = piece.querySelector('.postcard');
  if (!postcard) return;
  postcard.style.cursor = 'pointer';
  postcard.addEventListener('click', onPostcardClick);
}

// ── PULL TAB ──────────────────────────────────────────────────────────────────

function buildPullTab(el) {
  const reveal = el.querySelector('[data-pull-reveal]');
  if (!reveal) return;

  const tab = document.createElement('div');
  tab.className = 'pull-tab';
  tab.setAttribute('role', 'button');
  tab.setAttribute('tabindex', '0');
  tab.setAttribute('aria-label', 'Pull to reveal more');
  tab.innerHTML = `
    <svg class="pull-tab-svg" viewBox="0 0 80 22" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="1" y="1" width="78" height="20" rx="3"
            fill="rgba(212,184,150,0.85)" stroke="rgba(80,55,30,0.35)" stroke-width="0.75"/>
      <line x1="18" y1="11" x2="62" y2="11"
            stroke="rgba(80,55,30,0.5)" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M14,11 L10,7 L10,15 Z" fill="rgba(80,55,30,0.45)"/>
      <path d="M66,11 L70,7 L70,15 Z" fill="rgba(80,55,30,0.45)"/>
      <text x="40" y="14.5" text-anchor="middle"
            font-family="'Courier Prime', monospace" font-size="6"
            fill="rgba(80,55,30,0.65)" letter-spacing="0.12em">PULL</text>
    </svg>`;

  reveal.style.maxHeight  = '0';
  reveal.style.overflow   = 'hidden';
  reveal.style.transition = 'max-height 0.55s cubic-bezier(0.34,1.06,0.64,1)';

  let isOpen = false;
  function toggle() {
    isOpen = !isOpen;
    reveal.style.maxHeight = isOpen ? `${reveal.scrollHeight + 40}px` : '0';
    tab.classList.toggle('pull-tab--open', isOpen);
  }

  tab.style.cursor = 'pointer';
  tab.addEventListener('click', toggle);
  tab.addEventListener('keydown', e => {
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(); }
  });
  el.appendChild(tab);
}

function bindPullTabs(canvas) {
  canvas.querySelectorAll('[data-pull-tab]').forEach(buildPullTab);
}

// ── MAILER ────────────────────────────────────────────────────────────────────

function bindMailer(piece) {
  const mailer = piece.querySelector('.envelope--mailer');
  if (!mailer) return;
  const front = mailer.querySelector('.envelope-front--mailer');
  if (!front) return;
  front.style.cursor = 'pointer';
  front.addEventListener('click', onEnvelopeClick);
}

// ── LETTER PEEK ───────────────────────────────────────────────────────────────
// Alternate flip trigger once an envelope/mailer is open mid-zoom — see the
// non-{once:true} note on openEnvelope() above.

function onLetterPeekClick(e) {
  const piece = e.currentTarget.closest('.mail-piece');
  if (piece) onPieceTap(piece, e);
}

// ── SEND TO DRAWER ────────────────────────────────────────────────────────────

let drawerPileZ = 10;

function hashStr(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function sendToDrawer(pieceEl) {
  const drawerPile = document.getElementById('desk');
  const emptyLabel = document.getElementById('desk-empty');
  if (!drawerPile) return;

  const h    = hashStr(pieceEl.id || String(Math.random()));
  const newX = 40 + (h        % 300);
  const newY = 40 + ((h >> 4) % 180);
  const rot  = parseFloat(pieceEl.dataset.rot || '0');

  pieceEl.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
  pieceEl.style.opacity    = '0';
  pieceEl.style.transform  = `rotate(${rot}deg) scale(0.92) translateY(-12px)`;

  setTimeout(() => {
    pieceEl.remove();

    pieceEl.style.transition = '';
    pieceEl.style.opacity    = '';
    pieceEl.style.transform  = `rotate(${rot}deg)`;
    pieceEl.style.left       = `${newX}px`;
    pieceEl.style.top        = `${newY}px`;
    pieceEl.style.zIndex     = String(++drawerPileZ);
    pieceEl.dataset.rot      = String(rot);
    pieceEl.style.setProperty('--arrive-rot', `${rot}deg`);

    pieceEl.classList.add('is-arriving');
    drawerPile.appendChild(pieceEl);

    // Re-bind against the new container. bindHover() is naturally
    // idempotent (it (re)registers the same shared onPieceEnter/
    // onPieceLeave function references, and the DOM spec dedupes
    // identical listeners), but bindDrag() creates a fresh closure over
    // `container` on every call, so it tears down its own previous
    // listener set first — see the comment at the top of bindDrag().
    bindHover(pieceEl);
    bindDrag(pieceEl, drawerPile);

    setTimeout(() => pieceEl.classList.remove('is-arriving'), 500);
    if (emptyLabel) emptyLabel.classList.add('is-hidden');
  }, 380);
}

function sendToInterior(pieceEl) {
  const interior = document.getElementById('drawer-interior');
  const desk     = document.getElementById('desk');
  const emptyLabel = document.getElementById('desk-empty');
  if (!interior) return;

  const rot = parseFloat(pieceEl.dataset.rot || '0');

  pieceEl.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
  pieceEl.style.opacity    = '0';
  pieceEl.style.transform  = `rotate(${rot}deg) scale(0.92) translateY(-12px)`;

  setTimeout(() => {
    pieceEl.remove();

    if (desk && emptyLabel) {
      const remaining = desk.querySelectorAll('.mail-piece');
      if (remaining.length === 0) {
        emptyLabel.classList.remove('is-hidden');
      }
    }

    pieceEl.style.transition = '';
    pieceEl.style.opacity    = '';
    pieceEl.style.transform  = `rotate(${rot}deg)`;

    const h    = hashStr(pieceEl.id || String(Math.random()));
    const cW   = interior.offsetWidth  || 800;
    const cH   = interior.offsetHeight || 600;
    const newX = Math.round((cW / 2) - 150 + ((h % 100) - 50));
    const newY = Math.round((cH / 2) - 100 + (((h >> 4) % 80) - 40));

    pieceEl.style.left       = `${Math.max(20, newX)}px`;
    pieceEl.style.top        = `${Math.max(20, newY)}px`;
    pileHighZ++;
    pieceEl.style.zIndex     = String(pileHighZ);
    pieceEl.dataset.baseZ    = String(pileHighZ);
    pieceEl.dataset.rot      = String(rot);
    pieceEl.style.setProperty('--arrive-rot', `${rot}deg`);

    pieceEl.classList.add('is-arriving');
    interior.appendChild(pieceEl);

    bindHover(pieceEl);
    bindDrag(pieceEl, interior);
    refreshLiftable(interior);

    setTimeout(() => pieceEl.classList.remove('is-arriving'), 500);
  }, 380);
}

// ── ZOOM & FLIP ────────────────────────────────────────────────────────────────
//
// Replaces the old "click piece -> open a modal overlay" flow. Tapping a
// piece enlarges it in place (still inside its current container — #drawer-interior
// or #desk — just scaled via setTransform, never removed from the
// DOM). Tapping it again, or its flip button, flips to the back face for
// pieces that have one (manifest entry.flip: 'rotate' | 'rise', surfaced
// here as piece.dataset.flip by loader.js). Pieces with no back still zoom,
// just with no flip control — there's nothing to flip to.
//
// Dragging a zoomed piece is a toss: bindDrag's pointer handlers (above)
// detect el.classList.contains('is-zoomed') and adjust the zoom offset
// directly rather than pile position; release far enough from center and
// exitZoom({toss:true}) sends it to the drawer via sendToDrawer(), release
// close and it springs back to centered.

let zoomBackdrop = null;
let zoomedPiece  = null;

function buildZoomBackdrop() {
  zoomBackdrop = document.createElement('div');
  zoomBackdrop.id = 'zoom-backdrop';
  zoomBackdrop.setAttribute('aria-hidden', 'true');
  zoomBackdrop.addEventListener('click', () => {
    if (zoomedPiece) exitZoom(zoomedPiece);
  });
  document.body.appendChild(zoomBackdrop);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && zoomedPiece) exitZoom(zoomedPiece);
  });
}

function computeZoomMetrics(piece, container) {
  const targetW = Math.min(piece.offsetWidth * 1.7, container.offsetWidth * 0.82, 640);
  const scale   = targetW / piece.offsetWidth;
  const tx = (container.offsetWidth  / 2) - (piece.offsetLeft + piece.offsetWidth  / 2);
  const ty = (container.offsetHeight / 2) - (piece.offsetTop  + piece.offsetHeight / 2);
  return { tx, ty, scale };
}

function buildZoomControls(piece) {
  const controls = document.createElement('div');
  controls.className = 'zoom-controls';

  if (piece.dataset.flip) {
    const flipBtn = document.createElement('button');
    flipBtn.type = 'button';
    flipBtn.className = 'zoom-flip-btn';
    flipBtn.setAttribute('aria-label', 'Flip to see the back');
    flipBtn.setAttribute('aria-pressed', 'false');
    flipBtn.textContent = '⟲ Flip';
    flipBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFlip(piece);
    });
    controls.appendChild(flipBtn);
  }

  const isDesk = piece.parentElement && piece.parentElement.id === 'desk';
  const actionBtn = document.createElement('button');
  actionBtn.type = 'button';
  actionBtn.className = isDesk ? 'zoom-return-btn' : 'zoom-send-btn';
  actionBtn.setAttribute('aria-label', isDesk ? 'Return this piece to the drawer pile' : 'Send this piece to the drawer');
  actionBtn.textContent = isDesk ? '↑ Return to drawer' : '↓ Send to drawer';
  actionBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    exitZoom(piece, { toss: true, returnToPile: isDesk });
  });
  controls.appendChild(actionBtn);

  return controls;
}

function enterZoom(piece) {
  if (piece.classList.contains('is-zoomed')) return;
  if (zoomedPiece && zoomedPiece !== piece) exitZoom(zoomedPiece);
  if (!zoomBackdrop) buildZoomBackdrop();

  const container = piece.parentElement;
  const { tx, ty, scale } = computeZoomMetrics(piece, container);

  piece.dataset.zoomed    = 'true';
  piece.dataset.zoomTx    = String(tx);
  piece.dataset.zoomTy    = String(ty);
  piece.dataset.zoomScale = String(scale);
  piece.classList.add('is-zoomed');
  piece.style.zIndex = '9500';
  setTransform(piece);

  if (container && container.id === 'desk') {
    const drawer = document.getElementById('drawer');
    if (drawer) drawer.classList.add('drawer--zoomed-child');
  }

  if (piece.dataset.flip === 'rise') {
    const envelope = piece.querySelector('.envelope, .envelope--mailer');
    if (envelope) openEnvelope(envelope);
  }

  piece.appendChild(buildZoomControls(piece));

  zoomBackdrop.classList.add('is-visible');
  zoomedPiece = piece;
  piece.setAttribute('aria-expanded', 'true');
  piece.querySelector('.zoom-controls button')?.focus();
}

function exitZoom(piece, { toss = false, returnToPile = false } = {}) {
  if (!piece.classList.contains('is-zoomed')) return;

  const drawer = document.getElementById('drawer');
  if (drawer) drawer.classList.remove('drawer--zoomed-child');

  piece.querySelector('.zoom-controls')?.remove();
  // Only remove is-flipped synchronously here — is-zoomed is removed below,
  // deferred until the rotor's own rotate-back transition finishes. Removing
  // both in the same tick strips the perspective/preserve-3d context (which
  // lives on rules scoped to .is-zoomed) before the 0.6s transition can
  // play, so the piece would snap flat instantly instead of turning over.
  piece.classList.remove('is-flipped');
  piece.removeAttribute('aria-expanded');
  delete piece.dataset.zoomed;
  delete piece.dataset.zoomTx;
  delete piece.dataset.zoomTy;
  delete piece.dataset.zoomScale;

  if (piece.dataset.flip === 'rise') {
    const envelope = piece.querySelector('.envelope, .envelope--mailer');
    if (envelope) closeEnvelope(envelope);
  }

  setTransform(piece);
  if (zoomBackdrop) zoomBackdrop.classList.remove('is-visible');
  if (zoomedPiece === piece) zoomedPiece = null;

  const rotor = piece.querySelector(
    '.postcard, .cd-sleeve, .valpak, .ad-postcard, .greeting-card-seasonal'
  ) || piece;
  let done = false;
  const finishClose = (ev) => {
    if (ev && ev.target !== rotor) return; // ignore bubbled child transitions
    if (done) return;
    done = true;
    piece.classList.remove('is-zoomed');
    rotor.removeEventListener('transitionend', finishClose);
  };
  rotor.addEventListener('transitionend', finishClose);
  setTimeout(finishClose, 650); // fallback, matches the 0.6s flip duration; covers prefers-reduced-motion (no transition fires)

  if (toss) {
    if (returnToPile) {
      sendToInterior(piece);
    } else {
      sendToDrawer(piece);
    }
  } else {
    piece.style.zIndex = piece.dataset.baseZ || '';
  }
}

function toggleFlip(piece) {
  if (!piece.dataset.flip) return;
  const flipped = piece.classList.toggle('is-flipped');
  const flipBtn = piece.querySelector('.zoom-flip-btn');
  if (flipBtn) flipBtn.setAttribute('aria-pressed', flipped ? 'true' : 'false');
}

// Shared tap-routing for every click entry point below: not zoomed -> zoom
// in; zoomed and flippable -> flip. (Closing/tossing happens via the
// backdrop, Escape, or the explicit zoom-controls buttons, not via tap.)
function onPieceTap(piece, e) {
  if (piece._suppressClick) {
    piece._suppressClick = false;
    return;
  }
  if (piece.classList.contains('is-zoomed')) {
    toggleFlip(piece);
    recordDiscovery(piece, 'flipped');
    return;
  }
  recordDiscovery(piece, 'inspected');
  enterZoom(piece);
}



// ── PIECE CLICK ───────────────────────────────────────────────────────────────
// Generic fallback for shapes with no dedicated front-element binding above
// (cd-sleeve, valpak, greeting-card-seasonal, and every single-sided Bucket B
// piece — clippings, notes, photos, circular, desk objects). Those still
// zoom on tap; they just have no dataset.flip, so onPieceTap's toggleFlip()
// call is a no-op for them. kraft-mailer (mailer-columbia-01) now reuses
// .envelope--manila and is handled by bindEnvelope() instead. summons-court-01
// and menu-restaurant-01 are Trifold pieces (see class Trifold above) with
// their own click handling — onPieceClick() skips them entirely.

function onPieceClick(e) {
  const piece = e.currentTarget;

  // Let more specific handlers (envelope flap, postcard, mailer front,
  // letter-peek) take precedence — they call onPieceTap themselves.
  if (
    e.target.closest('.envelope-front')         ||
    e.target.closest('.envelope-front--mailer') ||
    e.target.closest('.postcard')               ||
    e.target.closest('.letter-peek')            ||
    e.target.closest('.zoom-controls')
  ) return;

  // Trifold pieces (summons-court-01, menu-restaurant-01) manage their own
  // open/close state via the Trifold class's own click handler (which
  // calls e.stopPropagation()), not via is-zoomed/is-flipped — don't let
  // the generic zoom-tap routing double-fire on them.
  if (piece.querySelector('[data-trifold]')) return;

  onPieceTap(piece, e);
}

function bindPieceClick(piece) {
  piece.addEventListener('click', onPieceClick);
  piece.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if (e.target.closest('button, input, [data-trifold]')) return;
    e.preventDefault();
    onPieceTap(piece, e);
  });
}

// ── POSTNET BARCODE GENERATOR ─────────────────────────────────────────────────

const POSTNET = {
  '0': [1,1,0,0,0], '1': [0,0,0,1,1], '2': [0,0,1,0,1],
  '3': [0,0,1,1,0], '4': [0,1,0,0,1], '5': [0,1,0,1,0],
  '6': [0,1,1,0,0], '7': [1,0,0,0,1], '8': [1,0,0,1,0],
  '9': [1,0,1,0,0],
};

export function generateBarcode(el) {
  const zip    = (el.dataset.zip || '00000').replace(/\D/g, '').slice(0, 5).padEnd(5, '0');
  const digits = zip.split('');
  const check  = (10 - (digits.reduce((s, d) => s + parseInt(d, 10), 0) % 10)) % 10;
  const bars   = [];

  ['|', ...digits, String(check), '|'].forEach(d => {
    if (d === '|') {
      bars.push(1);
    } else {
      (POSTNET[d] || POSTNET['0']).forEach(b => bars.push(b));
    }
  });

  const BAR_W = 2, GAP = 1.5, TALL = 9, SHORT = 4, SVG_H = 12;
  const totalW = bars.length * (BAR_W + GAP);
  const NS     = 'http://www.w3.org/2000/svg';
  const svg    = document.createElementNS(NS, 'svg');

  svg.setAttribute('viewBox',     `0 0 ${totalW} ${SVG_H}`);
  svg.setAttribute('width',       String(totalW));
  svg.setAttribute('height',      String(SVG_H));
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('barcode-svg');

  bars.forEach((tall, i) => {
    const barH = tall ? TALL : SHORT;
    const rect = document.createElementNS(NS, 'rect');
    rect.setAttribute('x',      String(i * (BAR_W + GAP)));
    rect.setAttribute('y',      String(SVG_H - barH));
    rect.setAttribute('width',  String(BAR_W));
    rect.setAttribute('height', String(barH));
    rect.setAttribute('fill',   'var(--color-ink-black, #1A1A1A)');
    svg.appendChild(rect);
  });

  el.innerHTML = '';
  el.appendChild(svg);
}

// ── TRIFOLD ──────────────────────────────────────────────────────────────────
//
// Tappable, animated letter-fold panel used by summons-court-01 and
// menu-restaurant-01 in place of their old overlay-flip / gatefold
// mechanisms (see css §40 TRIFOLD FOLD SYSTEM for the flat/step1/step2
// state model and the fold-order comments in each piece's markup for what
// each face maps to). Give any container data-trifold with three
// .trifold__panel children (--left, --center, --right), each holding two
// .trifold__face children (--front, --back). Every [data-trifold] element
// gets its own independent instance. The whole element is the tap target
// (click or Enter/Space); onPieceClick() above skips its generic zoom-tap
// routing for any piece containing [data-trifold] so the two mechanisms
// never double-fire.
class Trifold {
  static STATES = ['flat', 'step1', 'step2'];
  static LABELS = { flat: 'fully open', step1: 'partly open', step2: 'closed' };

  constructor(root){
    this.root = root;
    this.state = root.dataset.state || 'step2';
    this.animating = false;
    this.reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.foldDuration = parseFloat(getComputedStyle(root).getPropertyValue('--tf-fold-duration')) * 1000 || 900;

    this.liveRegion = document.createElement('span');
    this.liveRegion.setAttribute('role', 'status');
    this.liveRegion.style.cssText = 'position:absolute;left:-9999px;';
    root.insertAdjacentElement('afterend', this.liveRegion);

    root.setAttribute('role', 'button');
    root.setAttribute('tabindex', '0');
    this._announce();

    root.addEventListener('click', (e) => { e.stopPropagation(); this._activate(); });
    root.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      this._activate();
    });
  }

  open(){
    const idx = Trifold.STATES.indexOf(this.state);
    if (idx > 0) this._goToState(Trifold.STATES[idx - 1]);
  }
  close(){ this._goToState('step2'); }
  _activate(){
    if (this.animating) return;
    this.state === 'flat' ? this.close() : this.open();
  }
  _goToState(target){
    let current = Trifold.STATES.indexOf(this.state);
    const targetIndex = Trifold.STATES.indexOf(target);
    if (current === targetIndex) return;
    if (this.reduceMotion){ this._setState(target); return; }

    this.animating = true;
    this.root.setAttribute('aria-disabled', 'true');
    const direction = targetIndex > current ? 1 : -1;
    const legPanel = ['right', 'left'];

    const advance = () => {
      const leg = Math.min(current, current + direction);
      const panel = this.root.querySelector(`.trifold__panel--${legPanel[leg]}`);
      current += direction;
      this._setState(Trifold.STATES[current]);
      const done = current === targetIndex;
      const finish = done
        ? () => { this.animating = false; this.root.removeAttribute('aria-disabled'); }
        : advance;

      let settled = false;
      const onEnd = () => { if (settled) return; settled = true; finish(); };
      panel.addEventListener('transitionend', onEnd, { once: true });
      setTimeout(() => {
        if (settled) return;
        settled = true;
        panel.removeEventListener('transitionend', onEnd);
        finish();
      }, this.foldDuration + 150);
    };
    advance();
  }
  _setState(state){
    this.state = state;
    this.root.dataset.state = state;
    this._announce();
  }
  _announce(){
    const label = Trifold.LABELS[this.state];
    const action = this.state === 'flat' ? 'close' : 'open';
    this.root.setAttribute('aria-label', `Trifold, ${label}. Activate to ${action}.`);
    this.liveRegion.textContent = label;
  }
}

// ── PLAYABLE DESK TOOLS & COLLECTOR'S LEDGER ──────────────────────────────────

const discoveredPieces = new Map();
const STAMP_MODES = ['Off', 'KEEP', 'URGENT', 'RETURN'];
let stampModeIndex = 0;

function getStampMode() {
  return STAMP_MODES[stampModeIndex];
}

function recordDiscovery(piece, action) {
  if (!piece || !piece.id) return;
  const label = piece.getAttribute('aria-label') || piece.id;
  discoveredPieces.set(piece.id, { label, action });
  renderLedger();
}

function renderLedger() {
  const list = document.getElementById('ledger-list');
  const summary = document.getElementById('ledger-summary');
  if (!list || !summary) return;

  const total = document.querySelectorAll('#drawer-interior .mail-piece, #desk .mail-piece').length;
  const count = discoveredPieces.size;
  summary.textContent = count === 0
    ? `0 of ${total} items inspected. Open envelopes, flip postcards, or stamp pieces to log them.`
    : `${count} of ${total} items logged in your blotter.`;

  list.innerHTML = '';
  for (const [id, entry] of discoveredPieces.entries()) {
    const li = document.createElement('li');
    li.className = 'ledger-item';
    const nameSpan = document.createElement('span');
    nameSpan.className = 'ledger-item-name';
    nameSpan.textContent = entry.label;
    const actionSpan = document.createElement('span');
    actionSpan.className = 'ledger-item-action';
    actionSpan.textContent = entry.action;
    li.append(nameSpan, actionSpan);
    list.appendChild(li);
  }
}

function checkLetterOpenerSlit(openerPiece, container) {
  const openerRect = openerPiece.getBoundingClientRect();
  const envelopes = container.querySelectorAll('.envelope:not(.is-open)');
  for (const env of envelopes) {
    const envRect = env.getBoundingClientRect();
    const overlaps = !(
      openerRect.right < envRect.left ||
      openerRect.left > envRect.right ||
      openerRect.bottom < envRect.top ||
      openerRect.top > envRect.bottom
    );
    if (overlaps) {
      openEnvelope(env);
      const parentPiece = env.closest('.mail-piece');
      if (parentPiece) {
        parentPiece.classList.add('is-slit-flash');
        setTimeout(() => parentPiece.classList.remove('is-slit-flash'), 500);
        recordDiscovery(parentPiece, 'slit open');
      }
      break;
    }
  }
}

function applyRubberStamp(piece, clientX, clientY) {
  const mode = getStampMode();
  if (mode === 'Off' || !piece) return;

  const rect = piece.getBoundingClientRect();
  const relX = Math.max(18, Math.min(rect.width - 70, clientX - rect.left - 32));
  const relY = Math.max(12, Math.min(rect.height - 32, clientY - rect.top - 12));

  const mark = document.createElement('span');
  mark.className = `user-rubber-stamp user-rubber-stamp--${mode.toLowerCase()}`;
  mark.textContent = mode;
  mark.style.left = `${relX}px`;
  mark.style.top  = `${relY}px`;
  mark.style.transform = `rotate(${(-14 + Math.random() * 24).toFixed(1)}deg)`;
  piece.appendChild(mark);

  playRustle({ force: true });
  recordDiscovery(piece, `stamped ${mode}`);
}

function initDeskTools(canvas) {
  const loupeBtn   = document.getElementById('tool-loupe');
  const stampBtn   = document.getElementById('tool-stamp');
  const stampLabel = document.getElementById('tool-stamp-label');
  const lampBtn    = document.getElementById('tool-lamp');
  const loupe      = document.getElementById('optical-loupe');
  const readout    = document.getElementById('optical-loupe-readout');

  if (loupeBtn && loupe && readout) {
    let loupeActive = false;
    loupeBtn.addEventListener('click', () => {
      loupeActive = !loupeActive;
      loupeBtn.setAttribute('aria-pressed', String(loupeActive));
      canvas.classList.toggle('is-loupe-active', loupeActive);
      loupe.classList.toggle('is-visible', loupeActive);
      if (!loupeActive) readout.textContent = '';
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!loupeActive) return;
      loupe.style.transform = `translate(${e.clientX - 64}px, ${e.clientY - 64}px)`;
      const hit = document.elementsFromPoint(e.clientX, e.clientY)
        .find(el => el.classList && el.classList.contains('mail-piece'));
      if (hit) {
        const label = hit.getAttribute('aria-label') || hit.id;
        const note = hit.querySelector('.margin-note, .postmark-city, .postmark-date, .letter-body p');
        const extra = note ? ` — "${note.textContent.trim().slice(0, 72)}"` : '';
        readout.textContent = `${label}${extra}`;
      } else {
        readout.textContent = 'Hover over mail to inspect';
      }
    }, { passive: true });
  }

  if (stampBtn && stampLabel) {
    stampBtn.addEventListener('click', () => {
      stampModeIndex = (stampModeIndex + 1) % STAMP_MODES.length;
      const mode = getStampMode();
      stampLabel.textContent = mode;
      stampBtn.setAttribute('aria-pressed', mode !== 'Off' ? 'true' : 'false');
      canvas.classList.toggle('is-stamp-armed', mode !== 'Off');
    });

    canvas.addEventListener('click', (e) => {
      if (getStampMode() === 'Off') return;
      const piece = e.target.closest('.mail-piece');
      if (!piece || piece.classList.contains('is-decorative-object')) return;
      if (piece._suppressClick) {
        piece._suppressClick = false;
        return;
      }
      e.stopPropagation();
      e.preventDefault();
      applyRubberStamp(piece, e.clientX, e.clientY);
    }, true);
  }

  if (lampBtn) {
    lampBtn.addEventListener('click', () => {
      const next = !canvas.classList.toggle('is-lamp-on') ? false : true;
      lampBtn.setAttribute('aria-pressed', String(next));
    });
  }

  // Ledger dialog wiring
  const ledgerDialog = document.getElementById('ledger-dialog');
  const openBtn      = document.getElementById('ledger-open-btn');
  const closeBtn     = document.getElementById('ledger-close-btn');
  if (ledgerDialog && openBtn && closeBtn) {
    openBtn.addEventListener('click', () => {
      renderLedger();
      if (typeof ledgerDialog.showModal === 'function') {
        ledgerDialog.showModal();
      } else {
        ledgerDialog.setAttribute('open', '');
      }
    });
    closeBtn.addEventListener('click', () => ledgerDialog.close());
    ledgerDialog.addEventListener('click', (e) => {
      if (e.target === ledgerDialog) ledgerDialog.close();
    });
  }
}

// ── INIT ──────────────────────────────────────────────────────────────────────

function init() {
  const canvas = document.getElementById('drawer-interior');
  if (!canvas) return;

  canvas.querySelectorAll('.mail-piece').forEach(piece => {
    bindHover(piece);
    bindEnvelope(piece);
    bindPostcard(piece);
    bindMailer(piece);
    bindPieceClick(piece);
    bindDrag(piece, canvas);
  });

  bindPullTabs(canvas);
  canvas.querySelectorAll('.barcode[data-zip]').forEach(generateBarcode);

  // Trifold pieces loaded dynamically from the manifest still pick up their
  // own instance here, same lifecycle as every other piece behavior above.
  canvas.querySelectorAll('[data-trifold]').forEach(el => new Trifold(el));

  if (canvas.classList.contains('drawer-interior--pile')) {
    refreshLiftable(canvas);
  }

  initDeskTools(canvas);
  renderLedger();
}

document.addEventListener('mailLoaded', init, { once: true });
