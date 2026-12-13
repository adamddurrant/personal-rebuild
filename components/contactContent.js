import styles from "../components/contactContent.module.css";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import GoArrow from "./goArrow";

// The ways to reach me, as one group of rows: in the contact dialog
// (contact.js) and the About page's contact section. Each row is a link with
// the site's ↗ arrow; the email row also has a Copy button.

const EMAIL = "hello@adamdurrant.co.uk";

// Line icons in the style of the site's Feather set, drawn in the text colour.
const ICONS = {
  mail: (
    <>
      <rect x='2.75' y='4.75' width='18.5' height='14.5' rx='2.5' />
      <path d='m3.5 6.5 8.5 6.25 8.5-6.25' />
    </>
  ),
  calendar: (
    <>
      <rect x='3' y='4.5' width='18' height='16.5' rx='2.5' />
      <path d='M3 9.75h18M8 2.75V6M16 2.75V6' />
    </>
  ),
  linkedin: (
    <>
      <path d='M16 8.5a5.5 5.5 0 0 1 5.5 5.5v6.75h-3.75V14a1.75 1.75 0 0 0-3.5 0v6.75H10.5V14A5.5 5.5 0 0 1 16 8.5Z' />
      <path d='M2.75 9.5h3.75v11.25H2.75z' />
      <circle cx='4.625' cy='4.625' r='1.875' />
    </>
  ),
  github: (
    <>
      <path d='M16 22v-2.85a3.3 3.3 0 0 0-.94-2.6c3.14-.35 6.44-1.54 6.44-7a5.44 5.44 0 0 0-1.5-3.75 5.07 5.07 0 0 0-.09-3.77s-1.18-.35-3.91 1.48a13.4 13.4 0 0 0-7 0C6.27 1.68 5.09 2.03 5.09 2.03A5.07 5.07 0 0 0 5 5.8a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7a3.3 3.3 0 0 0-.94 2.58V22' />
      <path d='M9 20.03c-3 .97-5.5 0-7-3' />
    </>
  ),
};

const ROWS = [
  {
    icon: "mail",
    label: "Email",
    // <wbr>: on a narrow screen, break the address after the @.
    detail: (
      <>
        {EMAIL.split("@")[0]}@<wbr />
        {EMAIL.split("@")[1]}
      </>
    ),
    href: `mailto:${EMAIL}`,
    copy: true,
  },
  {
    icon: "calendar",
    label: "Arrange a call",
    detail: "15 minutes, on my calendar",
    href: "https://cal.com/adam-durrant-z9wzhk/15min",
  },
  {
    icon: "linkedin",
    label: "LinkedIn",
    detail: "Where I'm most responsive",
    href: "https://www.linkedin.com/in/adam-durrant/",
  },
  { icon: "github", label: "GitHub", detail: "@adamddurrant", href: "https://github.com/adamddurrant" },
];

function CopyEmail() {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = () =>
    navigator.clipboard.writeText(EMAIL).then(
      () => {
        toast("Copied to clipboard");
        setCopied(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(false), 1600);
      },
      () => toast("Copy failed")
    );

  return (
    <button
      type='button'
      className={styles.copy}
      onClick={copy}
      aria-label={copied ? "Copied the email address" : "Copy the email address"}
      data-copied={copied || undefined}
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

export default function ContactContent() {
  return (
    <ul className={styles.list}>
      {ROWS.map((row) => {
        const newTab = row.href.startsWith("http");
        return (
          <li key={row.label} className={styles.item + (row.copy ? " " + styles.hasCopy : "")}>
            <a
              className={styles.link}
              href={row.href}
              {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              <span className={styles.iconTile} aria-hidden='true'>
                <svg
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  strokeWidth='1.5'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  focusable='false'
                >
                  {ICONS[row.icon]}
                </svg>
              </span>
              <span className={styles.text}>
                <span className={styles.label}>{row.label}</span>
                <span className={styles.detail}>{row.detail}</span>
              </span>
              {newTab ? <span className={styles.hidden}> (opens in a new tab)</span> : null}
              <GoArrow external />
            </a>
            {row.copy ? <CopyEmail /> : null}
          </li>
        );
      })}
    </ul>
  );
}
