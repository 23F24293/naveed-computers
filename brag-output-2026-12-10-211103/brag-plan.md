# Brag Plan: Naveed Computers (Urdu client pitch)

## What is this app?
A complete online store for Naveed Computers, a Pakistani gaming-PC shop: a dark, violet-and-cyan storefront (shop, search, budget-to-FPS, prebuilt PCs, custom PC builder, COD checkout, order tracking) plus an admin portal that runs the business (dashboard, order pipeline, COD verification, WhatsApp, stock alerts, sales, coupons, bundles, delivery cities, staff).

## The angle
A calm, confident walk-through for the shop owner: "your whole business, online", told in Urdu. First the customer's side, then "behind the curtain" in the admin. It's a pitch, not a joke, so it uses real screens from the running app, slow camera moves across them, and one Urdu line on screen per beat.

## Hook (first 2-3 seconds)
The real storefront hero, **"BUILT TO DOMINATE."**, on the violet circuit board, with the Urdu title نوید کمپیوٹرز and the line "ایک ویب سائٹ۔ ایک ایڈمن پورٹل۔ پورا کاروبار آن لائن۔"

## Key moments (the middle)
- Search types "rtx" and the real results drop in (STRIKER, VIPER, RTX cards).
- "Tell us your budget. We'll show you the FPS." budget slider, then STRIKER / VIPER / TITAN prebuilt cards.
- Custom PC Builder: "Socket, DDR4/DDR5, GPU clearance, and PSU wattage update in real time."
- Checkout payment methods: Cash on Delivery · Bank Transfer · JazzCash / Easypaisa.
- Admin dashboard cards: Revenue, Orders (COD to confirm), Products live, Stock alerts.
- Order pipeline NEW → CONFIRMED → BUILDING → TESTING → SHIPPED → DELIVERED, "COD / Payment Verified by Call", "WhatsApp Customer".

## Outro / punchline
Brand lockup NAVEED. COMPUTERS, "Built to Dominate.", Urdu: "آپ کا آن لائن اسٹور، لانچ کے لیے تیار۔"

## User flow worth showing
1. Customer: land on hero → search / budget / builder → product → cart → COD checkout → track order.
2. Owner: dashboard → open order → advance status + verify COD → WhatsApp customer → manage products, stock, sales, coupons, bundles, delivery cities.

Privacy: the admin shows the seed demo orders (Hamza Afridi, Bilal Khan, Usman Tariq; emails @example.pk). Phone numbers and the street address on the order screens are blurred in the video anyway.

## Tone
- Preset: polished
- Creative direction: quiet, premium client pitch in Urdu, for the shop owner
- Interpretation: long holds on real screens, slow push-ins/pans (Ken Burns on wrappers), soft blur-swap transitions, one Urdu caption per beat, restrained SFX.

## Format: landscape, 1920x1080, 30fps
## Duration: 120 seconds (user asked for a 2-minute video; scene lengths flex to the generated narration)

## Visual identity (from the project, apps/web/src/app/globals.css)
- Background: #07070f (surface #0e0f1c, raised #161829, line #24263d)
- Accent: #7c5cff electric violet; cyan #22d3ee; brand gradient 120deg #7c5cff → #5b8cff → #22d3ee
- Text: #f5f6ff; muted #9aa0bd
- Display font: Unbounded (site font, assets/fonts/Unbounded.ttf)
- Body font: Manrope (site font)
- Urdu font: Noto Nastaliq Urdu (RTL), so the on-screen Urdu is real Nastaliq
- Strongest visual: the hero line "BUILT TO DOMINATE." in the violet→cyan gradient with the neon line-art PC

## Share copy (draft)
نوید کمپیوٹرز کا نیا آن لائن اسٹور: گیمنگ پی سی، پی سی بلڈر، کیش آن ڈلیوری، اور پورا کاروبار چلانے کے لیے ایڈمن پورٹل۔

