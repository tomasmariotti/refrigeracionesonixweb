// Boot: wire the scroll (Lenis + ScrollTrigger) and drive the hero from one damped progress value: copy,
// steps, tags and a film scrubbed frame by frame (a Revit duct plan that becomes the model, then the
// finished room). Until the film is in memory, and for reduced motion or data saving, three stills
// cross-fade instead.
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MOMENTS, momentVis, range, ease, DUR, travelEase, filmT, tagsVis } from "./motion.js";

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
const qs = new URLSearchParams(location.search);
const hero = document.getElementById("hero");
const stage = hero.querySelector(".stage");
const film = hero.querySelector(".film");
const moments = [...hero.querySelectorAll(".moment")];
const steps = [...hero.querySelectorAll(".steps li")];
const posters = [...hero.querySelectorAll(".poster")];
const tags = [...hero.querySelectorAll(".label")];
const barLabel = document.querySelector(".actionbar .btn span");

moments.forEach((m) => m.querySelectorAll(".ln > span").forEach((s, k) => s.style.setProperty("--k", k)));

// ---------- film or stills? ----------
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const phone = matchMedia("(max-width: 760px)").matches;
const saveData = navigator.connection && navigator.connection.saveData;
const stillReason = qs.has("still") ? "forced" : reduced ? "reduced-motion" : saveData ? "save-data" : null;
const O = (window.__onix = { mode: "loading", reason: stillReason, loaded: 0 });

// ---------- scroll ----------
let target = 0, current = 0, lastDrawn = -1;
let lenis = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.9 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
}
gsap.ticker.lagSmoothing(0);
ScrollTrigger.create({
  trigger: hero, start: "top top", end: "bottom bottom",
  onUpdate: (s) => { target = s.progress; },
  onRefresh: (s) => { target = s.progress; },
});

// ---------- copy, steps, tags and stills, all from the same progress ----------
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
  placeTags(p);
  if (O.mode !== "film") drawPosters(p);
}

function loadPoster(i) {
  const pic = posters[i];
  if (!pic || pic._loaded) return;
  pic._loaded = true;
  pic.querySelectorAll("[data-srcset]").forEach((s) => { s.srcset = s.dataset.srcset; s.removeAttribute("data-srcset"); });
  pic.querySelectorAll("img[data-src]").forEach((im) => { im.src = im.dataset.src; im.removeAttribute("data-src"); });
}
function drawPosters(p) {
  // the still of the moment below, the next one fading in over it while the scroll travels between them
  const n = MOMENTS.length - 1;
  const seg = Math.min(Math.floor(p * n), n - 1);
  const f = ease.inOut(range(p, MOMENTS[seg] + 0.1, MOMENTS[seg + 1] - 0.1));
  loadPoster(seg);
  if (p > MOMENTS[seg] + 0.04) loadPoster(seg + 1); // the next still only once the scroll heads for it
  posters.forEach((el, i) => {
    el.style.transition = "none";
    el.style.zIndex = i;
    el.style.opacity = i === seg ? 1 : i === seg + 1 ? f : 0;
  });
}

// the tags sit on points of the frame: map them through the same cover fit the film and stills use
const FRAME = 16 / 9;
function placeTags(p) {
  const v = tagsVis(p);
  if (v <= 0.001) { if (stage._tags) { tags.forEach((t) => { t.style.opacity = 0; }); stage._tags = false; } return; }
  stage._tags = true;
  const w = stage.clientWidth, h = film.clientHeight || stage.clientHeight, top = film.offsetTop || 0;
  const s = Math.max(w / (h * FRAME), 1) * h, fw = s * FRAME; // rendered frame size (cover)
  const ox = (w - fw) * (phone ? 0.64 : 0.5), oy = top + (h - s) / 2;
  tags.forEach((t, i) => {
    const x = ox + +t.dataset.x * fw, y = oy + +t.dataset.y * s;
    const inside = x > 12 && x < w - 12 && y > 70;
    const k = Math.max(0, Math.min(1, v * 1.4 - i * 0.07));
    // a tag that would run past the right edge hangs to the left of its point instead
    const tw = t._w || (t._w = t.offsetWidth), flip = x - 11 + tw > w - 8;
    t.classList.toggle("is-flip", flip);
    t.style.opacity = inside ? k.toFixed(3) : 0;
    t.style.transform = `translate3d(${(flip ? x + 11 - tw : x - 11).toFixed(1)}px, ${(y - 13 + (1 - k) * 8).toFixed(1)}px, 0)`;
  });
}

