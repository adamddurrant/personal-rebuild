import Head from "next/head";
import GoArrow from "../components/goArrow";
import Link from "next/link";
const { Client } = require("@notionhq/client");
import { request } from "../lib/datocms";
import styles from "../pages/index.module.css";
import React, { useEffect } from "react";
import util from "../styles/util.module.css";
import { motion, AnimatePresence } from "framer-motion";
import OnboardingCard from "../components/onboardingCard";
import HomeUpdatesTile from "../components/tiles/home-tiles/homeUpdatesTile";
import ReadingListTile from "../components/tiles/home-tiles/readingListTile";
import ToolsListTile from "../components/tiles/home-tiles/toolsListTile";
import BlogTile from "../components/tiles/home-tiles/blogTile";
import StructuredData from "../components/structuredData";
import { openContact } from "../components/contact";
import { LogoMark } from "../components/logo";
import { formatNow, useNowTime } from "../components/nowTime";

// "● 11:18am my time": a small live clock under the greeting.
// Phones: the logo tile with my local time beside it. (Desktop has the logo
// in the sidebar and the time chip below instead.) heroScript, below, writes
// the time in before the first paint (data-now).
function PhoneStatus() {
  const time = useNowTime();
  return (
    <div className={styles.status}>
      <LogoMark />
      <p className={styles.statusLine}>
        My local time{" "}
        <time className={styles.statusTime} data-now suppressHydrationWarning>
          {time || "\u00a0"}
        </time>
      </p>
    </div>
  );
}

function NowChip() {
  const time = useNowTime();
  return (
    <p className={styles.nowChip}>
      <span className={styles.nowDot} aria-hidden='true' />
      <span>My local time</span>
      <time className={styles.nowTime} data-now suppressHydrationWarning>
        {time || "\u00a0"}
      </time>
    </p>
  );
}

// The greeting for the visitor's hour. Self-contained: heroScript runs it too.
function greetingFor(hour) {
  return hour > 17
    ? "Good evening"
    : hour > 11
      ? "Good afternoon"
      : hour > 4
        ? "Good morning"
        : "I'm sleeping right now... Zzz";
}

const tips = [
  {
    id: "useShortCut",
    text: "Navigate quickly through the site using keyboard shortcuts 1 → 0. Try pressing 2, 3 and 4.",
    ctaText: null,
    ctaLink: null,
  },
  {
    id: "firstTime",
    text: "Get to know me: I love modern web dev, sushi and over-engineered personal sites — ",
    ctaText: "See my about page\u00a0→",
    ctaLink: "/about",
  },
  {
    id: "seeReviews",
    text: "I am fortunate to have worked with some inspiring people and rockstar brands — ",
    ctaText: "See what they have to say\u00a0→",
    ctaLink: "/testimonials",
  },
  {
    id: "referenceSJ",
    text: "This site was forked and restructured from my favourite designer & developer SJ Zhang — ",
    ctaText: "Learn how it's made\u00a0→",
    ctaLink: "/about#site",
  },
  {
    id: "openCal",
    text: "I enjoy meeting people and love to help where I can. Feel free to book some time together — ",
    ctaText: "My open calendar is here\u00a0→",
    ctaLink: "https://cal.com/adam-durrant-z9wzhk/15min",
  },
  {
    id: "seeProject",
    text: "Outside of work I'm always building something. Here's a small collection of side projects — ",
    ctaText: "See projects\u00a0→",
    ctaLink: "/projects",
  },
  {
    id: "readStuff",
    text: "I enjoy writing especially when I want to remember something — ",
    ctaText: "Read my articles\u00a0→",
    ctaLink: "/blog",
  },
];

// Runs right after the greeting <h1> as the HTML arrives, so the hero's first
// paint is already complete. These used to wait for the page's JavaScript
// (over three seconds on a slow phone), and the page jumped when they came.
// It writes in the greeting and my local time, and marks <html> when the
// visitor has closed every tip, so the tips row isn't drawn only to vanish.
// React then starts from the same values, so hydrating changes nothing.
const heroScript = `(function(){try{
var h=document.currentScript.previousElementSibling;
h.textContent=(${greetingFor})(new Date().getHours());
var t=(${formatNow})();
document.querySelectorAll("[data-now]").forEach(function(e){e.textContent=t});
var touch=matchMedia("(hover: none)").matches;
if(${JSON.stringify(tips.map((tip) => tip.id))}.every(function(id){return (touch&&id==="useShortCut")||localStorage.getItem(id)}))document.documentElement.dataset.tipsDone="";
}catch(e){}})()`;

