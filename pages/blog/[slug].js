import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import GoArrow from "../../components/goArrow";
import { vscDarkPlus } from "react-syntax-highlighter/dist/cjs/styles/prism";
import React from "react";
import styles from "../../pages/blog/index.module.css";
import tile from "../../components/tiles/blogTile.module.css";
import * as Tooltip from "@radix-ui/react-tooltip";
import { request } from "../../lib/datocms";
import { Image, renderRule, StructuredText } from "react-datocms";
import NextImage from "next/image";
import util from "../../styles/util.module.css";
import { isCode, isHeading } from "datocms-structured-text-utils";
import Head from "next/head";
import Link from "next/link";
import authorImage from "../../public/me/adam-durrant.jpg";
import toast from "react-hot-toast";
import { openContact } from "../../components/contact";

const copy = (text) =>
  navigator.clipboard.writeText(text).then(
    () => toast("Copied to clipboard"),
    () => toast("Copy failed")
  );

// Friendlier names for the code block header.
const LANGUAGES = {
  js: "JavaScript",
  javascript: "JavaScript",
  jsx: "JSX",
  ts: "TypeScript",
  typescript: "TypeScript",
  bash: "Terminal",
  shell: "Terminal",
  sh: "Terminal",
  zsh: "Terminal",
  css: "CSS",
  scss: "SCSS",
  html: "HTML",
  json: "JSON",
  php: "PHP",
};

// Code: a dark window with the language and a copy button along the top.
const CodeBlock = ({ language, code }) => (
  <figure className={styles.codeBlock}>
    <figcaption className={styles.codeHeader}>
      <span className={styles.codeDots} aria-hidden='true' />
      <span className={styles.codeLang}>
        {LANGUAGES[language] || (language ? language.toUpperCase() : "Code")}
      </span>
      <button
        type='button'
        className={styles.codeCopy}
        onClick={() => copy(code)}
      >
        Copy
      </button>
    </figcaption>
    <SyntaxHighlighter
      language={language}
      style={vscDarkPlus}
      PreTag='div'
      wrapLongLines
      customStyle={{
        margin: 0,
        padding: "1rem 1.25rem 1.25rem",
        background: "transparent",
        fontSize: "0.8125rem",
        lineHeight: 1.7,
      }}
    >
      {code}
    </SyntaxHighlighter>
  </figure>
);

