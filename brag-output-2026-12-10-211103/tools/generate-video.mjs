// Generates the Hyperframes composition (index.html + compositions/sNN.html) for the
// Naveed Computers Urdu pitch. Scene lengths follow the narration WAV durations.
// Usage: node generate.mjs <runDir>
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const RUN = process.argv[2];
const COMP = path.join(RUN, "composition");
const TOTAL = 120;
const FPS = 30;
const narration = JSON.parse(fs.readFileSync(path.join(RUN, "narration.json"), "utf8"));
const voiceDur = JSON.parse(fs.readFileSync(path.join(RUN, "voice-durations.json"), "utf8")); // {s01: 7.3, ...}

// ---------- geometry ----------
const W = 1344, IH = 756, BAR = 34;             // window: image area + title bar
const WX = (1920 - W) / 2, WY = 58;              // window position on the frame
const S0 = W / 1920;                             // fit scale for a 1920-wide screenshot
function cam(_img, { z, cx, cy }) {
  const w = 1920, h = 1080;
  const s = S0 * z;
  let x = W / 2 - cx * s, y = IH / 2 - cy * s;
  x = Math.min(0, Math.max(W - w * s, x));
  y = Math.min(0, Math.max(IH - h * s, y));
  return { scale: +s.toFixed(4), x: +x.toFixed(1), y: +y.toFixed(1) };
}
const r2 = (n) => Math.round(n * 1000) / 1000;
const snapFrame = (t) => Math.round(t * FPS) / FPS;

// ---------- scene content ----------
// Times inside shots are fractions of the scene's duration (so scenes flex with the voice).
const STORE = "ویب سائٹ", ADMIN = "ایڈمن پورٹل";
// Each scene plays one screen recording (assets/footage/<take>.mp4) from `media` seconds.
// `contIn`/`contOut`: the homepage take runs on across s01–s04, so those cuts keep the window still.
const FLAT = { z: 1, cx: 960, cy: 540 };
const marks = JSON.parse(fs.readFileSync(path.join(COMP, "assets", "footage", "marks.json"), "utf8"));
const tourCaps = ["نئی پراڈکٹ", "تمام پراڈکٹس اور اسٹاک", "سیلز اور ڈسکاؤنٹ", "کوپن کوڈز", "بنڈل ڈیلز", "ڈلیوری کے شہر"];
const scenes = {
  s01: { kind: "hook", label: STORE, contOut: true,
    shots: [{ take: "home", media: 0, t0: 0.30, t1: 1, from: FLAT, to: FLAT }],
    captions: [{ t0: 0.42, t1: 1, text: "ایک ویب سائٹ۔ ایک ایڈمن پورٹل۔ پورا کاروبار آن لائن۔" }] },
  s02: { label: STORE, contIn: true, contOut: true,
    shots: [{ take: "home", media: "s02", t0: 0, t1: 1, from: FLAT, to: FLAT }],
    captions: [{ t0: 0.05, t1: 1, text: "کیش آن ڈلیوری · سو فیصد اوریجنل · وارنٹی · پورا پاکستان" }] },
  s03: { label: STORE, contIn: true, contOut: true,
    shots: [{ take: "home", media: "s03", t0: 0, t1: 1, from: FLAT, to: FLAT }],
    captions: [{ t0: 0.04, t1: 0.47, text: "ہر پرزہ، اپنی کیٹیگری میں" }, { t0: 0.5, t1: 1, text: "سرچ میں لکھیں، فوراً نتیجہ" }] },
  s04: { label: STORE, contIn: true,
    shots: [{ take: "home", media: "s04", t0: 0, t1: 1, from: FLAT, to: FLAT }],
    captions: [{ t0: 0.04, t1: 0.49, text: "بجٹ بتائیں، ایف پی ایس دیکھیں" }, { t0: 0.52, t1: 1, text: "تیار گیمنگ پی سی، چوبیس گھنٹے ٹیسٹ شدہ" }] },
  s05: { label: STORE,
    shots: [{ take: "builder", media: 0, t0: 0, t1: 1, from: FLAT, to: { z: 1.06, cx: 980, cy: 480 } }],
    captions: [{ t0: 0.05, t1: 1, text: "کسٹم پی سی بلڈر: مطابقت خود بخود چیک" }] },
  s06: { label: STORE,
    shots: [{ take: "checkout", media: 0, t0: 0, t1: 1, from: FLAT, to: FLAT }],
    captions: [{ t0: 0.04, t1: 0.47, text: "پراڈکٹ سے کارٹ تک، ایک کلک" }, { t0: 0.52, t1: 1, text: "کیش آن ڈلیوری · بینک ٹرانسفر · جاز کیش" }] },
  s07: { label: STORE,
    shots: [{ take: "deals", media: 0, t0: 0, t1: 1, from: FLAT, to: FLAT }],
    captions: [{ t0: 0.06, t1: 1, text: "فلیش سیل · پرومو کوڈ · کومبو بنڈل" }] },
  s08: { kind: "chapter", label: ADMIN,
    shots: [{ take: "dash", media: 0, t0: 0.26, t1: 1, from: { z: 1.12, cx: 900, cy: 300 }, to: { z: 1.24, cx: 1000, cy: 330 } }],
    captions: [{ t0: 0.3, t1: 1, text: "آمدنی · آرڈرز · کیش آن ڈلیوری · اسٹاک الرٹس" }] },
  s09: { label: ADMIN,
    shots: [{ take: "orders", media: 0, t0: 0, t1: 1, from: { z: 1.08, cx: 960, cy: 300 }, to: { z: 1.16, cx: 1000, cy: 300 } }],
    captions: [{ t0: 0.04, t1: 0.33, text: "ہر آرڈر، ایک کلک میں آگے" }, { t0: 0.36, t1: 1, text: "کیش آن ڈلیوری کی تصدیق · واٹس ایپ اپڈیٹ" }] },
  s10: { label: ADMIN,
    shots: [{ take: "tour", media: 0, t0: 0, t1: 1, from: { z: 1.1, cx: 900, cy: 340 }, to: { z: 1.16, cx: 960, cy: 340 } }],
    capsAbs: [0, ...["/products", "/discounts", "/coupons", "/bundles", "/delivery"].map((k) => marks.tour[k] + 0.15)].map((t, i, a) => ({ t0: t, t1: a[i + 1] ?? null, text: tourCaps[i] })) },
  s11: { kind: "outro" },
};

