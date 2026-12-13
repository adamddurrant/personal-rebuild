import styles from "../components/onboardingCard.module.css";
import { motion } from "framer-motion";
import React from "react";
import Link from "next/link";
import GoArrow from "./goArrow";

const OnboardingCard = React.forwardRef(
  ({ key, text, id, handleDismiss, ctaLink, ctaText }, ref) => {
    const [done, setDone] = React.useState(false);

    // Tick the tip off, give the tick a moment to land, then the card leaves.
    function markDone() {
      if (done) return;
      setDone(true);
      setTimeout(() => handleDismiss(id), 600);
    }

    // The last word goes with the arrow, so the arrow never wraps alone.
    const split = ctaText ? ctaText.lastIndexOf(" ") + 1 : 0;
    const ctaLabel = (arrow) => (
      <>
        {ctaText.slice(0, split)}
        <span className={styles.ctaEnd}>
          {ctaText.slice(split)}
          {arrow}
        </span>
      </>
    );

    return (
      <motion.div
        layout
        key={id}
        // initial={{
        //   opacity: 0,
        //   scale: 1,
        //   //   transition: { duration: 1, ease: "easeOut" },
        // }}
        animate={{
          opacity: 1,
          scale: 1,
          //   transition: { duration: 1 },
        }}
        // whileHover={{ background: "var(--gray8)" }}
        exit={{
          opacity: 0,
          scale: 0.8,
          // x: -20,
          //   y: -20,
          transition: { delay: 0, duration: 0.2 },
        }}
        transition={{
          delay: 0.03,
          duration: 0.5,
          type: "spring",
          bounce: 0,
        }}
        // width="30%"
        className={styles.intro}
        id={id}
        data-done={done || undefined}
        ref={ref}
      >
        <p className={styles.text}>{text}</p>
        {ctaLink !== null && ctaLink.includes("http") ? (
          <a className={styles.cta} href={ctaLink} target="_blank" rel="noopener noreferrer">
            {ctaLabel(<GoArrow external />)}
          </a>
        ) : (
          ctaLink !== null && (
            <Link className={styles.cta} href={ctaLink}>
              {ctaLabel(<GoArrow />)}
            </Link>
          )
        )}
        <button
          type="button"
          role="checkbox"
          aria-checked={done}
          aria-label="Mark as done"
          className={styles.check}
          onClick={markDone}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <path d="M7.5 12.5l3 3 6-6.5" pathLength="1" />
          </svg>
        </button>
      </motion.div>
    );
  }
);
OnboardingCard.displayName = "OnboardingCard";

export default OnboardingCard;