// ---------- the film: fetched whole (so any frame is a seek away), then scrubbed ----------
let duration = 0, seeking = false, want = 0;
async function bootFilm() {
  const src = phone ? "/hero/hero-m.mp4" : "/hero/hero-d.mp4";
  const res = await fetch(src);
  if (!res.ok || !res.body) throw new Error("film " + res.status);
  const total = +res.headers.get("content-length") || 0, parts = [];
  let got = 0;
  for (const reader = res.body.getReader(); ;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value); got += value.length;
    if (total) O.loaded = got / total;
  }
  film.src = URL.createObjectURL(new Blob(parts, { type: "video/mp4" }));
  await new Promise((ok, fail) => { film.addEventListener("loadeddata", ok, { once: true }); film.addEventListener("error", fail, { once: true }); film.load(); });
  duration = film.duration;
  film.addEventListener("seeked", () => { seeking = false; });
  seek(true);
  await new Promise((r) => film.addEventListener("seeked", r, { once: true }));
  O.mode = "film";
  root.classList.add("is-film");
}
function seek(force) {
  if (!duration) return;
  want = filmT(current) * (duration - 0.06);
  if (force || (!seeking && Math.abs(film.currentTime - want) > 0.012)) { seeking = true; film.currentTime = want; }
}

let rz = 0;
addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { tags.forEach((t) => { t._w = 0; }); ScrollTrigger.refresh(); lastDrawn = -1; }, 120); });

// ---------- the one loop ----------
gsap.ticker.add((time, deltaMs) => {
  const dt = Math.min(deltaMs / 1000, 0.05);
  const k = lenis && lenis.isScrolling === "smooth" ? 1 : 1 - Math.exp(-dt * 10);
  current += (target - current) * k;
  if (Math.abs(target - current) < 0.00005) current = target;
  const moved = Math.abs(current - lastDrawn) > 0.00002;
  if (moved || lastDrawn < 0) drawDOM(current);
  if (O.mode === "film" && (moved || seeking === false)) seek(false);
  lastDrawn = current;
  O.cur = current;
});

const momentY = (i) => hero.offsetTop + MOMENTS[i] * (hero.offsetHeight - innerHeight);
// anchors anywhere on the page travel with the same curve as the hero
O.scrollTo = (to) => { if (lenis) lenis.scrollTo(to, { duration: DUR.travel, easing: travelEase, offset: -64 }); else document.querySelector(to)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" }); };

// page keys travel with the house curve instead of jumping a screen (Lenis only smooths the wheel)
addEventListener("keydown", (e) => {
  if (!lenis || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable]")) return;
  const down = e.key === "PageDown" || (e.key === " " && !e.shiftKey);
  const up = e.key === "PageUp" || (e.key === " " && e.shiftKey);
  if (!down && !up) return;
  if (e.key === " " && e.target.closest && e.target.closest("button, a")) return;
  if (scrollY > hero.offsetTop + hero.offsetHeight - innerHeight + 4 && down) return;
  e.preventDefault();
  // the next or previous moment's centre (past the last one: the section after the hero)
  let on = 0;
  MOMENTS.forEach((m, i) => { if (Math.abs(target - m) < Math.abs(target - MOMENTS[on])) on = i; });
  const next = on + (down ? 1 : -1);
  if (next >= MOMENTS.length) { lenis.scrollTo("#valor", { duration: DUR.travel, easing: travelEase }); return; }
  if (next < 0) return;
  lenis.scrollTo(momentY(next), { duration: DUR.travel, easing: travelEase });
});

steps.forEach((li, i) => li.querySelector("button").addEventListener("click", () => {
  const y = momentY(i);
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
if (stillReason) {
  O.mode = "still";
  root.classList.add("is-still");
  setTimeout(() => posters.forEach((_, i) => loadPoster(i)), 1500);
} else {
  // the film waits for the first paint and the fonts: the first still is already the opening frame
  const start = () => bootFilm().catch((err) => { console.warn("hero film:", err); O.mode = "still"; O.reason = "film-error"; root.classList.add("is-still"); });
  if (document.readyState === "complete") setTimeout(start, 200); else addEventListener("load", () => setTimeout(start, 200), { once: true });
}