// ---------- timing ----------
const LEAD = 0.25, TAIL = 0.4;
const ids = narration.scenes.map((s) => s.id);
const need = ids.map((id) => LEAD + voiceDur[id] + TAIL + (scenes[id].kind === "chapter" ? 0.6 : 0) + (id === "s11" ? 1.6 : 0));
const needSum = need.reduce((a, b) => a + b, 0);
if (needSum > TOTAL) throw new Error(`narration too long: needs ${needSum.toFixed(2)}s > ${TOTAL}s`);
// Spread the spare time: weight towards screen-heavy scenes.
const weight = { s01: 1, s02: 0.6, s03: 1, s04: 1, s05: 1, s06: 1.4, s07: 0.6, s08: 1, s09: 1.2, s10: 2, s11: 0.8 };
const spare = TOTAL - needSum;
const wsum = ids.reduce((a, id) => a + weight[id], 0);
let dur = ids.map((id, i) => need[i] + (spare * weight[id]) / wsum);
// Scene starts, snapped to the music's beat grid (120.19 BPM from 3.02s) when within 0.2s.
const BEAT0 = 3.02, BEAT = 60 / 120.19;
let starts = [0];
for (let i = 1; i < ids.length; i++) {
  let t = starts[i - 1] + dur[i - 1];
  const k = Math.round((t - BEAT0) / BEAT);
  const tb = BEAT0 + k * BEAT;
  if (t > BEAT0 && Math.abs(tb - t) <= 0.2 && tb - starts[i - 1] >= need[i - 1]) t = tb; // beat-grid
  starts.push(snapFrame(t));
}
dur = ids.map((id, i) => r2((i + 1 < ids.length ? starts[i + 1] : TOTAL) - starts[i]));
const timing = ids.map((id, i) => ({ id, start: r2(starts[i]), duration: dur[i], voiceAt: r2(starts[i] + LEAD + (scenes[id].kind === "chapter" ? 0.6 : 0)), voice: voiceDur[id] }));
fs.writeFileSync(path.join(RUN, "timing.json"), JSON.stringify(timing, null, 2));

