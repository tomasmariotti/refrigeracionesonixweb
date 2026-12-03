// The one motion system of the site: the scroll script of the hero (five moments), the curves and the
// timings every animation uses. Scene, text, labels and posters all read their state from here, so a
// moment changes in one place and everything follows.

export const ease = {
  // the house curve: fast start, long settle (CSS twin: cubic-bezier(.16,1,.3,1))
  out: (t) => 1 - Math.pow(1 - t, 4),
  inOut: (t) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2),
  // the camera's curve: cubic, its peak speed 3x the average instead of 4x
  inOut3: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  smooth: (t) => t * t * (3 - 2 * t),
};

export const CSS_EASE = "cubic-bezier(.16,1,.3,1)";
// the durations (CSS twins in style.css: --dur-fast / --dur-base / --dur-slow) and the scroll travel of
// page keys and the step index, on the camera's own curve
export const DUR = { fast: 0.32, base: 0.6, slow: 0.9, travel: 1.3 }; // seconds
export const travelEase = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const range = (x, a, b) => clamp01((x - a) / (b - a));

// Moment centres along the hero scroll (0..1). Each moment holds still around its centre so the text can
// be read, and the camera travels between them.
export const MOMENTS = [0, 0.24, 0.48, 0.76, 1];
const HOLD = 0.05; // half-width of the hold around each centre

// Scroll progress -> path parameter with holds: flat around each moment, eased in between.
export function pathT(p) {
  const n = MOMENTS.length - 1;
  for (let i = 0; i < n; i++) {
    const a = MOMENTS[i] + (i === 0 ? HOLD * 0.6 : HOLD);
    const b = MOMENTS[i + 1] - (i + 1 === n ? HOLD * 0.6 : HOLD);
    if (p <= a) return i / n;
    if (p < b) return (i + ease.inOut3(range(p, a, b))) / n;
  }
  return 1;
}

// Visibility (0..1) of the text of moment i at progress p: in while the camera settles, out as it leaves.
export function momentVis(i, p) {
  const c = MOMENTS[i];
  // each moment's copy starts entering as the previous one finishes leaving: no empty stage, no overlap
  const inA = i === 0 ? 0 : Math.max(c - 0.14, MOMENTS[i - 1] + 0.13), inB = c - 0.035;
  const outA = c + 0.07, outB = c + 0.13;
  const vin = i === 0 ? 1 : ease.out(range(p, inA, inB));
  const vout = i === MOMENTS.length - 1 ? 1 : 1 - ease.smooth(range(p, outA, outB));
  return Math.min(vin, vout);
}

// The scene's own channels, all from the same progress.
export function channels(p) {
  return {
    t: pathT(p),
    // the cut sweeps through the board for moment 1 and closes on the way to the section (moment 2)
    cut: ease.inOut3(range(p, 0.11, 0.21)) * (1 - ease.inOut(range(p, 0.33, 0.44))),
    // the section is drawn at real scale: no layers part any more (kept at 0 for the scene's code paths)
    explode: 0,
    // hairline edges and dimension lines of section A-A
    drawing: ease.out(range(p, 0.34, 0.46)) * (1 - ease.smooth(range(p, 0.54, 0.62))),
    // the copper lights from the unit up to the roof
    copper: range(p, 0.36, 0.54),
    copperOn: ease.smooth(range(p, 0.34, 0.4)) * (1 - ease.smooth(range(p, 0.58, 0.64))),
    // air from the slot: already breathing in the opening frame (it draws back before the cut), and again for moment 3
    air: Math.max(0.86 * (1 - ease.smooth(range(p, 0.03, 0.11))), ease.out(range(p, 0.58, 0.7)) * (1 - ease.smooth(range(p, 0.84, 0.9)))),
  };
}
