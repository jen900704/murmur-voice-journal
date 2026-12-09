// A small fan of sample cards with tabs (2026-12-08): a few example pictures, drawn by the app's
// own renderers from fixed sample inputs, so an abstract feature can be seen before it is used.
// Rules it keeps:
//   - nothing advances on a timer: the person taps a tab to bring a sample forward (320ms);
//   - one entrance, once, when the fan scrolls into view: the stack rises, then the two cards
//     behind fan out a few degrees. No loop, no bounce;
//   - under prefers-reduced-motion nothing moves: the cards are drawn fanned and tabs swap at once;
//   - every sample carries a small seal that says it is a sample, and the group is labelled so.
// Only transform and opacity change. No timers run after the entrance, so it costs nothing idle.
import { still } from './motion.js';

// samples: [{ id, tab, node, alt }]; seal: the short word on each card's corner seal.
export function fan(h, { samples, label, title, badge, seal }) {
  const reduce = still();
  const st = { active: 0 };
  const cards = samples.map((s, i) =>
    h('div', { class: 'fan-card', 'data-sample': s.id, 'data-pos': i === 0 ? 'active' : i === 1 ? 'right' : 'left', role: 'img', 'aria-label': s.alt, 'aria-hidden': i === 0 ? null : 'true' }, s.node, h('span', { class: 'fan-seal', 'aria-hidden': 'true' }, seal))
  );
  const tabs = samples.map((s, i) => h('button', { type: 'button', class: 'fan-tab' + (i === 0 ? ' on' : ''), 'aria-pressed': i === 0 ? 'true' : 'false', 'data-key': `fan-tab-${s.id}`, onclick: () => pick(i) }, s.tab));
  function pick(n) {
    if (n === st.active) return;
    const prev = st.active;
    st.active = n;
    // the outgoing card takes the place the incoming one left; the third stays where it is
    const was = cards[n].dataset.pos;
    cards[prev].dataset.pos = was;
    cards[n].dataset.pos = 'active';
    cards.forEach((c, i) => {
      if (i === n) c.removeAttribute('aria-hidden');
      else c.setAttribute('aria-hidden', 'true');
    });
    tabs.forEach((t, i) => {
      t.classList.toggle('on', i === n);
      t.setAttribute('aria-pressed', i === n ? 'true' : 'false');
    });
  }
  const root = h(
    'section',
    { class: 'fan' + (reduce ? ' fan-still in' : ''), role: 'group', 'aria-label': label, 'data-testid': 'sample-fan' },
    h('div', { class: 'fan-head' }, h('p', { class: 'fan-title' }, title), h('span', { class: 'fan-badge' }, badge)),
    h('div', { class: 'fan-stage' }, cards),
    h('div', { class: 'fan-tabs', role: 'group', 'aria-label': label }, tabs)
  );
  if (!reduce) {
    if (typeof IntersectionObserver === 'function') {
      const io = new IntersectionObserver(
        (es) => {
          if (es.some((e) => e.isIntersecting)) {
            root.classList.add('in');
            io.disconnect();
          }
        },
        { threshold: 0.3 }
      );
      io.observe(root);
    } else root.classList.add('in');
  }
  return root;
}
