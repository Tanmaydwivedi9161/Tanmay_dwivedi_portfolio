import { copyFileSync, cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = join(root, "_site");
const files = ["favicon.png", "portrait.webp", "robots.txt", "site.js", "social-preview.jpg", "styles.css"];
const folders = ["logos", "teaching-media"];
const marker = "  <!-- publication-metadata -->";
let page = readFileSync(join(root, "index.html"), "utf8");

const domain = [process.env.PORTFOLIO_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL, process.env.VERCEL_URL]
  .map((value) => value?.trim())
  .find(Boolean);
let base;

if (domain) {
  const url = new URL(domain.includes("://") ? domain : `https://${domain}`);
  if (!["https:", "http:"].includes(url.protocol) || !url.hostname
      || url.username || url.password || url.search || url.hash) {
    throw new Error("Use a public HTTPS URL without credentials, a query, or a fragment.");
  }
  url.protocol = "https:";
  url.pathname = url.pathname.replace(/\/+$/, "") + "/";
  base = url.href;
  page = page.replace(marker, `  ${publicationMetadata(base)}`)
    .replace('name="twitter:card" content="summary"', 'name="twitter:card" content="summary_large_image"');
} else {
  page = page.replace(marker, "");
}

rmSync(output, { recursive: true, force: true });
mkdirSync(output);
for (const file of files) copyFileSync(join(root, file), join(output, file));
for (const folder of folders) cpSync(join(root, folder), join(output, folder), { recursive: true });
writeFileSync(join(output, "index.html"), page);

if (base) {
  const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n'
    + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
    + `<url><loc>${escapeMarkup(base)}</loc></url></urlset>\n`;
  writeFileSync(join(output, "sitemap.xml"), sitemap);
  const robots = readFileSync(join(output, "robots.txt"), "utf8");
  writeFileSync(join(output, "robots.txt"), `${robots}\nSitemap: ${base}sitemap.xml\n`);
}

function publicationMetadata(url) {
  const image = url + "social-preview.jpg";
  const alt = "Tanmay Dwivedi, AI instructor and software development mentor";
  const tags = [
    `<link rel="canonical" href="${escapeMarkup(url)}">`,
    `<meta property="og:url" content="${escapeMarkup(url)}">`,
    `<meta property="og:image" content="${escapeMarkup(image)}">`,
    '<meta property="og:image:type" content="image/jpeg">',
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="${alt}">`,
    `<meta name="twitter:image" content="${escapeMarkup(image)}">`,
    `<meta name="twitter:image:alt" content="${alt}">`,
  ];
  const profile = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url,
    mainEntity: {
      "@type": "Person",
      name: "Tanmay Dwivedi",
      jobTitle: "AI Instructor and Software Development Mentor",
      url,
      image: url + "portrait.webp",
      sameAs: [
        "https://www.linkedin.com/in/tanmaydwivedi9161/",
        "https://github.com/Tanmaydwivedi9161",
      ],
    },
  };
  const schema = JSON.stringify(profile).replaceAll("<", "\\u003c");
  tags.push(`<script type="application/ld+json">${schema}</script>`);
  return tags.join("\n  ");
}

function escapeMarkup(value) {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
