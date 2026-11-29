# Murmur 資源 section: data sources and design research

Research date: 2026-11-28. Nothing in the repo was changed.

## How to read this

Each claim is marked one of three ways.

- VERIFIED: read today on the source's own page (or a named secondary page).
- SECONDARY: read today on a third-party page, not on the source itself.
- NOT VERIFIED: could not be checked today. Reasons are given.

Two limits applied to the whole session.

1. The research sandbox blocks direct HTTP to these hosts (data.gov.tw, findtreatment.gov, data.hrsa.gov, www2.census.gov all returned 403 from the agent proxy). So NO CORS header was observed for any endpoint. Every CORS statement below is NOT VERIFIED. The build should not depend on CORS anyway (see section 3).
2. Several pages could not be fetched (listed in section 8). Row counts were mostly not on the pages that could be read, so the size numbers in section 6 are estimates.

---

## 1. Taiwan sources

### 1.1 Licence that covers data.gov.tw datasets

政府資料開放授權條款 第1版 (Open Government Data License, Taiwan, v1.0; SPDX id OGDL-Taiwan-1.0). VERIFIED on the SPDX copy of the text:

- Perpetual, worldwide, non-exclusive, irrevocable, royalty-free licence to reproduce, distribute, publicly transmit, compile and adapt, for any purpose including commercial, with sublicensing.
- Attribution is mandatory and has a set form (providing agency, year, dataset name and version, link to the licence). Without it the grant is void from the start.
- Section 4.2 says the licence is compatible with CC BY 4.0.
- No patent or trademark rights.

Conclusion: datasets carrying this licence can be committed to a public GitHub repo and bundled into the app, provided an attribution block is shipped (for example docs/data-sources.md plus a visible "資料來源" line in the 資源 screen). The data.gov.tw licence page itself (data.gov.tw/license) was blocked today; the SPDX text is the same licence.

### 1.2 健保署 特約醫事機構 (NHI contracted institutions)

VERIFIED on data.gov.tw English dataset pages:

| Dataset | id | Fields | Update | Licence |
|---|---|---|---|---|
| 健保特約醫事機構-診所 | 39283 | 醫事機構代碼, 名稱, 種類, 電話, 地址, 分區業務組, 特約類別, 服務項目, 診療科別, 終止合約或歇業日期, 固定看診時段, 備註, 縣市別代碼, 合約起日 | daily | OGDL v1.0, free |
| 醫學中心 / 區域醫院 / 地區醫院 / 藥局 | 39280, 39281, 39282, 39284 | same family (only titles confirmed today) | not read | not read |
| 健保特約醫事機構名冊 (all types in one list) | 168341 | 業務組別, 醫事機構代碼, 名稱, 地址, 區碼, 電話, 特約類別, 型態別, 醫事機構種類, 終止合約或歇業日期, 開業狀況, 原始合約起日 | daily | OGDL v1.0 |
| 醫事機構服務項目明細 | 168342 | 醫事機構代碼, 服務項目代碼 | daily | OGDL v1.0 |
| 特約機構固定服務時段 | 39291 | 代碼, 名稱, 診療科別, 特約類別, 看診星期, 備註, 開業狀況 | daily | OGDL v1.0 |

- Access is listed as API ("System programming interface") with an OpenAPI file at data.nhi.gov.tw/openapi.json or info.nhi.gov.tw/IODE0000/openapi.json, resource ids such as A21030000I-D21004-009 (clinics), A21030000I-D2100G (full list), A21030000I-D21006 (hours).
- NOT VERIFIED: whether the API needs a key, its paging parameters, rate limits, and CORS. The authorisation and developer pages (info.nhi.gov.tw/IODE0000/IODE0000S06, data.nhi.gov.tw) were blocked today. The update script should be written against the OpenAPI file and tested from a normal machine.
- NOT VERIFIED: that the data carries coordinates. The field lists above contain none. Plan for district-level placement from the address (section 4).
- What it gives the app: every NHI psychiatric clinic and every hospital with 精神科, filtered by 診療科別, with 健保 status for free, a closure date field for pruning, and opening hours from 39291.
- What it does not give: 心理諮商所 and 心理治療所. Most are self-pay and not NHI-contracted, so they are mostly absent.

### 1.3 心理諮商所 / 心理治療所 registry

