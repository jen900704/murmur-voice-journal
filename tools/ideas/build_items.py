#!/usr/bin/env python3
# Builds data/ideas/items.json from tools/ideas/items.txt (format described at its top).
#   python3 tools/ideas/build_items.py
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'data', 'ideas')
THEMES = {t['id'] for t in json.load(open(os.path.join(OUT, 'themes.json'), encoding='utf8'))['themes']}
CATS = {
    'music': ('音樂', 'Music', '音楽', 'Música'), 'craft': ('手作', 'Making', '手づくり', 'Manualidades'), 'cook': ('下廚', 'Cooking', '料理', 'Cocina'),
    'learn': ('好奇', 'Curiosity', '調べもの', 'Curiosidad'), 'outing': ('出門', 'Outings', 'おでかけ', 'Salidas'), 'move': ('動一動', 'Movement', 'からだ', 'Movimiento'),
    'play': ('遊戲', 'Play', 'あそび', 'Juego'), 'read': ('閱讀', 'Reading', '読書', 'Lectura'), 'watch': ('看片', 'Watching', '映像', 'Para ver'),
    'nature': ('自然', 'Outdoors', '自然', 'Naturaleza'), 'write': ('寫字', 'Writing', '書く', 'Escribir'), 'social': ('找人', 'With people', '人と', 'Con gente'),
    'care': ('照顧', 'Care', '世話', 'Cuidar'), 'home': ('家裡', 'At home', '家で', 'En casa'), 'sense': ('感官', 'Senses', '感覚', 'Sentidos'),
    'look': ('畫與拍', 'Drawing and photos', '描く・撮る', 'Dibujo y foto'), 'tech': ('小裝置', 'Devices', 'デバイス', 'Pantallas'), 'animal': ('動物', 'Animals', '動物', 'Animales'),
}
groups, items, cur, n = [], [], None, 0
for ln, line in enumerate(open(os.path.join(HERE, 'items.txt'), encoding='utf8'), 1):
    line = line.rstrip('\n')
    if line.startswith('#G'):
        f = [x.strip() for x in line[2:].split('|')]
        gid, cat, setting, energy, link, themes = f[:6]
        assert cat in CATS, (ln, cat)
        ths = themes.split()
        assert all(t in THEMES for t in ths), (ln, ths)
        g = {'id': gid, 'cat': cat, 'set': setting, 'energy': int(energy), 'link': int(link), 'themes': ths}
        if len(f) > 6:
            assert len(f) == 10 and all('{x}' in s for s in f[6:]), (ln, f)
            g['frame'] = dict(zip(['en', 'zh', 'ja', 'es'], f[6:]))
        groups.append(g); cur = len(groups) - 1; n = 0
        continue
    if not line or line.startswith('#'): continue
    f = [x.strip() for x in line.split(' ; ')]
    assert len(f) == 5, (ln, line)
    en, zh, ja, es, extra = f
    ths = extra.split()
    assert ths and all(t in THEMES for t in ths), (ln, ths)
    assert '—' not in line, ln
    n += 1
    items.append([cur, n, en, zh, ja, es, ' '.join(ths)])
out = {'v': 1, 'cats': {k: dict(zip(['zh', 'en', 'ja', 'es'], v)) for k, v in CATS.items()}, 'groups': groups, 'items': items}
json.dump(out, open(os.path.join(OUT, 'items.json'), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print('groups', len(groups), 'items', len(items), 'with a link', sum(1 for i in items if groups[i[0]]['link']), 'bytes', os.path.getsize(os.path.join(OUT, 'items.json')))
import collections
c = collections.Counter(t for i in items for t in groups[i[0]]['themes'] + i[6].split())
print('fewest per theme', sorted(c.items(), key=lambda x: x[1])[:8])
