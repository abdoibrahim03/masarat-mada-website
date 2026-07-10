# Organizations We Serve Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an accessible, responsive 19-logo “Organizations we serve” wall to the Arabic and English home pages using optimized lossless WebP assets in the required priority order.

**Architecture:** Keep the feature static and dependency-free at runtime: both home pages contain localized semantic markup, while one shared CSS component controls the visual treatment and responsive 5/3/2-column wrapping. A reproducible Python/Pillow conversion script prepares the logo files, and a Node standard-library verification script checks the assets, markup, placement, ordering, loading attributes, and CSS contract.

**Tech Stack:** Static HTML5, shared CSS, Node.js 24 standard library for verification, Python 3 with Pillow 12 for deterministic image conversion.

## Global Constraints

- Use “الجهات التي نخدمها” and “Organizations we serve”; never use “partners,” “شركاؤنا,” “clients,” or “عملاؤنا.”
- Insert the section immediately after `.field-section`: before `.why-section` in `index.html` and before `.services-section` in `en/index.html`.
- Preserve the exact 19-item priority order documented in `docs/superpowers/specs/2026-07-10-organizations-we-serve-design.md`.
- Store lossless WebP outputs in `assets/partners/`, trim only fully transparent outer pixels when present, cap the longest edge at 800px, preserve source alpha and aspect ratio, and never enlarge a source. The current inputs are fully opaque; do not synthesize transparency or remove their white backgrounds.
- Use five equal cards above 900px, three from 641px through 900px, and two at 640px and below; center incomplete final rows.
- Use equal white cards on `var(--soft)`, preserve original logo colors, avoid cropping, grayscale, heavy shadows, and JavaScript.
- Add `width`, `height`, `loading="lazy"`, `decoding="async"`, and `fetchpriority="low"` to every partner image.
- Do not modify or stage the existing untracked `.omo/`, `.superpowers/`, or `productContext.md` files.

---

## File Map

- Create `tests/verify-partners.mjs`: deterministic asset, HTML, and CSS contract checks with no npm dependencies.
- Create `scripts/convert_partner_logos.py`: reproducible PNG trimming, resizing, and lossless WebP conversion.
- Create `assets/partners/*.webp`: the 19 production logo assets.
- Modify `index.html`: Arabic section copy and ordered semantic logo list.
- Modify `en/index.html`: English section copy and the same ordered semantic logo list.
- Modify `styles.css`: isolated partner-wall component, responsive sizes, hover treatment, and reduced-motion behavior.

### Task 1: Add the failing feature contract

**Files:**
- Create: `tests/verify-partners.mjs`

**Interfaces:**
- Consumes: repository root files and the approved order from the design spec.
- Produces: CLI modes `--assets`, `--markup`, `--styles`, and `--all`; exit code `0` on success and `1` with a precise diagnostic on failure.

- [ ] **Step 1: Create the dependency-free verification script**

Add `tests/verify-partners.mjs` with this complete content:

```js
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
```

- [ ] **Step 2: Run the contract before implementation**

Run:

```bash
node tests/verify-partners.mjs --all
```

Expected: exit code `1` and `Partner verification failed: assets/partners must exist`.

- [ ] **Step 3: Commit the failing contract**

```bash
git add tests/verify-partners.mjs
git commit -m "test: define partner logo wall contract"
```

### Task 2: Convert and add the production logo assets

**Files:**
- Create: `scripts/convert_partner_logos.py`
- Create: `assets/partners/01-alsaif-cpa.webp`
- Create: `assets/partners/02-real-estate-development-fund.webp`
- Create: `assets/partners/03-tower-square.webp`
- Create: `assets/partners/04-ministry-of-commerce.webp`
- Create: `assets/partners/05-saudi-business-center.webp`
- Create: `assets/partners/06-tav.webp`
- Create: `assets/partners/07-tajreed-hotel.webp`
- Create: `assets/partners/08-ayan-hotel.webp`
- Create: `assets/partners/09-squadio.webp`
- Create: `assets/partners/10-aldahyan-endowments.webp`
- Create: `assets/partners/11-confident.webp`
- Create: `assets/partners/12-divina.webp`
- Create: `assets/partners/13-woods.webp`
- Create: `assets/partners/14-sololas.webp`
- Create: `assets/partners/15-reflect-clinic.webp`
- Create: `assets/partners/16-sefiya-cafe.webp`
- Create: `assets/partners/17-lucent.webp`
- Create: `assets/partners/18-nasj.webp`
- Create: `assets/partners/19-ya-hala.webp`

