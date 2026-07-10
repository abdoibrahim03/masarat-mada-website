import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const partners = [
  { file: "01-alsaif-cpa.webp", alt: "ALSAIF CPA", width: "374", height: "154", modifier: "wide" },
  { file: "02-real-estate-development-fund.webp", alt: "صندوق التنمية العقارية", width: "436", height: "303", modifier: "" },
  { file: "03-tower-square.webp", alt: "Tower Square", width: "387", height: "364", modifier: "" },
  { file: "04-ministry-of-commerce.webp", alt: "وزارة التجارة", width: "800", height: "282", modifier: "wide" },
  { file: "05-saudi-business-center.webp", alt: "المركز السعودي للأعمال", width: "353", height: "95", modifier: "wide" },
  { file: "06-tav.webp", alt: "TAV", width: "800", height: "562", modifier: "" },
  { file: "07-tajreed-hotel.webp", alt: "Tajreed Hotel", width: "547", height: "716", modifier: "tall" },
  { file: "08-ayan-hotel.webp", alt: "فندق أيان", width: "402", height: "309", modifier: "" },
  { file: "09-squadio.webp", alt: "Squadio", width: "403", height: "144", modifier: "wide" },
  { file: "10-aldahyan-endowments.webp", alt: "أوقاف الضحيان", width: "800", height: "576", modifier: "" },
  { file: "11-confident.webp", alt: "Confident", width: "737", height: "379", modifier: "wide" },
  { file: "12-divina.webp", alt: "Divina", width: "800", height: "170", modifier: "wide" },
  { file: "13-woods.webp", alt: "Woods", width: "800", height: "780", modifier: "" },
  { file: "14-sololas.webp", alt: "Sololas", width: "340", height: "170", modifier: "wide" },
  { file: "15-reflect-clinic.webp", alt: "Reflect Clinic", width: "800", height: "412", modifier: "wide" },
  { file: "16-sefiya-cafe.webp", alt: "سيفييا كافيه", width: "444", height: "656", modifier: "tall" },
  { file: "17-lucent.webp", alt: "لوسنت", width: "400", height: "400", modifier: "" },
  { file: "18-nasj.webp", alt: "NASJ", width: "451", height: "506", modifier: "tall" },
  { file: "19-ya-hala.webp", alt: "يا هلا", width: "800", height: "485", modifier: "" },
];

function attribute(tag, name) {
  return tag.match(new RegExp(`${name}="([^"]*)"`))?.[1] ?? null;
}

function verifyAssets() {
  const assetDir = join(root, "assets", "partners");
  assert.ok(existsSync(assetDir), "assets/partners must exist");

  const actual = readdirSync(assetDir).filter((name) => name.endsWith(".webp")).sort();
  assert.deepEqual(actual, partners.map(({ file }) => file), "partner asset names or count differ");

  for (const { file } of partners) {
    const data = readFileSync(join(assetDir, file));
    assert.ok(data.length > 12, `${file} is empty`);
    assert.equal(data.subarray(0, 4).toString("ascii"), "RIFF", `${file} lacks a RIFF header`);
    assert.equal(data.subarray(8, 12).toString("ascii"), "WEBP", `${file} is not WebP`);
  }

  console.log("Partner asset verification passed: 19 WebP files.");
}

function partnerSection(html, pagePath) {
  const marker = '<section class="section partners-section"';
  const start = html.indexOf(marker);
  assert.notEqual(start, -1, `${pagePath} lacks .partners-section`);
  const end = html.indexOf("</section>", start);
  assert.notEqual(end, -1, `${pagePath} partner section is not closed`);
  return { start, end: end + "</section>".length, html: html.slice(start, end + "</section>".length) };
}

