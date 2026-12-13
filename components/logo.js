import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./logo.module.css";

// The bolt from the favicon and app icon, drawn path (not an image) so it can
// animate: it strikes in on first load, and a glow inside the tile follows the
// visitor's time of day (--glow-a/--glow-b in tokens.css).
const BOLT =
  "M17.5079 11.4655C18.0845 10.8214 17.6273 9.79861 16.7628 9.79861H12.5886C12.0363 9.79861 11.5886 9.35089 11.5886 8.79861V1.50972C11.5886 0.586379 10.4441 0.156325 9.83604 0.851178L0.451378 11.5754C-0.114432 12.222 0.344736 13.2339 1.20392 13.2339H5.12379C5.67608 13.2339 6.12379 13.6817 6.12379 14.2339V21.5675C6.12379 22.4853 7.25677 22.9183 7.86891 22.2344L17.5079 11.4655Z";

export function LogoMark({ className = "" }) {
  return (
    <span className={styles.mark + " " + className} aria-hidden='true'>
      <svg viewBox='-1 -1 20 25' className={styles.bolt}>
        <path d={BOLT} pathLength='1' />
      </svg>
    </span>
  );
}

const ROLE = "Full-stack developer";
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>{}_-+*";

// The role "decodes": random characters settle into the real text from left
// to right, like a terminal. It runs once just after the bolt strikes in, and
// again on hover. Monospaced, so nothing shifts while it runs. Skipped for
// people who prefer reduced motion.
function useDecode(text) {
  const [shown, setShown] = useState(text);
  const timer = useRef(null);

  const run = useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    clearInterval(timer.current);
    const frames = 22;
    let frame = 0;
    timer.current = setInterval(() => {
      frame++;
      const settled = Math.floor((frame / frames) * text.length);
      setShown(
        [...text]
          .map((ch, i) =>
            i < settled || ch === " " ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0]
          )
          .join("")
      );
      if (frame >= frames) {
        clearInterval(timer.current);
        setShown(text);
      }
    }, 28);
  }, [text]);

  useEffect(() => {
    const start = setTimeout(run, 700);
    return () => {
      clearTimeout(start);
      clearInterval(timer.current);
    };
  }, [run]);

  return [shown, run];
}

export default function Logo() {
  const [role, decode] = useDecode(ROLE);
  return (
    <Link
      href='/'
      className={styles.logo}
      aria-label={`Adam Durrant, ${ROLE.toLowerCase()}. Home`}
      onMouseEnter={decode}
      onFocus={decode}
    >
      <LogoMark />
      <span className={styles.word} aria-hidden='true'>
        <span className={styles.name}>Adam Durrant</span>
        <span className={styles.role}>{role}</span>
      </span>
    </Link>
  );
}
