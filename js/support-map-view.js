// 我身邊有什麼: the screen for the support map (data and drawing in js/support-map.js).
// Drawn inside the 換角度 tab as its `map` stage and loaded on first use by js/lens-view.js.
// It reads and writes one IndexedDB store on this device and nothing else: no model code, no
// donation export and no sharing module is imported here, and none of them imports this file.
//   a nickname is free text, so it goes through the risk pause (ctx.guard) before it is saved
//   names are set with text nodes in the page and escaped in the SVG
//   the picture can be saved as a PNG by the person; a name the stricter risk reading stops
//   (holdsBack) is left off the picture
import { lkey, pick, pickS, marks } from './locale.js';
import { holdsBack } from './safety.js';
import { mascotSvg } from './mascot.js';
import { RINGS, SHAPES, HELPS, PROMPTS, NAME_MAX, MAX_NODES, MAP_TEXT, newNode, ringFull, byHelp, mapSvg, MAP_SIZE } from './support-map.js';
import { listMap, saveMapNode, deleteMapNode } from './paths/store.js';
import { ensureCss } from './paths/entry.js';

// Mumu in the middle, on the 黃 circle: the solid drawing with its colours written out, so the
// same string draws on the page and in a saved picture.
const MUMU_CSS = '.sm-mumu *{animation:none}.sm-mumu .mm-body{fill:#fff}.sm-mumu .mm-cheek{fill:#ea4b2d}.sm-mumu .mumu-eyes,.sm-mumu .mm-ink{fill:#151515;stroke:none}.sm-mumu .mumu-leaf{fill:#0e7c66;stroke:none}';
function mumuCenter() {
  const inner = mascotSvg('idle', 'solid').replace(/^\s*<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  return `<style>${MUMU_CSS}</style><g class="sm-mumu" transform="translate(0 11) scale(0.516)">${inner}</g>`;
}

export function createSupportMapView(ctx) {
  const { h, add, getLang, rerender, toast, db } = ctx;
  ensureCss();
  const lk = () => lkey(getLang());
  const T = () => MAP_TEXT[lk()];
  const tx = (o) => pick(o, getLang());

  const ms = {
    nodes: [],
    loaded: false,
    hidden: false,
    inBackup: false,
    off: [], // prompts the person asked not to see again
    promptAt: 0,
    form: null, // { id, name, shape, ring, helps, mutual, heavy } while adding or editing
    busy: false,
  };

  async function load() {
    if (ms.loaded) return;
    ms.loaded = true;
    const [nodes, hidden, inBackup, off] = await Promise.all([listMap(db).catch(() => []), db.getSetting('mapHidden', false).catch(() => false), db.getSetting('mapInBackup', false).catch(() => false), db.getSetting('mapPromptOff', []).catch(() => [])]);
    ms.nodes = nodes;
    ms.hidden = hidden === true;
    ms.inBackup = inBackup === true;
    ms.off = Array.isArray(off) ? off.filter((x) => typeof x === 'string') : [];
    rerender();
  }

  const theme = () => {
    const root = document.documentElement;
    if (root.classList.contains('night-mode')) return 'dark';
    return typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  };

  function focusOn(key) {
    const el = document.querySelector(`[data-key="${key}"]`);
    if (el) el.focus();
  }

  function openForm(seed = {}) {
    ms.form = { id: null, name: '', shape: 'person', ring: 2, helps: [], mutual: false, heavy: false, ...seed };
    rerender();
    window.scrollTo(0, 0);
    focusOn('map-name');
  }

  async function saveForm() {
    const f = ms.form;
    const name = f.name.trim().slice(0, NAME_MAX);
    if (!name || ms.busy) return;
    if (ringFull(ms.nodes, f.ring, f.id)) return toast(T().full);
    const write = async () => {
      ms.busy = true;
      const old = f.id ? ms.nodes.find((n) => n.id === f.id) : null;
      const node = newNode({ id: f.id || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())), name, shape: f.shape, ring: f.ring, helps: f.helps, mutual: f.mutual, heavy: f.heavy, now: old ? old.createdAt : Date.now() });
      try {
        await saveMapNode(db, node);
        ms.nodes = await listMap(db);
        ms.form = null;
        toast(T().saved);
      } catch (_) {
        toast(T().failed);
      }
      ms.busy = false;
      rerender();
      focusOn('map-add');
    };
    // the nickname is the one free-text field here
    if (ctx.guard(name, write)) await write();
  }

  async function removeNode(id) {
    try {
      await deleteMapNode(db, id);
      ms.nodes = await listMap(db);
      ms.form = null;
      toast(T().removed);
    } catch (_) {
      toast(T().failed);
    }
    rerender();
    focusOn('map-add');
  }

  const chipRow = (labelId, options, isOn, onPick, keyOf) =>
    h('div', { class: 'chips wrap', role: 'group', 'aria-labelledby': labelId }, options.map((o) => {
      const on = isOn(o);
      return h('button', { type: 'button', class: 'chip' + (on ? ' on' : ''), 'aria-pressed': on ? 'true' : 'false', 'data-key': keyOf(o), onclick: () => {
        onPick(o, on);
        rerender();
      } }, tx(o));
    }));

  function form() {
    const f = ms.form;
    const input = h('input', { type: 'text', id: 'map-name', 'data-key': 'map-name', maxlength: String(NAME_MAX), autocomplete: 'off', 'aria-describedby': 'map-name-hint', oninput: (e) => {
      f.name = e.target.value;
      const b = document.querySelector('[data-key="map-save"]');
      if (b) b.disabled = !f.name.trim();
    } });
    input.value = f.name;
    const toggle = (key, label, field) =>
      h('label', { class: 'toggle' }, h('input', { type: 'checkbox', checked: f[field], 'data-key': key, onchange: (e) => (f[field] = e.target.checked) }), h('span', {}, label));
    return [
      h('h2', {}, f.id ? T().editTitle : T().addTitle),
      f.prompt ? h('p', { class: 'paths-reason', 'data-key': 'map-form-prompt' }, f.prompt) : null,
      h('p', { class: 'lens-label', id: 'map-shape-label' }, T().shape),
      chipRow('map-shape-label', SHAPES, (o) => f.shape === o.id, (o) => (f.shape = o.id), (o) => `map-shape-${o.id}`),
      h('label', { class: 'lens-label', for: 'map-name' }, T().name),
      input,
      h('p', { class: 'muted small', id: 'map-name-hint' }, T().nameHint),
      h('p', { class: 'lens-label', id: 'map-ring-label' }, T().ring),
      chipRow('map-ring-label', RINGS, (o) => f.ring === o.id, (o) => (f.ring = o.id), (o) => `map-ring-${o.id}`),
      h('p', { class: 'lens-label', id: 'map-helps-label' }, T().helps),
      chipRow('map-helps-label', HELPS, (o) => f.helps.includes(o.id), (o, on) => (f.helps = on ? f.helps.filter((x) => x !== o.id) : [...f.helps, o.id]), (o) => `map-help-${o.id}`),
      toggle('map-mutual', T().mutual, 'mutual'),
      toggle('map-heavy', T().heavy, 'heavy'),
      h(
        'div',
        { class: 'actions wrap' },
        h('button', { type: 'button', class: 'btn primary', 'data-key': 'map-save', disabled: !f.name.trim(), onclick: saveForm }, f.id ? T().update : T().save),
        h('button', { type: 'button', class: 'btn ghost', 'data-key': 'map-cancel', onclick: () => {
          ms.form = null;
          rerender();
          focusOn('map-add');
        } }, T().cancel),
        f.id ? h('button', { type: 'button', class: 'btn danger', 'data-key': 'map-remove', onclick: () => removeNode(f.id) }, T().remove) : null
      ),
    ];
  }

  // One optional question at a time. "Another question" moves on; "don't ask this one" is kept.
  function promptBlock() {
    const open = PROMPTS.filter((p) => !ms.off.includes(p.id));
    if (!open.length) return null;
    const p = open[ms.promptAt % open.length];
    return h(
      'section',
      { class: 'smap-prompt', 'data-key': 'map-prompt', 'data-prompt': p.id },
      h('p', { class: 'muted small' }, T().prompt),
      h('p', { class: 'smap-prompt-q' }, tx(p)),
      h(
        'div',
        { class: 'actions left wrap' },
        h('button', { type: 'button', class: 'btn', 'data-key': 'map-prompt-use', disabled: ms.nodes.length >= MAX_NODES, onclick: () => openForm({ shape: p.shape, helps: p.help ? [p.help] : [], mutual: !!p.mutual, prompt: tx(p) }) }, T().promptUse),
        h('button', { type: 'button', class: 'link', 'data-key': 'map-prompt-skip', onclick: () => {
          ms.promptAt++;
          rerender();
        } }, T().promptSkip),
        h('button', { type: 'button', class: 'link', 'data-key': 'map-prompt-off', onclick: () => {
          ms.off = [...ms.off, p.id];
          db.setSetting('mapPromptOff', ms.off).catch(() => {});
          rerender();
        } }, T().promptOff)
      )
    );
  }

  async function savePicture() {
    try {
      const { svgToPng } = await import('./langlab/share.js');
      const svg = mapSvg(ms.nodes, { theme: 'light', center: mumuCenter(), hide: (name) => holdsBack(name), size: MAP_SIZE * 3 });
      const blob = await svgToPng(svg, MAP_SIZE * 3, MAP_SIZE * 3);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'murmur-map.png';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        URL.revokeObjectURL(a.href);
        a.remove();
      }, 1000);
      toast(T().pictureDone);
    } catch (_) {
      toast(T().pictureFailed);
    }
  }

  function picture() {
    const box = h('div', { class: 'smap-pic', 'data-key': 'map-picture' });
    // an SVG string from js/support-map.js: every name in it is escaped there
    box.innerHTML = mapSvg(ms.nodes, { theme: theme(), center: mumuCenter(), title: T().mapLabel });
    return box;
  }

  function nodeList() {
    if (!ms.nodes.length) return h('p', { class: 'muted', 'data-key': 'map-empty' }, T().empty);
    return [
      h('h3', {}, T().listTitle),
      RINGS.map((r) => {
        const list = ms.nodes.filter((n) => n.ring === r.id);
        if (!list.length) return null;
        return h(
          'div',
          { class: 'smap-ring', 'data-key': `map-ring-list-${r.id}` },
          h('p', { class: 'paths-pair-label' }, tx(r)),
          h('ul', { class: 'smap-nodes' }, list.map((n) =>
            h('li', {}, h('button', { type: 'button', class: 'smap-node', 'data-key': 'map-node', onclick: () => openForm({ ...n, helps: n.helps.slice() }) },
              h('span', { class: 'smap-mark smap-mark--' + n.shape, 'aria-hidden': 'true' }),
              h('span', { class: 'sr-only' }, T().edit),
              h('span', { class: 'smap-node-name' }, n.name),
              h('span', { class: 'smap-node-meta' }, [...n.helps.map((k) => tx(HELPS.find((x) => x.id === k))), n.mutual ? T().alsoMutual : null, n.heavy ? T().alsoHeavy : null].filter(Boolean).join(marks(getLang()).comma))
            ))
          ))
        );
      }),
    ];
  }

  // The second view of the same map: who helps with what. An empty row is "nobody here yet",
  // with the way to the help lines; nothing is counted.
  function whoList() {
    const rows = byHelp(ms.nodes);
    return h(
      'section',
      { class: 'smap-who', 'data-key': 'map-who' },
      h('h3', {}, T().whoTitle),
      HELPS.map((k) =>
        h(
          'div',
          { class: 'smap-who-row', 'data-key': `map-who-${k.id}` },
          h('p', { class: 'paths-pair-label' }, pickS(k, 'row', getLang())),
          rows[k.id].length
            ? h('ul', { class: 'smap-names' }, rows[k.id].map((n) => h('li', {}, h('span', { class: 'smap-mark smap-mark--' + n.shape, 'aria-hidden': 'true' }), h('span', { class: 'smap-node-name' }, n.name))))
            : h('div', { class: 'smap-nobody' }, h('p', {}, T().nobody), h('button', { type: 'button', class: 'chip small smap-find', 'data-key': `map-help-link-${k.id}`, onclick: () => ctx.toHelp(k.id) }, T().nobodyLink, h('span', { 'aria-hidden': 'true' }, ' ›')))
        )
      )
    );
  }

  function hiddenView() {
    return [
      h('h2', {}, T().hiddenTitle),
      h('p', {}, T().hiddenBody),
      h('div', { class: 'actions left wrap' }, h('button', { type: 'button', class: 'btn', 'data-key': 'map-show', onclick: () => {
        ms.hidden = false;
        db.setSetting('mapHidden', false).catch(() => {});
        rerender();
      } }, T().show), h('button', { type: 'button', class: 'btn ghost', 'data-key': 'map-exit', onclick: () => ctx.exit() }, T().back)),
    ];
  }

  function main() {
    return [
      h('h2', {}, T().title),
      h('p', {}, T().lead),
      h('p', { class: 'muted small' }, T().stays),
      picture(),
      h(
        'div',
        { class: 'actions left wrap' },
        h('button', { type: 'button', class: 'btn primary', 'data-key': 'map-add', disabled: ms.nodes.length >= MAX_NODES, onclick: () => openForm() }, T().add),
        h('button', { type: 'button', class: 'btn', 'data-key': 'map-hide', onclick: () => {
          ms.hidden = true;
          db.setSetting('mapHidden', true).catch(() => {});
          rerender();
        } }, T().hide)
      ),
      promptBlock(),
      nodeList(),
      ms.nodes.length ? whoList() : null,
      ms.nodes.length
        ? h('section', { class: 'smap-out' }, h('button', { type: 'button', class: 'btn', 'data-key': 'map-png', onclick: savePicture }, T().picture), h('p', { class: 'muted small' }, T().pictureNote))
        : null,
      h(
        'label',
        { class: 'toggle' },
        h('input', { type: 'checkbox', checked: ms.inBackup, 'data-key': 'map-in-backup', 'aria-describedby': 'map-backup-note', onchange: (e) => {
          ms.inBackup = e.target.checked;
          db.setSetting('mapInBackup', ms.inBackup).catch(() => {});
        } }),
        h('span', {}, T().backup)
      ),
      h('p', { class: 'muted small', id: 'map-backup-note' }, T().backupNote),
      h('details', { class: 'mini-more', 'data-key': 'map-about-note' }, h('summary', {}, T().about), h('p', {}, T().aboutBody)),
      h('div', { class: 'actions left' }, h('button', { type: 'button', class: 'btn ghost', 'data-key': 'map-exit', onclick: () => ctx.exit() }, T().back)),
    ];
  }

  function view() {
    load();
    const wrap = h('div', { class: 'smap' });
    add(wrap, ms.hidden ? hiddenView() : ms.form ? form() : main());
    return [wrap];
  }

  function back() {
    if (ms.form) {
      ms.form = null;
      rerender();
      return true;
    }
    return false;
  }

  return {
    view,
    back,
    enter: () => {
      ms.form = null;
      ms.loaded = false;
    },
    reload: () => {
      ms.nodes = [];
      ms.form = null;
      ms.hidden = false;
      ms.inBackup = false;
      ms.off = [];
      ms.loaded = false;
    },
  };
}
