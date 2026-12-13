// Mixpanel analytics, kept off the critical path.
//
// The default mixpanel-browser build carries its session recorder (rrweb):
// about a megabyte, most of the site's shared JavaScript, and all of it had to
// run before any page could hydrate. So it now loads only once the page has
// finished loading and the browser is idle, and it's the build that leaves the
// recorder out (it fetches the recorder itself if recording is ever switched
// on). Page views tracked before then wait for it.

const MIXPANEL_TOKEN = process.env.NEXT_PUBLIC_MIXPANEL_TOKEN;

let ready = null; // resolves to the initialised mixpanel

function load() {
  if (!ready) {
    ready = new Promise((resolve, reject) => {
      const start = () =>
        import("mixpanel-browser/dist/mixpanel-with-async-recorder.cjs.js")
          .then((module) => {
            const mixpanel = module.default || module;
            mixpanel.init(MIXPANEL_TOKEN, { autocapture: true, api_host: "https://api-eu.mixpanel.com" });
            resolve(mixpanel);
          })
          .catch(reject);
      const whenIdle = () =>
        "requestIdleCallback" in window ? requestIdleCallback(start, { timeout: 3000 }) : setTimeout(start, 1);
      if (document.readyState === "complete") whenIdle();
      else window.addEventListener("load", whenIdle, { once: true });
    });
  }
  return ready;
}

export const initMixpanel = () => {
  if (!MIXPANEL_TOKEN) {
    console.warn("Mixpanel token is missing!");
    return;
  }
  load().catch(() => {});
};

export const trackPageView = (url) => {
  if (!MIXPANEL_TOKEN) return;
  load()
    .then((mixpanel) => mixpanel.track("Page View", { page: url }))
    .catch(() => {});
};
