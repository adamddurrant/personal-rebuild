import { useCallback, useRef } from "react";

// Lets a mouse drag a sideways-scrolling row, as a finger already can. Touch
// and trackpads keep the browser's own scrolling; only a mouse's main button
// is handled here.
//
// While dragging, the row's scroll snapping is paused (data-dragging, styled
// by the caller). On release it glides to the nearest snap point, a card
// further on for a quick flick, then snapping comes back. A drag never
// counts as a click, so it can't follow a link or tick a box by accident.
//
// Returns a callback ref, so it attaches again whenever the row is redrawn.
export default function useDragScroll() {
  const detach = useRef(null);
  return useCallback((el) => {
    detach.current?.();
    detach.current = el ? attach(el) : null;
  }, []);
}

const THRESHOLD = 5; // px of movement before a press becomes a drag
const FLICK = 200; // ms of the release speed carried on, to choose the card
const HOLD = 80; // ms still before release that counts as no flick

function attach(el) {
  let drag = null;
  let swallowClick = false;

  const down = (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX, left: el.scrollLeft, moving: false, trail: [] };
  };

  const move = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    if (!drag.moving) {
      if (Math.abs(dx) < THRESHOLD) return;
      drag.moving = true;
      // Captured only once it's a drag, so a plain click still reaches links.
      el.setPointerCapture(e.pointerId);
      el.dataset.dragging = "";
    }
    el.scrollLeft = drag.left - dx;
    drag.trail.push({ x: e.clientX, t: e.timeStamp });
    if (drag.trail.length > 5) drag.trail.shift();
  };

  const up = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const { moving, trail } = drag;
    drag = null;
    if (!moving) return;
    swallowClick = true;
    setTimeout(() => (swallowClick = false));

    // The release speed, or none if the mouse had stopped before letting go.
    const first = trail[0];
    const last = trail[trail.length - 1];
    const held = !last || e.timeStamp - last.t > HOLD;
    const speed = !held && last.t > first.t ? (last.x - first.x) / (last.t - first.t) : 0;
    glideTo(nearestStop(el, el.scrollLeft - speed * FLICK));
  };

  function glideTo(left) {
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      el.removeEventListener("scrollend", finish);
      // Leave snapping off if a new drag has already started.
      if (!drag?.moving) delete el.dataset.dragging;
    };
    if (Math.abs(left - el.scrollLeft) < 1) return finish();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.addEventListener("scrollend", finish);
    setTimeout(finish, 700); // For browsers without scrollend
    el.scrollTo({ left, behavior: still ? "instant" : "smooth" });
  }

  // A drag ends with a click on whatever was under the mouse: drop it.
  const click = (e) => {
    if (!swallowClick) return;
    swallowClick = false;
    e.preventDefault();
    e.stopPropagation();
  };
  // Links would otherwise start the browser's own drag-and-drop.
  const dragstart = (e) => e.preventDefault();

  el.addEventListener("pointerdown", down);
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerup", up);
  el.addEventListener("pointercancel", up);
  el.addEventListener("click", click, true);
  el.addEventListener("dragstart", dragstart);
  return () => {
    el.removeEventListener("pointerdown", down);
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerup", up);
    el.removeEventListener("pointercancel", up);
    el.removeEventListener("click", click, true);
    el.removeEventListener("dragstart", dragstart);
  };
}

// The snap point (a child's start, less the row's scroll padding) closest to
// `target`, kept within the row's scroll range.
function nearestStop(el, target) {
  const max = el.scrollWidth - el.clientWidth;
  const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
  const origin = el.getBoundingClientRect().left - el.scrollLeft;
  let best = Math.max(0, Math.min(max, target));
  let bestGap = Infinity;
  for (const child of el.children) {
    const stop = Math.max(0, Math.min(max, child.getBoundingClientRect().left - origin - pad));
    const gap = Math.abs(stop - target);
    if (gap < bestGap) {
      best = stop;
      bestGap = gap;
    }
  }
  return best;
}
