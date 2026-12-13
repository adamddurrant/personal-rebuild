import { useTheme } from "next-themes";
import React, { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import styles from "../components/theme.module.css";

// Switch theme with a circular reveal spreading from the switch's knob, using
// a View Transition (CSS in globals.css). Falls back to an instant switch.
function switchTheme(setTheme, value, from) {
  const root = document.documentElement;
  if (
    !document.startViewTransition ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    setTheme(value);
    return;
  }
  const r = from?.getBoundingClientRect();
  root.style.setProperty("--reveal-x", r ? r.left + r.width / 2 + "px" : "50%");
  root.style.setProperty("--reveal-y", r ? r.top + r.height / 2 + "px" : "50%");
  // While this class is on, the page panel and bars drop their own transition
  // names so the whole screen reveals as one.
  root.classList.add("theme-reveal");
  // next-themes applies the class in an effect; flushSync runs it before the
  // browser takes the "after" snapshot.
  const t = document.startViewTransition(() => flushSync(() => setTheme(value)));
  t.finished.catch(() => {}).finally(() => root.classList.remove("theme-reveal"));
}

// Dark mode switch. The knob slides across and morphs from a sun into a moon
// while the new theme spreads out in a circle from it. The whole row (label
// and switch) is the button; callers style the row with `className`.
// Until someone flips it, the site follows their device setting.
export const ThemeToggle = ({ className = "", label = "Dark mode" }) => {
  const { resolvedTheme, setTheme } = useTheme();
  const knob = useRef(null);
  // The theme is only known in the browser; hold the knob still until then.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const dark = mounted && resolvedTheme === "dark";

  return (
    <button
      type='button'
      role='switch'
      aria-checked={dark}
      className={styles.toggle + " " + className}
      data-ready={mounted || undefined}
      onClick={() => switchTheme(setTheme, dark ? "light" : "dark", knob.current)}
    >
      <span className={styles.label}>{label}</span>
      <span className={styles.track} aria-hidden='true'>
        <span className={styles.knob} ref={knob}>
          <span className={styles.rays} />
          <span className={styles.orb} />
        </span>
      </span>
    </button>
  );
};