## Audio direction
- Role: warm bed under Urdu narration
- Music: happy-beats-business-moves-vol-1-by-ende-dot-app.mp3 (163.96 s, 120.19 BPM), music ducked to ~0.14 under the voice, 2 s fade-in, 3 s fade-out under the end card
- Music cue guidance: preset read (cues/…vol-1….music-cues.md). Beat every ~0.5 s from 3.02 s; strong cues 16.02 / 17.02 / 20.02 s. Scene cuts snap to the nearest beat (±0.10 s) where narration allows; the voice is the clock.
- Audio-reactive treatment: subtle, if extraction is available. Brand glow behind the hero and end card breathes with RMS; no waveforms.
- SFX posture: sparse. impactSoft_medium (rotating 000/002/004) on chapter cuts, click_003 on simulated clicks, one impactBell_heavy_000 on the end logo.
- Restraint rule: nothing over the voice louder than the bed; no repeated identical whoosh; no typing ticks under narration.

## Voiceover script
Kokoro hm_omega (Hindi voice, --lang hi), fed the Devanagari transliteration of the Urdu lines. Full text and timings in `narration.json` / `urdu-script.md`.

## Storyboard (11 scenes; durations finalised from the narration WAVs, total = 120 s)

### Scene 1 — Hook — web-home-hero
Hero screenshot pushes in slowly; Urdu title نوید کمپیوٹرز + "ایک ویب سائٹ۔ ایک ایڈمن پورٹل۔ پورا کاروبار آن لائن۔"
Sequential: title words in, then the subtitle. Audio: music enters, soft impact on title.
Transition: blur swap → 2

### Scene 2 — Trust — web-home-hero (crop on the CTA + trust row)
Camera pans down to "Build My PC / WhatsApp Us" and the four trust items. Four Urdu chips appear one by one (every other beat): کیش آن ڈلیوری · سو فیصد اوریجنل · وارنٹی · پورا پاکستان
Transition: whip → 3

### Scene 3 — Shop and search — web-shop → web-search
Shop grid ("All Gaming Hardware") drifts; cut to search modal with "rtx" typed and results. Caption: "ہر کیٹیگری، ایک سرچ میں"
Interaction: cursor click on search; click SFX.

### Scene 4 — Budget and prebuilt PCs — web-home-full (budget slider) → web-builds
Pan over "Tell us your budget. We'll show you the FPS." then the STRIKER / VIPER / TITAN cards. Caption: "بجٹ بتائیں، ایف پی ایس دیکھیں"

### Scene 5 — PC Builder — web-builder
Push into the live rig schematic + compatibility panel. Caption: "کسٹم پی سی بلڈر: مطابقت خود بخود چیک"

### Scene 6 — Product to checkout — web-product → web-cart-drawer → web-checkout
Three screens carried across; on checkout push into the payment method row. Caption: "کیش آن ڈلیوری · بینک ٹرانسفر · جاز کیش"

### Scene 7 — Deals — web-deals
Countdown + promo codes + combo bundles. Caption: "فلیش سیل، کوپن، بنڈل"

### Scene 8 — Admin dashboard — admin-dashboard
Chapter card first: "پردے کے پیچھے: ایڈمن پورٹل". Then the dashboard; the four metric cards highlight one by one.

### Scene 9 — Orders pipeline — admin-orders → admin-order-detail
Orders list, cursor clicks NC-1042, order detail; highlight on pipeline buttons, COD checkbox, WhatsApp button. Phones/address blurred. Caption: "ہر آرڈر، ایک کلک میں آگے"

### Scene 10 — Products, stock, marketing — admin-products, admin-product-new, admin-discounts, admin-coupons, admin-bundles, admin-delivery
Quick, readable carousel: each screen ~2.5 s with its Urdu label (پراڈکٹس · نئی پراڈکٹ · سیلز · کوپنز · بنڈلز · ڈلیوری کے شہر).

### Scene 11 — Outro — brand lockup
NAVEED. COMPUTERS in Unbounded, "BUILT TO DOMINATE." gradient, Urdu: "آپ کا آن لائن اسٹور، لانچ کے لیے تیار۔" Bell on the logo; music fades out.

**Music mood for this video:** upbeat-corporate, kept low
**Audio summary:** a warm business bed under a steady Urdu voice, soft impacts at chapter cuts, clicks only where a cursor clicks, one bell on the logo, fade out under the end card.
