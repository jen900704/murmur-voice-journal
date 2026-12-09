// The word slots (2026-12-08): three to five short fields drawn as paper slips, for free
// association. It only collects words; what is done with them (ideas now, a card later) is the
// caller's. Nothing typed here is stored or sent by this component.
//
//   const slots = wordSlots(h, { values, count, text, onChange, onEnter })
//   slots.el          the group to place on the page
//   slots.values()    the words as typed, cleaned, empty ones left out
//   slots.set(words, { shake })   fill the slots (a shuffle), with the small slip shake
//   slots.add()       one more slot, up to MAX_WORDS
import { cleanWord, MIN_WORDS, MAX_WORDS, WORD_MAX } from './words.js';
import { still } from '../motion.js';

// text: { group, slot(n), placeholders: [..], add }
export function wordSlots(h, { values = [], count = MIN_WORDS, text, onChange = null, onEnter = null }) {
  const st = { n: Math.max(MIN_WORDS, Math.min(MAX_WORDS, Math.max(count, values.length))) };
  const row = h('div', { class: 'word-slots', role: 'group', 'aria-label': text.group });
  const inputs = [];
  const tilts = ['-3deg', '2.5deg', '-2deg', '2deg', '-2.5deg'];
  const slot = (i, value) => {
    const input = h('input', {
      type: 'text',
      class: 'word-input',
      maxlength: String(WORD_MAX),
      autocomplete: 'off',
      autocapitalize: 'off',
      spellcheck: 'false',
      enterkeyhint: i === st.n - 1 ? 'done' : 'next',
      placeholder: text.placeholders[i % text.placeholders.length],
      'aria-label': text.slot(i + 1),
      'data-key': `word-${i}`,
      oninput: () => onChange && onChange(api.raw()),
      onkeydown: (e) => {
        if (e.key !== 'Enter' || e.isComposing) return;
        e.preventDefault();
        const next = inputs[i + 1];
        if (next && !next.value.trim()) next.focus();
        else if (onEnter) onEnter();
      },
    });
    input.value = value || '';
    inputs[i] = input;
    return h('label', { class: 'word-slot', 'data-slot': String(i % 5), style: `--delay:${i * 45}ms;--tilt:${tilts[i % 5]}` }, h('span', { class: 'word-hole', 'aria-hidden': 'true' }), input);
  };
  for (let i = 0; i < st.n; i++) row.append(slot(i, values[i]));
  row.dataset.count = String(st.n);
  const api = {
    el: row,
    count: () => st.n,
    raw: () => inputs.map((x) => x.value),
    values: () => inputs.map((x) => cleanWord(x.value)).filter(Boolean),
    add() {
      if (st.n >= MAX_WORDS) return false;
      row.append(slot(st.n, ''));
      st.n++;
      row.dataset.count = String(st.n);
      inputs[st.n - 1].focus();
      return true;
    },
    set(words, { shake = true } = {}) {
      inputs.forEach((x, i) => (x.value = words[i] || ''));
      if (shake && !still()) {
        for (const el of row.children) {
          el.classList.remove('is-shuffling');
          void el.offsetWidth;
          el.classList.add('is-shuffling');
          el.addEventListener('animationend', () => el.classList.remove('is-shuffling'), { once: true });
        }
      }
      if (onChange) onChange(api.raw());
    },
    focus: () => inputs[0] && inputs[0].focus(),
  };
  return api;
}
