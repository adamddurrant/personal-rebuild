import { useTheme } from "next-themes";
import React, { useEffect, useId, useState } from "react";
import { flushSync } from "react-dom";
import styles from "../components/theme.module.css";

const OPTIONS = [
  ["light", "Light"],
  ["dark", "Dark"],
  ["system", "Auto"],
];

// Switch theme with a circular reveal spreading from the chosen option, using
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

// Light / Dark / Auto segmented control with a sliding glass thumb.
// `wide` stretches it to fill its container (used in the phone More sheet).
export const ThemeChanger = ({ wide }) => {
  const { theme, setTheme } = useTheme();
  const id = useId();
  // The theme is only known in the browser; render nothing selected until then.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const current = mounted ? theme : undefined;

  return (
    <div
      className={styles.tabs + (wide ? " " + styles.wide : "")}
      role='radiogroup'
      aria-label='Theme'
      data-value={current}
    >
      {OPTIONS.map(([value, label]) => (
        <React.Fragment key={value}>
          <input
            className={styles.input}
            type='radio'
            id={id + value}
            name={id}
            onChange={(e) =>
              switchTheme(setTheme, value, e.target.nextElementSibling)
            }
            checked={current === value}
          />
          <label className={styles.tab} htmlFor={id + value}>
            {label}
          </label>
        </React.Fragment>
      ))}
      <span className={styles.glider} aria-hidden='true'></span>
    </div>
  );
};
