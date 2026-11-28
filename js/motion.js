// One small motion helper for the whole app. Animations are CSS only (transform and opacity,
// timings from the tokens at the top of css/style.css); this file decides whether one may play.
//   still()         the person asked for reduced motion: nothing moves
//   quiet(el, on)   mark a screen as quiet (a heavy entry, a risk pause): no hops, no confetti
//   play(el, cls)   restart a short CSS animation by class, unless still or inside a quiet screen
export const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function quiet(el, on = true) {
  if (!el) return;
  if (on) el.setAttribute('data-motion', 'quiet');
  else el.removeAttribute('data-motion');
}
export const isQuiet = (el) => !!(el && el.closest && el.closest('[data-motion="quiet"]'));

export function play(el, cls) {
  if (!el || still() || isQuiet(el)) return false;
  el.classList.remove(cls);
  void el.offsetWidth; // restart
  el.classList.add(cls);
  el.addEventListener('animationend', () => el.classList.remove(cls), { once: true });
  return true;
}
