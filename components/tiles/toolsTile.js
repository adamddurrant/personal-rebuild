import styles from ".//toolsTile.module.css";
import GoArrow from "../goArrow";
import Image from "next/image";
import util from "../../styles/util.module.css";

export default function ToolsTile({
  internalUrl,
  imageUrl,
  title,
  content,
  url,
  tags,
  fav,
}) {
  return (
    <a
      href={url}
      target='_blank'
      rel='noopener noreferrer'
      className={styles.container}
    >
      <div className={styles.image}>
        {internalUrl ? (
          <Image
            priority
            // unoptimized
            src={"/newsletters/" + internalUrl + ".png"}
            height={50}
            width={50}
            layout='fixed'
            alt={title}
          />
        ) : (
          <Image
            // unoptimized
            priority
            src={imageUrl}
            width={50}
            height={50}
            layout='fixed'
            alt={title}
          />
        )}
      </div>

      <div className={styles.stack}>
        <div>
          <h3 className={util.tileTitle + " " + styles.inline}>{title}</h3>
          <GoArrow external />
        </div>
        <p className={util.tileContent}>{content}</p>
      </div>
    </a>
  );
}
