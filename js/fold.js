// The hierarchy pass (2026-12-11): one focal thing per screen, the rest folded or quiet.
//   fold(h, opts, ...kids)   a <details> with one look everywhere (.fold in css/hierarchy.css):
//                            a muted 14px summary with a chevron, 44px tall, closed unless
//                            `open` says otherwise. The browser gives it its semantics, the
//                            keyboard (Enter, Space) and find-in-page.
//   arrive(el, on)           mark a screen's parts to come in one after another, once
//                            (.hier-arriving > * in css/hierarchy.css: 160ms, 30ms apart,
//                            transform and opacity only, nothing under reduced motion).
// opts: label (text or nodes), key (data-key on the summary), cls, open, onToggle(open).
export function fold(h, { label, key = null, cls = '', open = false, onToggle = null }, ...kids) {
  const body = kids.flat(Infinity).filter((k) => k !== null && k !== undefined && k !== false);
  if (!body.length) return null;
  return h(
    'details',
    {
      class: 'fold' + (cls ? ' ' + cls : ''),
      open: open ? '' : null,
      ontoggle: (e) => {
        // a fold inside this one sends its own toggle
        if (e.target !== e.currentTarget) return;
        if (onToggle) onToggle(e.currentTarget.open);
      },
    },
    h('summary', { 'data-key': key }, h('span', { class: 'fold-label' }, label)),
    h('div', { class: 'fold-body' }, body)
  );
}

export function arrive(el, on = true) {
  if (el && on) el.classList.add('hier-arriving');
  return el;
}
