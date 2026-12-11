// Frame-by-frame screen recordings of the running Naveed Computers site, for the pitch video.
// A virtual clock drives the page (rAF, timers, performance.now, Date.now, CSS/WAAPI animations),
// so every take comes out at a smooth 30 fps no matter how slow a screenshot is.
// Usage: node record.mjs <outDir> [take,take,...]
import puppeteer from "puppeteer-core";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const OUT = process.argv[2];
const ONLY = process.argv[3] ? process.argv[3].split(",") : null;
const FFMPEG = "C:\\Users\\sarca\\AppData\\Local\\Microsoft\\WinGet\\Packages\\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\\ffmpeg-9.1-full_build\\bin\\ffmpeg.exe";
const WEB = "http://localhost:3000", ADMIN = "http://localhost:3001";
const FPS = 30, DT = 1000 / FPS;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(OUT, { recursive: true });

// ---------------- in-page shim (runs before any page script) ----------------
function shim() {
  const nPerf = performance.now.bind(performance), nDate = Date.now;
  const nRAF = window.requestAnimationFrame.bind(window), nCAF = window.cancelAnimationFrame.bind(window);
  const nST = window.setTimeout.bind(window), nCT = window.clearTimeout.bind(window);
  const nSI = window.setInterval.bind(window), nCI = window.clearInterval.bind(window);
  let on = false, now = 0, dateOff = 0, nextId = 1e7;
  const raf = new Map(), timers = new Map();
  performance.now = () => (on ? now : nPerf());
  Date.now = () => (on ? Math.round(now + dateOff) : nDate());
  window.requestAnimationFrame = (cb) => { if (!on) return nRAF(cb); const id = ++nextId; raf.set(id, cb); return id; };
  window.cancelAnimationFrame = (id) => { if (raf.has(id)) raf.delete(id); else nCAF(id); };
  const addTimer = (cb, ms, args, every) => { const id = ++nextId; timers.set(id, { cb, args, due: now + Math.max(1, ms || 0), every: every ? Math.max(1, ms || 0) : 0 }); return id; };
  window.setTimeout = (cb, ms, ...args) => (on && typeof cb === "function" && ms > 4 ? addTimer(cb, ms, args, false) : nST(cb, ms, ...args));
  window.setInterval = (cb, ms, ...args) => (on && typeof cb === "function" ? addTimer(cb, ms, args, true) : nSI(cb, ms, ...args));
  window.clearTimeout = (id) => { if (timers.has(id)) timers.delete(id); else nCT(id); };
  window.clearInterval = (id) => { if (timers.has(id)) timers.delete(id); else nCI(id); };
  window.__vt = {
    get on() { return on; },
    start() { if (on) return; now = nPerf(); dateOff = nDate() - now; on = true; },
    tick(dt) {
      const end = now + dt;
      for (;;) { // due timers, in order
        let best = null;
        for (const [id, t] of timers) if (t.due <= end && (!best || t.due < best[1].due)) best = [id, t];
        if (!best) break;
        const [id, t] = best;
        now = Math.max(now, t.due);
        if (t.every) t.due += t.every; else timers.delete(id);
        try { t.cb(...t.args); } catch (e) { console.error(e); }
      }
      now = end;
      const cbs = [...raf.values()]; raf.clear();
      for (const cb of cbs) { try { cb(now); } catch (e) { console.error(e); } }
      for (const a of document.getAnimations()) {
        if (a.playState === "running" && a.currentTime !== null) a.currentTime = a.currentTime + dt * (a.playbackRate || 1);
      }
    },
  };
  // Look: hide the Next.js dev badge, drop the native scrollbar, never smooth-scroll natively.
  const css = "nextjs-portal{display:none!important} html{scroll-behavior:auto!important} ::-webkit-scrollbar{display:none}";
  const add = () => { const s = document.createElement("style"); s.textContent = css; document.documentElement.appendChild(s); };
  if (document.documentElement) add(); else document.addEventListener("DOMContentLoaded", add);
}

