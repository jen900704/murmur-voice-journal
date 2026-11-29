"""Build fonts/murmur-medium.woff2: the local name beside the wordmark (低語日記, 低语日记,
ささやき日記) in Noto Sans CJK TC Medium (Adobe and Google, SIL OFL 1.1), cut down to those
characters and renamed "Murmur Medium" as the licence asks (fonts/OFL-noto-sans-cjk.txt).
It is the interface's only 500 weight and is used nowhere else.

Usage (the source is the Medium face of noto-cjk, e.g. Sans/OTC/NotoSansCJK-Medium.ttc or
/usr/share/fonts/opentype/noto/NotoSansCJK-Medium.ttc on Debian's fonts-noto-cjk):
  pip install fonttools brotli
  python3 tools/subset-wordmark.py NotoSansCJK-Medium.ttc

Run it again when a locale's app name (i18n.appName) gains a character that is not below.
"""
import sys
from fontTools.ttLib import TTCollection, TTFont
from fontTools import subset

SRC = sys.argv[1] if len(sys.argv) > 1 else '/usr/share/fonts/opentype/noto/NotoSansCJK-Medium.ttc'
OUT = 'fonts/murmur-medium.woff2'
FAMILY = 'Murmur Medium'
CHARS = '低語日記低语日记ささやき'

if SRC.endswith('.ttc'):
    faces = TTCollection(SRC).fonts
    font = next((f for f in faces if 'TC' in f['name'].getDebugName(1)), faces[0])
else:
    font = TTFont(SRC)

opts = subset.Options()
opts.layout_features = ['kern', 'palt']
opts.name_IDs = [0, 1, 2, 3, 4, 6, 13, 14]
opts.notdef_outline = True
opts.flavor = 'woff2'
sub = subset.Subsetter(opts)
sub.populate(text=CHARS)
sub.subset(font)
for rec in font['name'].names:
    if rec.nameID in (1, 4, 16):
        rec.string = FAMILY
    elif rec.nameID == 6:
        rec.string = FAMILY.replace(' ', '')
    elif rec.nameID == 3:
        rec.string = FAMILY + ' (subset of Noto Sans CJK TC Medium)'
font.flavor = 'woff2'
font.save(OUT)
missing = [c for c in set(CHARS) if ord(c) not in font.getBestCmap()]
print(OUT, 'glyphs:', len(font.getGlyphOrder()), 'missing:', missing)
