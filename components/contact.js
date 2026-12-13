import styles from "../components/contact.module.css";
import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import * as Dialog from "@radix-ui/react-dialog";
import util from "../styles/util.module.css";
import ContactContent from "./contactContent";
import NowChip from "./nowChip";
import useShortcut from "./useShortcut";
import { ShortcutHint, usePressed } from "./navLink";

// Anything can open the contact dialog with: openContact()
export const openContact = () => window.dispatchEvent(new Event("open-contact"));

export default function Contact({ svg, label, shortcut }) {
  const [open, setOpen] = useState(false);
  const [pressed, press] = usePressed();
  const content = useRef(null);

  useShortcut(shortcut, () => {
    press();
    setOpen(true);
  });

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener("open-contact", show);
    return () => window.removeEventListener("open-contact", show);
  }, []);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button type='button' className={styles.item}>
          <span className={styles.left}>
            <span className={util.icon}>
              <Image
                className={"iconInvert"}
                priority
                src={"/feather/" + svg + ".svg"}
                height={66}
                width={66}
                style={{ maxWidth: "100%", maxHeight: "100%" }}
                alt=''
              />
            </span>
            <span className={styles.label}>{label}</span>
          </span>
          {shortcut ? <ShortcutHint shortcut={shortcut} pressed={pressed} /> : null}
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className={styles.overlay} />
        <Dialog.Content
          ref={content}
          className={styles.content}
          // Focus the dialog itself rather than its first link, so there's no
          // focus ring on open but Tab still starts inside, at Close.
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            content.current?.focus();
          }}
        >
          <header className={styles.head}>
            <Dialog.Title className={styles.title}>Contact</Dialog.Title>
            <Dialog.Close className={styles.close} aria-label='Close'>
              <svg viewBox='0 0 24 24' aria-hidden='true' focusable='false'>
                <path d='M6.5 6.5l11 11M17.5 6.5l-11 11' />
              </svg>
            </Dialog.Close>
          </header>
          <Dialog.Description className={styles.lead}>
            Say hello, book a call or find me online.
          </Dialog.Description>
          <NowChip className={styles.localTime} />
          <ContactContent />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
