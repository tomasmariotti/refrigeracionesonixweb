// Boot: decide 3D or still, wire the scroll (Lenis + ScrollTrigger), drive copy, labels, posters and the
// scene from one damped progress value, watch the frame rate and step down when the device struggles.
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MOMENTS, momentVis, range, ease, DUR, travelEase } from "./motion.js";

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
const qs = new URLSearchParams(location.search);
const hero = document.getElementById("hero");
const stage = hero.querySelector(".stage");
const canvas = hero.querySelector(".scene");
const moments = [...hero.querySelectorAll(".moment")];
const steps = [...hero.querySelectorAll(".steps li")];
const posters = [...hero.querySelectorAll(".poster")];
const labelEls = new Map([...hero.querySelectorAll(".label")].map((el) => [el.dataset.anchor, el]));
const loaderPct = hero.querySelector(".loader__pct");
const barLabel = document.querySelector(".actionbar .btn span");
const loaderBar = hero.querySelector(".loader__bar");

moments.forEach((m) => m.querySelectorAll(".ln > span").forEach((s, k) => s.style.setProperty("--k", k)));

// ---------- can this device run the scene? ----------
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const mobile = matchMedia("(max-width: 760px), (pointer: coarse)").matches;
function probeWebGL() {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    if (!gl) return null;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return { renderer };
  } catch { return null; }
}
const gl = probeWebGL();
const mem = navigator.deviceMemory, cores = navigator.hardwareConcurrency;
const saveData = navigator.connection && navigator.connection.saveData;
const software = gl && /swiftshader|llvmpipe|software|basic render/i.test(gl.renderer);
const force = qs.has("force3d");
let stillReason =
  qs.has("still") ? "forced" :
  !gl ? "no-webgl" :
  reduced ? "reduced-motion" :
  force ? null :
  saveData ? "save-data" :
  (mem && mem < 4) || (cores && cores < 4) ? "weak-device" :
  software ? "software-gpu" : null;

const DPR_MAX = Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.5);
const DPR_MIN = mobile ? 0.9 : 0.85;
const O = (window.__onix = { mode: "loading", reason: stillReason, gpu: gl && gl.renderer, dpr: DPR_MAX, fps: [], frames: 0, steps: [] });

// ---------- scroll ----------
let target = 0, current = 0, lastDrawn = -1, night = false, pastHero = false;
let lenis = null;
if (!stillReason && !reduced) {
  lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.9 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
}
gsap.ticker.lagSmoothing(0);
ScrollTrigger.create({
  trigger: "#valor", start: "top 80px",
  onEnter: () => { pastHero = true; root.classList.remove("is-night"); },
  onLeaveBack: () => { pastHero = false; root.classList.toggle("is-night", night); },
});
ScrollTrigger.create({
  trigger: hero, start: "top top", end: "bottom bottom",
  onUpdate: (s) => { target = s.progress; },
  onRefresh: (s) => { target = s.progress; },
});

// ---------- copy, steps and posters, all from the same progress ----------
function drawDOM(p) {
  for (let i = 0; i < moments.length; i++) {
    const v = momentVis(i, p), m = moments[i];
    m.style.setProperty("--v", v.toFixed(4));
    m.style.setProperty("--dir", i === 0 || (p > MOMENTS[i] && i < moments.length - 1) ? -1 : 1);
    m.classList.toggle("is-in", v > 0.001);
  }
  let on = 0;
  MOMENTS.forEach((m, i) => { if (Math.abs(p - m) < Math.abs(p - MOMENTS[on])) on = i; });
  root.classList.toggle("is-final", on === MOMENTS.length - 1);
  steps.forEach((s, i) => {
    s.classList.toggle("is-on", i === on); s.classList.toggle("is-done", i < on);
    const b = s.firstElementChild;
    if (i === on) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
  });
  // on the phone, the bar's own words change for the last moment
  const finalWords = on === MOMENTS.length - 1 ? "Pedir presupuesto por WhatsApp" : "Consultar por WhatsApp";
  if (barLabel && barLabel.textContent !== finalWords) barLabel.textContent = finalWords;
  root.classList.toggle("is-scrolled", p > 0.01);
  night = range(p, 0.82, 0.97) > 0.85;
  root.classList.toggle("is-night", night && !pastHero);
  if (O.mode !== "3d") drawPosters(p);
}
function loadPoster(i) {
  const pic = posters[i];
  if (!pic || pic._loaded) return;
  pic._loaded = true;
  pic.querySelectorAll("[data-srcset]").forEach((s) => { s.srcset = s.dataset.srcset; s.removeAttribute("data-srcset"); });
  pic.querySelectorAll("img[data-src]").forEach((im) => { im.src = im.dataset.src; im.removeAttribute("data-src"); });
}
function drawPosters(p) {
  // the poster of the moment below, the next one fading in over it while the scroll travels between them
  const n = MOMENTS.length - 1;
  const seg = Math.min(Math.floor(p * n), n - 1);
  const f = ease.inOut(range(p, MOMENTS[seg] + 0.08, MOMENTS[seg + 1] - 0.08));
  loadPoster(seg);
  if (p > MOMENTS[seg] + 0.04) loadPoster(seg + 1); // the next frame only once the scroll heads for it
  posters.forEach((el, i) => {
    el.style.transition = "none";
    el.style.zIndex = i;
    el.style.opacity = i === seg ? 1 : i === seg + 1 ? f : 0;
  });
}

