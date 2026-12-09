#!/usr/bin/env python3
# Builds the word-to-theme lexicon for the word ideas (data/ideas/lex-*.json, themes.json) from
# tools/ideas/themes.txt: the hand-written everyday words, plus the words of the WordNet synsets
# named there (and their hyponyms to the given depth) in English (Princeton WordNet 3.0), Mandarin
# (Chinese Open Wordnet), Japanese (Japanese Wordnet) and Spanish (Multilingual Central Repository),
# read from the Open Multilingual WordNet 1.4 files. Licences: data/ideas/NOTICE.txt.
#   WORDNET_DIR=~/nltk_data/corpora python3 tools/ideas/build_lexicon.py
# The corpora are the NLTK packages "wordnet" and "omw-1.4" (unzipped side by side).
import json, os, re, sys, collections
sys.path.insert(0, os.path.dirname(__file__))
import wn
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'data', 'ideas')
LANGS = ['en', 'zh', 'ja', 'es']
OMW = {'zh': 'cmn', 'ja': 'jpn', 'es': 'spa'}
# never offered or matched as an everyday association, whatever WordNet lists under a seed
DENY = set(open(os.path.join(HERE, 'deny.txt'), encoding='utf8').read().split())

def clean(lang, w):
    w = w.strip()
    if lang == 'en':
        if w != w.lower() or '_' in w or not re.fullmatch(r"[a-z][a-z-]{2,14}", w): return None
        return w
    if lang == 'es':
        w2 = w.lower()
        if w != w2 or '_' in w or ' ' in w or not re.fullmatch(r"[a-záéíóúüñ]{3,15}", w2): return None
        return w2
    if lang == 'zh':
        w = w.replace('+', '')
        if not re.fullmatch(r"[一-鿿]{1,4}", w): return None
        return w
    if lang == 'ja':
        if not re.fullmatch(r"[぀-ヿ一-鿿々ー]{1,8}", w): return None
        return w
    return None

themes = []
cur = None
for line in open(os.path.join(HERE, 'themes.txt'), encoding='utf8'):
    line = line.rstrip('\n')
    if not line or line.startswith('#'): continue
    if line.startswith('@'):
        f = [x.strip() for x in line[1:].split('|')]
        cur = {'id': f[0], 'label': {'zh': f[1], 'en': f[2], 'ja': f[3], 'es': f[4]}, 'wn': [], 'hand': {l: [] for l in LANGS}}
        themes.append(cur)
    else:
        k, _, rest = line.partition(':')
        if k == 'wn': cur['wn'] = rest.split()
        else: cur['hand'][k] = rest.split()

wn.load()
hand = {l: collections.OrderedDict() for l in LANGS}   # word -> [themes]
auto = {l: collections.OrderedDict() for l in LANGS}
for t in themes:
    for l in LANGS:
        for w in t['hand'][l]:
            w = w.lower() if l in ('en', 'es') else w
            hand[l].setdefault(w, [])
            if t['id'] not in hand[l][w]: hand[l][w].append(t['id'])
missing = []
for t in themes:
    for spec in t['wn']:
        pos, lemma, sense, depth = spec.split(':')
        try: off = wn.sense(pos, lemma, int(sense))
        except (KeyError, IndexError): missing.append(spec); continue
        for o, d in wn.subtree(pos, off, int(depth)):
            words = {'en': [x.replace('_', ' ').replace(' ', '_') for x in wn.syn[(pos, o)]['lemmas']]}
            for l, code in OMW.items(): words[l] = wn.omw(code).get(f'{o}-{pos}', [])
            for l in LANGS:
                for w in words[l]:
                    c = clean(l, w)
                    if not c or c in DENY or c in hand[l]: continue
                    auto[l].setdefault(c, [])
                    if t['id'] not in auto[l][c] and len(auto[l][c]) < 3: auto[l][c].append(t['id'])
if missing: print('not in WordNet:', ' '.join(missing))
os.makedirs(OUT, exist_ok=True)
json.dump({'v': 1, 'themes': [{'id': t['id'], **t['label']} for t in themes]}, open(os.path.join(OUT, 'themes.json'), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
total = 0
for l in LANGS:
    def pack(d):
        by = collections.OrderedDict((t['id'], []) for t in themes)
        for w, ts in d.items():
            for tid in ts: by[tid].append(w)
        return {k: ' '.join(v) for k, v in by.items() if v}
    out = {'v': 1, 'lang': l, 'hand': pack(hand[l]), 'wordnet': pack(auto[l])}
    json.dump(out, open(os.path.join(OUT, f'lex-{l}.json'), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    n = len(set(hand[l]) | set(auto[l])); total += n
    print(l, 'hand', len(hand[l]), 'wordnet', len(auto[l]), 'words', n, 'bytes', os.path.getsize(os.path.join(OUT, f'lex-{l}.json')))
print('total words', total)