function verifyPage({ pagePath, kicker, heading, listLabel, nextMarker }) {
  const html = readFileSync(join(root, pagePath), "utf8");
  const fieldStart = html.indexOf('<section class="section field-section"');
  assert.notEqual(fieldStart, -1, `${pagePath} lacks .field-section`);
  const fieldEnd = html.indexOf("</section>", fieldStart) + "</section>".length;
  const section = partnerSection(html, pagePath);
  const nextStart = html.indexOf(nextMarker, section.end);

  assert.equal(html.slice(fieldEnd, section.start).trim(), "", `${pagePath} partner section must immediately follow .field-section`);
  assert.notEqual(nextStart, -1, `${pagePath} lacks the expected section after the partner wall`);
  assert.equal(html.slice(section.end, nextStart).trim(), "", `${pagePath} partner section must immediately precede the expected next section`);
  assert.ok(section.html.includes(`<p class="section-kicker">${kicker}</p>`), `${pagePath} has incorrect kicker copy`);
  assert.ok(section.html.includes(`<h2 id="partners-title">${heading}</h2>`), `${pagePath} has incorrect heading copy`);
  assert.ok(section.html.includes(`<ul class="partners-grid" aria-label="${listLabel}">`), `${pagePath} has incorrect list labeling`);

  const items = [...section.html.matchAll(/<li class="([^"]+)">\s*(<img\b[^>]*>)\s*<\/li>/g)];
  assert.equal(items.length, partners.length, `${pagePath} must contain 19 partner list items`);

  items.forEach(([, className, image], index) => {
    const expected = partners[index];
    const expectedClass = `partner-logo${expected.modifier ? ` partner-logo--${expected.modifier}` : ""}`;
    assert.equal(className, expectedClass, `${pagePath} has incorrect class at position ${index + 1}`);
    assert.equal(attribute(image, "src"), `/assets/partners/${expected.file}`, `${pagePath} has incorrect asset at position ${index + 1}`);
    assert.equal(attribute(image, "alt"), expected.alt, `${pagePath} has incorrect alt text at position ${index + 1}`);
    assert.equal(attribute(image, "width"), expected.width, `${pagePath} has incorrect width at position ${index + 1}`);
    assert.equal(attribute(image, "height"), expected.height, `${pagePath} has incorrect height at position ${index + 1}`);
    assert.equal(attribute(image, "loading"), "lazy", `${pagePath} image ${index + 1} must lazy-load`);
    assert.equal(attribute(image, "decoding"), "async", `${pagePath} image ${index + 1} must decode asynchronously`);
    assert.equal(attribute(image, "fetchpriority"), "low", `${pagePath} image ${index + 1} must have low fetch priority`);
  });
}

function verifyMarkup() {
  verifyPage({
    pagePath: "index.html",
    kicker: "ثقة نعتز بها",
    heading: "الجهات التي نخدمها",
    listLabel: "الجهات التي تخدمها مسارات مدى",
    nextMarker: '<section class="section why-section"',
  });
  verifyPage({
    pagePath: "en/index.html",
    kicker: "Trusted presence",
    heading: "Organizations we serve",
    listLabel: "Organizations served by MSARAT MADA",
    nextMarker: '<section class="section services-section"',
  });
  console.log("Partner markup verification passed: 2 pages × 19 logos.");
}

function verifyStyles() {
  const css = readFileSync(join(root, "styles.css"), "utf8");
  const requirements = [
    ".partners-section {",
    ".partners-grid {",
    "flex: 0 1 calc((100% - 56px) / 5);",
    ".partner-logo--wide img {",
    ".partner-logo--tall img {",
    "@media (max-width: 900px)",
    "flex: 0 1 calc((100% - 28px) / 3);",
    "@media (max-width: 640px)",
    "flex: 0 1 calc((100% - 14px) / 2);",
    "@media (prefers-reduced-motion: reduce)",
  ];
  for (const requirement of requirements) {
    assert.ok(css.includes(requirement), `styles.css lacks: ${requirement}`);
  }
  console.log("Partner style verification passed: base, 900px, 640px, and reduced-motion rules found.");
}

const mode = process.argv[2] ?? "--all";
const modes = new Set(["--assets", "--markup", "--styles", "--all"]);

if (!modes.has(mode)) {
  console.error("Usage: node tests/verify-partners.mjs [--assets|--markup|--styles|--all]");
  process.exit(2);
}

try {
  if (mode === "--assets" || mode === "--all") verifyAssets();
  if (mode === "--markup" || mode === "--all") verifyMarkup();
  if (mode === "--styles" || mode === "--all") verifyStyles();
  if (mode === "--all") console.log("All partner verification checks passed.");
} catch (error) {
  console.error(`Partner verification failed: ${error.message}`);
  process.exit(1);
}
