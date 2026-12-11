# Data sources for 找資源 (the resource finder)

Everything in `data/resources/` was typed or built by hand from the pages below and is shipped with the app. Nothing is fetched from these sources while the app runs. Each entry in the data carries its own `source` and `checked` date, and the same list with licence notes is in `data/resources/manifest.json`.

A listing is not an endorsement by Murmur, and no source below endorses Murmur. No agency logo is used.

Last full check: 2026-11-29.

## Taiwan

| What | Source | Read | How it is used |
|---|---|---|---|
| 1925, 113, 1957, 0800-013-999, 0800-770-885, 1966, 0800-507-272, 0800-474-580, 0800-030-598: numbers and hours | 衛生福利部，常用服務專線（頁面更新日 2026-11-16）https://www.mohw.gov.tw/cp-23-135-1.html | 2026-11-29 | Numbers and hours as facts |
| 1957: free, answered by social workers | 衛生福利部 https://mohw.gov.tw/cp-2704-21786-1.html (page dated 2014) | 2026-11-29 | "Before you call" text |
| 家庭暴力及性侵害防治中心: unit names and office phone numbers, 22 縣市 | 衛生福利部 社會安全網 服務據點 https://mohw.gov.tw/SS/np-4620-204.html | 2026-11-29 | Names and phones only. The websites on that page are old and are not shipped. No address is bundled |
| 社區心理衛生中心 list (22 縣市 77 處, version 2026-10-30) | 衛生福利部心理健康司 https://mohw.gov.tw/SS/cp-4621-69670-204.html | 2026-11-29 | Linked, not copied (see below) |
| 青壯世代心理健康支持方案 (ages 15 to 45, three free sessions) | 衛生福利部 https://mohw.gov.tw/cp-16-85046-1.html (updated 2026-03-09); finder https://sps.mohw.gov.tw/mhs | 2026-11-29 | Programme rules as facts; the finder is linked |
| 1955 | 勞動部新聞稿 2019-01-31 https://www.mol.gov.tw/1607/1632/1640/45287/ | 2026-11-29 | Hours, cost, languages |
| 1990 | 內政部移民署 https://www.immigration.gov.tw/5382/5385/5388/7181/100924/ | 2026-11-29 | Hours and languages |
| 1995, 1980 | 中央研究院 關懷中心 (a secondary page) https://counseling.sinica.edu.tw/pages/2747 | 2026-11-28 | Numbers; marked `basis: secondary` |
| 22 縣市, 368 鄉鎮市區, 3-digit postal codes | Administrative names (內政部) and postal codes (中華郵政), cross-checked against https://github.com/donma/TaiwanAddressCityAreaRoadChineseEnglishJSON | 2026-11-29 | The on-device gazetteer |

### 政府資料開放授權條款

No data.gov.tw dataset is bundled in v1. The pages above are ministry web pages, and what is taken from them is facts (a name, a number, opening hours), each credited to its agency above.

The 社區心理衛生中心通訊錄 is a file on a ministry page, not a data.gov.tw dataset, and the site's 政府網站資料開放宣告 (https://www.mohw.gov.tw/ss/cp-4545-49378-204.html) could not be read on the check date. Until it is read and allows it, the 77 rows are not copied; the app links to the official page.

When a dataset under the 政府資料開放授權條款－第1版 (Open Government Data License, version 1.0) is bundled later (for example 健保特約醫事機構 from 健保署), the licence requires attribution in this form, and the grant is void without it. Add one line per dataset here and show the agency on the screen that uses it:

> 資料來源：［提供機關名稱］［年份］［資料集名稱與版本］。此開放資料依政府資料開放授權條款 (Open Government Data License) 進行公眾釋出，使用者於遵守本條款各項規定之前提下，得利用之。政府資料開放授權條款：https://data.gov.tw/license

## United States

