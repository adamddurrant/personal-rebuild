import "../styles/tokens.css";
import "../styles/globals.css";
import Menu from "../components/menu";
import { ThemeProvider, useTheme } from "next-themes";
import Background from "../components/background";
import Head from "next/head";
import { Toaster } from "react-hot-toast";
import Router, { useRouter } from "next/router";
import { useEffect, useState } from 'react';
import { initMixpanel, trackPageView } from '../lib/mixpanelClient';
import localFont from "next/font/local";

// Aktiv Grotesk, through next/font: it's preloaded on every page and cached
// for good, and until it arrives the text is set in a fallback (Arial)
// resized to the same proportions, so nothing moves when it swaps in. The
// family is handed to the stylesheets as --font-aktiv (tokens.css).
const aktiv = localFont({
  src: "../public/fonts/AktivGroteskVF_W_Wght.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
});


// The status bar / browser chrome colour on phones, matching the page.
const THEME_COLOR = { light: "#fdfcfa", dark: "#131211" };

function ThemeColor() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const color = mounted && resolvedTheme === "dark" ? THEME_COLOR.dark : THEME_COLOR.light;
  return (
    <Head>
      <meta name='theme-color' content={color} />
    </Head>
  );
}

// Tags <html> with the visitor's part of the day, which tints the logo, the
// background wash and the home hero (hues in tokens.css). Checked each minute
// so a tab left open moves on from morning to afternoon. (_document.js sets
// the first value before paint; keep the hours here in step with it.)
function useDaypart() {
  useEffect(() => {
    const set = () => {
      const h = new Date().getHours();
      document.documentElement.dataset.daypart =
        h >= 5 && h < 12 ? "morning" : h < 18 && h >= 12 ? "afternoon" : h >= 18 && h < 22 ? "evening" : "night";
    };
    set();
    const id = setInterval(set, 60000);
    return () => clearInterval(id);
  }, []);
}

// Pages router has no built-in page transitions, so each navigation runs
// inside a View Transition (CSS in globals.css). The route change must start
// inside the transition's update callback, which the browser calls only once
// it has snapshotted the old page. Starting the transition on routeChangeStart
// was too late: a prefetched page renders before the browser's next frame, so
// the "old" snapshot was already the new page and its title showed twice.
// So <Link> and router.push/replace go through here. Back and forward don't:
// they swap straight away, and phones keep their own swipe-back animation.
function usePageTransitions() {
  useEffect(() => {
    const router = Router.router; // the instance behind useRouter() and <Link>
    if (!document.startViewTransition || !router) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    // Only a new page animates, not a filter or a #hash on the same one.
    const newPage = (url, as) => {
      const to = as ?? url;
      const path = typeof to === "string" ? new URL(to, location.href).pathname : to?.pathname;
      return !!path && path !== location.pathname;
    };

    const wrap = (method) => {
      const go = router[method];
      router[method] = (...args) => {
        const [url, as, options] = args;
        if (reduce.matches || options?.shallow || !newPage(url, as)) return go.apply(router, args);
        return new Promise((resolve, reject) => {
          const transition = document.startViewTransition(() => {
            const navigation = new Promise((done) => done(go.apply(router, args)));
            navigation.then(resolve, reject);
            return navigation;
          });
          // The screen holds still while the browser waits for the new page.
          // If its data is slow to arrive (dev, or a slow network), give up on
          // the animation so the page stays live, and just swap when it's ready.
          const slow = setTimeout(() => transition.skipTransition(), 500);
          transition.updateCallbackDone.catch(() => {}).finally(() => clearTimeout(slow));
          // A skipped transition is harmless: the page still changes.
          transition.ready.catch(() => {});
          transition.finished.catch(() => {});
        });
      };
      return () => (router[method] = go);
    };
    const unwrap = ["push", "replace"].map(wrap);
    return () => unwrap.forEach((restore) => restore());
  }, []);
}

function MyApp({ Component, pageProps }) {

  const router = useRouter();
  // Strip query/hash, drop a trailing "/index" (static export) and any trailing
  // slashes. Only the homepage keeps a trailing slash; inner pages have none.
  const path = (router.asPath || "/")
    .split("?")[0]
    .split("#")[0]
    .replace(/\/index$/, "")
    .replace(/\/+$/, "");
  const canonicalUrl = `https://adamdurrant.co.uk${path || "/"}`;

  usePageTransitions();
  useDaypart();

  useEffect(() => {
    initMixpanel();

    const handleRouteChange = (url) => {
      trackPageView(url); // Track pageviews
    };

    // Track page views on route change
    router.events.on('routeChangeComplete', handleRouteChange);

    return () => {
      router.events.off('routeChangeComplete', handleRouteChange);
    };
  }, [router.events]);

  return (
    <ThemeProvider attribute='class' value={{ dark: "dark-theme" }}>
      <>
        <style jsx global>{`
          :root {
            --font-aktiv: ${aktiv.style.fontFamily};
          }
        `}</style>
        <Head>
          <link rel="canonical" href={canonicalUrl} />
          <link
            href='/favicon-small.png'
            rel='shortcut icon'
            type='image/x-icon'
          />
          <meta
            name='viewport'
            content='width=device-width, initial-scale=1, viewport-fit=cover'
          />
          <link rel='manifest' href='/manifest.webmanifest' />
          <link href='/icons/app/apple-touch-icon.png' rel='apple-touch-icon' />
          <meta name='apple-mobile-web-app-capable' content='yes' />
          <meta name='mobile-web-app-capable' content='yes' />
          <meta name='apple-mobile-web-app-title' content='Adam Durrant' />
          <meta
            name='apple-mobile-web-app-status-bar-style'
            content='default'
          />
          <meta
            property='og:image'
            content='https://adamdurrant.co.uk/og/og.jpg'
          />
          <meta property='og:type' content='website' />
          <meta
            name='twitter:image'
            content='https://adamdurrant.co.uk/og/og.jpg'
          />
        </Head>
        <ThemeColor />
        <Toaster
          toastOptions={{
            duration: 1500,
            style: {
              padding: "3px",
              borderRadius: "6px",
              fontSize: "14px",
            },
          }}
        />
        <div className="base"></div>
        <Background />
        <Menu />
        <Component {...pageProps} />
      </>
    </ThemeProvider>
  );
}

export default MyApp;