// ---------- shared CSS ----------
const FONTS = `
@font-face { font-family: "Noto Nastaliq Urdu"; src: url("assets/fonts/NotoNastaliqUrdu.ttf") format("truetype"); font-weight: 400 700; }
@font-face { font-family: "Unbounded"; src: url("assets/fonts/Unbounded.ttf") format("truetype"); font-weight: 200 900; }
@font-face { font-family: "Manrope"; src: url("assets/fonts/Manrope.ttf") format("truetype"); font-weight: 200 800; }`;
const URDU = `"Noto Nastaliq Urdu", serif`;

function windowCss(p) {
  return `
#${p}-stage { position: absolute; inset: 0; }
.${p}-win { position: absolute; left: ${WX}px; top: ${WY}px; width: ${W}px; height: ${IH + BAR}px; border-radius: 18px; overflow: hidden;
  background: #0e0f1c; border: 1px solid #2c2f52; box-shadow: 0 0 0 1px rgba(124,92,255,0.25), 0 30px 90px rgba(0,0,0,0.6), 0 0 120px rgba(124,92,255,0.22); }
.${p}-bar { position: absolute; left: 0; top: 0; right: 0; height: ${BAR}px; background: #121427; border-bottom: 1px solid #24263d; display: flex; align-items: center; padding: 0 16px; gap: 8px; }
.${p}-dot { width: 11px; height: 11px; border-radius: 50%; background: #2c2f52; }
.${p}-dot:first-child { background: #7c5cff; } .${p}-dot:nth-child(2) { background: #5b8cff; } .${p}-dot:nth-child(3) { background: #22d3ee; }
.${p}-tab { margin-left: auto; margin-right: auto; font-family: ${URDU}; direction: rtl; font-size: 14px; line-height: 2.4; height: 30px; overflow: visible; color: #9aa0bd; padding: 0 18px; border-radius: 999px; background: #0b0c18; border: 1px solid #24263d; display: flex; align-items: center; }
.${p}-view { position: absolute; left: 0; top: ${BAR}px; width: ${W}px; height: ${IH}px; overflow: hidden; }
.${p}-cam { position: absolute; left: 0; top: 0; transform-origin: 0 0; }
.${p}-cam img { display: block; }
.${p}-hl { position: absolute; border: 4px solid #22d3ee; border-radius: 12px; box-shadow: 0 0 24px rgba(34,211,238,0.55), inset 0 0 18px rgba(34,211,238,0.18); }
.${p}-cursor { position: absolute; width: 46px; height: 46px; }
.${p}-cap { position: absolute; left: 160px; right: 160px; top: ${WY + BAR + IH + 12}px; display: flex; justify-content: center; }
.${p}-cap p { font-family: ${URDU}; direction: rtl; font-size: 40px; line-height: 2.65; color: #f5f6ff; text-align: center; padding: 0 34px; border-right: 5px solid #7c5cff; border-left: 5px solid #22d3ee; }`;
}

const CURSOR_SVG = `<svg viewBox="0 0 24 24" width="46" height="46"><path d="M4 2 L4 19 L8.6 14.8 L11.6 21.5 L14.4 20.3 L11.4 13.7 L17.6 13.4 Z" fill="#f5f6ff" stroke="#07070f" stroke-width="1.4" stroke-linejoin="round"/></svg>`;

const sfxCues = []; // {at, file, vol}
const CUT_SFX = ["impact/impactSoft_medium_000.ogg", "impact/impactSoft_medium_002.ogg", "impact/impactSoft_medium_004.ogg"];

