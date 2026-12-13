import { useEffect, useState } from "react";

// Adam's local time (UK), e.g. "2:05pm". Empty until it's rendered in the
// browser, so the server and client markup match. Refreshes every 15s.
export function useNowTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const tick = () =>
      setTime(
        new Date()
          .toLocaleTimeString("en-GB", {
            timeZone: "Europe/London",
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
          })
          .replace(" ", "")
      );
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);
  return time;
}