**Interfaces:**
- Consumes: 19 PNG files in `/Users/abdoibrahim03/Downloads/masarat_mada_arabic_deck_html/assets/logos` and Pillow’s `Image` API.
- Produces: exactly 19 lossless WebP files with deterministic names and printed output dimensions.

- [ ] **Step 1: Create the deterministic conversion script**

Add `scripts/convert_partner_logos.py`:

```python
from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_SOURCE = Path("/Users/abdoibrahim03/Downloads/masarat_mada_arabic_deck_html/assets/logos")
DEFAULT_OUTPUT = ROOT / "assets" / "partners"
MAX_EDGE = 800

LOGOS = (
    ("ALSAIF CPA.png", "01-alsaif-cpa.webp"),
    ("صندوق التنميه العقاريه.png", "02-real-estate-development-fund.webp"),
    ("Tower Square.png", "03-tower-square.webp"),
    ("Logo_Ministry_of_Commerce_svg.png", "04-ministry-of-commerce.webp"),
    ("المركز السعودي للاعمال.png", "05-saudi-business-center.webp"),
    ("TAV.png", "06-tav.webp"),
    ("Tajreed Hotel.png", "07-tajreed-hotel.webp"),
    ("فندق ايان.png", "08-ayan-hotel.webp"),
    ("Squadio.png", "09-squadio.webp"),
    ("اوقاف الضحيان.png", "10-aldahyan-endowments.webp"),
    ("Confident.png", "11-confident.webp"),
    ("Divina.png", "12-divina.webp"),
    ("Woods.png", "13-woods.webp"),
    ("sololas.png", "14-sololas.webp"),
    ("Refelct clinic.png", "15-reflect-clinic.webp"),
    ("سيفييا كافيه.png", "16-sefiya-cafe.webp"),
    ("لوسنت.png", "17-lucent.webp"),
    ("NASJ.png", "18-nasj.webp"),
    ("يا هلا.png", "19-ya-hala.webp"),
)


def convert(source_dir: Path, output_dir: Path) -> None:
    if not source_dir.is_dir():
        raise FileNotFoundError(f"Logo source directory not found: {source_dir}")

    output_dir.mkdir(parents=True, exist_ok=True)

    for source_name, output_name in LOGOS:
        source = source_dir / source_name
        if not source.is_file():
            raise FileNotFoundError(f"Logo source file not found: {source}")

        with Image.open(source) as opened:
            image = opened.convert("RGBA")

        alpha_bounds = image.getchannel("A").getbbox()
        if alpha_bounds is None:
            raise ValueError(f"Logo is fully transparent: {source}")

        image = image.crop(alpha_bounds)
        image.thumbnail((MAX_EDGE, MAX_EDGE), Image.Resampling.LANCZOS)
        destination = output_dir / output_name
        image.save(destination, "WEBP", lossless=True, method=6, exact=True)

        with Image.open(destination) as verified:
            if verified.format != "WEBP" or verified.size != image.size:
                raise ValueError(f"WebP verification failed: {destination}")

        print(f"{output_name}\t{image.width}x{image.height}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Convert MSARAT MADA partner logos to lossless WebP")
    parser.add_argument("--source", type=Path, default=DEFAULT_SOURCE)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    args = parser.parse_args()
    convert(args.source, args.output)


if __name__ == "__main__":
    main()
```

- [ ] **Step 2: Run the conversion**

Run:

```bash
python3 scripts/convert_partner_logos.py
```

Expected: 19 tab-separated lines. The first is `01-alsaif-cpa.webp	374x154`; the last is `19-ya-hala.webp	800x485`.

- [ ] **Step 3: Verify the binary asset contract**

Run:

```bash
node tests/verify-partners.mjs --assets
```

Expected: `Partner asset verification passed: 19 WebP files.`

- [ ] **Step 4: Commit the conversion pipeline and outputs**

```bash
git add scripts/convert_partner_logos.py assets/partners
git commit -m "feat: add optimized organization logos"
```

