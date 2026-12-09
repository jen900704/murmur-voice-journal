"""Build the bundled fonts, each cut down to the characters the app's own text uses so they
stay small enough to work offline:
  fonts/murmur-round.woff2     from jf open huninn (justfont, SIL OFL 1.1): interface text
  fonts/murmur-black.woff2     from Noto Sans TC Black (Adobe and Google, SIL OFL 1.1): the wordmark and the keepsake cards
  fonts/murmur-bold.woff2      from Noto Sans TC Bold (same source and licence): titles, headings, buttons
  fonts/murmur-round-ja.woff2  from jf open huninn, and
  fonts/murmur-black-ja.woff2  from Noto Sans JP Black (SIL OFL 1.1): what Japanese needs on top
                               of the files above: kana, Japanese punctuation and the characters
                               of locales/ja.json. Loaded only when the language is Japanese.
  fonts/murmur-black-sc.woff2  from Noto Sans SC Black (SIL OFL 1.1): the characters of the
                               interface as Simplified Chinese shows it (tools/locale-chars.mjs).
                               Titles only; loaded only when the language is Simplified Chinese.

Under the OFL a subset is a modified version, so it carries its own name ("Murmur Round",
"Murmur Black JA", ...) and keeps the original copyright notice; the licences are
fonts/OFL-jf-open-huninn.txt and fonts/OFL-noto-sans-cjk.txt.

Usage:
  git clone --depth 1 https://github.com/justfont/open-huninn-font /tmp/open-huninn-font
  for l in TC JP SC; do curl -LO https://raw.githubusercontent.com/notofonts/noto-cjk/main/Sans/SubsetOTF/$l/NotoSans$l-Black.otf; done
  pip install fonttools brotli
  python3 tools/subset-font.py /tmp/open-huninn-font/font/jf-openhuninn-2.1.ttf
  python3 tools/subset-font.py NotoSansTC-Black.otf "Murmur Black" fonts/murmur-black.woff2
  python3 tools/subset-font.py NotoSansTC-Bold.otf "Murmur Bold" fonts/murmur-bold.woff2   (same folder of noto-cjk: Sans/SubsetOTF/TC/NotoSansTC-Bold.otf)
  python3 tools/subset-font.py /tmp/open-huninn-font/font/jf-openhuninn-2.1.ttf "Murmur Round JA" fonts/murmur-round-ja.woff2 --locale ja
  python3 tools/subset-font.py NotoSansJP-Black.otf "Murmur Black JA" fonts/murmur-black-ja.woff2 --locale ja
  python3 tools/subset-font.py NotoSansSC-Black.otf "Murmur Black SC" fonts/murmur-black-sc.woff2 --locale zh-CN   (needs node)

Run it again after adding interface text with characters the font does not have yet, and
after locales/ja.json, locales/es.json or locales/zh-CN.json gains text (a changed Traditional
string changes the Simplified one too).
The person's own writing is shown in the system font, so it never depends on this subset.

What each language gets (measured 2026-11-29, see docs/architecture.md):
  es     accented letters and ¿ ¡ « » are in both sources; they are part of the base files.
  ja     jf open huninn has the kana and every JIS level 1 kanji. Noto Sans JP Black has every
         character of the Japanese text (Noto Sans TC Black, used until 2026-11-29, lacked 96
         of them: new-form characters such as 図 and 変).
  zh-CN  jf open huninn has no Simplified characters, so body text uses the system's Simplified
         fonts (css/style.css, html[lang=zh-Hans-CN]). Titles use the Noto Sans SC Black subset,
         which has every character of the Simplified text.

The script prints how many wanted characters the source font does not have (--missing lists them).
"""

import glob
import json
import sys

from fontTools import subset
from fontTools.ttLib import TTFont

args = [a for a in sys.argv[1:] if not a.startswith('--')]
LOCALE = None
if '--locale' in sys.argv:
    LOCALE = sys.argv[sys.argv.index('--locale') + 1]
    args = [a for a in args if a != LOCALE]
SRC = args[0] if len(args) > 0 else '/tmp/open-huninn-font/font/jf-openhuninn-2.1.ttf'
FAMILY = args[1] if len(args) > 1 else 'Murmur Round'
OUT = args[2] if len(args) > 2 else 'fonts/murmur-round.woff2'