// ---------- scene writers ----------
const takeEnd = {}; // where the previous scene left each take (for continuous cuts)
function shotScene(id, sc, D, absStart) {
  const p = id;
  let html = "", js = "";
  sc.shots.forEach((s, i) => {
    const sid = `${p}-sh${i + 1}`;
    const t0 = r2(s.t0 * D), t1 = r2(s.t1 * D);
    const len = r2(t1 - t0);
    const media = sc.contIn ? takeEnd[s.take] : typeof s.media === "string" ? marks[s.take][s.media] : s.media;
    takeEnd[s.take] = r2(media + len);
    const a = cam(null, s.from), b = cam(null, s.to);
    html += `
    <div id="${sid}-win" class="${p}-win" style="opacity:0">
      <div class="${p}-bar"><span class="${p}-dot"></span><span class="${p}-dot"></span><span class="${p}-dot"></span><span class="${p}-tab" data-layout-ignore>${sc.label}</span></div>
      <div class="${p}-view" data-layout-allow-overflow><div id="${sid}-cam" class="${p}-cam" style="width:1920px;height:1080px">
        <video id="${sid}-vid" class="clip" src="assets/footage/${s.take}.mp4" data-start="${t0}" data-duration="${len}" data-media-start="${r2(media)}" data-track-index="1" muted playsinline width="1920" height="1080" style="display:block;width:1920px;height:1080px"></video>
      </div></div>
    </div>`;
    // Entrance rises in, exit blurs out; a continuous cut on the homepage take does neither.
    js += sc.contIn ? `
    tl.fromTo("#${sid}-win", { opacity: 1 }, { opacity: 1, duration: 0.01 }, 0);` : `
    tl.fromTo("#${sid}-win", { opacity: 0, y: 40, scale: 0.97, filter: "blur(10px)" }, { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.6, ease: "expo.out" }, ${t0});`;
    js += `
    tl.fromTo("#${sid}-cam", { scale: ${a.scale}, x: ${a.x}, y: ${a.y} }, { scale: ${b.scale}, x: ${b.x}, y: ${b.y}, duration: ${len}, ease: "power1.inOut" }, ${t0});`;
    if (!sc.contOut) js += `
    tl.to("#${sid}-win", { opacity: 0, filter: "blur(8px)", duration: 0.2, ease: "power3.in" }, ${r2(t1 - 0.22)});`;
  });
  const caps = sc.capsAbs
    ? sc.capsAbs.map((c) => ({ t0: (c.t0 + 0.05) / D, t1: c.t1 === null ? 1 : c.t1 / D, text: c.text }))
    : sc.captions || [];
  caps.forEach((c, i) => {
    const cid = `${p}-cap${i + 1}`;
    const t0 = r2(c.t0 * D), t1 = r2(Math.min(c.t1 * D, D) - 0.02);
    html += `
    <div id="${cid}" class="clip ${p}-cap" data-start="${t0}" data-duration="${r2(t1 - t0)}" data-track-index="2" style="z-index:20"><p id="${cid}-t">${c.text}</p></div>`;
    js += `
    tl.fromTo("#${cid}-t", { opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.22, ease: "power3.out" }, ${t0});
    tl.to("#${cid}-t", { opacity: 0, filter: "blur(6px)", duration: 0.18, ease: "power3.in" }, ${r2(t1 - 0.2)});`;
  });
  return { html, js, css: windowCss(p) };
}

function titleBlock(id, D) {
  // Hook title (s01) and admin chapter card (s08): Urdu headline over the brand.
  const p = id;
  const isHook = id === "s01";
  const end = r2((isHook ? 0.30 : 0.26) * D);
  const css = `
.${p}-title { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; }
.${p}-urdu { font-family: ${URDU}; direction: rtl; font-size: ${isHook ? 120 : 96}px; line-height: 1.6; color: #f5f6ff; }
.${p}-sub { font-family: "Unbounded", sans-serif; font-weight: 800; font-size: ${isHook ? 64 : 34}px; letter-spacing: ${isHook ? "-0.01em" : "0.32em"}; text-transform: uppercase;
  background: linear-gradient(120deg, #7c5cff 0%, #5b8cff 50%, #22d3ee 100%); -webkit-background-clip: text; background-clip: text; color: transparent; }`;
  const html = `
    <div id="${p}-title" class="clip ${p}-title" data-start="0" data-duration="${end}" data-track-index="2" style="z-index:30">
      <div id="${p}-urdu" class="${p}-urdu">${isHook ? "نوید کمپیوٹرز" : "پردے کے پیچھے"}</div>
      <div id="${p}-sub" class="${p}-sub">${isHook ? "Built to Dominate." : "Admin Portal"}</div>
    </div>`;
  // The hook's title is already on screen at frame 0 (it is the thumbnail); it only settles.
  const js = isHook ? `
    tl.fromTo("#${p}-urdu", { opacity: 1, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.8, ease: "expo.out" }, 0);
    tl.fromTo("#${p}-sub", { opacity: 1, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.8, ease: "expo.out" }, 0);` : `
    tl.fromTo("#${p}-urdu", { opacity: 0, filter: "blur(10px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.5, ease: "expo.out" }, 0.25);
    tl.fromTo("#${p}-sub", { opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.4, ease: "expo.out" }, 0.75);`;
  const jsOut = `
    tl.to("#${p}-urdu", { opacity: 0, filter: "blur(8px)", duration: 0.25, ease: "power3.in" }, ${r2(end - 0.3)});
    tl.to("#${p}-sub", { opacity: 0, filter: "blur(8px)", duration: 0.22, ease: "power3.in" }, ${r2(end - 0.26)});`;
  return { html, js: js + jsOut, css };
}

