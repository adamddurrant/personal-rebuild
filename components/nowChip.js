import styles from "./nowChip.module.css";
import { useNowTime } from "./nowTime";

// "● My local time: 4:20pm", a glass pill with a pulsing green dot. On the
// homepage hero, in the contact dialog and in the About page's contact
// section. Pass className (or style) to place it; spacing is up to the page.
// On the homepage an inline script writes the time in before the first paint
// (data-now, pages/index.js). A div, not a p, so prose styles (About's
// .read p) can't resize it.
export default function NowChip({ className, ...rest }) {
  const time = useNowTime();
  return (
    <div className={styles.chip + (className ? " " + className : "")} {...rest}>
      <span className={styles.dot} aria-hidden='true' />
      <span>My local time:</span>{" "}
      <time className={styles.time} data-now suppressHydrationWarning>
        {time || " "}
      </time>
    </div>
  );
}