function readingTime(body) {
  const contentString = JSON.stringify(body);
  const wordsPerMinute = 220;
  const cleanText = contentString.replace(/<\/?[^>]+(>|$)/g, "");
  const noOfWords = cleanText.split(/\s/g).length;
  return `${Math.ceil(noOfWords / wordsPerMinute)} min read`;
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString("en-GB", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

// Heading anchors. The id uses the heading's own text runs (as it always has,
// so links people have shared keep working); the label uses all of its text.
const headingId = (node) =>
  node.children
    .map((child) => child.value || "")
    .join("")
    .toLowerCase()
    .replace(/[^\w]+/g, "-");
const textOf = (node) =>
  node.value ?? (node.children || []).map(textOf).join("");

// "On this page": the post's h2s and h3s. Posts that only use h3s list those.
function contentsOf(body) {
  const headings = body.filter(
    (n) => n.type === "heading" && (n.level === 2 || n.level === 3)
  );
  const top = headings.some((n) => n.level === 2) ? 2 : 3;
  return headings.map((n) => ({
    id: headingId(n),
    label: textOf(n),
    sub: n.level > top,
  }));
}

export default function Blogpost({ postData, more = [] }) {
  const body = postData.body.value.document.children;
  const contents = contentsOf(body);
  const showContents = contents.length >= 3;
  const categories = []
    .concat(postData.category || [])
    .map((c) => c && c.name)
    .filter(Boolean);
  const cover = postData.featuredImage?.responsiveImage;

  return (
    <>
      <Head>
        <title>{`${postData.title} | ADurrant`}</title>
        <meta name='description' content={postData.excerpt} />
        <meta property='og:title' content={postData.title} />
        <meta property='og:description' content={postData.excerpt} />
        <meta name='twitter:title' content={postData.title} />
        <meta name='twitter:description' content={postData.excerpt} />
      </Head>

      <article className={util.page}>
        {/* Reading progress: a thin accent line driven by scrolling (CSS only). */}
        <div className={styles.progress} aria-hidden='true' />

        <div className={util.pageColumn + " " + styles.column}>
          <header className={styles.articleHeader}>
            <Link scroll={false} href='/blog' className={styles.back}>
              <span aria-hidden='true'>←</span> Writing
            </Link>

            <p className={styles.kicker}>
              {categories.map((c) => (
                <span key={c} className={styles.category}>
                  {c}
                </span>
              ))}
              <span>{readingTime(body)}</span>
            </p>

            <h1 className={styles.title}>{postData.title}</h1>
            <p className={styles.excerpt}>{postData.excerpt}</p>

            <div className={styles.byline}>
              <NextImage
                src={authorImage}
                alt=''
                width={44}
                height={44}
                className={styles.avatar}
              />
              <div className={styles.bylineText}>
                <span className={styles.authorName}>Adam Durrant</span>
                <span className={styles.bylineMeta}>
                  <time dateTime={postData.publishDate}>
                    {formatDate(postData.publishDate)}
                  </time>
                  <span aria-hidden='true'> · </span>
                  <a className={util.textLink} href='https://twitter.com/AdamDDurrant'>@adamddurrant</a>
                </span>
              </div>
            </div>
          </header>

          {cover ? (
            <figure className={styles.cover}>
              <Image data={cover} priority />
            </figure>
          ) : null}

          <div
            className={
              styles.layout + (showContents ? " " + styles.hasContents : "")
            }
          >
            <div className={styles.layoutGrid}>
              {showContents ? (
                <nav className={styles.contents} aria-label='On this page'>
                  <p className={styles.contentsTitle}>On this page</p>
                  <ol>
                    {contents.map((h) => (
                      <li key={h.id} className={h.sub ? styles.sub : undefined}>
                        <a href={"#" + h.id}>{h.label}</a>
                      </li>
                    ))}
                  </ol>
                </nav>
              ) : null}

              <section
                id='blog-body'
                className={util.body + " " + styles.prose}
              >
                <StructuredText
                  data={postData.body}
                  renderBlock={({ record }) => {
                    switch (record.__typename) {
                      case "ImageRecord": {
                        const img = record.image.responsiveImage;
                        return (
                          <figure className={styles.figure}>
                            <Image data={img} />
                            {img.title ? <figcaption>{img.title}</figcaption> : null}
                          </figure>
                        );
                      }
                      default:
                        return null;
                    }
                  }}
                  customNodeRules={[
                    renderRule(isCode, ({ node, key }) => (
                      <CodeBlock key={key} code={node.code} language={node.language} />
                    )),
                    renderRule(isHeading, ({ node, children, key }) => {
                      const id = headingId(node);
                      const copyLink = () =>
                        copy(`${window.location.origin}${window.location.pathname}#${id}`);
                      return React.createElement(
                        `h${node.level}`,
                        { key, id, className: styles.headingWithLink },
                        <>
                          {children}
                          <Tooltip.Provider delayDuration={500}>
                            <Tooltip.Root>
                              <Tooltip.Trigger asChild>
                                <button
                                  type='button'
                                  onClick={copyLink}
                                  className={styles.copyButton}
                                  aria-label='Copy link to this section'
                                />
                              </Tooltip.Trigger>
                              <Tooltip.Content className={util.tooltip}>
                                <span>Copy link to this section</span>
                                <Tooltip.Arrow className={util.arrow} />
                              </Tooltip.Content>
                            </Tooltip.Root>
                          </Tooltip.Provider>
                        </>
                      );
                    }),
                  ]}
                />
              </section>
            </div>
          </div>

          <footer className={styles.articleEnd}>
            <div className={styles.authorCard}>
              <NextImage
                src={authorImage}
                alt=''
                width={64}
                height={64}
                className={styles.authorCardAvatar}
              />
              <div>
                <p className={styles.authorCardLabel}>Written by</p>
                <p className={styles.authorCardName}>Adam Durrant</p>
                <p className={styles.authorCardBio}>
                  Former SEO consultant turned full-stack developer. I write
                  about the things I learn along the way.
                </p>
                <div className={styles.authorCardActions}>
                  <Link href='/about' className={util.primaryButton}>
                    More about me <GoArrow />
                  </Link>
                  <button
                    type='button'
                    className={util.secondaryButton}
                    onClick={openContact}
                  >
                    Get in touch
                  </button>
                </div>
              </div>
            </div>

            {more.length ? (
              <section className={styles.more} aria-labelledby='keep-reading'>
                <div className={styles.moreHead}>
                  <h2 id='keep-reading'>Keep reading</h2>
                  <Link scroll={false} href='/blog' className={styles.moreAll}>
                    All writing <GoArrow />
                  </Link>
                </div>
                <ul className={styles.moreGrid}>
                  {more.map((post) => (
                    <li key={post.slug}>
                      <Link href={`/blog/${post.slug}`} className={tile.container}>
                        {post.featuredImage?.responsiveImage ? (
                          <div className={tile.media}>
                            <Image
                              data={post.featuredImage.responsiveImage}
                              className={tile.image}
                            />
                          </div>
                        ) : null}
                        <div className={tile.stack}>
                          <h3 className={util.tileTitle}>{post.title}</h3>
                          <p className={tile.content}>{post.excerpt}</p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </footer>
        </div>
      </article>
    </>
  );
}

const PATHS_QUERY = ` 
query Paths {
  allPosts {
    slug
  }
}
`;

export const getStaticPaths = async () => {
  const slugQuery = await request({
    query: PATHS_QUERY,
  });
  let paths = [];
  slugQuery.allPosts.map((p) => paths.push(`/blog/${p.slug}`));

  return {
    paths,
    fallback: false,
  };
}

const POST_QUERY = ` 
query singlePost($slug: String) {
  post(filter: {slug: {eq: $slug}}) {
    featuredImage {
      url
      title
      responsiveImage {
        width
        webpSrcSet
        title
        srcSet
        src
        sizes
        height
        bgColor
        base64
        aspectRatio
        alt
      }
    }
    category {
      name
    }
    _seoMetaTags {
      content
      tag
      attributes
    }
    slug
    title
    body {
      value
      blocks {
        __typename
        ... on ImageRecord {
          id
          image {
            responsiveImage {
              width
              webpSrcSet
              title
              srcSet
              src
              sizes
              height
              bgColor
              base64
              aspectRatio
              alt
            }
          }
        }
      }
    }
    excerpt
    publishDate
    seo {
      description
      title
    }
    _updatedAt
  }
}
`;

// "Keep reading": the next two posts after this one, newest first, wrapping
// round to the start.
const MORE_QUERY = `
query MorePosts {
  allPosts(orderBy: publishDate_DESC) {
    slug
    title
    excerpt
    featuredImage {
      responsiveImage {
        alt
        width
        webpSrcSet
        title
        srcSet
        src
        sizes
        height
        bgColor
        base64
        aspectRatio
      }
    }
  }
}
`;

export const getStaticProps = async ({ params }) => {
  const [postQuery, all] = await Promise.all([
    request({ query: POST_QUERY, variables: { slug: params.slug } }),
    request({ query: MORE_QUERY }),
  ]);

  const posts = all.allPosts;
  const at = posts.findIndex((p) => p.slug === params.slug);
  const more = [1, 2]
    .map((step) => posts[(at + step) % posts.length])
    .filter((p, i, list) => p && p.slug !== params.slug && list.indexOf(p) === i);

  return {
    props: {
      postData: postQuery.post,
      more,
    },
  };
}