// Fake cursor + click ripple (headless screenshots have no pointer).
function installCursor() {
  if (document.getElementById("__cur")) return;
  const c = document.createElement("div");
  c.id = "__cur";
  c.style.cssText = "position:fixed;left:0;top:0;width:40px;height:40px;z-index:2147483647;pointer-events:none;transform-origin:4px 2px;will-change:transform;opacity:0";
  c.innerHTML = '<svg viewBox="0 0 24 24" width="40" height="40"><path d="M4 2 L4 19 L8.6 14.8 L11.6 21.5 L14.4 20.3 L11.4 13.7 L17.6 13.4 Z" fill="#f5f6ff" stroke="#07070f" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  const r = document.createElement("div");
  r.id = "__ring";
  r.style.cssText = "position:fixed;left:0;top:0;width:60px;height:60px;margin:-30px 0 0 -30px;border-radius:50%;border:3px solid #22d3ee;box-shadow:0 0 18px rgba(34,211,238,.7);z-index:2147483646;pointer-events:none;opacity:0";
  document.body.append(r, c);
}

// Blur customer phone numbers and addresses (admin only).
function blurPII() {
  const phone = /(\+?92|0)3\d{2}[\s-]?\d{3}[\s-]?\d{4}/;
  for (const el of document.querySelectorAll("p,span,td,div,a,dd,li")) {
    if (el.dataset.pii) continue;
    const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(" ");
    if (phone.test(own)) { el.style.filter = "blur(7px)"; el.dataset.pii = "1"; }
  }
  for (const el of document.querySelectorAll("p")) {
    if (/^\s*Shipping Address\s*$/.test(el.textContent || "") && el.nextElementSibling && !el.nextElementSibling.dataset.pii) {
      el.nextElementSibling.style.filter = "blur(7px)"; el.nextElementSibling.dataset.pii = "1";
    }
  }
}

// ---------------- recorder ----------------
const browser = await puppeteer.launch({
  executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  headless: true,
  args: ["--hide-scrollbars", "--force-device-scale-factor=1", "--disable-background-timer-throttling", "--disable-renderer-backgrounding"],
  defaultViewport: { width: 1920, height: 1080 },
});
const page = await browser.newPage();
page.setDefaultNavigationTimeout(180000);
await page.evaluateOnNewDocument(shim);
const cdp = await page.createCDPSession();
await cdp.send("Animation.enable");