export default function Home({ data, readingList, toolsList, posts }) {
  // Every tip is in the server's HTML, so the row holds its space from the
  // first paint and fades in. The effect below then drops the ones the
  // visitor has closed, and the keyboard tip on touch screens (which CSS
  // already hides there).
  const [currentTips, setCurrentTips] = React.useState(tips);
  const [isVisible, setIsVisible] = React.useState(true);

  useEffect(() => {
    let newTips = tips;
    // Keyboard shortcuts mean nothing on a touch screen.
    if (window.matchMedia("(hover: none)").matches) {
      newTips = newTips.filter((e) => e.id !== "useShortCut");
    }
    tips.forEach((tip) => {
      if (localStorage.getItem(tip.id)) {
        newTips = newTips.filter((e) => e.id != tip.id);
      }
    });
    //render currentlist
    setCurrentTips(newTips);
    //hide the tip section - framer motion depends on this
    newTips.length < 1 ? setIsVisible(false) : setIsVisible(true);
  }, []);

  // The server can't know the visitor's hour, so it renders the greeting
  // empty; in the browser it starts from what heroScript already wrote in.
  const [greeting] = React.useState(() =>
    typeof window === "undefined" ? null : greetingFor(new Date().getHours())
  );

  //if all dismissed destroy the box with motion
  useEffect(() => {
    currentTips.length < 1 ? setIsVisible(false) : null;
  }, [currentTips]);

  //when user click on the x on onboarding cards
  //remove the card and write in local storage to not show again
  function handleOnboardingDismiss(e) {
    e.preventDefault();
    let element = e.target.parentElement;
    localStorage.setItem(element.id, true);
    let newTips = currentTips;
    newTips = newTips.filter((e) => e.id != element.id);
    //remove from current array to trigger a change
    setCurrentTips(newTips);
  }

  function resetOnboarding() {
    setCurrentTips(tips);
    tips.forEach((tip) => {
      localStorage.removeItem(tip.id);
    });
    // heroScript's "every tip closed" mark hides the row; it's out of date now.
    delete document.documentElement.dataset.tipsDone;
    setIsVisible(true);
  }

  useEffect(() => {
    let thisPage = document.querySelector("#recentsPage");
    let top = sessionStorage.getItem("recents-scroll");
    if (top !== null) {
      thisPage.scrollTop = top;
    }
    const handleScroll = () => {
      sessionStorage.setItem("recents-scroll", thisPage.scrollTop);
    };
    thisPage.addEventListener("scroll", handleScroll);
    return () => thisPage.removeEventListener("scroll", handleScroll);
  }, []);

  const blogs = posts.allPosts;

  const description = "Adam Durrant is a full-stack developer and former SEO consultant. Projects, writing, and the tools and ideas I keep coming back to.";

  const pageTitle = "Adam Durrant | Full-Stack Developer";

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Person",
    "name": "Adam Durrant",
    "description": "Adam Durrant (born 26 July 1992 in Birmingham, England) is a full-stack developer and former SEO consultant.",
    "jobTitle": "Full-Stack Developer",
    "height": "180 cm",
    "nationality": "British",
    "birthDate": "26 July 1992",
    "Gender": "Male",
    "url": "https://adamdurrant.co.uk/",
    "image": "https://adamdurrant.co.uk/me/adam-durrant.jpg",
    "alumniOf": {
      "@type": "EducationalOrganization",
      "name": "Coventry University",
      "url": "https://www.coventry.ac.uk/"
    },
    "sameAs": ["https://twitter.com/adamddurrant", "https://www.linkedin.com/in/adam-durrant/", "https://github.com/adamddurrant"]
  };

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta name='description' content={description} />
        <meta property='og:url' content='https://adamdurrant.co.uk/' />
        <meta property='og:title' content={pageTitle} />
        <meta property='og:description' content={description} />
        <meta name='twitter:title' content={pageTitle} />
        <meta name='twitter:description' content={description} />
        <StructuredData data={structuredData} />
      </Head>
      <main className={util.page} id='recentsPage'>
        <div className={styles.homeColumn}>
          <header className={styles.hero}>
            <div className={styles.heroGlow} aria-hidden='true' />
            <PhoneStatus />
            <NowChip />
            {/* The greeting depends on the visitor's hour: the script right
                after it writes it in before the first paint. */}
            <h1 className={styles.homeGreetingTitle} suppressHydrationWarning>
              {greeting || "\u00a0"}
            </h1>
            <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: heroScript }} />
            <p className={styles.lead}>
              I&apos;m Adam Durrant, a former{" "}
              <a className={util.textLink} href='https://www.brainlabsdigital.com/'>
                Brainlabs
              </a>{" "}
              SEO consultant turned full-stack developer.
            </p>
            <div className={styles.actions}>
              <Link href='/about' className={util.primaryButton}>
                More about me <GoArrow />
              </Link>
              <button type='button' className={util.secondaryButton} onClick={openContact}>
                Get in touch
              </button>
              {/* Shown once every tip is closed: by heroScript's mark before
                  the page's JavaScript runs, then by React. Always in the
                  HTML, so the row doesn't change when the page hydrates. */}
              <button
                type='button'
                className={styles.textButton + " " + styles.showTips}
                data-shown={!isVisible || undefined}
                onClick={resetOnboarding}
              >
                Show tips again
              </button>
            </div>
          </header>
          <AnimatePresence mode={"sync"}>
            {isVisible && (
              <motion.div
                className={styles.introContainer}
                layout
                initial={{
                  opacity: 0,
                  transition: { duration: 0.2, ease: "easeOut" },
                }}
                animate={{
                  opacity: 1,
                  transition: { delay: 0.25, duration: 0.4, ease: "easeInOut" },
                }}
                exit={{
                  opacity: 0,
                  height: 0,
                  transition: { duration: 0.5, ease: "easeInOut" },
                }}
              >
                <AnimatePresence mode={"popLayout"}>
                  {currentTips.map((tip) => (
                    <OnboardingCard
                      key={tip.id}
                      handleDismiss={handleOnboardingDismiss}
                      id={tip.id}
                      text={tip.text}
                      ctaText={tip.ctaText}
                      ctaLink={tip.ctaLink}
                      ref={React.createRef()}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
          <div className={styles.homeSectionContainer}>
            <h2 className={styles.homeSectionTitle}>Personal updates</h2>
            <Link legacyBehavior href='/about#about-update'>
              <a className={styles.homeLinkButton}>View all</a>
            </Link>
          </div>
          <ul className={styles.homeUpdatesGrid}>
            {data.map((item) => (
              <HomeUpdatesTile
                key={item.id}
                logoUrl={item.properties.icon.url}
                title={item.properties.Name.title[0].plain_text}
                content={item.properties.Description.rich_text}
                url={item.properties.URL.url}
                date={item.properties.Date.date.start}
              />
            ))}
          </ul>
          <div className={styles.homeSectionContainer}>
            <h2 className={styles.homeSectionTitle}>Recent writing</h2>
            <Link legacyBehavior href='/blog'>
              <a className={styles.homeLinkButton}>View all</a>
            </Link>
          </div>
          <ul className={styles.homeWritingGrid}>
            {blogs.map((blog, index) => {
              return (
                <BlogTile
                  key={index}
                  image={blog.featuredImage}
                  title={blog.title}
                  excerpt={blog.excerpt}
                  url={blog.slug}
                />
              )
            })}
          </ul>
          <div className={styles.homeSectionContainer}>
            <h2 className={styles.homeSectionTitle}>Reading list</h2>
            <Link legacyBehavior href='/reading-list'>
              <a className={styles.homeLinkButton}>View all</a>
            </Link>
          </div>
          <ul className={styles.homeReadingGrid}>
            {readingList.map((link) => (
              <ReadingListTile
                key={link.id}
                title={link.properties.Name.title[0].plain_text}
                url={link.properties.URL.url}
                date={link.created_time}
                fav={link.properties.Fav.checkbox}
                tags={link.properties.Tags.multi_select}
              />
            ))}
          </ul>
          
          <div className={styles.homeSectionContainer}>
            <h2 className={styles.homeSectionTitle}>Latest tools</h2>
            <Link legacyBehavior href='/tools'>
              <a className={styles.homeLinkButton}>View all</a>
            </Link>
          </div>
          <ul className={styles.homeToolsGrid}>
            {toolsList.map((tool) => (
              <ToolsListTile
                key={tool.id}
                title={tool.properties.Name.title[0].plain_text}
                url={tool.properties.URL.url}
                imageUrl={tool.properties.image.url}
                content={tool.properties.Body.rich_text[0].plain_text}
              />
            ))}
          </ul>
        </div>
      </main>
    </>
  );
}
//notion API
export const getStaticProps = async () => {
  const notion = new Client({
    auth: process.env.NOTION_TOKEN,
  });

  const response = await notion.databases.query({
    database_id: process.env.UPDATES_DATABASE_ID,
    filter: {
      and: [
        {
          property: "Display",
          checkbox: {
            equals: true,
          },
        },
      ],
    },
    sorts: [
      {
        property: "Date",
        direction: "descending",
      },
    ],
    page_size: 4,
  });

  const toolsListResponse = await notion.databases.query({
    database_id: process.env.TOOLS_DATABASE_ID,
    filter: {
      and: [
        {
          property: "Display",
          checkbox: {
            equals: true,
          },
        },
      ],
    },
    page_size: 4,
  });


  const readingListResponse = await notion.databases.query({
    database_id: process.env.READING_LIST_DATABASE_ID,
    filter: {
      and: [
        {
          property: "Display",
          checkbox: {
            equals: true,
          },
        },
      ],
    },
    sorts: [
      {
        property: "Created",
        direction: "descending",
      },
    ],
    page_size: 8,
  });

  const blogPosts = await request({
    query: POSTS_QUERY
  });

  return {
    props: {
      data: response.results,
      posts: blogPosts,
      readingList: readingListResponse.results,
      toolsList: toolsListResponse.results
    },
    revalidate: 5,
  };
};

const POSTS_QUERY = ` 
query Posts {
  allPosts(orderBy: publishDate_DESC, filter: {}, first: "4") {
    title
    slug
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
    excerpt
  }
}
`;