- The authoritative registry is 衛福部醫事查詢系統 (ma.mohw.gov.tw). NOT VERIFIED today: no open-data export was found, and the site was not reachable through search results. Treat it as website only, link out.
- No national data.gov.tw dataset for 心理諮商所 was found. What exists is a patchwork of county datasets (SECONDARY, titles only): 新北市心理衛生服務網絡資源 (123525), 彰化縣心理諮商所名冊 (30499), 宜蘭縣心理資源 (42280, 111412), 嘉義市心理諮商服務中心 (63289), 臺中市心理衛生相關資源 (83937, 90327). Coverage, freshness and fields differ by county. Not a basis for a national list.
- Better national substitute: 青壯世代心理健康支持方案 (ages 15 to 45, 3 free sessions, also for foreigners with an NHI card; launched 2024-08-01, continuing in 2026). VERIFIED on mohw.gov.tw: 616 participating institutions at end of October 2025; the locator with remaining openings and a map is at sps.mohw.gov.tw/mhs. NOT VERIFIED: whether that site offers a downloadable list or an API, and its terms. Recommendation: link out (the remaining-openings count is live data the app cannot bundle), and show the programme as a card with the eligibility rule.

### 1.4 社區心理衛生中心

- VERIFIED on mohw.gov.tw/SS/cp-4621-69670-204.html: 心理健康司 publishes 全國社區心理衛生中心通訊錄 as an .ods file, "22縣市77處", version dated 2026-10-30.
- Licence: the page is a ministry web page, not a data.gov.tw dataset. NOT VERIFIED whether the mohw.gov.tw site-wide 政府網站資料開放宣告 covers it (most Taiwan government sites carry such a declaration that points to the same OGDL; I did not read mohw's today). Addresses and phone numbers of public offices are facts, so the practical risk is low, but confirm the declaration before bundling and attribute to 衛生福利部心理健康司.
- County versions exist on data.gov.tw. VERIFIED for one: 新竹縣社區心理衛生中心 (130285), fields 辦理單位, 電話, 專線, 傳真, Email, 地址, 網址, 備註, OGDL v1.0, irregular updates, last updated 2026-03-01.
- 77 rows. Small enough to bundle and hand-check. This is the best "first door" for someone in Taiwan who does not know where to start: free or low-cost counselling sessions and referral.

### 1.5 精神復健機構, 精神護理之家, residential care

- VERIFIED on a mohw.gov.tw file: 115年度精神復健機構評鑑合格名單, 94 institutions (37 日間型 社區復健中心, 57 住宿型 康復之家), fields 機構代碼, 名稱, 縣市, 類型. No address or phone in that file. It is one year's accreditation batch, not the full national list.
- County datasets on data.gov.tw (SECONDARY, titles only): 新北 (123432), 新竹縣 (109287), 新竹市 (92425), 桃園 (142700), 臺南 (87486), 高雄 (86403, 86404), 花蓮 精神護理機構 (148137).
- NOT VERIFIED: a single national list with addresses for 精神復健機構 and 精神護理之家, and national lists of 兒少安置機構 and 身心障礙福利機構 (社家署 publishes these; not reached today).
- Recommendation: do not list 兒少安置機構 at all. Placement is decided by the 社會局 or a court, not by a member of the public walking in, and some addresses are deliberately not public. For 康復之家 and 社區復健中心, admission needs a psychiatric referral, so show a short explainer card ("these are reached through your psychiatrist or the 社區心理衛生中心") and link to the county list, rather than ranking them as walk-in options.

### 1.6 家庭暴力暨性侵害防治中心 and 社會福利服務中心

- VERIFIED on mohw.gov.tw/SS/np-4620-204.html: a table of the 22 county 家防中心 websites plus 保護服務司. Several links are plain http and look old (some county sites have since moved). Use it as a starting list and re-check each URL; do not ship those links untested.
- VERIFIED on mohw.gov.tw/SS/lp-4528-204.html: 社會福利服務中心通訊錄, one HTML page per county, 22 pages. All dated 2019-06-27. Seven years old, so treat as stale. NOT VERIFIED: number of centres, fields. County 社會局 sites are the fresher source.
- Recommendation: bundle one hand-curated row per county (22 rows): 社會局 main line and website, 家防中心 line and website, and the county 社區心理衛生中心 rows from 1.4. Link out for the per-district 社福中心 list. For anything protective, 113 is the entry point and handles routing.
- Also VERIFIED on the same site menu: 毒品危害防制中心 and 精神障礙者協作模式服務據點 lists exist under 服務據點.

### 1.7 Taiwan help lines

VERIFIED today:

| Line | Number | Hours | Source |
|---|---|---|---|
| 安心專線 | 1925 | 24 hours, daily | mohw.gov.tw hotline page |
| 保護專線 | 113 | 24 hours, daily | mohw.gov.tw hotline page |
| 福利諮詢專線 | 1957 | 08:00 to 22:00 daily | mohw.gov.tw hotline page |
| 男性關懷專線 | 0800-013-999 | 07:00 to 23:00 daily | mohw.gov.tw hotline page |
| 毒品危害防制中心諮詢專線 | 0800-770-885 | 24 hours | mohw.gov.tw hotline page |
| 長照專線 | 1966 | Mon to Fri 08:30 to 12:00, 13:30 to 17:30 | mohw.gov.tw hotline page |
| 家庭照顧者關懷專線 | 0800-507-272 | Mon to Fri 09:00 to 18:00 | mohw.gov.tw hotline page |
| 全國未成年懷孕諮詢專線 | 0800-257-085 | Mon to Fri 09:00 to 18:00 | mohw.gov.tw hotline page |
| 生命線 | 1995 | 24 hours | SECONDARY (Academia Sinica counselling page) |
| 張老師 | 1980 | Mon to Sat 09:00 to 12:00, 14:00 to 17:00, 18:00 to 21:30; Sun 09:00 to 12:00, 14:00 to 17:00 | SECONDARY (same page) |

- 113 also takes SMS and has online consultation, and the secondary page lists Chinese, English, Vietnamese, Indonesian, Thai and Japanese. Useful for the language filter.
- The existing js/safety.js lines match these. 1957 and 0800-013-999 are the two worth adding to the wider 資源 list (not the crisis screen).
- 1980 hours should be re-checked against 張老師基金會's own site before printing them; the app currently says only "非 24 小時", which is the safer wording.

### 1.8 Taiwan place lookup

- 鄉鎮市區界線 (TWD97 經緯度), data.gov.tw 7441, VERIFIED: OGDL v1.0, irregular updates, last updated 2026-03-01, fields include TOWNID and COUNTYNAME. Publisher is 內政部國土測繪中心 (agency name not shown on the page I read; contact phone is a Taichung number, consistent with NLSC). Format not shown; it is normally a shapefile. NOT VERIFIED today.
- 368 鄉鎮市區 in 22 counties. Compute one centroid per district at build time (tools script, shapefile in, 368 rows out). Ship name, county, 3-digit postal code and centroid. About 20 KB.
- 3-digit postal codes map one to one (nearly) onto districts; 中華郵政 publishes the table. NOT VERIFIED today, licence not checked. The codes themselves are facts; typing them from the public list into the build script is low risk.
- Do not geocode street addresses. TGOS needs a key, and any online geocoder would send addresses or the typed place off the device. Place each facility at its district centroid by parsing 縣市 + 鄉鎮市區 from the address string. Distance then means "same district", "neighbouring district", "same county", which is honest at this precision.

---

## 2. United States sources

### 2.1 SAMHSA FindTreatment.gov

- API. VERIFIED from the official FindTreatment Developer Guide PDF: `https://findtreatment.gov/locator/exportsAsJson/v2` returns JSON. Parameters: sAddr (documented as "lng,lat"; other published examples use lat,lng order, so test), limitType (0 state, 1 county, 2 distance), limitValue (state id, county id, or metres), sType (sa, mh, both), sCodes (service codes, all must match), pageSize (default 30, max 2000), page, sort.
- NOT VERIFIED: API key (the guide does not mention one; a third-party catalogue describes it as "public, no auth"), rate limits, terms of use, CORS. The guide lists FindTreatment@samhsa.hhs.gov and 1-833-888-1553 for questions.
- Size. SECONDARY: a third-party index reports 24,863 facilities (mental health plus substance use). Fields there: address and geocode, phones, website, type of care, setting (outpatient, inpatient, residential), ownership, payment accepted, special populations, treatment approaches. The official service-code list also has language and age-group codes (the 2025 Directory page VERIFIES codes for services for non-English-speaking and hearing-impaired clients).
- National Directories. VERIFIED on samhsa.gov: the 2025 National Directory of Mental Health Treatment Facilities and the 2025 National Directory of Drug and Alcohol Use Treatment Facilities are published as PDF and Excel, built from the 2024 N-SUMHSS survey, with a code key in a separate Excel tab. The directory page states that services may change and users should verify with the facility. The MH directory page is dated 2026-03-06. Facility counts are not on the pages.
- Freshness. SECONDARY (KFF Health News, 2022-05-09): SAMHSA says it applies corrections weekly and refreshes from the annual survey; clinicians reported disconnected numbers, facilities not taking new patients, and minimal vetting (survey response plus state licence). This supports strong "call to confirm" wording.
- Licence. NOT VERIFIED on a SAMHSA page (the website-policy and data-FAQ pages I could read do not state it). Background: works of the US federal government are not subject to copyright in the US (17 U.S.C. 105), and the FindTreatment.gov site code is VERIFIED as public domain / CC0 on GitHub (CBHSQ/findtreatment). The facility data is survey responses compiled by a federal agency, and SAMHSA publishes it as Excel for reuse. I judge bundling to be acceptable with attribution and a no-endorsement line, but the plain statement was not found today. Do not use the SAMHSA or HHS logo.
- Recommendation: bundle. Build from the API (sType=mh and both, paged by state) or from the Directory Excel. Keep only mental-health-relevant facilities for the first version.

### 2.2 HRSA health centers (FQHCs and look-alikes)

- VERIFIED on data.hrsa.gov FAQ: downloads in XLSX, CSV and other formats; web services and GIS developer tools exist; the public finder is findahealthcenter.hrsa.gov (search by address, city or ZIP).
- SECONDARY (Data Rescue Project archive record): the "Health Center Service Delivery and Look-Alike Sites" set is about 13 MB as CSV/XLSX/PDF, sourced from data.hrsa.gov/data/download.
- NOT VERIFIED: refresh frequency (HRSA has long described the sites file as refreshed daily; not seen today), column list (it has carried site latitude and longitude; not seen today), site count, licence statement. As a federal work the same public-domain reasoning as 2.1 applies.
- Limit: the site file says where a health center is, not whether that site offers behavioural health. Most FQHCs do (sliding fee scale is a programme requirement), so present these as "low-cost clinic, sliding scale, ask about counseling" and never as a guaranteed mental health service.
- Recommendation: bundle, state shards, compact fields.

### 2.3 988, Crisis Text Line, and other national lines

VERIFIED on cdc.gov (mental health "caring" page) today:

| Line | Phone | Text or chat | Hours |
|---|---|---|---|
| 988 Suicide & Crisis Lifeline | 988 | text 988; chat 988lifeline.org | 24/7 |
| Veterans Crisis Line | 988 then 1 | text 838255 | not stated |
| SAMHSA National Helpline | 1-800-662-4357 | text ZIP to 435748 | not stated on page |
| Disaster Distress Helpline | 1-800-985-5990 | text same number | 24/7 |
| NAMI HelpLine | 1-800-950-6264 | not stated on page | Mon to Fri 10:00 to 22:00 ET |
| National Domestic Violence Hotline | 1-800-799-7233 | text START to 88788; chat | not stated on page |
| National Sexual Assault Hotline (RAINN) | 1-800-656-4673 | chat | 24/7 |
| Childhelp National Child Abuse Hotline | 1-800-422-4453 | text same number | 24/7 |
| National Human Trafficking Hotline | 1-888-373-7888 | | 24/7 |
| National Maternal Mental Health Hotline | 1-833-852-6262 | call or text | not stated |
| Eldercare Locator | 1-800-677-1116 | | not stated |
| 211 | 211 | 211.org | not stated |

- NOT VERIFIED today: Crisis Text Line (text HOME to 741741) and NAMI text line (62640). Both are widely published; check crisistextline.org and nami.org/help before adding. The app's HELP_LINE regex already knows 741741.
- Note for the "text ZIP to 435748" line: that sends the person's ZIP to SAMHSA by SMS. Say so if it is shown.

### 2.4 211

- VERIFIED on register.211.org: the 211 National Data Platform has a developer portal (apiportal.211.org) with a limited Trial product; wider access needs an API request form and a product created by United Way Worldwide. The platform agreement says local 211s keep ownership of their data; platform IP may not be distributed or sublicensed; third-party access is at each 211's direction under terms at least as strict; uses must support the United Way / 211 mission; UWW takes 5% of third-party licence fees. Update frequency is set by each local 211 (daily to monthly).
- Conclusion: no redistribution, a subscription key is required, and a key cannot be kept secret in a static client. Avoid the API. Link out to 211.org and show the number 211. NOT VERIFIED: whether 211.org accepts a ZIP in the URL for deep links.

### 2.5 State and county DSS / DHS offices

- No national government dataset of county social services offices was found.
- Closest: "A dataset of geocoded Medicaid office locations in the United States" (Data in Brief, April 2024; Harvard Dataverse doi 10.7910/DVN/AVRHMI). VERIFIED via DOAJ and the Center for Data Innovation write-up: 3,026 offices across 50 states and DC, with name, address, latitude and longitude. NOT VERIFIED: licence (Dataverse default is CC0 but the record was not read), and it is a 2023 snapshot with no refresh. In most states the Medicaid eligibility office is the county DSS / DHS office, so it is a workable proxy.
- A data.gov entry "SNAP State Directory of Resources" exists (SECONDARY, title only): state-level contacts, not county offices.
- Recommendation: bundle one hand-curated row per state (51 rows): the human services agency name, its "find my local office" page, the state child-abuse reporting line and the adult protective services line. Link out for county offices. Consider the Medicaid offices dataset later, only after reading its licence, and label it "as of 2023".
- NOT VERIFIED: a current list of state child-abuse reporting numbers (Child Welfare Information Gateway keeps one). Childhelp routes callers to the right state line, so it covers the gap.

### 2.6 Census Gazetteer (place lookup)

- VERIFIED on census.gov: 2026 Gazetteer files for ZCTAs (1.0 MB zipped), counties (under 1 MB), places (1.2 MB), county subdivisions (1.4 MB). Pipe-delimited text with identifier codes, names, area, and a representative latitude and longitude. URL pattern `https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2026_Gazetteer/2026_Gaz_zcta_national.zip`. Island Areas are not included.
- Licence: no statement on the page. Census Bureau products are federal works and are public domain; NOT VERIFIED on a Census page today.
- Caveat to show nowhere but to handle in code: ZCTAs are not ZIP codes. PO-box-only and some new ZIPs have no ZCTA. Fallback: ask for city or county when a ZIP is not found.

### 2.7 Psychology Today

VERIFIED on the directory Terms of Use (docs.psychologytoday.com): no scraping or crawling by manual or automated means; no systematic retrieval to compile a collection or directory; no incorporating any part of the directory content into a third-party product or service; viewing is for personal, non-commercial use; the marks may not be used without written permission. Conclusion: never bundle, never fetch. A plain text link out is the most that is defensible, and the name should appear only as link text, not as a logo.

### 2.8 Other candidates considered

- NPPES NPI Registry (individual clinicians): NOT VERIFIED today. Public federal data, but it lists practice addresses of individuals, has no availability, cost or specialty quality signal, and is very large. Not recommended.
- findahelpline.com: already used by the app for the "other" region. Keep as a link out.
- OpenStreetMap / Nominatim for geocoding: would send the typed place to a third party. Not recommended.

---

## 3. Recommendation (a): bundle, link out, avoid

### Bundle as static JSON (built by scripts in tools/, never fetched from the source at run time)

Taiwan
- Help lines (hand-curated, section 1.7).
- 社區心理衛生中心, 77 rows (mohw ODS).
- NHI psychiatric clinics and hospitals with 精神科, with hours (NHI open data 39283, 39280 to 39282 or 168341, plus 39291).
- One row per county: 社會局, 家防中心, links to the county's 社福中心 and 精神復健機構 lists (22 rows, hand-curated).
- 368 district centroids and postal codes.

United States
- Help lines (hand-curated, section 2.3).
- SAMHSA mental health facilities (FindTreatment API or Directory Excel).
- HRSA health center sites.
- One row per state: human services agency, local-office finder link, child and adult protective lines (51 rows, hand-curated).
- ZCTA, place and county centroids.

Why build-time only: it removes the CORS question, removes the API-key question for NHI, keeps the app working offline, and means the person's typed place never leaves the device.

### Link out only (and say what the link shares)

- 青壯世代心理健康支持方案 locator (sps.mohw.gov.tw/mhs): live openings.
- 衛福部醫事查詢系統 for 心理諮商所 / 心理治療所.
- County 社會局 / 社福中心 pages, 關懷e起來 online reporting.
- FindTreatment.gov, findahealthcenter.hrsa.gov, 211.org, 988lifeline.org, state "find my office" pages.
- Psychology Today (text link only).

Rule for link-outs: open the site's home or search page with nothing filled in by default. If a "search near 板橋區" deep link is offered, put the line "開啟後，你輸入的地點會傳給這個網站" / "Opening this sends the place you typed to that site" directly above the button and make it a separate, second button. Use `rel="noopener noreferrer"` and `referrerpolicy="no-referrer"`.

### Avoid

- Psychology Today content (terms forbid it).
- 211 National Data Platform API (owned by local 211s, key required, no redistribution).
- Any run-time geocoder or map tile service.
- 兒少安置機構 addresses.
- Scraped copies of SAMHSA or HRSA data from third-party resellers (Apify actors and similar); go to the federal source.

### Update script and "data as of"

- `tools/build-resources.mjs` with one module per source (`tools/resources/tw-nhi.mjs`, `tw-cmhc.mjs`, `tw-places.mjs`, `us-samhsa.mjs`, `us-hrsa.mjs`, `us-places.mjs`). Each writes shards plus an entry in `data/resources/manifest.json`: source name, URL, licence, attribution string, `fetchedAt`, `sourceUpdatedAt` if the source gives one, row count, and a SHA-256 per shard.
- Hand-curated files (`lines.json`, `tw/counties.json`, `us/states.json`) carry a `checkedAt` date per row and a `checkedBy` note.
- Run by a scheduled GitHub Action that opens a pull request with the diff (rows added, removed, phone changed) rather than committing directly, so a person looks at changes to phone numbers before they ship. Monthly is enough for facilities; the NHI closure field makes daily runs possible but not needed.
- The script should fail loudly if a source returns fewer than, say, 80% of the previous row count, so a broken download never empties a shard.
- The 資源 screen shows "資料日期：2026-11-28" / "Data as of 2026-11-28" per source, taken from the manifest.

---

## 4. Recommendation (b): explainable on-device ranking

### Input

- Region (TW / US) from the existing `getRegion`.
- Place: free text. TW: match against county and district names (accept 台/臺, with or without 市/區/鄉/鎮, and 3-digit postal code). US: 5-digit ZIP first, then "City, ST", then "County, ST". Show the matched place back ("以 新北市板橋區 為中心") with a way to correct it. If nothing matches, fall back to county or state level and say so. The typed text is kept in memory only; saving it is an explicit opt-in toggle stored in localStorage.
- Need (one tap, optional): 想找人談 / talk to someone; 看醫生或用藥 / doctor or medication; 不知道從哪裡開始 / not sure where to start; 家裡或關係裡不安全 / not safe at home; 生活或經濟上的幫忙 / practical or money help; 幫家人或孩子找 / for a family member or child.
- Optional filters: cost (健保 or free / Medicaid, sliding scale, free), language, age group (under 18, 18 and over), "open now".
- Nine-grid area, if the person came from an entry that has one (js/questions.js AREAS: work, people, family, love, body, money, self, small, unsure).

### Record shape (after build)

`{ id, kind, name, addr, tel, url, place (district id or lat/lon), cost[], lang[], ages[], hours, src, asOf }` where `kind` is one of: line, cmhc, counseling, psych_clinic, hospital, health_center, social_services, protective, residential_info, program.

### Steps

1. Pinned block, not scored. Crisis lines for the region always render first, from the same source as `resourcesFor` in js/safety.js so there is one list. If `checkRisk` matched in the session, or the need is "not safe at home", 113 / the DV hotline and 110 / 911 go to the top of that block. Nothing in the filters can hide this block.
2. Candidate set. Load the shard for the matched county or state, plus neighbours if fewer than about 10 candidates of the wanted kinds are within range. Drop rows with a closure date in the past.
3. Hard filters only where the person set one explicitly (age, language). If a filter empties the list, relax it and say "沒有符合全部條件的，以下放寬了語言條件".
4. Score, every term visible in code and small enough to read:

   - distance: 40 points at 0 km falling linearly to 0 at the range limit (TW 15 km urban, 40 km rural counties; US 25 miles, 60 if the county is sparse). TW uses district centroids, so the levels are effectively same district, adjacent district, same county.
   - need match: 30 points from a fixed table. Examples: talk → cmhc, counseling, program, health_center; doctor or medication → psych_clinic, hospital; not sure → cmhc (TW), health_center and 211 (US); practical help → social_services, 1957 or 211; for a child → rows tagged youth.
   - topic nudge: up to 10 points from the nine-grid area. money → social_services, 1957 / 211; family and love → cmhc, counseling, with protective lines shown one row higher in the pinned block (not as an accusation, just closer to hand); body → psych_clinic and health_center (primary care is a reasonable first stop for sleep); work → counseling, and in TW the county 勞工局 employee assistance link if curated; self, small, unsure → no nudge.
   - cost: 10 points if the row matches the stated cost need (健保特約, free public service, Medicaid accepted, sliding fee).
   - language: 5 points if it matches; age group: 5 points if it matches.
   - open now: tie-breaker only, and only when hours exist. Never hide a closed place; show "現在可能休息中".
   - Ties: nearer first, then name.

5. Diversity. Take the top result of each relevant kind first, then fill by score, so the first screen is not eight psychiatric clinics. Show 5 to 8 results, with "顯示更多".
6. The "why" line is built from the terms that fired, in fixed templates, for example: "建議原因：在你輸入的板橋區內・可以先談談、免費・資料日期 2026-10-30". US: "Why this is suggested: about 3 miles from 37203 · sliding-scale fees · offers services in Spanish". No model writes this text; it is assembled from the same numbers that ranked the row, so it cannot disagree with the ranking.
7. Unknowns are stated, not guessed: "收費：未提供，請先打電話確認".

No learning, no personalisation history, no network. The weights live in one constant object with a comment per line, and a unit test file pins the order for about 20 fixed scenarios.

---

## 5. Recommendation (c): safety and wording

These follow docs/wording-and-law.md (no service words, no health claims, the app is not a provider).

- No diagnosis, no matching to conditions. The need picker asks what kind of help the person wants, never what is wrong. Avoid "you may need", "recommended treatment", "適合你的治療". Use "附近可以詢問的地方" / "places nearby you could ask". Facility type words such as 精神科, 心理諮商所, counseling are fine as descriptions of the place, since the rule is that the app itself never offers them.
- Fixed line on the screen and on every card footer: "列出不代表推薦或背書。服務內容、費用和時間可能已經改變，去之前請先打電話確認。" / "A listing is not a recommendation or endorsement. Services, fees and hours may have changed. Call to confirm before you go."
- Say what the list is: "這份清單來自政府公開資料（衛生福利部、健保署 / SAMHSA、HRSA），不是完整名單。" Name what is missing in TW: most 心理諮商所 are not in it, with the link to the ministry's registry.
- Stale data: each card shows its source and date. If a source's `fetchedAt` is older than 6 months, show an amber note "這份資料已超過半年沒有更新"; older than 12 months, collapse facility results behind a tap and keep only help lines and link-outs prominent. Help lines carry their own `checkedAt`.
- "Report a problem" link per card that opens a prefilled GitHub issue or mailto containing only the facility id. Never include the typed place.
- Location: one sentence under the input, "地點只在這台裝置上用來排序，不會上傳。" / "Your place is used only on this device to sort the list. It is not uploaded." Make it true in code: no query string carries the place, shards are fetched by county or state code only, and prefer precaching or coarse shards so that even shard requests reveal little. Note in PRIVACY.md that GitHub Pages can see which shard file was requested (county or state level), like any static host.
- Link-outs: the notice in section 3. `tel:` and `sms:` links are fine; mention that texting or calling shares the phone number with that service.
- Abuse and coercion: when the need is "not safe at home", add a quiet line that the browser history can be seen by others who use the device, and do not save the place or need for that session even if the save toggle is on.
- Minors: for "under 18", show school counsellor (輔導室 / school counselor) as a text suggestion, 113 / Childhelp, and in TW the 15 to 45 programme. Do not state consent rules for minors; they differ by US state and were not researched.
- Protective reporting: describe 113 and Childhelp as places to ask and get help. Do not tell the person they must report or what will happen after.
- Residential care: explainer card only, as in 1.5.
- Emergency text stays as is: 110 / 119 / 911 for immediate danger.
- Add to the "Still to check" list in wording-and-law.md: Taiwan 醫療法 advertising rules as they apply to listing clinics by name (a neutral government-sourced list with no ranking claims of quality is the safest form; avoid words like 推薦 and 優質), and FTC / state rules if "recommended" wording is used in the US. Prefer 建議原因 over 推薦, "suggested" over "recommended". Not legal advice; goes on the same lawyer-review list.

---

## 6. Recommendation (d): size estimates and file layout

All counts marked ~ are estimates; the sources did not show row counts today.

| File | Rows | Raw | Gzip (approx.) |
|---|---|---|---|
| tw/lines.json, us/lines.json | 10 + 12 | 6 KB | 2 KB |
| tw/places.json (368 districts, postal codes, centroids, neighbours) | 368 | 30 KB | 10 KB |
| tw/counties.json (社會局, 家防中心, links) | 22 | 12 KB | 4 KB |
| tw/cmhc.json | 77 | 25 KB | 8 KB |
| tw/psych/{county}.json, 22 shards (clinics and hospitals with 精神科, with hours) | ~800 to 1,200 | ~400 KB total | ~110 KB |
| us/states.json | 51 | 25 KB | 8 KB |
| us/mh/{ST}.json, 51 shards (SAMHSA) | ~10,000 to 13,000 MH of 24,863 total | ~3.5 MB total at ~300 B per row | ~900 KB |
| us/hc/{ST}.json, 51 shards (HRSA sites) | ~15,000 | ~3 MB total at ~200 B per row | ~800 KB |
| us/zcta/{0..9}.json (ZIP → lat, lon, state) | ~33,800 | ~850 KB total | ~330 KB |
| us/places/{ST}.json (city and county names → centroid) | ~32,000 places + 3,200 counties | ~1.3 MB total | ~450 KB |

- Taiwan total: about 0.5 MB raw, about 135 KB over the wire. Small enough to precache whole in the service worker, which also means no per-county request is ever made.
- United States total: about 8.7 MB raw, about 2.5 MB gzip. Do not precache. A typical person loads one ZCTA shard (about 85 KB raw), one state's mh and hc shards (median state about 70 KB each; California or New York perhaps 400 KB each), and that state's places file. Runtime-cache them (cache-first, keyed by the manifest hash) after first use so they work offline later.
- Keep rows compact: short keys, coordinates to 4 decimals (about 11 m), service codes as arrays of short ids with one shared `codes.json` dictionary per region.
- The repo grows by roughly 9 MB plus history from monthly rebuilds. If that becomes a problem, publish the shards from a separate `murmur-resources-data` repo or a `data` branch and keep only the manifest here.

Layout:

```
data/resources/
  manifest.json            sources, licences, attribution, fetchedAt, counts, hashes
  codes.json               kind, cost, language, age-group dictionaries (zh, en labels)
  tw/lines.json
  tw/places.json
  tw/counties.json
  tw/cmhc.json
  tw/psych/63000.json ...  one per county code
  us/lines.json
  us/states.json
  us/zcta/0.json ... 9.json
  us/places/TN.json ...
  us/mh/TN.json ...
  us/hc/TN.json ...
js/resources/
  places.js                parse typed place → centroid (TW, US)
  rank.js                  weights, scoring, why-line templates
  load.js                  shard loading and caching
  view.js
tools/
  build-resources.mjs
  resources/tw-nhi.mjs, tw-cmhc.mjs, tw-places.mjs, us-samhsa.mjs, us-hrsa.mjs, us-places.mjs
docs/data-sources.md       attribution in the OGDL-required form, plus US source credits
tests/resources-rank.spec  fixed scenarios
```

sw.js: add the TW files and both `lines.json` to the precache list; add a runtime cache-first rule for `data/resources/us/**`. tools/bump-cache.mjs should include the manifest hash.

---

## 7. Open questions to settle before building

1. NHI open data API: key, paging, rate limit. Read info.nhi.gov.tw/IODE0000/openapi.json from a normal network.
2. mohw.gov.tw open-data declaration, to confirm the 社區心理衛生中心 file may be redistributed under OGDL.
3. SAMHSA: a written statement on reuse of FindTreatment data (email FindTreatment@samhsa.hhs.gov), whether the API is open to third parties without approval (the guide mentions an "approved user"), and the sAddr coordinate order.
4. HRSA sites file: column list, refresh schedule, and whether any column marks behavioural health services.
5. Harvard Dataverse Medicaid offices: licence.
6. Crisis Text Line and NAMI text numbers; 1980 hours from 張老師基金會.
7. Whether sps.mohw.gov.tw/mhs publishes its institution list as a file.
8. Legal review items in section 5.

## 8. Pages that could not be read today

Blocked or unreachable from the research tools, so nothing from them is used above:

- https://data.gov.tw/license
- https://data.gov.tw/dataset/130285 (Chinese page; the English page was read)
- https://data.gov.tw/en/datasets/123525 and /123432 (titles known from search results only)
- https://data.nhi.gov.tw/
- https://info.nhi.gov.tw/IODE0000/IODE0000S06
- https://cehicapacitybuilding.org/data_catalog/us/hrsa-fqhc.html
- Direct requests to findtreatment.gov, data.hrsa.gov, www2.census.gov and data.gov.tw (proxy 403), which is why CORS, live row counts and API key behaviour are unverified.

## 9. Main sources read

- OGDL Taiwan 1.0 text: https://spdx.org/licenses/OGDL-Taiwan-1.0.html
- NHI datasets: https://data.gov.tw/en/datasets/39283 , /168341 , /168342 , /39291
- Township boundaries: https://data.gov.tw/en/datasets/7441
- 社區心理衛生中心: https://mohw.gov.tw/ss/cp-4621-69670-204.html ; county example https://data.gov.tw/en/datasets/130285
- 社安網 service points: https://mohw.gov.tw/SS/np-4620-204.html , https://mohw.gov.tw/SS/lp-4528-204.html , https://mohw.gov.tw/SS/lp-4621-204.html
- 精神復健機構評鑑合格名單: https://www.mohw.gov.tw/dl-103462-1691aa01-5342-4b48-bf55-1aa6af01ce4d.html
- 青壯世代心理健康支持方案: https://mohw.gov.tw/cp-16-85046-1.html
- MOHW hotlines: https://www.mohw.gov.tw/cp-23-135-1.html ; 1995 / 1980 hours: https://counseling.sinica.edu.tw/pages/2747
- FindTreatment Developer Guide: https://findtreatment.gov/assets/FindTreatment-Developer-Guide.pdf ; site code licence: https://github.com/CBHSQ/findtreatment
- SAMHSA directories: https://www.samhsa.gov/data/data-we-collect/n-sumhss-national-substance-use-and-mental-health-services-survey/national-directories ; https://www.samhsa.gov/data/report/2025-national-directory-mental-health-treatment-facilit
- FindTreatment data quality: https://kffhealthnews.org/republish/mental-health/national-addiction-treatment-locator-has-outdated-data-and-other-critical-flaws/
- Third-party facility count: https://api.ai-analytics.org/datasets/samhsa-treatment
- HRSA: https://data.hrsa.gov/about/faq ; https://portal.datarescueproject.org/datasets/health-center-service-delivery-and-look-alike-sites/
- 211: https://register.211.org/Home/FAQs ; https://register.211.org/files/National%20211%20Data%20Platform%20Agreement.pdf
- Medicaid offices: https://doaj.org/article/98b002e335494cf9b982cf9a3b1615e3 ; https://datainnovation.org/2024/01/tracking-medicaid-offices/
- Census Gazetteer: https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.2026.html
- US hotlines: https://www.cdc.gov/mental-health/caring/
- Psychology Today directory terms: https://docs.psychologytoday.com/directory/terms/en/latest
