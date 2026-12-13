import styles from ".//blogTile.module.css";
import { Image } from "react-datocms";

// "Recent writing" card on the home page: picture first, then title and excerpt.
export default function BlogTile({ image, title, excerpt, url }) {
  // Some posts live on other sites; those open in a new tab.
  const external = url.includes("www.");
  const href = external ? url : "blog/" + url;

  return (
    <li className={styles.item}>
      <a
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        className={styles.container}
      >
        <div className={styles.media}>
          <Image
            data={image.responsiveImage}
            layout='fill'
            objectFit='cover'
            className={styles.image}
          />
        </div>
        <div className={styles.stack}>
          <h3 className={styles.title}>
            {title}
            <span className={styles.externalIcon} aria-hidden='true'>
              {external ? "↗" : "→"}
            </span>
          </h3>
          <p className={styles.content}>{excerpt}</p>
        </div>
      </a>
    </li>
  );
}
