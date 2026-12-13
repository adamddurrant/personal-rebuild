import { Html, Head, Main, NextScript } from "next/document";

// Tag <html> with the visitor's part of the day before the first paint, so
// the accent and the glows start in the right colour instead of fading into
// it after load. _app.js (useDaypart) keeps it up to date while the tab is
// open. Keep the hours in step with that hook.
const setDaypart = `(function(){try{var h=new Date().getHours();document.documentElement.dataset.daypart=h>=5&&h<12?"morning":h>=12&&h<18?"afternoon":h>=18&&h<22?"evening":"night"}catch(e){}})()`;

export default function Document() {
  return (
    <Html lang='en'>
      <Head />
      <body>
        <script dangerouslySetInnerHTML={{ __html: setDaypart }} />
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