| What | Source | Read | How it is used |
|---|---|---|---|
| 988, Veterans Crisis Line, SAMHSA helpline, NAMI HelpLine, Eldercare Locator, 211, National Domestic Violence Hotline, RAINN, Childhelp: numbers and the hours the page states | CDC, Caring for your mental health (reviewed 2026-05-12) https://www.cdc.gov/mental-health/caring/ | 2026-11-29 | Numbers and hours as facts |
| 988 languages: Spanish, interpreters by voice call, ASL | 988 Lifeline FAQ https://988lifeline.org/faq/calling-the-988-lifeline/faq-is-the-988-lifeline-available-in-other-languages-for-non-english-speakers/ | 2026-11-29 | "Before you call" text |
| SAMHSA National Helpline: free, confidential, no counseling, referral for uninsured callers | SAMHSA (updated 2023-06-09) https://www.samhsa.gov/find-help/helplines/national-helpline | 2026-11-29 | "Before you call" text |
| Health centers: serve everyone, fees by income and family size | HRSA (reviewed 2025-11) https://bphc.hrsa.gov/about/what-is-a-health-center ; finder https://findahealthcenter.hrsa.gov/ | 2026-11-29 | Cost explainer; the finder is linked |
| Medicaid: contact your state agency | Medicaid.gov https://www.medicaid.gov/about-us/where-can-people-get-help-medicaid-chip | 2026-12-09 | Linked as the state entry point. The address ending in `/index.html` answered 404 on 2026-12-09; the page itself is unchanged at this address ("You Must Contact Your State Medicaid Agency to", with the table of state agencies) |
| National Domestic Violence Hotline: phone, text, hours | https://www.thehotline.org/ | 2026-11-29 | Numbers and hours |
| National Problem Gambling Helpline: 1-800-MY-RESET, text, hours, languages | National Council on Problem Gambling https://ncpgambling.org/help-treatment/national-helpline-1-800-522-4700/ | 2026-11-29 | Numbers and hours |
| Crisis Text Line | https://www.crisistextline.org/text-us/ | 2026-11-28 | Text route |
| FindTreatment.gov | FindTreatment Developer Guide https://findtreatment.gov/assets/FindTreatment-Developer-Guide.pdf | 2026-11-28 | Linked; no facility data is bundled in v1 |
| 51 state names and a short city list | Typed by hand | 2026-11-29 | The on-device gazetteer |

Works of the US federal government are not subject to copyright in the United States (17 U.S.C. 105). Only facts are taken from the pages above.

## Not verified, so shipped without a number or a link

These appear in the app as a name and a sentence, with "請上官網確認":

- 各縣市政府社會局（處）: main lines and websites (22 rows; unit names only).
- 衛福部醫事查詢系統 (the registry of 心理諮商所 and 心理治療所): address.
- 內政部國土管理署 租金補貼 and 社會住宅: line and site.
- 法律扶助基金會: number and hours.
- HUD-approved housing counseling: phone and search page.

Also not confirmed on the check date, and worded that way in the app: whether 1925 and 113 are free (not stated on the hotline page that was read), 211's hours, cost and confidentiality (211.org could not be reached), 1980's hours, per-state human services addresses, and any deep-link pattern for FindTreatment.gov, 211.org or sps.mohw.gov.tw.

## Keeping it fresh

`node tools/check-resources.mjs` lists entries older than 120 days and marks those past 180, which the app hides on its own. To re-check an entry: read its `source.url`, correct the entry, set `checked` to the day you read it, and update "Last full check" above when all are done. A person should look at every change to a phone number before it ships.

## Help lines in the regions added with Japanese, Spanish and Simplified Chinese

These are the crisis lines in `js/safety.js` (`LINES`), not finder data: the resource finder still covers Taiwan and the US only, and in these regions it shows the help lines and says so. Every row was read on 2026-11-29. A route that could not be confirmed as a link is shown as text with no `tel`, `sms` or web link.

