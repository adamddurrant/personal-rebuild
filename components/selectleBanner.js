import { useEffect, useRef, useState } from "react";
import GoArrow from "./goArrow";
import styles from "./selectleBanner.module.css";

// Today's Selectle (my daily CSS selector puzzle), on every page. menu.js
// places it twice: a card at the foot of the sidebar on desktop, and a glass
// bar just above the tab bar on phones. Closing it hides it until the next
// puzzle comes out.

// Always serves the day's puzzle. The home page's Selectle tip links here too.
export const SELECTLE_URL = "https://selectle.vercel.app/";

// The puzzle number the visitor closed the banner on.
const HIDDEN_KEY = "selectle-hidden";

// Puzzle 1 was launch day, and the next one starts at midnight where the
// player is. Keep in step with LAUNCH_DATE and dayNumber() in Selectle's
// assets/game.js, so this number matches the one the game shares.
const LAUNCH = { year: 2026, month: 12, day: 12 };

function dayNumber(date = new Date()) {
  const today = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const launch = new Date(LAUNCH.year, LAUNCH.month - 1, LAUNCH.day);
  return Math.round((today - launch) / 86_400_000) + 1;
}

// { day, visible, hide }. Nothing shows until the browser has worked out the
// visitor's date and read whether they closed today's, so the server markup
// matches and the banner never flashes up for someone who closed it. The day
// is checked each minute, so a tab left open brings it back for the next puzzle.
export function useSelectleBanner() {
  const [day, setDay] = useState(0);
  const [hiddenDay, setHiddenDay] = useState(null);

  useEffect(() => {
    let stored = 0;
    try {
      stored = Number(localStorage.getItem(HIDDEN_KEY)) || 0;
    } catch {}
    setHiddenDay(stored);
    const tick = () => setDay(dayNumber());
    tick();
    const id = setInterval(tick, 60000);
    return () => clearInterval(id);
  }, []);

  const visible = day > 0 && hiddenDay !== null && hiddenDay !== day;

  // Phone pages leave extra room at the bottom for the bar (util.module.css).
  useEffect(() => {
    const root = document.documentElement;
    if (visible) root.dataset.selectle = "";
    else delete root.dataset.selectle;
  }, [visible]);

  const hide = () => {
    try {
      localStorage.setItem(HIDDEN_KEY, String(day));
    } catch {}
    setHiddenDay(day);
  };

  return { day, visible, hide };
}

// Selectle's own icon: ".s", a class selector, on its purple tile.
function SelectleIcon() {
  return (
    <svg className={styles.icon} viewBox='0 0 64 64' aria-hidden='true' focusable='false'>
      <rect width='64' height='64' rx='16' fill='#6d28d9' />
      <circle cx='14' cy='45' r='5.5' fill='#c4b5fd' />
      <path
        transform='translate(5 0)'
        d='M46 21.5c-2.5-3.6-7-5.5-11.5-5.5-6 0-10.5 3.3-10.5 8.3 0 10.4 22.5 6.2 22.5 16.7 0 5-4.6 8.4-11 8.4-4.9 0-9.6-2.1-12-6'
        fill='none'
        stroke='#fff'
        strokeWidth='7'
        strokeLinecap='round'
      />
    </svg>
  );
}

// When the close button goes, keyboard focus moves on to whatever comes next
// on the page (the dark mode switch, or the tab bar on phones) rather than
// falling back to the top.
function focusAfter(element) {
  const candidates = document.querySelectorAll(
    'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  for (const node of candidates) {
    if (element.contains(node)) continue;
    if (!(element.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
    if (!node.getClientRects().length) continue;
    node.focus();
    return;
  }
}

// place: "sidebar" (desktop) or "bar" (phones). Each is hidden at the other's
// screen sizes.
export default function SelectleBanner({ place, day, hide }) {
  const ref = useRef(null);

  const close = () => {
    if (ref.current?.contains(document.activeElement)) focusAfter(ref.current);
    hide();
  };

  return (
    <aside ref={ref} className={styles.banner + " " + styles[place]} aria-label='Today’s Selectle'>
      <a className={styles.link} href={SELECTLE_URL} target='_blank' rel='noopener noreferrer'>
        <SelectleIcon />
        <span className={styles.text}>
          <span className={styles.name}>Selectle #{day}</span>
          <span className={styles.desc}>Play today&apos;s CSS puzzle</span>
        </span>
        <span className={styles.hidden}> (opens in a new tab)</span>
        <GoArrow external className={styles.arrow} />
      </a>
      <button
        type='button'
        className={styles.close}
        onClick={close}
        aria-label='Hide Selectle until tomorrow’s puzzle'
      >
        <svg viewBox='0 0 24 24' aria-hidden='true' focusable='false'>
          <path d='M6 6l12 12M18 6L6 18' fill='none' stroke='currentColor' strokeWidth='2.5' strokeLinecap='round' />
        </svg>
      </button>
    </aside>
  );
}