### Task 3: Add the bilingual semantic markup

**Files:**
- Modify: `index.html:329`
- Modify: `en/index.html:205`

**Interfaces:**
- Consumes: the 19 exact `/assets/partners/*.webp` URLs and dimensions produced by Task 2.
- Produces: `.partners-section`, `#partners-title`, `.partners-grid`, `.partner-logo`, `.partner-logo--wide`, and `.partner-logo--tall` markup consumed by Task 4’s shared CSS.

- [ ] **Step 1: Insert the Arabic section after `.field-section` and before `.why-section`**

Add this block at `index.html:329`:

```html
    <section class="section partners-section" aria-labelledby="partners-title">
      <div class="container">
        <div class="section-heading">
          <p class="section-kicker">ثقة نعتز بها</p>
          <h2 id="partners-title">الجهات التي نخدمها</h2>
        </div>
        <ul class="partners-grid" aria-label="الجهات التي تخدمها مسارات مدى">
          <li class="partner-logo partner-logo--wide"><img src="/assets/partners/01-alsaif-cpa.webp" alt="ALSAIF CPA" width="374" height="154" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo"><img src="/assets/partners/02-real-estate-development-fund.webp" alt="صندوق التنمية العقارية" width="436" height="303" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo"><img src="/assets/partners/03-tower-square.webp" alt="Tower Square" width="387" height="364" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo partner-logo--wide"><img src="/assets/partners/04-ministry-of-commerce.webp" alt="وزارة التجارة" width="800" height="282" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo partner-logo--wide"><img src="/assets/partners/05-saudi-business-center.webp" alt="المركز السعودي للأعمال" width="353" height="95" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo"><img src="/assets/partners/06-tav.webp" alt="TAV" width="800" height="562" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo partner-logo--tall"><img src="/assets/partners/07-tajreed-hotel.webp" alt="Tajreed Hotel" width="547" height="716" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo"><img src="/assets/partners/08-ayan-hotel.webp" alt="فندق أيان" width="402" height="309" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo partner-logo--wide"><img src="/assets/partners/09-squadio.webp" alt="Squadio" width="403" height="144" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo"><img src="/assets/partners/10-aldahyan-endowments.webp" alt="أوقاف الضحيان" width="800" height="576" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo partner-logo--wide"><img src="/assets/partners/11-confident.webp" alt="Confident" width="737" height="379" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo partner-logo--wide"><img src="/assets/partners/12-divina.webp" alt="Divina" width="800" height="170" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo"><img src="/assets/partners/13-woods.webp" alt="Woods" width="800" height="780" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo partner-logo--wide"><img src="/assets/partners/14-sololas.webp" alt="Sololas" width="340" height="170" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo partner-logo--wide"><img src="/assets/partners/15-reflect-clinic.webp" alt="Reflect Clinic" width="800" height="412" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo partner-logo--tall"><img src="/assets/partners/16-sefiya-cafe.webp" alt="سيفييا كافيه" width="444" height="656" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo"><img src="/assets/partners/17-lucent.webp" alt="لوسنت" width="400" height="400" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo partner-logo--tall"><img src="/assets/partners/18-nasj.webp" alt="NASJ" width="451" height="506" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo"><img src="/assets/partners/19-ya-hala.webp" alt="يا هلا" width="800" height="485" loading="lazy" decoding="async" fetchpriority="low"></li>
        </ul>
      </div>
    </section>
```

- [ ] **Step 2: Insert the English section after `.field-section` and before `.services-section`**

Add this block at `en/index.html:205`:

