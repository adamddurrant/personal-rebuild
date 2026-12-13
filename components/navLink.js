import styles from "../components/navLink.module.css";
import React, { useState } from "react";
import util from "../styles/util.module.css";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/router";
import * as Tooltip from "@radix-ui/react-tooltip";
import useShortcut from "./useShortcut";

// A keyboard key, drawn as a small keycap. `pressed` sinks it and lights it up.
export function Keycap({ children, pressed }) {
  return (
    <kbd className={util.keycap} data-pressed={pressed || undefined}>
      {children}
    </kbd>
  );
}

// Sinks the keycap for a moment when its shortcut is pressed.
export function usePressed() {
  const [pressed, setPressed] = useState(false);
  const press = () => {
    setPressed(true);
    setTimeout(() => setPressed(false), 260);
  };
  return [pressed, press];
}

export function ShortcutHint({ shortcut, pressed }) {
  return (
    <Tooltip.Provider delayDuration={500}>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <span className={styles.shortcut}>
            <Keycap pressed={pressed}>{shortcut}</Keycap>
          </span>
        </Tooltip.Trigger>
        <Tooltip.Content className={util.tooltip}>
          <span style={{ marginRight: "6px" }}>Press</span>
          <Keycap>{shortcut}</Keycap>
          <Tooltip.Arrow className={util.arrow} />
        </Tooltip.Content>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}

export default function NavLink({ svg, label, href, shortcut, external }) {
  const router = useRouter();
  const [pressed, press] = usePressed();

  const ariaCurrent =
    router.asPath.includes(href) && href !== "/"
      ? "page"
      : router.pathname === href
      ? "page"
      : undefined;

  useShortcut(shortcut, () => {
    press();
    if (external) window.open(href, "_blank", "noopener,noreferrer");
    else router.push(href);
  });

  return external ? (
    <a
      target='_blank'
      className={styles.item}
      href={href}
      rel='noopener noreferrer'
    >
      <div className={styles.left}>
        <div className={styles.logoIcon}>
          <Image
            priority
            src={"/icons/" + svg + ".svg"}
            height={66}
            width={66}
            style={{ maxWidth: "100%", maxHeight: "100%" }}
            alt=''
          />
        </div>

        <p className={styles.label}>{label}</p>
      </div>
      <span
        className={styles.externalIcon}
        data-pressed={pressed || undefined}
        aria-hidden='true'
      >
        ↗
      </span>
    </a>
  ) : (
    <Link legacyBehavior href={href}>
      <a className={styles.item} aria-current={ariaCurrent}>
        <div className={styles.left}>
          <div className={util.icon}>
            <Image
              className={"iconInvert"}
              priority
              src={"/feather/" + svg + ".svg"}
              height={66}
              width={66}
              style={{ maxWidth: "100%", maxHeight: "100%" }}
              alt=''
              unoptimized
            />
          </div>
          <p className={styles.label}>{label}</p>
        </div>
        {shortcut ? <ShortcutHint shortcut={shortcut} pressed={pressed} /> : null}
      </a>
    </Link>
  );
}
