import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import styles from "./topBar.module.css";

// Phones: a small glass title bar that fades in once the page's big title has
// scrolled away, as in iOS apps. The fade is a CSS scroll-driven animation;
// browsers without it simply never show the bar. Tap it to scroll to the top.
export default function TopBar() {
  const router = useRouter();
  const [title, setTitle] = useState("");

  useEffect(() => {
    const read = () =>
      requestAnimationFrame(() => {
        const h1 = document.querySelector("main h1, article h1");
        setTitle(router.pathname === "/" ? "Adam Durrant" : h1?.textContent?.trim() || "");
      });
    read();
    router.events.on("routeChangeComplete", read);
    return () => router.events.off("routeChangeComplete", read);
  }, [router.events, router.pathname]);

  if (!title) return null;

  return (
    <div
      className={styles.bar}
      aria-hidden='true'
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      <span className={styles.title}>{title}</span>
    </div>
  );
}
