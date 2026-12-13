import styles from ".//toolsListTile.module.css";
import Image from "next/image";

// "Latest tools" card on the home page: app icon, name and one line about it.
export default function ToolsListTile({ imageUrl, title, content, url }) {
  return (
    <li className={styles.item}>
      <a href={url} target='_blank' rel='noopener noreferrer' className={styles.container}>
        <Image
          className={styles.icon}
          unoptimized
          src={imageUrl}
          height={56}
          width={56}
          alt=''
        />
        <span className={styles.body}>
          <span className={styles.tileTitle}>
            {title}
            <span className={styles.externalIcon} aria-hidden='true'>
              ↗
            </span>
          </span>
          <span className={styles.content}>{content}</span>
        </span>
      </a>
    </li>
  );
}
