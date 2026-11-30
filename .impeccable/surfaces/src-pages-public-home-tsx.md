---
version: 1
slug: "src-pages-public-home-tsx"
primary_target: "src/pages/public/Home.tsx"
related_targets: []
---

# Surface brief: Dayfuna public site (Home, Services, Agencies, Blog) + shared chrome

Scope and mode: Persuade for public pages; Operate (restrained use of the same world) for guest/provider/admin dashboards.
Audience/job/action: guest choosing a place to stay or a trip; primary action is searching/opening a listing (search + category plates -> /services).
Proof/content: real data only from the API. Listing photos come from uploads and must always be unobstructed. No invented customers, counts, testimonials or prices. Stay-specific features (dates, guests, nightly price, amenities, map) do not exist yet and must not be faked.
Constraints: LIVE production site at dayfuna.com; keep every route and behavior working. React 19, Vite, Tailwind v4, Lucide. Keep the existing Dayfuna logo asset.
Unresolved: host role for individuals, stay-specific booking model.

## Direction contract

THESIS: Booking a stay is choosing a hand-painted plate. Each listing is framed like a Dhaka rickshaw back-panel, and the page is a street of plates, not a template grid. Refuses the neutral Airbnb-clone grid.

OWN-WORLD: Drenched deep teal field; marigold as the primary action; hot magenta and parrot green as secondary paints; vermilion for alerts; bright white plates with a painted double border, scalloped corners and small floral corner ornaments drawn as SVG; glossy enamel highlights as a soft light streak. Type: a bold, slightly irregular signwriting-style display face (self-hosted, not a system face) for headlines, a clean friendly sans for body. Ornament lives only in frames and chrome; photos, prices and text stay clean. Recognizable with content removed: teal field, marigold, scalloped painted frames.

STORY: A guest sees a vivid, welcoming marketplace for apartments, houses, hotels and trips, picks a plate or searches, opens a listing and books with a verified host or agency.

FIRST VIEWPORT: Full-bleed teal. Signwriting headline at display scale in marigold and white. Directly beneath it a search plate (keyword + category) with a marigold button "Search stays". Beside and below, a street of four category plates (Apartment, House, Hotel, Travel) hung at slight angles as real links. Where a plate has no photo yet it shows a painted SVG motif, never a stock image. No split hero, no badge row.

FORM: Dhaka rickshaw back-panel, candidate 4 of 7 on the grounded list, seed:40308f7ec185a680.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