class Take {
  constructor(name, { pii = false } = {}) {
    this.name = name; this.pii = pii; this.n = 0;
    this.dir = path.join(OUT, name);
    fs.rmSync(this.dir, { recursive: true, force: true });
    fs.mkdirSync(this.dir, { recursive: true });
    this.cur = { x: 1980, y: 700, s: 1, vis: 0 };
    this.ring = null;
  }
  async load(url, wait = 4500) {
    await cdp.send("Animation.setPlaybackRate", { playbackRate: 1 });
    await page.goto(url, { waitUntil: "load", timeout: 120000 }).catch((e) => console.log("nav warn", url, e.message));
    await sleep(wait);
    await this.ready();
  }
  async ready() {
    await page.evaluate(installCursor);
    if (this.pii) { await page.evaluate(`window.__blurPII = ${blurPII.toString()}`); await page.evaluate(() => window.__blurPII()); }
    await page.evaluate(() => window.__vt.start());
    await cdp.send("Animation.setPlaybackRate", { playbackRate: 0 });
  }
  get t() { return this.n / FPS; }
  async frame() {
    // A full navigation brings a fresh document in real time: re-arm the clock once it has loaded.
    const st = await page.evaluate(() => ({ vt: !!(window.__vt && window.__vt.on), rs: document.readyState })).catch(() => ({ vt: true, rs: "loading" }));
    if (!st.vt && st.rs === "complete") await this.ready();
    await page.evaluate((dt) => window.__vt && window.__vt.on && window.__vt.tick(dt), DT).catch(() => {});
    const c = this.cur, r = this.ring;
    await page.evaluate((c, r, pii, n) => {
      const el = document.getElementById("__cur");
      if (el) { el.style.opacity = String(c.vis); el.style.transform = `translate(${c.x - 4}px, ${c.y - 2}px) scale(${c.s})`; }
      const ring = document.getElementById("__ring");
      if (ring) {
        if (r) { ring.style.left = r.x + "px"; ring.style.top = r.y + "px"; ring.style.opacity = String(1 - r.p); ring.style.transform = `scale(${0.4 + r.p * 1.1})`; }
        else ring.style.opacity = "0";
      }
      if (pii && window.__blurPII) window.__blurPII();
    }, c, r, this.pii, this.n).catch(() => {});
    const { data } = await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 92, optimizeForSpeed: true });
    fs.writeFileSync(path.join(this.dir, `f${String(this.n).padStart(5, "0")}.jpg`), Buffer.from(data, "base64"));
    this.n++;
    if (this.ring) { this.ring.p += 1 / 12; if (this.ring.p >= 1) this.ring = null; }
  }
  async until(t, each) { // render frames until take time t (seconds); each(p) runs before every frame
    const n0 = this.n, n1 = Math.round(t * FPS);
    for (let i = n0; i < n1; i++) { if (each) await each((i - n0 + 1) / (n1 - n0)); await this.frame(); }
  }
  async hold(sec) { await this.until(this.t + sec); }
  async scrollY() { return page.evaluate(() => window.scrollY); }
  async yOf(sel, offset = 110) {
    return page.evaluate((s, o) => { const e = document.querySelector(s); if (!e) return null; return Math.round(e.getBoundingClientRect().top + window.scrollY - o); }, sel, offset);
  }
  async scrollTo(target, sec, ease = easeInOut) {
    const y0 = await this.scrollY();
    let y1 = typeof target === "number" ? target : await this.yOf(target);
    if (y1 === null) { console.log("  no target", target); return this.hold(sec); }
    const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    y1 = Math.max(0, Math.min(max, y1));
    await this.until(this.t + sec, async (p) => {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), Math.round(y0 + (y1 - y0) * ease(p)));
    });
  }
  async boxOf(sel, textRe) {
    return page.evaluate((s, src) => {
      const rx = src ? new RegExp(src, "i") : null;
      const el = [...document.querySelectorAll(s)].find((e) => {
        if (rx && !rx.test(e.textContent || "")) return false;
        const b = e.getBoundingClientRect();
        return b.width > 0 && b.height > 0 && !e.disabled;
      });
      if (!el) return null;
      const b = el.getBoundingClientRect();
      return { x: b.left + b.width / 2, y: b.top + b.height / 2, w: b.width, h: b.height, top: b.top };
    }, sel, textRe ? textRe.source : null);
  }
  async moveTo(target, sec, dx = 0, dy = 0) {
    let p = target;
    if (typeof target === "string" || target.sel) {
      const b = typeof target === "string" ? await this.boxOf(target) : await this.boxOf(target.sel, target.re);
      if (!b) { console.log("  no element", JSON.stringify(target)); return this.hold(sec); }
      p = { x: b.x + dx, y: b.y + dy };
    }
    const x0 = this.cur.x, y0 = this.cur.y, v0 = this.cur.vis;
    await this.until(this.t + sec, async (k) => {
      const e = easeInOut(k);
      this.cur.x = x0 + (p.x - x0) * e;
      // a little arc, like a hand
      this.cur.y = y0 + (p.y - y0) * e - Math.sin(Math.PI * k) * Math.min(60, Math.abs(p.x - x0) * 0.08);
      this.cur.vis = Math.min(1, v0 + k * 3);
      await page.mouse.move(this.cur.x, this.cur.y);
    });
  }
  async click() {
    const { x, y } = this.cur;
    this.ring = { x, y, p: 0 };
    this.cur.s = 0.82; await this.frame();
    await page.mouse.down(); await this.frame();
    await page.mouse.up(); this.cur.s = 1; await this.frame();
  }
  async drag(toX, sec) { // press where the cursor is, move horizontally, release
    const x0 = this.cur.x;
    this.cur.s = 0.85; await page.mouse.down(); await this.frame();
    await this.until(this.t + sec, async (k) => { this.cur.x = x0 + (toX - x0) * easeInOut(k); await page.mouse.move(this.cur.x, this.cur.y); });
    await page.mouse.up(); this.cur.s = 1; await this.frame();
  }
  async type(text, perChar = 0.14) {
    for (const ch of text) { await page.keyboard.type(ch); await this.hold(perChar); }
  }
  async key(k, mod) {
    if (mod) await page.keyboard.down(mod);
    await page.keyboard.press(k);
    if (mod) await page.keyboard.up(mod);
    await this.frame();
  }
  async encode(minSec) {
    if (minSec && this.t < minSec) await this.until(minSec);
    const mp4 = path.join(OUT, `${this.name}.mp4`);
    execFileSync(FFMPEG, ["-y", "-v", "error", "-framerate", String(FPS), "-i", path.join(this.dir, "f%05d.jpg"),
      "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-g", "15", "-movflags", "+faststart", mp4]);
    console.log(`${this.name}: ${this.n} frames (${this.t.toFixed(2)}s) -> ${mp4}`);
    fs.writeFileSync(path.join(OUT, `${this.name}.marks.json`), JSON.stringify(this.marks || {}, null, 1));
  }
  mark(name) { (this.marks ||= {})[name] = +this.t.toFixed(3); console.log(`  ${this.name} @${this.t.toFixed(2)} ${name}`); }
}
function easeInOut(p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
function easeOut(p) { return 1 - Math.pow(1 - p, 3); }

const takes = {};

// s01–s04: one continuous homepage take. Hero → trust → categories → search → budget → builds.
takes.home = async () => {
  const T = new Take("home");
  await T.load(WEB + "/", 6000);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  // s01 (0 – 7.35): the hero breathing, cursor drifts in.
  T.mark("s01");
  await T.hold(1.6);
  await T.moveTo({ x: 1240, y: 560 }, 1.6);
  await T.moveTo({ x: 760, y: 640 }, 1.4);
  await T.until(7.35);
  // s02 (7.35 – 17.08): trust points, then the page starts to scroll.
  T.mark("s02");
  await T.moveTo({ x: 520, y: 500 }, 1.1);
  await T.moveTo({ x: 760, y: 790 }, 1.4);
  await T.hold(1.0);
  await T.scrollTo(560, 2.6);
  await T.scrollTo("#board-heading", 3.2);
  await T.until(17.08);
  // s03 (17.08 – 27.81): categories board, products, then search "rtx".
  T.mark("s03");
  await T.moveTo({ x: 900, y: 620 }, 1.2);
  await T.scrollTo("#showcase-heading", 2.6);
  await T.moveTo({ x: 620, y: 640 }, 1.0);
  await T.until(22.3);
  await T.key("KeyK", "Control");
  await T.hold(0.7);
  await T.type("rtx", 0.22);
  await T.hold(0.9);
  await T.moveTo({ sel: "#search-results a, #search-results button, #search-results li" }, 1.0, 80);
  await T.until(27.81);
  // s04 (27.81 – 41.31): budget slider → FPS, then prebuilt PCs.
  T.mark("s04");
  await T.key("Escape");
  await T.scrollTo("#budget-heading", 1.6, easeInOut);
  await T.hold(0.3);
  const slider = await T.boxOf("#budget");
  if (slider) {
    const v = await page.evaluate(() => { const i = document.getElementById("budget"); return { v: +i.value, min: +i.min, max: +i.max }; });
    const at = (val) => slider.x - slider.w / 2 + 12 + ((val - v.min) / (v.max - v.min)) * (slider.w - 24);
    await T.moveTo({ x: at(v.v), y: slider.y }, 0.8);
    await T.drag(at(v.min + (v.max - v.min) * 0.8), 1.8);
    await T.hold(0.4);
    await T.drag(at(v.min + (v.max - v.min) * 0.45), 1.3);
  } else console.log("  no #budget slider");
  await T.until(34.6);
  await T.scrollTo("#builds-heading", 1.7);
  await T.moveTo({ x: 560, y: 620 }, 1.0);
  await T.moveTo({ x: 1000, y: 640 }, 1.1);
  await T.moveTo({ x: 1440, y: 620 }, 1.1);
  await T.encode(41.6);
};

// s05: Custom PC Builder — pick parts, preset, total.
takes.builder = async () => {
  const T = new Take("builder");
  await T.load(WEB + "/builder", 5000);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await T.hold(0.6);
  await T.scrollTo(170, 1.0);
  const pick = async () => {
    const b = await page.evaluate(() => {
      const h = [...document.querySelectorAll("h2")].find((e) => /^Select /.test(e.textContent || ""));
      const box = h && h.closest(".rounded-3xl");
      const ok = box ? [...box.querySelectorAll(".grid button")].filter((x) => !x.disabled && !/border-red/.test(x.className)) : [];
      const watts = (x) => { const m = (x.textContent || "").match(/(\d{3,4})\s?W\b/i); return m ? +m[1] : 0; };
      const btn = /Power/i.test(h.textContent || "") ? ok.slice().sort((a, b) => watts(b) - watts(a))[0] : ok[0];
      if (!btn) return null;
      btn.scrollIntoView({ block: "nearest" });
      const r = btn.getBoundingClientRect();
      return { x: r.left + r.width * 0.45, y: r.top + r.height / 2 };
    });
    if (!b) { console.log("  no part"); return T.hold(1.2); }
    await T.moveTo(b, 0.8);
    await T.click();
    await T.hold(0.35);
  };
  for (let i = 0; i < 5; i++) { await pick(); await T.hold(0.25); }
  await T.moveTo({ x: 1440, y: 200 }, 1.0);
  await T.moveTo({ x: 1500, y: 470 }, 1.1);
  await T.encode(12.3);
};

// s06: product page → add to cart → drawer → checkout → payment methods.
takes.checkout = async () => {
  const T = new Take("checkout");
  await page.goto(WEB + "/shop", { waitUntil: "load" }).catch(() => {});
  await sleep(4000);
  const href = await page.evaluate(() => { const a = document.querySelector('a[href^="/product/"]'); return a && a.getAttribute("href"); });
  console.log("  product", href);
  await page.evaluate(() => localStorage.clear());
  await T.load(WEB + href, 5000);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await T.moveTo({ x: 620, y: 520 }, 1.0);
  await T.scrollTo(380, 1.4);
  await T.hold(0.4);
  await T.scrollTo(0, 0.9);
  await T.moveTo({ sel: "button", re: /add to cart/ }, 0.8);
  await T.click();
  T.mark("cart");
  await T.hold(1.0);
  await T.moveTo({ sel: 'a[href="/checkout"]' }, 0.8);
  await T.click();
  T.mark("checkout");
  await T.hold(1.4);
  const pay = await T.yOf("button", 0);
  await T.scrollTo(await page.evaluate(() => {
    const el = [...document.querySelectorAll("button, label")].find((e) => /Cash on Delivery/.test(e.textContent || ""));
    return el ? Math.round(el.getBoundingClientRect().top + scrollY - 600) : 500;
  }), 1.4);
  await T.moveTo({ sel: "button, label", re: /Cash on Delivery/ }, 0.8);
  await T.click();
  await T.hold(0.6);
  await T.moveTo({ sel: "button, label", re: /JazzCash/ }, 0.9);
  await T.hold(0.4);
  await T.moveTo({ sel: "button, label", re: /Cash on Delivery/ }, 0.8);
  await T.encode(13.8);
  void pay;
};

// s07: back on the homepage — hot deals with the live timer, then every remaining section to the footer.
takes.deals = async () => {
  const T = new Take("deals");
  await T.load(WEB + "/", 5000);
  const y = await T.yOf("#deals-heading", 160);
  await page.evaluate((yy) => window.scrollTo({ top: yy - 500, behavior: "instant" }), y);
  await sleep(1500);
  await T.scrollTo(y, 1.2);
  await T.moveTo({ x: 640, y: 660 }, 1.0);
  await T.moveTo({ x: 1100, y: 640 }, 0.9);
  await T.hold(0.5);
  const end = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  await T.scrollTo(end, 3.6);
  await T.encode(7.8);
};

// Admin: log in as Owner once.
async function adminLogin() {
  await cdp.send("Animation.setPlaybackRate", { playbackRate: 1 });
  await page.goto(ADMIN + "/login", { waitUntil: "load" }).catch(() => {});
  await sleep(4000);
  const ok = await page.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((e) => /^\s*Owner\s*$/i.test(e.textContent || ""));
    if (b) b.click();
    return !!b;
  });
  await sleep(7000);
  console.log("  admin login", ok, page.url());
}

