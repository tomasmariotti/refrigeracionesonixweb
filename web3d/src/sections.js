// The sections after the hero: reveals on entry, photo depth on scroll, the quote form that writes
// the WhatsApp message. Same curves and timings as the hero (motion.js / style.css).
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./sections.css";

gsap.registerPlugin(ScrollTrigger);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

// navigation: anchors travel with the hero curve; the bar turns solid past the hero; the current section is marked
const root = document.documentElement, menu = document.getElementById("menu"), menuBtn = document.querySelector(".bar__menu");
const go = (href) => (window.__onix && window.__onix.scrollTo ? window.__onix.scrollTo(href) : document.querySelector(href)?.scrollIntoView());
const closeMenu = () => { if (!menu) return; menu.hidden = true; menuBtn.setAttribute("aria-expanded", "false"); document.body.style.overflow = ""; };
document.querySelectorAll(".bar__nav a, .menu a, a.skip").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); closeMenu(); go(a.getAttribute("href")); }));
menuBtn?.addEventListener("click", () => { const open = menu.hidden; menu.hidden = !open; menuBtn.setAttribute("aria-expanded", String(open)); document.body.style.overflow = open ? "hidden" : ""; if (open) menu.querySelector("a").focus(); });
addEventListener("keydown", (e) => { if (e.key === "Escape" && menu && !menu.hidden) { closeMenu(); menuBtn.focus(); } });
const heroEl = document.getElementById("hero");
let solidTick = false;
const solid = () => { solidTick = false; root.classList.toggle("is-solid", heroEl.getBoundingClientRect().bottom < 80); };
addEventListener("scroll", () => { if (!solidTick) { solidTick = true; requestAnimationFrame(solid); } }, { passive: true });
solid();
const links = [...document.querySelectorAll(".bar__nav a")];
const spy = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) links.forEach((a) => a.setAttribute("aria-current", String(a.getAttribute("href") === "#" + e.target.id)));
}, { rootMargin: "-45% 0px -50% 0px" });
document.querySelectorAll("#hero, section.sec, footer").forEach((s) => spy.observe(s)); // sections without a link clear the mark

// dealt moment 1: the value sentence lights word by word while it crosses the middle of the screen
document.querySelectorAll("[data-words]").forEach((el) => {
  const words = el.textContent.trim().split(/\s+/);
  el.setAttribute("aria-label", el.textContent.trim());
  el.innerHTML = words.map((w) => `<span class="w" aria-hidden="true">${w}</span>`).join(" ");
  const spans = [...el.querySelectorAll(".w")];
  if (reduced) { spans.forEach((s) => s.classList.add("on")); return; }
  ScrollTrigger.create({ trigger: el, start: "top 78%", end: "bottom 42%", onUpdate: (st) => {
    const n = Math.round(st.progress * spans.length);
    spans.forEach((s, i) => s.classList.toggle("on", i < n));
  } });
});

// the services drawing draws itself while it crosses the screen, then the render comes in under its lines
// (scrubbed; under reduced motion it rests drawn and rendered). The switch under it picks a view for good.
const dwg = document.querySelector(".dwg");
if (dwg) {
  const groups = [[".dg--solid", 0, 0.4], [".dg--dims", 0.3, 0.65], [".dg--labels", 0.5, 0.8], [".dg--notes", 0.55, 0.85], [".dg--table", 0.6, 0.9]].map(([s, a, b]) => [dwg.querySelectorAll(s), a, b]); // both drawings, wide and upright
  const views = [...dwg.querySelectorAll("[data-view]")];
  const k = (p, a, b) => Math.max(0, Math.min(1, (p - a) / (b - a))).toFixed(3);
  let picked = null;
  const mark = (r) => views.forEach((b) => b.setAttribute("aria-pressed", String((b.dataset.view === "render") === r > 0.5)));
  const set = (p) => {
    groups.forEach(([gs, a, b]) => gs.forEach((g) => g.style.setProperty("--g", k(p, a, b))));
    if (picked === null) { const r = k(p, 0.62, 1); dwg.style.setProperty("--r", r); mark(+r); }
  };
  views.forEach((b) => b.addEventListener("click", () => {
    picked = b.dataset.view === "render" ? 1 : 0;
    dwg.classList.add("is-picked");
    dwg.style.setProperty("--r", picked);
    mark(picked);
  }));
  if (reduced) mark(1);
  else {
    set(0);
    // complete by the time the drawing sits where a menu jump to Servicios leaves it, so it never lands half drawn
    ScrollTrigger.create({ trigger: dwg, start: "top 95%", end: "top 58%", onUpdate: (st) => set(st.progress), onRefresh: (st) => set(st.progress) });
  }
}

