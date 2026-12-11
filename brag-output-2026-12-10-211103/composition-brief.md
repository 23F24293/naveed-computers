# Hyperframes Composition Brief: Naveed Computers (Urdu client pitch)

## Objective
A 2-minute pitch video, narrated in Urdu, that walks the shop owner through the new Naveed Computers storefront and its admin portal.

## Output
- Composition directory: `brag-output-2026-12-10-211103/composition/`
- Rendered video: `brag-output-2026-12-10-211103/brag.mp4`
- Format: landscape, 1920x1080, 30 fps
- Duration: 120 s (explicit user request)

## Source Material
- Project root: `naveed-computers/` (apps/web storefront, apps/admin portal, apps/api)
- Primary files read: apps/web/src/app/page.tsx, components/Hero.tsx, components/sections.tsx, app/globals.css, app/checkout/page.tsx, app/track-order/page.tsx, app/shipping/page.tsx, components/BudgetSlider.tsx; apps/admin/src/app/page.tsx, components/AdminShell.tsx; packages/shared/src/seed.ts
- Real UI: 1920x1080 screenshots of the running local apps (Edge headless), in `composition/assets/shots/`. Phone numbers and the street address on the admin order screens are blurred in the image files; the customers page is not used.
- Product name: Naveed Computers
- Tagline / strongest claim: "Built to Dominate."
- Copy that must appear verbatim: "Built to Dominate." (hero), "NAVEED." / "COMPUTERS" (logo)

## Creative Direction
- Tone preset: polished
- Creative direction: quiet, premium client pitch in Urdu
- Angle: "your whole business, online". The customer journey first, then "پردے کے پیچھے" (behind the curtain) for the admin portal.
- Hook: Urdu title نوید کمپیوٹرز over "BUILT TO DOMINATE.", then the real hero inside a glowing browser window
- Outro: NAVEED. COMPUTERS lockup, "Built to Dominate.", "آپ کا آن لائن اسٹور، لانچ کے لیے تیار۔"
- Avoid: generic SaaS language, abstract filler, any claim the app doesn't make

## Visual Identity
- Background: #07070f with a violet radial glow and a 64 px violet grid at 12% (the site's circuit-board ground)
- Text: #f5f6ff, muted #9aa0bd
- Accent: #7c5cff, cyan #22d3ee, gradient #7c5cff → #5b8cff → #22d3ee
- Display font: Unbounded (site font, shipped in assets/fonts)
- Body font: Manrope (site font)
- Urdu: Noto Nastaliq Urdu, RTL; captions animate as whole lines (Urdu letters join, so they never split by letter)

## Storyboard
See `brag-plan.md`. Each scene's length = narration WAV + lead/tail, spare time spread towards screen-heavy scenes, scene starts snapped to the 120.19 BPM beat grid when within 0.2 s (`timing.json`).

## Audio
- Audio role: warm bed under narration
- Music: happy-beats-business-moves-vol-1-by-ende-dot-app.mp3 at 0.15, fade-in 1.5 s, fade-out 3 s
- Voice: Kokoro hm_omega, --lang hi, Devanagari transliteration of the Urdu script, one WAV per scene on its own lane
- SFX: impactSoft_medium 000/002/004 rotating on scene cuts (0.35), click_003 on cursor clicks, rollover2 on in-scene screen swaps (0.25), impactBell_heavy_000 on the end logo (0.45). Each placed one frame after its picture.
- Audio-reactive treatment: not used (keeps the build simple on this machine; the glow is static)

## Hyperframes Instructions
Built with Hyperframes 0.10.30 conventions (scene files in `<template>`, one paused timeline per scene registered last, `fromTo` only, no transforms in CSS on tweened elements, GSAP vendored locally in assets/vendor). `npx hyperframes check` is the gate before render. Everything stays local.
