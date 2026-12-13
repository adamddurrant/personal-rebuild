/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import styles from "./tabBar.module.css";
import { ThemeToggle } from "./theme";
import { openContact } from "./contact";

const TABS = [
  { href: "/", label: "Home", icon: "recents" },
  { href: "/about", label: "About", icon: "about" },
  { href: "/projects", label: "Projects", icon: "projects" },
  { href: "/blog", label: "Writing", icon: "pencil" },
];

const MORE = [
  { href: "/testimonials", label: "Kind Words", icon: "heart" },
  { href: "/reading-list", label: "Reading List", icon: "reading" },
  { href: "/tools", label: "Tools", icon: "newsletters" },
  { href: "/podcasts", label: "Podcasts", icon: "podcasts" },
];

const LINKEDIN = "https://www.linkedin.com/in/adam-durrant/";

// A Feather icon drawn in the current text colour (it's used as a mask).
function Icon({ name }) {
  return (
    <span
      className={styles.icon}
      style={{ "--icon": `url(/feather/${name}.svg)` }}
      aria-hidden='true'
    />
  );
}

function isActive(router, href) {
  if (href === "/") return router.pathname === "/";
  return router.asPath === href || router.asPath.startsWith(href + "/");
}

// Phone navigation: a floating glass tab bar, and a More sheet for the rest.
export default function TabBar() {
  const router = useRouter();
  const sheet = useRef(null);
  const drag = useRef(null);
  const [open, setOpen] = useState(false);
  const moreActive = MORE.some((item) => isActive(router, item.href));

  const show = () => {
    sheet.current?.showModal();
    setOpen(true);
  };
  const hide = () => sheet.current?.close();

  // Close the sheet whenever we navigate.
  useEffect(() => {
    router.events.on("routeChangeStart", hide);
    return () => router.events.off("routeChangeStart", hide);
  }, [router.events]);

  // Swipe the sheet down by its handle to dismiss it.
  const onPointerDown = (e) => {
    if (e.target.closest("button")) return;
    drag.current = { y: e.clientY, dy: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
    sheet.current.style.transition = "none";
  };
  const onPointerMove = (e) => {
    if (!drag.current) return;
    const dy = Math.max(0, e.clientY - drag.current.y);
    drag.current.dy = dy;
    sheet.current.style.translate = `0 ${dy}px`;
  };
  const onPointerUp = () => {
    if (!drag.current) return;
    const { dy } = drag.current;
    drag.current = null;
    sheet.current.style.transition = "";
    sheet.current.style.translate = "";
    if (dy > 80) hide();
  };

  return (
    <>
      <nav className={styles.bar} aria-label='Main'>
        {TABS.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className={styles.tab}
            aria-current={isActive(router, tab.href) ? "page" : undefined}
          >
            <Icon name={tab.icon} />
            <span className={styles.tabLabel}>{tab.label}</span>
          </Link>
        ))}
        <button
          type='button'
          className={styles.tab}
          aria-haspopup='dialog'
          aria-expanded={open}
          data-active={moreActive || undefined}
          onClick={show}
        >
          <Icon name='more' />
          <span className={styles.tabLabel}>More</span>
        </button>
      </nav>

      <dialog
        ref={sheet}
        className={styles.sheet}
        aria-label='More'
        onClose={() => setOpen(false)}
        // A tap on the dimmed backdrop lands on the dialog itself.
        onClick={(e) => e.target === sheet.current && hide()}
      >
        <div className={styles.sheetInner}>
          <div
            className={styles.grabber}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <span className={styles.handle} />
            <div className={styles.sheetHeader}>
              <h2 className={styles.sheetTitle}>More</h2>
              <button
                type='button'
                className={styles.close}
                aria-label='Close'
                onClick={hide}
              >
                <Icon name='x' />
              </button>
            </div>
          </div>

          <ul className={styles.group}>
            {MORE.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={styles.row}
                  aria-current={isActive(router, item.href) ? "page" : undefined}
                  onClick={hide}
                >
                  <Icon name={item.icon} />
                  <span className={styles.rowLabel}>{item.label}</span>
                  <span className={styles.chevron} aria-hidden='true' />
                </Link>
              </li>
            ))}
          </ul>

          <p className={styles.groupLabel}>Connect</p>
          <ul className={styles.group}>
            <li>
              <button
                type='button'
                className={styles.row}
                onClick={() => {
                  hide();
                  openContact();
                }}
              >
                <Icon name='chat' />
                <span className={styles.rowLabel}>Contact</span>
                <span className={styles.chevron} aria-hidden='true' />
              </button>
            </li>
            <li>
              <a
                className={styles.row}
                href={LINKEDIN}
                target='_blank'
                rel='noopener noreferrer'
              >
                <img className={styles.brandIcon} src='/icons/linkedin.svg' alt='' />
                <span className={styles.rowLabel}>LinkedIn</span>
                <span className={styles.external} aria-hidden='true'>
                  ↗
                </span>
              </a>
            </li>
          </ul>

          <p className={styles.groupLabel}>Appearance</p>
          <ul className={styles.group}>
            <li>
              <ThemeToggle className={styles.row + " " + styles.toggleRow} />
            </li>
          </ul>
        </div>
      </dialog>
    </>
  );
}
