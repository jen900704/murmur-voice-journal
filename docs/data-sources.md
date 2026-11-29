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
| Medicaid: contact your state agency | Medicaid.gov https://medicaid.gov/about-us/where-can-people-get-help-medicaid-chip/index.html | 2026-11-29 | Linked as the state entry point |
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