function outroScene(id, D) {
  const p = id;
  const css = `
.${p}-lock { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.${p}-glow { position: absolute; left: 50%; top: 46%; width: 1100px; height: 700px; margin: -350px 0 0 -550px; border-radius: 50%;
  background: radial-gradient(closest-side, rgba(124,92,255,0.35), rgba(34,211,238,0.12) 55%, transparent 75%); }
.${p}-name { font-family: "Unbounded", sans-serif; font-weight: 800; font-size: 150px; letter-spacing: -0.02em; color: #f5f6ff; line-height: 1; }
.${p}-name span { color: #22d3ee; }
.${p}-comp { font-family: "Manrope", sans-serif; font-weight: 700; font-size: 30px; letter-spacing: 0.62em; color: #9aa0bd; margin-top: 18px; padding-left: 0.62em; }
.${p}-tag { margin-top: 46px; font-family: "Unbounded", sans-serif; font-weight: 800; font-size: 58px; text-transform: uppercase;
  background: linear-gradient(120deg, #7c5cff 0%, #5b8cff 50%, #22d3ee 100%); -webkit-background-clip: text; background-clip: text; color: transparent; }
.${p}-urdu { margin-top: 30px; font-family: ${URDU}; direction: rtl; font-size: 52px; line-height: 1.7; color: #f5f6ff; }`;
  const html = `
    <div id="${p}-glowc" class="clip" data-start="0" data-duration="${D}" data-track-index="1" style="position:absolute;inset:0;z-index:1"><div id="${p}-glow" class="${p}-glow"></div></div>
    <div id="${p}-lockc" class="clip ${p}-lock" data-start="0" data-duration="${D}" data-track-index="2" style="z-index:2">
      <div id="${p}-name" class="${p}-name">NAVEED<span>.</span></div>
      <div id="${p}-comp" class="${p}-comp">COMPUTERS</div>
      <div id="${p}-tag" class="${p}-tag">Built to Dominate.</div>
      <div id="${p}-urdu" class="${p}-urdu">آپ کا آن لائن اسٹور، لانچ کے لیے تیار۔</div>
    </div>`;
  const js = `
    tl.fromTo("#${p}-glow", { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 1.2, ease: "power2.inOut" }, 0);
    tl.fromTo("#${p}-name", { opacity: 0, filter: "blur(12px)", scale: 1.06 }, { opacity: 1, filter: "blur(0px)", scale: 1, duration: 0.6, ease: "expo.out" }, 0.3);
    tl.fromTo("#${p}-comp", { opacity: 0, filter: "blur(6px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.4, ease: "expo.out" }, 0.75);
    tl.fromTo("#${p}-tag", { opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.45, ease: "expo.out" }, 1.25);
    tl.fromTo("#${p}-urdu", { opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.45, ease: "expo.out" }, 1.9);`;
  return { html, js, css };
}

function writeScene(id, part) {
  const file = `<template>
  <style>
${FONTS}
#root { position: absolute; inset: 0; }
${part.css}
  </style>
  <div id="root" data-composition-id="${id}" data-width="1920" data-height="1080">${part.html}
  </div>
  <script>
    const tl = gsap.timeline({ paused: true });${part.js}
    window.__timelines["${id}"] = tl;
  </script>
</template>
`;
  fs.mkdirSync(path.join(COMP, "compositions"), { recursive: true });
  fs.writeFileSync(path.join(COMP, "compositions", `${id}.html`), file);
}

