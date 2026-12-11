# Hyperframes Composition Brief: Naveed Computers

## Objective
Create a 120-second (2:00) polished, confident client-pitch launch video for **Naveed Computers**, showcasing both the customer-facing gaming PC storefront (`apps/web`) and the 15-module Operations Admin Portal (`apps/admin`), backed by `apps/api` and `packages/shared` + `packages/db`.

## Output
- Composition directory: `brag-output/composition/`
- Rendered video: `brag-output/brag.mp4`
- Format: landscape — 1920x1080 (30fps)
- Duration: 120s (explicit `--duration 120`)

## Source Material
- Project root: `C:\Users\sarca\Desktop\naveed-computers`
- Primary files read:
  - `apps/web/src/app/layout.tsx`, `apps/web/src/app/globals.css`, `apps/web/src/app/page.tsx`
  - `apps/web/src/components/Hero.tsx`, `MotherboardCategories.tsx`, `BudgetSlider.tsx`, `ShopCatalog.tsx`, `sections.tsx`, `Navbar.tsx`
  - `apps/web/src/app/builder/page.tsx`, `checkout/page.tsx`, `track-order/page.tsx`, `order-confirmed/page.tsx`
  - `apps/admin/src/components/AdminShell.tsx`, `apps/admin/src/app/globals.css`, `apps/admin/src/app/page.tsx`
  - `apps/admin/src/app/orders/page.tsx`, `orders/[id]/page.tsx`, `inventory/page.tsx`, `bundles/page.tsx`, `coupons/page.tsx`, `discounts/page.tsx`, `delivery/page.tsx`, `homepage/page.tsx`, `reviews/page.tsx`, `staff/page.tsx`, `settings/page.tsx`
  - `packages/shared/src/compatibility.ts`, `packages/shared/src/seed.ts`, `packages/db/prisma/schema.prisma`, `apps/api/src/index.ts`
- Product name: **Naveed Computers** (`NAVEED. COMPUTERS`)
- Tagline / strongest claim: **"Built to Dominate."** / *"Custom gaming PCs from Rs 50k to 10 Lac, tested before delivery. Cash on delivery all over Pakistan."*
- Key UI or visual moments to recreate:
  1. Dark `#07070f` circuit-board canvas with `#7c5cff` → `#22d3ee` trace pulses and `0px` square-cornered panels
  2. Motherboard slot diagram (`PCIE ×16`, `CPU SOCKET`, `DIMM A1–B2`, `M.2 NVME`, `SYS_FAN`, `DISPLAY I/O`) + real product photography
  3. 48-segment PKR Budget-to-FPS power meter (`Rs 50k` – `Rs 15 Lac`) with live tier (`Entry` → `Esports` → `Mid-range` → `High-end` → `Extreme`) and `STRIKER / VIPER / TITAN / NOVA X` builds
  4. 9-slot PC Builder + `evaluateBuildCompatibility()` (socket match, RAM type, GPU clearance mm, PSU wattage headroom %)
  5. Checkout (`COD`, `Bank Transfer`, `JazzCash`) + 6-step `Track Your Order` pipeline
  6. Admin Dashboard (`Today at a glance`: Revenue, Orders, Products live, Stock alerts) + 7-stage Order Fulfillment + one-click `WhatsApp Customer` & `Print Invoice` + `+ Add stock` restock + Discounts/Coupons/Bundles/Homepage CMS/Delivery Matrix/Staff/Audit Log
- Copy that must appear verbatim:
  - `NAVEED. COMPUTERS`
  - `Built to Dominate.`
  - `Cash on Delivery` · `100% Original` · `Warranty` · `All Pakistan`
  - `Tell us your budget. We'll show you the FPS.`
  - `Today at a glance`
  - `Order Placed` · `COD Verified` · `Assembling` · `24h Stress Test` · `Shipped` · `Delivered`
  - `5,000+ PCs built` · `50+ Cities delivered` · `24h Stress test per build`

## Creative Direction
- Tone preset: `polished`
- Creative direction: Confident, architectural client pitch showing the full end-to-end product & operations platform.
- Interpretation: Measured 10–14s scenes, crisp `expo.out` / `power4.out` arrivals, dead-still held titles, authentic UI simulations with a crisp cursor, zero generic filler, and subtle audio-reactive ambient glow.
- Angle: Show both sides of the business engine—what customers experience (motherboard discovery, budget-to-FPS, compatibility builder, COD tracking) and what the Naveed team operates daily (Admin Command Center, COD verification, WhatsApp updates, restocking, promos, city delivery matrix).
- Hook: Dark PCB grid + `"Built to Dominate."` + full-stack scope reveal.
- Outro / punchline: Architecture stack + verified metrics resolving to `NAVEED. COMPUTERS` — `"Built to Dominate. Ready to Launch."`
- Avoid:
  - Generic SaaS copy ("streamline your workflow", etc.)
  - Abstract filler visuals or equalizer bars
  - Unverified numbers or real customer database rows (use fictional stand-ins like `Zain Raza · Islamabad`, `NC-2048`)