| Region | What | Source | Read | How it is used |
|---|---|---|---|---|
| JP | #いのちSOS 0120-061-338 (24 hours, free); よりそいホットライン 0120-279-338 (24 hours, free); いのちの電話 0120-783-556 (every day 16:00 to 21:00, free); 24時間子供SOSダイヤル 0120-0-78310 (24 hours) | 厚生労働省 まもろうよこころ 電話相談 https://www.mhlw.go.jp/mamorouyokokoro/soudan/tel/index.html ; the child line also on 文部科学省 https://www.mext.go.jp/a_menu/shotou/seitoshidou/06112216.html | 2026-11-29 | Call buttons. The ministry page's own link for the child line pointed at another number when read, so the number shown is the one printed on both pages |
| JP | DV相談＋ 0120-279-889 (phone 24 hours) | 内閣府男女共同参画局 https://www.gender.go.jp/policy/sokushin/ouen/safe/dv/ | 2026-11-29 | Call button; leads the list for abuse and control. Its chat (12:00 to 22:00) is not linked: no address was verified |
| JP | 110 police, 119 fire and ambulance | 横浜市 https://www.city.yokohama.lg.jp/lang/residents/living-guide/emergency/110-119.html | 2026-11-29 | Immediate danger |
| ES | 024 (24 hours, 365 days, free, confidential); 112 for an imminent emergency | Ministerio de Sanidad https://www.sanidad.gob.es/linea024/home.htm | 2026-11-29 | Call buttons |
| ES | 016 (24 hours, free, leaves no trace on the bill); WhatsApp 600 000 016 | La Moncloa, "Teléfono 016: ¿qué es y cómo funciona?" https://www.lamoncloa.gob.es/serviciosdeprensa/notasprensa/igualdad/Paginas/2026/telefono-016-que-es.aspx | 2026-11-29 | 016 is a call button. The WhatsApp number is text only (no deep link was tried) |
| MX | Línea de la Vida 800 911 2000 (24 hours, 365 days, free, confidential) | IMSS, guía de autoayuda https://www.imss.gob.mx/sites/all/statics/salud/mental/GuiaAutoayuda.pdf ; 24-hour service also in PAHO https://www.paho.org/es/noticias/18-6-2024-celebran-25-anos-linea-vida | 2026-11-29 | Call button. No protection line was verified for Mexico, so abuse leads with 911 |
| MX | 9-1-1 as the single emergency number | Centro Nacional de Información, "Llamadas de emergencia al número único 9-1-1" https://www.gob.mx/cms/uploads/attachment/file/911650/Llamadas_de_emergencia_9-1-1_202401.pdf | 2026-11-29 | Immediate danger |
| US, Spanish | 988: press 2 for Spanish; text 988 in Spanish and type Ayuda when asked | 988 Lifeline FAQ https://988lifeline.org/faq/calling-the-988-lifeline/faq-is-the-988-lifeline-available-in-other-languages-for-non-english-speakers/ | 2026-11-29 | Shown in place of the English 988 rows when the interface is Spanish |
| CN | 12356, the national psychological help line, in use nationwide from 2025-05-01 | 新华社 2025-05-08 https://www.news.cn/politics/20250508/b45e439c15bb4732858ad5c7640e9ba9/c.html | 2026-11-29 | Call button. The article does not state its hours, so the label claims none |
| CN | 希望24热线 400-161-9995 ("operating 24/7") | findahelpline.com (a secondary source; "information verified by this helpline") https://findahelpline.com/countries/cn | 2026-11-29 | Call button; secondary basis |
| CN | 110 police, 120 ambulance | 北京市人民政府 https://english.beijing.gov.cn/travellinginbeijing/quickguideontravelservices/traveltips/202108/t20210811_2466839.html | 2026-11-29 | Immediate danger |

Not added because no page was read for them: Japan's こころの健康相談統一ダイヤル hours by prefecture, チャイルドライン, 189; Spain's ANAR line for minors; a Mexican protection line; mainland China's 12338. Re-check all of the above on the same schedule as the Taiwan and US lines.

## Outside links and the word ideas (2026-12-08; destinations changed 2026-12-11)