// ---------- loader: real milestones, the number eases between them ----------
let loadTarget = 0, loadShown = 0;
const setLoad = (x) => { loadTarget = Math.max(loadTarget, x); O.steps.push([Math.round(performance.now()), x]); };
function drawLoader(dt) {
  loadShown += (loadTarget - loadShown) * (1 - Math.exp(-dt * 9));
  if (loadTarget - loadShown < 0.002) loadShown = loadTarget;
  loaderPct.textContent = Math.round(loadShown * 100) + "%";
  loaderBar.style.setProperty("--lp", loadShown.toFixed(3));
}

// ---------- still mode: the five posters, no WebGL ----------
function goStill(reason) {
  O.mode = "still"; O.reason = reason;
  root.classList.remove("is-3d", "is-ready");
  root.classList.add("is-still");
  labelEls.forEach((el) => { el.style.opacity = 0; });
  if (lenis) { lenis.destroy(); lenis = null; }
  if (scene) { scene.dispose(); scene = null; canvas.remove(); }
  drawDOM(current);
  setTimeout(() => posters.forEach((_, i) => loadPoster(i)), 1500);
}

// ---------- 3D mode ----------
let scene = null, heroOnScreen = true, dpr = DPR_MAX, introStart = 0, intro = 0;
async function boot3D() {
  setLoad(0.06);
  const mod = await import("./scene.js");
  setLoad(0.5);
  await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]);
  setLoad(0.56);
  scene = await mod.createScene(canvas, { mobile, dpr, onProgress: (x) => setLoad(0.56 + x * 0.44) });
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); goStill("context-lost"); }, { once: true });
  sizeScene();
  scene.update(current, 0, 0);
  scene.render();
  lastDrawn = current;
  O.mode = "3d";
  introStart = performance.now() + 250;
  root.classList.add("is-3d");
  const lift = () => (loadShown >= 0.999 ? root.classList.add("is-ready") : setTimeout(lift, 60));
  setTimeout(lift, 200);
}

function sizeScene() {
  if (!scene) return;
  const r = stage.getBoundingClientRect();
  scene.resize(Math.round(r.width), Math.round(r.height), dpr);
  lastDrawn = -1;
}
let rz = 0;
addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { labelEls.forEach((el) => { el._w = el._h = 0; }); sizeScene(); ScrollTrigger.refresh(); }, 120); });
new IntersectionObserver(([e]) => { heroOnScreen = e.isIntersecting; }, { rootMargin: "100px" }).observe(stage);

