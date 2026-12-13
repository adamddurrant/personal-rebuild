// pages/404.js
import GoArrow from "../components/goArrow";
import Head from "next/head";
import Link from "next/link";
import util from "../styles/util.module.css";
import styles from "../styles/notFound.module.css";

export default function Custom404() {
  return (
    <>
      <Head>
        <title>404 Not Found</title>
        <meta name='description' content='Page missing' />
        <meta property='og:title' content='404 Not Found' />
        <meta property='og:description' content='Page missing' />
      </Head>
      <main className={util.page} id='recentsPage'>
        <div className={styles.wrap}>
          <div className={styles.glow} aria-hidden='true' />
          <p className={styles.code} aria-hidden='true'>
            404
          </p>
          <h1 className={styles.title}>Page not found</h1>
          <p className={styles.text}>
            The link may be old, or the page has moved.
          </p>
          <div className={styles.actions}>
            <Link href='/' className={util.primaryButton}>
              Go to Home <GoArrow />
            </Link>
            <Link href='/blog' className={util.secondaryButton}>
              Read the blog
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