/// process: the conversation plays the four steps in a loop while on screen; pausable; reduced motion shows the finished thread
const proc = document.querySelector(".sec--process");
if (proc) {
  const msgs = [...proc.querySelectorAll(".msg")], steps = [...proc.querySelectorAll(".steps4 li")], btn = proc.querySelector(".process__pause");
  // each beat: [messages shown up to data-at, active step, hold in ms]
  const beats = [[0, 0, 2600], [1, 1, 1500], [2, 1, 3000], [3, 2, 2200], [4, 2, 2600], [5, 3, 3800]];
  let i = 0, timer = 0, paused = false, visible = false;
  const show = (k) => {
    const [at, st] = beats[k];
    msgs.forEach((m) => { const a = +m.dataset.at; m.classList.toggle("off", m.classList.contains("msg--typing") ? a !== at : a > at); });
    steps.forEach((s, n) => s.classList.toggle("on", n === st));
  };
  const tick = () => { show(i); timer = setTimeout(() => { i = (i + 1) % beats.length; if (visible && !paused) tick(); }, beats[i][2]); };
  if (reduced) {
    msgs.forEach((m) => m.classList.toggle("off", m.classList.contains("msg--typing")));
    steps.forEach((s) => s.classList.add("on"));
  } else {
    proc.classList.add("is-playing");
    show(beats.length - 1);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; clearTimeout(timer); if (visible && !paused) { i = 0; tick(); } }, { threshold: 0.35 }).observe(proc);
    btn.addEventListener("click", () => {
      paused = !paused;
      btn.setAttribute("aria-pressed", String(paused));
      btn.textContent = paused ? "Reanudar animación" : "Pausar animación";
      clearTimeout(timer);
      if (!paused && visible) tick();
    });
  }
}

// works (dealt moment 2): the pinned stage shows one chapter per quarter of its scroll; on the phone the chapters simply stack
const chapters = document.querySelector("[data-chapters]");
if (chapters) {
  const items = [...chapters.querySelectorAll(".chapter")], ticks = [...chapters.querySelectorAll(".chapters__rule li")];
  const pin = matchMedia("(min-width: 761px)");
  let cur = -1;
  const showCh = (k) => { if (k === cur) return; cur = k; items.forEach((c, i) => c.classList.toggle("is-on", i === k)); ticks.forEach((t, i) => t.classList.toggle("on", i <= k)); };
  if (pin.matches) {
    showCh(0);
    ScrollTrigger.create({ trigger: chapters, start: "top top", end: "bottom bottom", onUpdate: (st) => showCh(Math.min(items.length - 1, Math.floor(st.progress * items.length * 0.999))) });
  } else items.forEach((c) => c.classList.add("is-on"));
  // before / after
  chapters.querySelectorAll(".compare").forEach((cmp) => {
    const r = cmp.querySelector(".compare__range");
    const set = () => cmp.style.setProperty("--cut", r.value + "%");
    r.addEventListener("input", set); set();
  });
}

/// testimonials: chosen by hand (no rotation)
document.querySelectorAll(".quotes__box").forEach((box) => {
  const qs = [...box.querySelectorAll(".tq")], bs = [...box.querySelectorAll("[data-go]")];
  bs.forEach((b) => b.addEventListener("click", () => {
    const k = +b.dataset.go;
    qs.forEach((q, i) => { q.hidden = i !== k; q.classList.toggle("is-on", i === k); });
    bs.forEach((x, i) => x.setAttribute("aria-pressed", String(i === k)));
  }));
});

// the form opens WhatsApp with its fields written into the message
const form = document.getElementById("form-presupuesto");
if (form) {
  const status = form.querySelector(".qform__status"), done = form.querySelector(".qform__done");
  const fields = [...form.querySelectorAll("[required]")];
  // a field speaks only after it was left or the form was sent
  const check = (f) => {
    const err = document.getElementById(f.getAttribute("aria-describedby")), ok = f.value.trim() !== "";
    f.setAttribute("aria-invalid", ok ? "false" : "true"); if (err) err.hidden = ok; return ok;
  };
  fields.forEach((f) => { f.addEventListener("blur", () => { f.dataset.touched = "1"; check(f); }); f.addEventListener("input", () => { if (f.dataset.touched) check(f); }); });
  form.addEventListener("submit", (ev) => {
    const bad = fields.filter((f) => { f.dataset.touched = "1"; return !check(f); });
    if (bad.length) { ev.preventDefault(); status.textContent = "Revise los campos marcados."; bad[0].focus(); return; }
    const v = (id) => document.getElementById(id).value.trim();
    form.elements.text.value = `Hola, soy ${v("f-nombre")}. Quiero pedir presupuesto para una obra.
Tipo de obra: ${v("f-obra")}
Etapa: ${v("f-etapa")}
${v("f-mensaje")}`;
    status.textContent = "";
    setTimeout(() => { form.classList.add("is-sent"); done.focus(); }, 60);
  });
  form.querySelector(".qform__again").addEventListener("click", () => { form.reset(); fields.forEach((f) => { delete f.dataset.touched; f.removeAttribute("aria-invalid"); }); form.classList.remove("is-sent"); fields[0].focus(); });
}
