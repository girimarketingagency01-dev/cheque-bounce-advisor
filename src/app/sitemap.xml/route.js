
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const BASE_URL = "https://chequebounceadvisor.com";

const WORDPRESS_API =
  "https://chequebounceadvisor.com/old-web/wp-json/wp/v2/posts";

const routes = [
  "",
  "/about-us",
  "/contact",
  "/faq",
  "/privacy-policy",
  "/terms-and-conditions",
  "/service",
  "/service/bank-nbfc",
  "/service/bank-nbfc/cheque-bounce",
  "/service/bank-nbfc/cheque-misuse",
  "/service/business",
  "/service/business/cheque-bounce",
  "/service/business/cheque-misuse",
  "/service/individual",
  "/service/individual/cheque-bounce",
  "/service/individual/cheque-misuse",
  "/blog",
];

// Convert valid dates into ISO 8601 format.
// WordPress modified_gmt values without timezone are treated as UTC.
function normalizeDate(value, assumeUTC = false) {
  if (!value || typeof value !== "string") return null;

  let dateValue = value.trim();

  if (!dateValue) return null;

  if (
    assumeUTC &&
    /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}$/.test(dateValue)
  ) {
    dateValue = dateValue.replace(" ", "T") + "Z";
  }

  const timestamp = Date.parse(dateValue);

  if (!Number.isFinite(timestamp)) return null;

  const date = new Date(timestamp);

  if (Number.isNaN(date.getTime())) return null;

  return date.toISOString();
}

function escapeXML(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const urls = routes.map((route) => ({
    loc: `${BASE_URL}${route}`,
  }));

  try {
    const response = await fetch(
      `${WORDPRESS_API}?per_page=100&_fields=slug,modified_gmt,date`,
      { cache: "no-store" }
    );

    if (response.ok) {
      const posts = await response.json();

      if (Array.isArray(posts)) {
        for (const post of posts) {
          if (!post.slug) continue;

          const lastmod =
            normalizeDate(post.modified_gmt, true) ||
            normalizeDate(post.date);

          const item = {
            loc: `${BASE_URL}/blog/${encodeURIComponent(post.slug)}`,
          };

          // Add lastmod only when a valid date is available.
          if (lastmod) {
            item.lastmod = lastmod;
          }

          urls.push(item);
        }
      }
    } else {
      console.error(
        "Sitemap WordPress API status:",
        response.status
      );
    }
  } catch (error) {
    console.error("Sitemap WordPress fetch failed:", error);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (item) => `  <url>
    <loc>${escapeXML(item.loc)}</loc>${item.lastmod ? `
    <lastmod>${item.lastmod}</lastmod>` : ""}
  </url>`
  )
  .join("\n")}
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