## Visual Identity (LOOK)
`LOOK: #07070f ground, #0e0f1c card surface, #161829 raised panel, #24263d 1px square border (0px radius everywhere), #7c5cff primary violet accent, #22d3ee cyan highlight, #34d399 ok green, #fbbf24 warn amber, #f5f6ff primary ink, #9aa0bd muted ink; Display: Outfit 800 uppercase (closest bundled geometric display to Unbounded) or local font, Body: Inter 500/700, Mono: JetBrains Mono 500/700. BANNED: rounded pills on buttons/cards, light pastel cards, waveform bars, pulsing loops on text.`

## Storyboard (120.0s total)
1. **Scene 1 — Hook & Brand Reveal** (`0s–10s`, 10s) — PCB grid, `NAVEED. COMPUTERS`, `"Built to Dominate."`, 4 trust markers.
2. **Scene 2 — Motherboard Hardware Map & Catalog** (`10s–22s`, 12s) — Storefront nav, PCB category slots + 4 real hardware cards with product photos.
3. **Scene 3 — PKR Budget-to-FPS Slider & Prebuilt Rigs** (`22s–34s`, 12s) — 48-segment power meter scrubbing Rs 165k → Rs 285k → Rs 620k with FPS bars & `STRIKER/VIPER/TITAN/NOVA X`.
4. **Scene 4 — 9-Slot PC Builder & Compatibility Engine** (`34s–48s`, 14s) — 9 slots, socket/RAM/GPU clearance checks, PSU wattage headroom gauge.
5. **Scene 5 — Checkout & 6-Step Dispatch Pipeline** (`48s–60s`, 12s) — COD/Bank/JazzCash checkout + Free Delivery ≥ Rs 250k + `NC-2048` 6-step pipeline.
6. **Scene 6 — Admin Portal: Live Command Dashboard** (`60s–72s`, 12s) — `apps/admin` sidebar + 4 KPI cards (`Revenue`, `Orders`, `Products live`, `Stock alerts`) + Recent Orders & Needs Restocking.
7. **Scene 7 — Admin Order Fulfillment & WhatsApp** (`72s–84s`, 12s) — Filter bar, `NC-2048` detail, COD Verified toggle, `BUILDING → TESTING → SHIPPED`, `WhatsApp Customer` & `Print Invoice`.
8. **Scene 8 — Inventory Restock & Moderation** (`84s–95s`, 11s) — Low-stock GPU alert, cursor types `10` & clicks `+ Add stock` → status turns green, plus Reviews Moderation strip.
9. **Scene 9 — Growth Engine, Delivery Matrix & Team** (`95s–109s`, 14s) — 4 modules: Discounts & Coupons, Bundles & Homepage CMS, Pakistan City Delivery Matrix, Staff Roles & Audit Log.
10. **Scene 10 — Architecture & Pitch Closer** (`109s–120s`, 11s) — Monorepo stack (`apps/web`, `apps/admin`, `apps/api`, `packages/db`, `packages/shared`) + trust stats (`5,000+ PCs built`, `50+ cities`, `24h stress test`) → `NAVEED. COMPUTERS — Built to Dominate. Ready to Launch.`

## Audio
- Audio role: Steady, clean corporate-tech bed across the 2-minute pitch.
- Music: `assets/music/happy-beats-business-moves-vol-12-by-ende-dot-app.mp3` (117.36s, 109.96 BPM)
- Music treatment: `data-start="0"`, `data-duration="117.36"`, `data-volume="0.28"`, `data-fade-in="0.8"`, `data-fade-out="3.8"` (fades out gracefully from 113.56s to 117.36s into the final 2.64s closer hold).
- Music cue guidance: Bundled preset `happy-beats-business-moves-vol-12-by-ende-dot-app.music-cues.json` (`109.96 BPM`). Strong cues targeted at `8.74s`, `22.93s`, `61.10s`, and `96.55s`.
- Audio-reactive treatment: Subtle RMS modulation on ambient violet/cyan backdrop aura (`opacity` / `scale` only, never text or waveforms).
- SFX selection (from `sfx-analysis.md` low/medium HF risk picks, copied to `assets/sfx/`):
  - `impact/impactSoft_medium_001.ogg` (major scene reveals, volume 0.55)
  - `interface/bong_001.ogg` (subtle transition / milestone accent, volume 0.50)
  - `interface/click_003.ogg` (cursor clicks & filter selections, volume 0.50)
  - `interface/switch_007.ogg` (COD verify toggle / status switch, volume 0.50)
  - `impact/impactBell_heavy_000.ogg` (compatibility pass & final closer payoff, volume 0.55)
- Audio files: Copied into `brag-output/composition/assets/{music,sfx,products}/`.

## Hyperframes Instructions
- Build `brag-output/composition/index.html` and modular sub-compositions in `brag-output/composition/compositions/scene-01.html` .. `scene-10.html` following the exact Hyperframes contract (`<template>`, `#root`, `window.__timelines["scene-XX"]`, `fromTo` only, no CSS transform conflicts, no `display`/`visibility`/`autoAlpha` tweens on `.clip`, unique track indices for overlapping audio).
- Run `npx hyperframes check --json` inside `brag-output/composition/` and resolve every error/contrast/layout issue before rendering.
- Render to `brag-output/brag.mp4`, extract best poster frame to `brag-output/brag.jpg`, bake `brag.jpg` onto frame 0 of `brag.mp4`, and write `brag-output/share-copy.txt`.