```html
    <section class="section partners-section" aria-labelledby="partners-title">
      <div class="container">
        <div class="section-heading">
          <p class="section-kicker">Trusted presence</p>
          <h2 id="partners-title">Organizations we serve</h2>
        </div>
        <ul class="partners-grid" aria-label="Organizations served by MSARAT MADA">
          <li class="partner-logo partner-logo--wide"><img src="/assets/partners/01-alsaif-cpa.webp" alt="ALSAIF CPA" width="374" height="154" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo"><img src="/assets/partners/02-real-estate-development-fund.webp" alt="صندوق التنمية العقارية" width="436" height="303" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo"><img src="/assets/partners/03-tower-square.webp" alt="Tower Square" width="387" height="364" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo partner-logo--wide"><img src="/assets/partners/04-ministry-of-commerce.webp" alt="وزارة التجارة" width="800" height="282" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo partner-logo--wide"><img src="/assets/partners/05-saudi-business-center.webp" alt="المركز السعودي للأعمال" width="353" height="95" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo"><img src="/assets/partners/06-tav.webp" alt="TAV" width="800" height="562" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo partner-logo--tall"><img src="/assets/partners/07-tajreed-hotel.webp" alt="Tajreed Hotel" width="547" height="716" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo"><img src="/assets/partners/08-ayan-hotel.webp" alt="فندق أيان" width="402" height="309" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo partner-logo--wide"><img src="/assets/partners/09-squadio.webp" alt="Squadio" width="403" height="144" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo"><img src="/assets/partners/10-aldahyan-endowments.webp" alt="أوقاف الضحيان" width="800" height="576" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo partner-logo--wide"><img src="/assets/partners/11-confident.webp" alt="Confident" width="737" height="379" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo partner-logo--wide"><img src="/assets/partners/12-divina.webp" alt="Divina" width="800" height="170" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo"><img src="/assets/partners/13-woods.webp" alt="Woods" width="800" height="780" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo partner-logo--wide"><img src="/assets/partners/14-sololas.webp" alt="Sololas" width="340" height="170" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo partner-logo--wide"><img src="/assets/partners/15-reflect-clinic.webp" alt="Reflect Clinic" width="800" height="412" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo partner-logo--tall"><img src="/assets/partners/16-sefiya-cafe.webp" alt="سيفييا كافيه" width="444" height="656" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo"><img src="/assets/partners/17-lucent.webp" alt="لوسنت" width="400" height="400" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo partner-logo--tall"><img src="/assets/partners/18-nasj.webp" alt="NASJ" width="451" height="506" loading="lazy" decoding="async" fetchpriority="low"></li>
          <li class="partner-logo"><img src="/assets/partners/19-ya-hala.webp" alt="يا هلا" width="800" height="485" loading="lazy" decoding="async" fetchpriority="low"></li>
        </ul>
      </div>
    </section>
```

- [ ] **Step 3: Run the markup contract**

Run:

```bash
node tests/verify-partners.mjs --markup
```

Expected: `Partner markup verification passed: 2 pages × 19 logos.`

- [ ] **Step 4: Commit the bilingual markup**

```bash
git add index.html en/index.html
git commit -m "feat: add bilingual organizations served sections"
```

### Task 4: Style the responsive logo wall

**Files:**
- Modify: `styles.css:676`

**Interfaces:**
- Consumes: the six class names produced by Task 3 and the existing `--soft`, `--paper`, `--line`, and `--orange` tokens.
- Produces: equal-height centered cards with 5/3/2 wrapping, aspect-ratio modifiers, a 2px hover lift, and reduced-motion behavior.

- [ ] **Step 1: Add the complete isolated component before `.why-section`**

Insert this block at `styles.css:676`:

```css
.partners-section {
  background: var(--soft);
}

.partners-section .section-heading {
  margin-inline: auto;
  text-align: center;
}

.partners-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 14px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.partner-logo {
  height: 120px;
  min-width: 0;
  flex: 0 1 calc((100% - 56px) / 5);
  display: grid;
  place-items: center;
  padding: 18px;
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: 8px;
  transition: transform .22s ease, border-color .22s ease;
}

.partner-logo img {
  width: auto;
  height: auto;
  max-inline-size: 82%;
  max-block-size: 64px;
  object-fit: contain;
}

.partner-logo--wide img {
  max-inline-size: 88%;
  max-block-size: 52px;
}

.partner-logo--tall img {
  max-inline-size: 66%;
  max-block-size: 68px;
}

@media (max-width: 900px) {
  .partner-logo {
    height: 110px;
    flex: 0 1 calc((100% - 28px) / 3);
  }
}

@media (max-width: 640px) {
  .partner-logo {
    height: 100px;
    flex: 0 1 calc((100% - 14px) / 2);
    padding: 14px;
  }
}

@media (hover: hover) {
  .partner-logo:hover {
    border-color: var(--orange);
    transform: translateY(-2px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .partner-logo {
    transition: none;
  }

  .partner-logo:hover {
    transform: none;
  }
}
```

