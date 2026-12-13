import styles from ".//homeUpdateTile.module.css";
import Image from "next/image";

export default function HomeUpdatesTile({
  internalUrl,
  logoUrl,
  title,
  content,
  date,
  url,
}) {
  const external = url.includes("http");
  const icon = internalUrl ? "/recents/" + internalUrl + ".png" : logoUrl;

  return (
    <li className={styles.container}>
      <a
        href={url}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        className={styles.homeTileLink}
      >
        <div className={styles.top}>
          {icon ? (
            <Image
              className={styles.icon}
              priority
              unoptimized
              src={icon}
              height={44}
              width={44}
              alt=''
            />
          ) : (
            <span />
          )}
          <time className={styles.date} dateTime={date}>
            {new Date(date).toLocaleDateString("en-GB", {
              year: "numeric",
              month: "short",
            })}
          </time>
        </div>
        <h3 className={styles.title}>
          {title}
          <span className={styles.externalIcon} aria-hidden='true'>
            {external ? "↗" : "→"}
          </span>
        </h3>
        <p className={styles.tileContent}>
          {Array.isArray(content) ? content.map((e) => e.plain_text).join("") : null}
        </p>
      </a>
    </li>
  );
}
