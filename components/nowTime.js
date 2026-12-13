import { useEffect, useState } from "react";

// Adam's local time (UK), e.g. "2:05pm". Self-contained: the homepage also
// runs it as an inline script before the first paint (pages/index.js).
export function formatNow() {
  return new Date()
    .toLocaleTimeString("en-GB", {
      timeZone: "Europe/London",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    })
    .replace(" ", "");
}

// The time, refreshed every 15s. The server can't know it, so it renders
// empty; in the browser it starts from the time the inline script already
// wrote in, so hydrating doesn't blank it. (The <time> elements carry
// suppressHydrationWarning for the rare case the minute turns in between.)
export function useNowTime() {
  const [time, setTime] = useState(() => (typeof window === "undefined" ? "" : formatNow()));
  useEffect(() => {
    const tick = () => setTime(formatNow());
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);
  return time;
}