- [ ] **Step 2: Run the style contract**

Run:

```bash
node tests/verify-partners.mjs --styles
```

Expected: `Partner style verification passed: base, 900px, 640px, and reduced-motion rules found.`

- [ ] **Step 3: Run the full automated contract**

Run:

```bash
node tests/verify-partners.mjs --all
```

Expected: all four success lines ending with `All partner verification checks passed.`

- [ ] **Step 4: Commit the responsive presentation**

```bash
git add styles.css
git commit -m "style: polish responsive organization logo wall"
```

### Task 5: Verify the completed experience in both directions

**Files:**
- Verify: `index.html`
- Verify: `en/index.html`
- Verify: `styles.css`
- Verify: `assets/partners/*.webp`

**Interfaces:**
- Consumes: the complete feature from Tasks 1–4.
- Produces: evidence that the automated contract, HTTP loading, size reduction, desktop/tablet/mobile layouts, RTL/LTR flow, and reduced-motion behavior satisfy the acceptance criteria.

- [ ] **Step 1: Re-run all automated checks from a clean shell**

Run:

```bash
node tests/verify-partners.mjs --all
```

Expected:

```text
Partner asset verification passed: 19 WebP files.
Partner markup verification passed: 2 pages × 19 logos.
Partner style verification passed: base, 900px, 640px, and reduced-motion rules found.
All partner verification checks passed.
```

- [ ] **Step 2: Serve the static site locally**

Run in a persistent terminal:

```bash
python3 -m http.server 4173
```

Expected: `Serving HTTP on :: port 4173` or `Serving HTTP on 0.0.0.0 port 4173`.

- [ ] **Step 3: Confirm both pages and all logo assets return successfully**

Run:

```bash
curl --fail --silent --show-error http://localhost:4173/ -o /dev/null
curl --fail --silent --show-error http://localhost:4173/en/ -o /dev/null
for file in assets/partners/*.webp; do curl --fail --silent --show-error "http://localhost:4173/$file" -o /dev/null || exit 1; done
```

Expected: exit code `0` with no output.

- [ ] **Step 4: Compare the source and WebP byte totals**

Run:

```bash
python3 -c 'from pathlib import Path; source=Path("/Users/abdoibrahim03/Downloads/masarat_mada_arabic_deck_html/assets/logos"); output=Path("assets/partners"); source_bytes=sum(path.stat().st_size for path in source.glob("*.png")); output_bytes=sum(path.stat().st_size for path in output.glob("*.webp")); assert output_bytes < source_bytes; print(f"PNG source bytes: {source_bytes}; WebP output bytes: {output_bytes}; reduction: {(1-output_bytes/source_bytes)*100:.1f}%")'
```

Expected: `PNG source bytes: 2441141; WebP output bytes: 1321468; reduction: 45.9%` with Pillow 12.1.0 and the supplied inputs. A different lossless WebP encoder version may change the output byte count, but `WebP output bytes` must remain below `PNG source bytes`.

- [ ] **Step 5: Inspect the Arabic and English pages at three viewport widths**

Open `http://localhost:4173/` and `http://localhost:4173/en/` with browser developer tools and verify:

- At 1440px width: rows contain `5 / 5 / 5 / 4` cards, and the last four are centered.
- At 800px width: rows contain six groups of three plus one centered card.
- At 390px width: rows contain nine groups of two plus one centered card.
- Arabic priority starts at the right edge and English priority starts at the left edge, while DOM order remains 1 through 19.
- The section immediately follows the field photographs and uses the approved localized copy.
- Every mark is fully visible, undistorted, in its original colors, and balanced inside an equal card.
- Desktop hover lifts a card by 2px and changes only its border color.
- Emulated `prefers-reduced-motion: reduce` removes the hover movement without hiding or rearranging content.
- Tab navigation does not stop on the non-interactive logo cards.
- The browser console and network panels contain no partner-section errors or missing files.

- [ ] **Step 6: Confirm no unrelated files are staged or modified**

Run:

```bash
git status --short
```

Expected: only the pre-existing untracked `.omo/`, `.superpowers/`, and `productContext.md` entries remain; the feature commits leave no unstaged implementation changes.
