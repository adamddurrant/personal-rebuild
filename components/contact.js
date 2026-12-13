import styles from "../components/contact.module.css";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import * as Dialog from "@radix-ui/react-dialog";
import util from "../styles/util.module.css";
import ContactContent from "./contactContent";
import LocalTime from "./localTime";
import useShortcut from "./useShortcut";
import { ShortcutHint, usePressed } from "./navLink";

// Anything can open the contact dialog with: openContact()
export const openContact = () => window.dispatchEvent(new Event("open-contact"));

export default function Contact({ svg, label, shortcut }) {
  const [open, setOpen] = useState(false);
  const [pressed, press] = usePressed();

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
          className={styles.content}
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          <Dialog.Title className={styles.title}>Contact</Dialog.Title>
          <LocalTime />
          <ContactContent inModal="true" />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
