import "../styles/tokens.css";
import "../styles/globals.css";
import Menu from "../components/menu";
import { ThemeProvider, useTheme } from "next-themes";
import Background from "../components/background";
import Head from "next/head";
import { Toaster } from "react-hot-toast";
import { useRouter } from "next/router";
import { useEffect, useState } from 'react';
import { initMixpanel, trackPageView } from '../lib/mixpanelClient';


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

// Pages router has no built-in page transitions, so wrap each route change in
// a View Transition: snapshot the old page when the change starts, and let the
// browser animate to the new one once it has rendered (CSS in globals.css).
function usePageTransitions(router) {
  useEffect(() => {
    if (!document.startViewTransition) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let finish = null;

    // routeChangeComplete fires after React has committed the new page, so the
    // browser can snapshot it straight away. (Don't wait for an animation frame
    // here: frames are paused while a transition is capturing, so it would hang
    // until the browser's timeout.)
    const done = () => {
      if (!finish) return;
      const f = finish;
      finish = null;
      f();
    };
    const start = (url, { shallow } = {}) => {
      if (shallow || reduce.matches) return;
      const here = window.location.pathname + window.location.search;
      if (url.split("#")[0] === here) return;
      done();
      const rendered = new Promise((resolve) => (finish = resolve));
      const transition = document.startViewTransition(() => rendered);
      // The screen holds still while the browser waits for the new page. If
      // its data is slow to arrive (dev, or a slow network), give up on the
      // animation so the page stays live, and just swap when it's ready.
      const slow = setTimeout(() => transition.skipTransition(), 500);
      transition.updateCallbackDone.catch(() => {}).finally(() => clearTimeout(slow));
      // A skipped transition is harmless: the page still changes.
      transition.ready.catch(() => {});
      transition.finished.catch(() => {});
    };

    router.events.on("routeChangeStart", start);
    router.events.on("routeChangeComplete", done);
    router.events.on("routeChangeError", done);
    return () => {
      router.events.off("routeChangeStart", start);
      router.events.off("routeChangeComplete", done);
      router.events.off("routeChangeError", done);
      done();
    };
  }, [router.events]);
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

  usePageTransitions(router);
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
        <Head>
          <link rel="canonical" href={canonicalUrl} />
          <link
            rel='preload'
            href='/fonts/AktivGroteskVF_W_Wght.woff2'
            as='font'
            type='font/woff2'
            crossOrigin='anonymous'
          />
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
