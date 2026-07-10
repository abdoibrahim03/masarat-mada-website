# Organizations We Serve Logo Wall

## Goal

Add a polished social-proof section to the Arabic and English home pages that presents the 19 organizations MSARAT MADA serves. The section must preserve the supplied priority order, display every logo clearly, and avoid implying a formal partnership.

## Scope

The work covers:

- Converting the 19 supplied PNG logos to optimized, lossless WebP assets.
- Adding the same ordered logo wall to `index.html` and `en/index.html`.
- Adding shared responsive styles to `styles.css`.
- Verifying image integrity, ordering, responsive behavior, accessibility, and loading.

The work does not add navigation links, organization profile pages, a carousel, filtering, analytics events, or JavaScript behavior.

## Placement and Copy

Place the section immediately after the existing field-photo section on each home page. On the Arabic page it appears before “Why us”; on the English page it appears before “Services.” This connects the real on-site photographs with recognizable organizations before the visitor reaches the service explanation.

Use the existing section-heading vocabulary:

| Locale | Kicker | Heading |
| --- | --- | --- |
| Arabic | ثقة نعتز بها | الجهات التي نخدمها |
| English | Trusted presence | Organizations we serve |

Do not use “partners,” “شركاؤنا,” “clients,” or “عملاؤنا.”

## Component Structure

Implement one isolated visual component with three shared CSS responsibilities:

- `.partners-section` controls the section background and vertical spacing.
- `.partners-grid` creates the centered, wrapping logo wall.
- `.partner-logo` creates an equal visual frame for one organization and contains its image.

Because the project is static HTML, repeat the semantic markup in the two home pages while sharing all presentation rules and asset files. The logo wall requires no JavaScript.

Each organization is represented by a list item containing one image. The list has a localized `aria-label`, while each image has the organization name as its `alt` text. Do not add visible captions because the supplied marks already contain their names and captions would make the section unnecessarily dense.

## Visual Design

Use the approved structured logo wall:

- Five equal-width cards per row above 900px.
- Three cards per row from 641px through 900px.
- Two cards per row at 640px and below.
- Center every incomplete final row at each breakpoint.
- Preserve equal card dimensions so tile size does not imply that one organization is more important than another.

Use a soft neutral section background based on `var(--soft)`. Cards use the existing white paper color, `var(--line)` border, 8px corner radius, and restrained internal padding. Avoid heavy shadows, grayscale filters, or decorative backgrounds that compete with the brand marks.

Cards are 120px tall above 900px, 110px tall from 641px through 900px, and 100px tall at 640px and below. Images use `object-fit: contain`, remain centered, and never stretch or crop. After transparent borders are trimmed, classify marks by aspect ratio: wide marks at 1.8:1 or wider use a maximum 88% inline size and 52px block size; tall marks at 0.9:1 or narrower use a maximum 66% inline size and 68px block size; all other marks use a maximum 82% inline size and 64px block size. These modifiers balance perceived logo size while keeping every card equal.

On hover-capable devices, cards move upward by 2px and change the border to `var(--orange)`. The section remains visually complete without hover and follows the existing reduced-motion rules, which remove the transform.

## Asset Preparation and Order

Read the source files from `/Users/abdoibrahim03/Downloads/masarat_mada_arabic_deck_html/assets/logos`. Trim only fully transparent outer pixels to the alpha bounding box when present, without redrawing or changing any mark. The supplied PNGs currently have fully opaque alpha channels, so do not synthesize transparency or remove their white backgrounds. Preserve the source alpha characteristics and original brand colors. After trimming, cap the longest edge at 800px while preserving aspect ratio, never enlarge a smaller source, and encode the result as lossless WebP.

Store the converted files under `assets/partners/` with numeric prefixes that document and preserve the required priority:

| Position | Source file | Output file |
| --- | --- | --- |
| 1 | `ALSAIF CPA.png` | `01-alsaif-cpa.webp` |
| 2 | `صندوق التنميه العقاريه.png` | `02-real-estate-development-fund.webp` |
| 3 | `Tower Square.png` | `03-tower-square.webp` |
| 4 | `Logo_Ministry_of_Commerce_svg.png` | `04-ministry-of-commerce.webp` |
| 5 | `المركز السعودي للاعمال.png` | `05-saudi-business-center.webp` |
| 6 | `TAV.png` | `06-tav.webp` |
| 7 | `Tajreed Hotel.png` | `07-tajreed-hotel.webp` |
| 8 | `فندق ايان.png` | `08-ayan-hotel.webp` |
| 9 | `Squadio.png` | `09-squadio.webp` |
| 10 | `اوقاف الضحيان.png` | `10-aldahyan-endowments.webp` |
| 11 | `Confident.png` | `11-confident.webp` |
| 12 | `Divina.png` | `12-divina.webp` |
| 13 | `Woods.png` | `13-woods.webp` |
| 14 | `sololas.png` | `14-sololas.webp` |
| 15 | `Refelct clinic.png` | `15-reflect-clinic.webp` |
| 16 | `سيفييا كافيه.png` | `16-sefiya-cafe.webp` |
| 17 | `لوسنت.png` | `17-lucent.webp` |
| 18 | `NASJ.png` | `18-nasj.webp` |
| 19 | `يا هلا.png` | `19-ya-hala.webp` |

The DOM order must match this table on both pages. Responsive wrapping changes only the number of columns; it never changes priority.

## Loading and Failure Behavior

Include intrinsic `width` and `height` attributes from each converted file to prevent layout shift. Use `loading="lazy"`, `decoding="async"`, and `fetchpriority="low"` because the section is below the fold.

There is no runtime data source or JavaScript failure mode. Before completion, confirm every referenced asset exists and returns successfully. Use each organization’s official name as supplied for the image alternative text; do not translate brand names between pages. If an image ever fails after deployment, that alternative text remains available to assistive technology and as the browser fallback.

## Verification

Verify the completed feature with the following checks:

1. Confirm all 19 outputs are valid WebP files with the same alpha behavior as their sources and no visible clipping.
2. Confirm both home pages reference the same 19 assets in the exact documented order.
3. Load the Arabic and English home pages and confirm there are no missing-asset requests or console errors.
4. Inspect representative desktop, tablet, and mobile widths. Confirm the 5/3/2-column behavior and centered incomplete final row.
5. Confirm RTL and LTR headings, ordering, alignment, and spacing are correct.
6. Confirm all logos remain contained, undistorted, and visually balanced in equal cards.
7. Confirm keyboard use, reduced-motion mode, and non-hover devices do not hide content or functionality.
8. Compare page weight before and after conversion and ensure the new assets use lossless WebP without unnecessary source-scale dimensions.

## Acceptance Criteria

The feature is complete when both home pages contain the localized section in the agreed placement, all 19 organizations appear in the required priority order, the converted WebP logos retain their appearance and source alpha characteristics, the responsive layout remains polished from mobile to desktop, and verification finds no missing files, cropping, distortion, or accessibility regressions.