// s08: dashboard.
takes.dash = async () => {
  await adminLogin();
  const T = new Take("dash", { pii: true });
  await T.load(ADMIN + "/", 5000);
  await T.moveTo({ x: 480, y: 200 }, 1.0);
  await T.moveTo({ x: 880, y: 200 }, 0.8);
  await T.moveTo({ x: 1290, y: 200 }, 0.8);
  await T.moveTo({ x: 1690, y: 200 }, 0.8);
  await T.scrollTo(520, 2.4);
  await T.moveTo({ x: 1200, y: 640 }, 1.2);
  await T.encode(8.3);
};

// s09: orders → one order's detail (hover only, nothing is changed).
takes.orders = async () => {
  await adminLogin();
  const T = new Take("orders", { pii: true });
  await T.load(ADMIN + "/orders", 5000);
  await T.moveTo({ x: 900, y: 160 }, 1.0);
  await T.moveTo({ x: 1500, y: 160 }, 1.0);
  await T.hold(0.4);
  await T.moveTo({ sel: 'a[href^="/orders/"]' }, 1.1);
  await T.hold(0.5);
  await T.click();
  T.mark("detail");
  await T.hold(1.2);
  await T.until(4.6);
  await T.moveTo({ x: 640, y: 200 }, 1.1);
  await T.moveTo({ x: 1100, y: 200 }, 1.0);
  await T.moveTo({ x: 1500, y: 210 }, 1.0);
  await T.hold(0.6);
  await T.moveTo({ sel: "a, button", re: /whatsapp/ }, 1.2);
  await T.hold(0.4);
  await T.moveTo({ sel: "button", re: /verif|confirm cod|cod/ }, 1.1);
  await T.encode(13.0);
};

// s10: a tour through the sidebar — new product, products, sales, coupons, bundles, delivery.
takes.tour = async () => {
  await adminLogin();
  const T = new Take("tour", { pii: true });
  await T.load(ADMIN + "/products/new", 5000);
  const seg = 12.467 / 6;
  await T.moveTo({ x: 900, y: 420 }, 1.0);
  await T.scrollTo(260, 0.9);
  const go = async (i, href) => {
    await T.until(seg * i - 0.6);
    await T.moveTo({ sel: `nav a[href="${href}"], aside a[href="${href}"], a[href="${href}"]` }, 0.5);
    await T.click(); // client-side navigation at the cut point
    T.mark(href);
    await T.hold(0.5);
    await T.moveTo({ x: 1100, y: 420 }, 0.7);
  };
  await go(1, "/products");
  await go(2, "/discounts");
  await go(3, "/coupons");
  await go(4, "/bundles");
  await go(5, "/delivery");
  await T.encode(12.8);
};

for (const name of Object.keys(takes)) {
  if (ONLY && !ONLY.includes(name)) continue;
  console.log("take", name);
  try { await takes[name](); } catch (e) { console.log("take failed", name, e.stack || e.message); }
}
await browser.close();