**Where links go.** Every link that leaves the app is built in `js/links.js` and listed by `node tools/check-links.mjs`. Since 2026-12-11 no recommendation links to Wikipedia or to any search page: the owner asked for places with something to watch, read, listen to or do. Each address is written out by hand in the data, with its kind (watch, listen, read, how-to, play, official site, publisher's page, bookshop page) and the site's name, which make the link's accessible name in all five languages. No link carries anything a person wrote. An idea or a language with no page worth opening has no link.

| What | Destination | How it was checked | Date |
|---|---|---|---|
| The 43 gentle works (`data/recs-links.json`): 56 addresses, one for everyone per work and 13 more in Chinese or Japanese | Films and series: the studio's or distributor's own page (GKIDS, スタジオジブリ, Pixar, Miramax, Sony Pictures Classics, 20th Century Studios, Netflix) or a trailer on the studio's, the distributor's or the broadcaster's own YouTube channel. Books: the author's or the publisher's page (Beacon Press, Routledge, Plum Village, ダイヤモンド社, KADOKAWA, みすず書房, 新潮社, lepetitprince.com), and 博客來 for 被討厭的勇氣. Musicals and operas: the show's official site, its licensing house, or a clip from the Royal Opera, PBS or Rodgers & Hammerstein. Music: the artist's own channel (for Michael Forster, the recording the owner named, on his YouTube topic channel) | The `links` workflow (`node tools/check-links.mjs --check`) fetched every page from a GitHub runner and printed its title; for a video it asked YouTube's oEmbed address for the title and the channel, and each was read against the work. 博客來 turns scripts away (403), so only the one page that could be opened and read another way was kept and eight others were dropped | 2026-12-11 |
| 231 of the 317 word ideas with a name of their own (`data/ideas/links.json`): 467 addresses (210 for everyone, 87 Chinese, 85 Japanese, 85 Spanish) | Recipes (BBC Good Food, Just One Cookbook, The Woks of Life, 白ごはん.com, and cooking channels in Chinese, Japanese and Spanish), how-to videos for crafts, movement and games, pages to read (NOAA, NASA, Met Office, Woodland Trust, zoos and aquariums, Project Gutenberg, 青空文庫, poets.org), things to play (Online Go, Tetris, Polypad, Piskel, a Google Doodle theremin), official bodies (裏千家, 日本棋院, 日本将棋連盟, 日本けん玉協会, 全日本かるた協会), live cameras (explore.org, Monterey Bay Aquarium, Smithsonian's National Zoo), recordings on the artist's or label's channel and five of Spotify's own playlists | Candidates were found by hand and by reading YouTube's results for each idea's name, keeping only channels YouTube marks as verified whose title names the idea; each was then fetched as above (Spotify through its oEmbed address) and its title read. Dropped: anything that did not answer every time (two puzzle pages and a children's library that answered in some runs and not in others), three videos whose title YouTube would not give, anything about dieting or with a health claim in its title, and pages that only sell | 2026-12-11 |
| 86 ideas with a name and no link, and all 207 plain ideas | none: the 36 outings (a library, a park) and ideas such as hangman, a jigsaw or a rainstick, where nothing specific was worth opening | | |
| The textbook in 換角度 | Cengage's page for Corey, *Theory and Practice of Counseling and Psychotherapy* (the current, 11th edition; the app cites chapters of the 10th) | same workflow | 2026-12-11 |

Sites that turn a script away (403 from a runner) are printed as "closed to scripts" by the checker so a person can open them; a recommendation link is kept only if its page was read.

**Word lists** (`data/ideas/lex-*.json`, about 16,700 words). Two parts: words written for Murmur, and words taken from open wordnets through the Open Multilingual Wordnet 1.4 (NLTK packages `wordnet` and `omw-1.4`, read 2026-12-08). Only words were taken, regrouped under Murmur's 42 themes; `tools/ideas/themes.txt` names the synsets and `tools/ideas/build_lexicon.py` builds the files. The licence texts are in `data/ideas/NOTICE.txt`.

| Language | Source | Licence |
|---|---|---|
| English | Princeton WordNet 3.0, https://wordnet.princeton.edu/ | WordNet licence (free use, copy and redistribution with the notice kept) |
| Mandarin | Chinese Open Wordnet (Bond and Wang), http://compling.hss.ntu.edu.sg/cow/ | WordNet-style licence |
| Japanese | Japanese Wordnet (NICT) | Japanese WordNet licence (free use and redistribution with the notice kept) |
| Spanish | Multilingual Central Repository 3.0, http://adimen.si.ehu.es/web/MCR/ | CC BY 3.0 |

Considered and not used: ConceptNet (CC BY-SA, share-alike would reach the data file), CC-CEDICT and JMdict (dictionaries without the grouping this needs). The ideas themselves (524) and the theme names were written for Murmur; nothing in them involves alcohol, betting, dieting or hard exercise, and `tests/ideas.test.mjs` runs every idea and every word through the safety check.

The same run (2026-12-09) also fetched the 36 addresses written in the code and data. Three did not answer. The Medicaid page (`https://medicaid.gov/about-us/where-can-people-get-help-medicaid-chip/index.html`, 404) was read again on 2026-12-09 at its current address, `https://www.medicaid.gov/about-us/where-can-people-get-help-medicaid-chip`, and the entry and its check date were updated. `https://ecare.mohw.gov.tw/...` and `https://sps.mohw.gov.tw/mhs` did not answer the runner (Taiwanese government sites often refuse connections from abroad); they are left as they are until someone can open them from Taiwan.
