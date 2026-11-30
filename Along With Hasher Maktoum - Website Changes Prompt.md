# Prompt — Along With Hasher Maktoum: website changes (v5)

Apply ALL of the following changes to the existing static multi-page site (index, packages, book, 3 destination pages, privacy-policy). Keep the current design system (Antonio / Sora / Yellowtail, accent #B4FF40, dark + light themes). Change only what is listed. Test at 1440, 1366, 1100 and 390 px wide, in English and Arabic, with no horizontal overflow and no JS errors.

## 0. Section order = menu order
- Home page sections must follow the menu: Home (hero + facts) → Destinations (01) → Packages (02) → About Me (03) → Why Me (04) → FAQ (05) → closing CTA + footer. Renumber the section labels accordingly (also in the Arabic dictionary).
- Scroll-spy highlights the menu link of the section in view.

## 1. Spacing
- Reduce the gap after every section further (target ≈ 20–32 px section padding on desktop, 16 px on mobile). Reduce section-head margins, hero→facts gap, grid row gaps and "About" gaps to match.
- Keep the visual rhythm consistent on all pages, including destination pages (small space below the hero image).

## 2. Header
- Logo at the far left.
- Menu directly after the logo in this exact order: Home · Destinations · Packages · About Me · Why Me · Book Now.
- Language switcher at the far right as a DROPDOWN with flags: current language (flag + name) with a caret; options "English" (UK flag) and "العربية" (UAE flag). The Arabic option must be written in Arabic.
- On screens ≤ 1100 px the menu collapses to the Menu button; the language dropdown stays visible (flag only on very small screens).
- Same header on every page; CSS/JS use versioned file names (`*.v5.*`) instead of `?v=`.

## 3. Language switch (English / Arabic)
- Switching to Arabic must translate the whole page (text, buttons, menus, prices, booking calendar and messages, alt/aria labels, page title), set `lang="ar" dir="rtl"`, use the Tajawal font, and mirror layout and arrows. The choice is saved (localStorage `tbh-lang`; `?lang=ar` also works). Switching back to English restores everything.
- Required files (versioned names so old cached files can never be used): `assets/site.v5.css`, `assets/site.v5.js`, `assets/booking.v5.js`, `assets/i18n.v5.js`, `assets/i18n-ar.v5.js`. Upload the whole `assets/` folder and delete the old `site.css`, `site.js`, `booking.js`, `i18n*.js`.

## 4. Home page — Packages section
- Redesign into 4 compact cards in one row (no scrolling on desktop): Private Cultural Introduction, Abu Dhabi Across Your Stay, Signature Abu Dhabi Stay, Three Outings + Activities. Each shows outing type, title, "From $… per guest" and an "Explore more" button.
- Clicking a card or its button opens the separate Packages page (`packages.html#pkg-…`).
- Tablet/mobile: the same cards become a horizontal swipe slider.
- "View all packages" button opens `packages.html`. Currency switch (USD/AED/EUR/GBP) stays.
- The full packages section (with solo travellers and notes) lives on `packages.html`.

## 5. Destination pages
- Small spacing below the hero image (same as home).
- A "Book" CTA on every destination page linking to `book.html?dest=…`.

## 6. Closing CTA + footer
- The CTA section above the footer is full width (edge to edge, no side margins/radius).
- Footer spacing reduced; CTA + footer together fit exactly one screen (100svh) on every page, with no scrolling needed to see both.

## 7. Delivery
- Zip named: `Along With Hasher Maktoum - Final Changes <today's date>.zip`, keeping the `assets/` folder structure.

## Final changes (30-11-2026)
- Menu: Home, About Me, Destinations, Packages, Contact (logo left, menu centered).
- "Book Now" pill button after the language switcher -> book.html.
- About section directly after the hero.
- New contact.html: validated form (mailto fallback / data-endpoint) + contact details with icons + social icons.
- Destination pages (Sheikh Zayed, Qasr Al Watan, Founder's Memorial): 3-image gallery.