function placeLabels() {
  const vw = stage.clientWidth;
  const list = scene.labels().sort((p, q) => p.y - q.y);
  const placed = [];
  for (const l of list) {
    const el = labelEls.get(l.key);
    if (!el) continue;
    if (l.vis <= 0.15) { if (el._on) { el.style.opacity = 0; el._on = false; } continue; }
    el._on = true;
    const dim = el.classList.contains("label--dim");
    const portrait = vw < stage.clientHeight;
    if (portrait && l.key === "copper") { el.style.opacity = 0; el._on = false; continue; }
    const w = el._w || (el._w = el.offsetWidth), h = el._h || (el._h = el.offsetHeight);
    // final box first: dimension labels on one fixed side of their tick, callouts kept inside the frame
    let x = dim ? (portrait || el.classList.contains("label--left") ? l.x - 10 - w : l.x + 10) : l.x - 11;
    x = Math.max(12, Math.min(vw - w - 12, x));
    let top = l.y - h / 2;
    // a box that would overlap one above it moves down below it
    for (const r of placed) {
      if (x < r.x + r.w + 8 && r.x < x + w + 8 && top < r.top + r.h + 6 && r.top < top + h + 6) top = r.top + r.h + 6;
    }
    placed.push({ x, top, w, h });
    el.style.opacity = l.vis.toFixed(3);
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${(top + (1 - l.vis) * 8).toFixed(1)}px, 0)`;
  }
}

// ---------- frame-rate watch: lower the pixel density, then fall back to the posters ----------
let winT = 0, winN = 0, lowStreak = 0, slowStreak = 0;
function watch(deltaMs) {
  if (deltaMs > 250 || document.hidden || qs.has("nofallback")) return;
  winT += deltaMs; winN++;
  O.frames++;
  if (winT < 1500 || winN < 40) return;
  const fps = (winN * 1000) / winT;
  O.fps.push(+fps.toFixed(1));
  winT = 0; winN = 0;
  // two slow windows in a row, not a one-off hitch, before stepping the pixel density down
  if (fps < 50 && dpr > DPR_MIN) {
    if (++slowStreak >= 2) {
      dpr = Math.max(DPR_MIN, +(dpr - 0.25).toFixed(2));
      O.dpr = dpr;
      scene.setDpr(dpr);
      slowStreak = 0;
    }
    lowStreak = 0;
  } else if (fps < 32 && dpr <= DPR_MIN) {
    if (++lowStreak >= 2) goStill("low-fps");
  } else { lowStreak = 0; slowStreak = 0; }
}

// ---------- the one loop ----------
let hidden = false, restBeat = false;
document.addEventListener("visibilitychange", () => { hidden = document.hidden; });
gsap.ticker.add((time, deltaMs) => {
  const dt = Math.min(deltaMs / 1000, 0.05);
  if (O.mode === "loading" || loadShown < 1) drawLoader(dt);
  const k = lenis && lenis.isScrolling === "smooth" ? 1 : 1 - Math.exp(-dt * 10);
  current += (target - current) * k;
  if (Math.abs(target - current) < 0.00005) current = target;
  const moved = Math.abs(current - lastDrawn) > 0.00002;
  if (moved || lastDrawn < 0) drawDOM(current);
  if (scene && O.mode === "3d" && heroOnScreen && !hidden) {
    if (introStart && intro < 1) intro = Math.max(0, Math.min(1, (performance.now() - introStart) / 1800));
    // the opening's air keeps moving while the visitor reads: at rest there, every other frame is enough
    const rest = !moved && intro >= 1 && current < 0.12 && (restBeat = !restBeat);
    if (!rest && (moved || scene.animating())) {
      scene.update(current, time, intro);
      scene.render();
      placeLabels();
      watch(deltaMs);
    }
  }
  lastDrawn = current;
  O.cur = current; // read by the verification recordings
});

O.info = () => (scene ? scene.info() : null);
const momentY = (i) => hero.offsetTop + MOMENTS[i] * (hero.offsetHeight - innerHeight);
// anchors anywhere on the page travel with the same curve as the hero
O.scrollTo = (target) => { if (lenis) lenis.scrollTo(target, { duration: DUR.travel, easing: travelEase, offset: -64 }); else document.querySelector(target)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" }); };

// page keys travel with the house curve instead of jumping a screen (Lenis only smooths the wheel)
addEventListener("keydown", (e) => {
  if (!lenis || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable]")) return;
  const down = e.key === "PageDown" || (e.key === " " && !e.shiftKey);
  const up = e.key === "PageUp" || (e.key === " " && e.shiftKey);
  if (!down && !up) return;
  if (e.key === " " && e.target.closest && e.target.closest("button, a")) return;
  e.preventDefault();
  // the next or previous moment's centre (past the last one: the section after the hero)
  let on = 0;
  MOMENTS.forEach((m, i) => { if (Math.abs(target - m) < Math.abs(target - MOMENTS[on])) on = i; });
  const next = on + (down ? 1 : -1);
  if (next >= MOMENTS.length) { lenis.scrollTo("#servicios", { duration: DUR.travel, easing: travelEase }); return; }
  if (next < 0) return;
  lenis.scrollTo(momentY(next), { duration: DUR.travel, easing: travelEase });
});

steps.forEach((li, i) => li.querySelector("button").addEventListener("click", () => {
  const y = hero.offsetTop + MOMENTS[i] * (hero.offsetHeight - innerHeight);
  if (lenis) lenis.scrollTo(y, { duration: DUR.travel, easing: travelEase }); else window.scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
}));

// jump to a point of the hero (used by the verification captures)
O.goto = (p) => {
  const y = hero.offsetTop + p * (hero.offsetHeight - innerHeight);
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y);
  ScrollTrigger.update();
  target = current = p;
  lastDrawn = -1;
};

drawDOM(0);
if (stillReason) goStill(stillReason);
else boot3D().catch((err) => { console.error(err); goStill("error"); });

// ---------- dev: write the five poster frames from the live scene (vite dev only) ----------
if (import.meta.env.DEV) {
  var drawPosterLabels = (g, list, W, H, s, portrait) => {
    const boxes = [];
    for (const l of list.sort((a, b) => a.y - b.y)) {
      if (l.vis < 0.5) continue;
      if (portrait && l.key === "copper") continue;
      const el = labelEls.get(l.key);
      const dim = el.classList.contains("label--dim"), ref = el.classList.contains("label--ref");
      const text = el.textContent.trim();
      g.font = dim ? `500 ${(ref ? 11 : 12) * s}px "Red Hat Mono", monospace` : `500 ${13 * s}px "Red Hat Text", sans-serif`;
      const pad = ref ? 0 : 9 * s, dotW = dim ? 0 : 15 * s;
      const w = g.measureText(text).width + pad * 2 + dotW, h = (ref ? 16 : 26) * s;
      let x = dim ? (portrait || el.classList.contains("label--left") ? l.x - 10 * s - w : l.x + 10 * s) : l.x - 11 * s;
      x = Math.max(12 * s, Math.min(W - w - 12 * s, x));
      let top = l.y - h / 2;
      for (const r of boxes) if (x < r.x + r.w + 8 * s && r.x < x + w + 8 * s && top < r.top + r.h + 6 * s && r.top < top + h + 6 * s) top = r.top + r.h + 6 * s;
      boxes.push({ x, top, w, h });
      if (!ref) {
        g.fillStyle = dim ? "rgba(243,245,249,.92)" : "rgba(251,252,255,.94)";
        g.strokeStyle = dim ? "rgba(77,100,136,.3)" : "rgba(10,15,28,.14)";
        g.lineWidth = Math.max(1, s);
        g.beginPath(); g.roundRect(x, top, w, h, 4 * s); g.fill(); g.stroke();
      }
      if (!dim) { g.fillStyle = "#1b3666"; g.beginPath(); g.arc(x + pad + 3.5 * s, top + h / 2, 3.5 * s, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = ref ? "#596475" : dim ? "#4d6488" : "#0a0f1c";
      g.textBaseline = "middle";
      g.fillText(text, x + pad + dotW, top + h / 2 + 0.5 * s);
    }
  };
  O.makePosters = async () => {
    const out = [];
    const sets = [["d", 1600, 900], ["m", 780, 1688]];
    for (const [kind, w, h] of sets) {
      for (let i = 0; i < MOMENTS.length; i++) {
        const { canvas: c, done } = scene.capture(MOMENTS[i], w, h);
        const cv = document.createElement("canvas");
        cv.width = w; cv.height = h;
        const g = cv.getContext("2d");
        g.drawImage(c, 0, 0);
        drawPosterLabels(g, scene.labels(), w, h, kind === "m" ? w / 390 : w / 1440, kind === "m");
        done();
        const blob = await new Promise((r) => cv.toBlob(r, "image/webp", 0.84));
        const name = `${kind}-${i}.webp`;
        await fetch(`/__poster?name=${name}`, { method: "POST", body: blob });
        out.push([name, blob.size]);
      }
    }
    scene.update(current, 0, 1); scene.render();
    return out;
  };
}
