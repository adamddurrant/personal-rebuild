// Formats a date as it was written, the same on the server and in every
// visitor's timezone. Dates arrive as "2022-01-01" (DatoCMS, Notion) or as UK
// midnight, "2021-05-18T00:00:00.000+01:00" (Notion). new Date("2022-01-01") is
// UTC midnight, which is still 31 December in New York: a visitor west of the
// UK would see the day before (or the month before), and React would find the
// page different from the server's. So keep only the written day, and format
// it in UTC.
export default function formatDate(dateString, options, locale = "en-GB") {
  const day = new Date(String(dateString).slice(0, 10) + "T00:00:00Z");
  return day.toLocaleDateString(locale, { ...options, timeZone: "UTC" });
}
