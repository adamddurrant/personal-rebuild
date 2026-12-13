import styles from ".//readingListTile.module.css";
import Image from "next/image";

// "Reading list" row on the home page: site icon, title, then topic and site.
export default function ReadingListTile({ title, url, tags }) {
  const topic = tags?.[0]?.name;
  const site = url
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split("/")[0];

  return (
    <li className={styles.item}>
      <a href={url} target='_blank' rel='noopener noreferrer' className={styles.container}>
        <span className={styles.icon}>
          <Image
            unoptimized
            src={"https://s2.googleusercontent.com/s2/favicons?domain_url=" + url + "&sz=64"}
            height={20}
            width={20}
            alt=''
          />
        </span>
        <span className={styles.body}>
          <span className={styles.tileTitle}>{title}</span>
          <span className={styles.meta}>
            {topic ? <span>{topic}</span> : null}
            <span className={styles.site}>{site}</span>
          </span>
        </span>
        <span className={styles.externalIcon} aria-hidden='true'>
          ↗
        </span>
      </a>
    </li>
  );
}