timing.forEach(({ id, start, duration }, i) => {
  const sc = scenes[id];
  let part;
  if (sc.kind === "outro") part = outroScene(id, duration);
  else {
    part = shotScene(id, sc, duration, start);
    if (sc.kind === "hook" || sc.kind === "chapter") {
      const t = titleBlock(id, duration);
      part = { html: t.html + part.html, js: t.js + part.js, css: t.css + part.css };
    }
  }
  writeScene(id, part);
  if (i > 0 && !sc.contIn) sfxCues.push({ at: r2(start + 1 / FPS), file: CUT_SFX[i % CUT_SFX.length], vol: 0.35 });
});
sfxCues.push({ at: r2(timing.find((t) => t.id === "s11").start + 0.3 + 1 / FPS), file: "impact/impactBell_heavy_000.ogg", vol: 0.45 });
sfxCues.sort((a, b) => a.at - b.at);

// ---------- root ----------
const hosts = timing.map(({ id, start, duration }) => `
      <div id="${id}" data-composition-id="${id}" data-composition-src="compositions/${id}.html" data-start="${start}" data-duration="${duration}" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080" style="z-index:2"></div>`).join("");
const FFPROBE = "C:\\Users\\sarca\\AppData\\Local\\Microsoft\\WinGet\\Packages\\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\\ffmpeg-9.1-full_build\\bin\\ffprobe.exe";
const mediaDur = (rel) => r2(Math.floor(parseFloat(execFileSync(FFPROBE, ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path.join(COMP, rel)]).toString()) * 1000) / 1000);
const voices = timing.map(({ id, voiceAt }) => `
      <audio id="vo-${id}" class="clip" src="assets/voice/${id}.wav" data-start="${voiceAt}" data-duration="${mediaDur(`assets/voice/${id}.wav`)}" data-track-index="3" data-volume="1"></audio>`).join("");
// Effects that overlap in time go on a second lane.
let laneEnd = [0, 0];
const sfx = sfxCues.map((c, i) => {
  const d = mediaDur(`assets/sfx/${c.file}`);
  const lane = c.at >= laneEnd[0] ? 0 : 1;
  laneEnd[lane] = c.at + d;
  return `
      <audio id="sfx-${String(i + 1).padStart(2, "0")}" class="clip" src="assets/sfx/${c.file}" data-start="${c.at}" data-duration="${d}" data-track-index="${4 + lane}" data-volume="${c.vol}"></audio>`;
}).join("");

const index = `<!doctype html>
<html lang="ur" data-resolution="landscape" data-composition-variables='[
  {"id":"color-ground","type":"color","label":"Background","default":"#07070f"},
  {"id":"color-ink","type":"color","label":"Text","default":"#f5f6ff"},
  {"id":"color-accent","type":"color","label":"Accent","default":"#7c5cff"},
  {"id":"color-cyan","type":"color","label":"Cyan","default":"#22d3ee"}
]'>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <title>Naveed Computers — Urdu Client Pitch</title>
    <script src="assets/vendor/gsap.min.js"></script>
    <style>
${FONTS}
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: 1920px; height: 1080px; overflow: hidden; background: #07070f; color: #f5f6ff; -webkit-font-smoothing: antialiased; }
      #root { position: relative; width: 1920px; height: 1080px; overflow: hidden; }
      #bg { position: absolute; inset: 0; z-index: 0;
        background:
          radial-gradient(60% 60% at 50% 42%, rgba(124,92,255,0.20) 0%, rgba(124,92,255,0) 70%),
          radial-gradient(40% 40% at 85% 90%, rgba(34,211,238,0.10) 0%, rgba(34,211,238,0) 70%),
          #07070f; }
      #grid { position: absolute; inset: 0; z-index: 1;
        background-image: linear-gradient(rgba(124,92,255,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(124,92,255,0.12) 1px, transparent 1px);
        background-size: 64px 64px; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="1920" data-height="1080">
      <div id="bg"></div>
      <div id="grid"></div>${hosts}
      <audio id="music" class="clip" src="assets/music/happy-beats-business-moves-vol-1-by-ende-dot-app.mp3" data-start="0" data-duration="${TOTAL}" data-track-index="6" data-volume="0.15" data-fade-in="1.5" data-fade-out="3"></audio>${voices}${sfx}
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`;
fs.writeFileSync(path.join(COMP, "index.html"), index);
console.log(JSON.stringify({ needSum: r2(needSum), spare: r2(spare), timing }, null, 1));
