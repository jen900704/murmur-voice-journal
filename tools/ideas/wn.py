# A small reader for WordNet 3.0 and the Open Multilingual WordNet tab files (no NLTK needed).
import os, re, collections
ROOT = os.environ.get('WORDNET_DIR', os.path.expanduser('~/nltk_data/corpora'))
POS_FILE = {'n': 'noun', 'v': 'verb', 'a': 'adj'}
syn = {}      # (pos, offset) -> {'lemmas': [...], 'hypo': [...], 'gloss': str}
index = {}    # (pos, lemma) -> [offsets]
def load():
    if syn: return
    for pos, name in POS_FILE.items():
        for line in open(f'{ROOT}/wordnet/data.{name}', encoding='utf8'):
            if line.startswith('  '): continue
            head, _, gloss = line.partition('|')
            f = head.split()
            off, n = f[0], int(f[3], 16)
            lemmas = [f[4 + 2 * i] for i in range(n)]
            p = 4 + 2 * n
            pc = int(f[p]); hypo = []
            for i in range(pc):
                sym, tgt, tpos = f[p + 1 + 4 * i], f[p + 2 + 4 * i], f[p + 3 + 4 * i]
                if sym in ('~', '~i') and tpos == pos: hypo.append(tgt)
            syn[(pos, off)] = {'lemmas': lemmas, 'hypo': hypo, 'gloss': gloss.strip()}
        for line in open(f'{ROOT}/wordnet/index.{name}', encoding='utf8'):
            if line.startswith('  '): continue
            f = line.split()
            cnt = int(f[2]); pc = int(f[3])
            offs = f[4 + pc + 2:]
            index[(pos, f[0])] = offs[:cnt]
def sense(pos, lemma, n=1):
    load()
    return index[(pos, lemma)][n - 1]
def subtree(pos, off, depth):
    out = [(off, 0)]; seen = {off}; frontier = [off]
    for d in range(1, depth + 1):
        nxt = []
        for o in frontier:
            for h in syn[(pos, o)]['hypo']:
                if h not in seen:
                    seen.add(h); nxt.append(h); out.append((h, d))
        frontier = nxt
    return out
_omw = {}
def omw(lang):
    if lang in _omw: return _omw[lang]
    path = {'cmn': 'cow/wn-data-cmn.tab', 'jpn': 'jpn/wn-data-jpn.tab', 'spa': 'mcr/wn-data-spa.tab'}[lang]
    d = collections.defaultdict(list)
    for line in open(f'{ROOT}/omw-1.4/{path}', encoding='utf8'):
        if line.startswith('#'): continue
        f = line.rstrip('\n').split('\t')
        if len(f) >= 3 and f[1].endswith('lemma'):
            d[f[0]].append(f[2])
    _omw[lang] = d
    return d
if __name__ == '__main__':
    import sys
    load()
    for w in sys.argv[1:]:
        pos, _, lemma = w.partition(':')
        for i, off in enumerate(index.get((pos, lemma), [])[:4], 1):
            s = syn[(pos, off)]
            print(f'{pos}:{lemma}:{i}', len(subtree(pos, off, 2)), len(subtree(pos, off, 3)), s['gloss'][:70])