def locale_text(code):
    """Every translated string of one locale file (null entries have no text yet)."""
    with open(f'locales/{code}.json', encoding='utf8') as f:
        return ''.join(v for v in json.load(f).values() if isinstance(v, str))


chars = set(chr(c) for c in range(0x20, 0x7F))
if LOCALE == 'ja':
    # hiragana, katakana (with the long vowel mark and middle dot), CJK punctuation, full-width forms
    chars |= set(chr(c) for c in range(0x3041, 0x3097)) | set(chr(c) for c in range(0x30A0, 0x3100))
    chars |= set('、。，．・：；？！「」『』（）［］【】〜ー…々〆〇￥＃＋％＆＠') | set(chr(c) for c in range(0xFF10, 0xFF1A))
    chars |= set(locale_text('ja'))
    # the five-word card's Japanese words live in their own lazy file, not in locales/ja.json
    with open('js/oracle/bank-ja.js', encoding='utf8') as f:
        chars |= set(f.read()) | set('心札')
    # what the code itself writes in Japanese: the language's own name and the help lines
    import re
    with open('js/locale.js', encoding='utf8') as f:
        chars |= set(ch for ch in f.read() if '\u3040' <= ch <= '\u30ff') | set('日本語')
    with open('js/safety.js', encoding='utf8') as f:
        for m in re.finditer(r"\b(?:ja|displayJa): '([^']*)'|\bja: \[([^\]]*)\]|\bja: \{([^}]*)\}", f.read()):
            chars |= set(''.join(g or '' for g in m.groups()))
elif LOCALE == 'zh-CN':
    # Titles only (there is no rounded Simplified source for the body text). The characters come
    # from tools/locale-chars.mjs, which reads the interface as zh-CN shows it: its own entries
    # in locales/zh-CN.json and everything else through the character map in js/zh-t2s.js.
    import subprocess
    chars |= set('，。、；：？！（）《》〈〉…～・「」『』')
    chars |= set(subprocess.run(['node', 'tools/locale-chars.mjs', 'zh-CN'], check=True, capture_output=True, text=True, encoding='utf8').stdout)
elif LOCALE:
    raise SystemExit(f'no font recipe for locale {LOCALE}: es is part of the base files')
else:
    chars |= set('，。、；：？！「」『』（）《》〈〉…～・—–→↗')
    # Spanish: Latin-1 letters, inverted marks and guillemets, so es needs no file of its own
    chars |= set('áéíóúüñÁÉÍÓÚÜÑ¿¡«»ªº“”‘’')
    # Murmur Black also sets the person's own line on the keepsake card, so it carries the 5,401
    # common characters of Big5 (tools/big5-common.txt) as well, to avoid mixed weights in a line.
    if 'Black' in FAMILY:
        with open('tools/big5-common.txt', encoding='utf8') as f:
            chars |= set(f.read())
    # the resource finder's cards are drawn from data/resources/*.json, so that text counts too
    # js/zh-t2s.js is a conversion table, not text anyone reads
    for path in [p for p in glob.glob('js/**/*.js', recursive=True) if not p.endswith('zh-t2s.js')] + glob.glob('data/resources/*.json') + ['data/recs.json', 'index.html', 'manifest.webmanifest']:
        with open(path, encoding='utf8') as f:
            chars |= set(f.read())
    chars |= set(locale_text('es'))

opts = subset.Options()
opts.flavor = 'woff2'
opts.layout_features = ['*']
font = TTFont(SRC)
have = set(font.getBestCmap().keys())
missing = sorted(ch for ch in chars if ord(ch) not in have and ord(ch) > 0x20 and not ('' <= ch <= ''))
sub = subset.Subsetter(opts)
sub.populate(text=''.join(sorted(chars)))
sub.subset(font)

for rec in font['name'].names:
    if rec.nameID in (1, 4, 16, 18):
        rec.string = FAMILY
    elif rec.nameID == 6:
        rec.string = FAMILY.replace(' ', '') + '-Regular'
    elif rec.nameID == 3:
        rec.string = f'{FAMILY}; subset made for Murmur'
font.flavor = 'woff2'
font.save(OUT)
kept = len(font.getBestCmap())
print(OUT, len(chars), 'characters wanted,', kept, 'in the file,', len(missing), 'not in the source font')
if missing and '--missing' in sys.argv:
    print(''.join(missing))
