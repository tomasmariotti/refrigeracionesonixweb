// The one motion system of the site: the scroll script of the hero (three moments), the curves and the
// timings every animation uses. Film, text, tags and posters all read their state from here, so a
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

// Moment centres along the hero scroll (0..1): the plan, the system, the finished room. Each moment holds
// still around its centre so the text can be read, and the film plays between them.
export const MOMENTS = [0, 0.46, 1];
const HOLD = 0.06; // half-width of the hold around each centre

// Scroll progress -> film position (0..1) with holds: flat around each moment, linear in between (the
// film carries its own easing, a second curve on top would make it crawl and then rush).
export function filmT(p) {
  const n = MOMENTS.length - 1;
  for (let i = 0; i < n; i++) {
    const a = MOMENTS[i] + (i === 0 ? HOLD * 0.6 : HOLD);
    const b = MOMENTS[i + 1] - (i + 1 === n ? HOLD * 0.6 : HOLD);
    if (p <= a) return i / n;
    if (p < b) return (i + ease.smooth(range(p, a, b)) * 0.15 + range(p, a, b) * 0.85) / n;
  }
  return 1;
}

// Visibility (0..1) of the text of moment i at progress p: in as the film settles, out as it leaves.
export function momentVis(i, p) {
  const c = MOMENTS[i];
  // each moment's copy starts entering as the previous one finishes leaving: no empty stage, no overlap
  const inA = i === 0 ? 0 : Math.max(c - 0.16, MOMENTS[i - 1] + 0.15), inB = c - 0.04;
  const outA = c + 0.08, outB = c + 0.15;
  const vin = i === 0 ? 1 : ease.out(range(p, inA, inB));
  const vout = i === MOMENTS.length - 1 ? 1 : 1 - ease.smooth(range(p, outA, outB));
  return Math.min(vin, vout);
}

// The annotations on the model: in once the model has formed, out before the camera starts to dive.
export const tagsVis = (p) => ease.out(range(p, 0.36, 0.43)) * (1 - ease.smooth(range(p, 0.53, 0.58)));
