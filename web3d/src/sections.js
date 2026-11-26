// The sections after the hero: reveals on entry, photo depth on scroll, the quote form that writes
// the WhatsApp message. Same curves and timings as the hero (motion.js / style.css).
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./sections.css";

gsap.registerPlugin(ScrollTrigger);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

// reveal once, a little before the element is fully in view
const io = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}, { rootMargin: "0px 0px -12% 0px", threshold: 0.12 });
document.querySelectorAll(".sec .rv, .closing .rv").forEach((el) => io.observe(el));

// depth: photos drift inside their frames at their own rate while the page scrolls
if (!reduced) {
  document.querySelectorAll(".work img").forEach((img) => {
    gsap.fromTo(img, { yPercent: -8 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
  });
  document.querySelectorAll(".shop").forEach((fig) => {
    const d = parseFloat(fig.dataset.depth || 0), img = fig.querySelector("img");
    gsap.fromTo(img, { yPercent: -12 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: fig, start: "top bottom", end: "bottom top", scrub: true } });
    gsap.fromTo(fig, { y: 40 * d }, { y: -40 * d, ease: "none", scrollTrigger: { trigger: fig.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
  });
}

// the form opens WhatsApp with its fields written into the message
const form = document.getElementById("form-presupuesto");
if (form) {
  const status = form.querySelector(".qform__status");
  form.addEventListener("submit", (ev) => {
    let bad = null;
    for (const f of form.querySelectorAll("[required]")) {
      const err = document.getElementById(f.getAttribute("aria-describedby"));
      const ok = f.value.trim() !== "";
      f.setAttribute("aria-invalid", ok ? "false" : "true");
      if (err) err.hidden = ok;
      if (!ok && !bad) bad = f;
    }
    if (bad) { ev.preventDefault(); status.textContent = "Revise los campos marcados."; bad.focus(); return; }
    const v = (id) => document.getElementById(id).value.trim();
    form.elements.text.value = `Hola, soy ${v("f-nombre")}. Quiero pedir presupuesto para una obra.\nTipo de obra: ${v("f-obra")}\nEtapa: ${v("f-etapa")}\n${v("f-mensaje")}`;
    status.textContent = "Abriendo WhatsApp…";
  });
}
