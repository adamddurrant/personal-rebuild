import { useEffect, useRef } from "react";

// True when a key press belongs to something else: typing in a field, or a
// browser/OS shortcut such as Cmd+1.
function isBusy(event) {
  const t = event.target;
  return (
    event.metaKey ||
    event.ctrlKey ||
    event.altKey ||
    event.repeat ||
    (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))
  );
}

// Calls onPress when `key` is pressed anywhere on the page.
// One listener per caller, removed on unmount.
export default function useShortcut(key, onPress) {
  const handler = useRef(onPress);
  handler.current = onPress;

  useEffect(() => {
    if (!key) return;
    const listener = (event) => {
      if (event.key !== key || isBusy(event)) return;
      handler.current(event);
    };
    document.addEventListener("keydown", listener);
    return () => document.removeEventListener("keydown", listener);
  }, [key]);
}
