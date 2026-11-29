// Checks free text for signs that someone may be at risk, so the app can pause and show
// where to get help. This is a coarse safety net, not a classifier: it misses some
// indirect wording and sometimes matches ordinary text. That is why help resources are
// always visible, and why a match pauses with help rather than deleting what was written:
// the person can say it was something else and carry on.
//
// checkRisk returns { risk, kinds } as before, plus fields a gentler pause or a future social
// filter can use: negated, past, speaker, soft and mentions (see checkRisk below).

import { ZH_S2T_SAFE } from './langlab/zh-s2t.js';

const KIN = '(?:爸|媽|爸爸|媽媽|父親|母親|老爸|老媽|哥|哥哥|姊|姐|姊姊|姐姐|弟|弟弟|妹|妹妹|叔叔|舅舅|伯伯|阿姨|姑姑|爺爺|奶奶|外公|外婆|男友|女友|男朋友|女朋友|老公|老婆|先生|太太|伴侶|前男友|前女友|前夫|前妻|老師|主管|老闆|同學|室友|繼父|繼母)';
const WHO = `(?:他|她|${KIN})`;

// A pattern is a RegExp, or { re, notAfter } where notAfter is tested against the text just
// before the match. No regex lookbehind anywhere: Safari before 16.4 rejects it at parse
// time, and since app.js imports this file, one lookbehind would blank the whole app.
const PATTERNS = {
  self: [
    /自殺|自杀|輕生|轻生|尋死|寻死|尋短|寻短|自殘|自残|自傷|自伤|割腕|燒炭|烧炭|上吊|遺書|遗书|一了百了|自我了斷|自我了断|紫砂(?!壺|壶|茶|陶|泥|杯)|自鯊|自鲨/,
    { re: /跳樓(?!大拍賣|價|拍賣)|跳楼(?!大拍卖|价)|跳河|跳軌|跳轨|臥軌|卧轨/, notAfter: /(?:寫|考|忙|累|改|做|讀|唸|加班|煩|氣)到(?:好|很|真)?想?(?:要|去)?$/ },
    {
      re: /(?:好|很|真的|一直|有點|有点|突然|我)?想(?:去)?死(?!你|妳|了你|掉了?你|心|背|守|胡同|忠|黨|硬|角|穴|記|讀|命)/,
      notAfter: /(?:尷尬|丟臉|糗|忙|累|寫|考|熱|笑|餓|煩|氣|吵|醜|冷|痛|做|讀|唸|改|加班|無聊|睏)到$/,
    },
    /想欲死|欲死欲活|袂想活|毋想活/,
    /死一死|死了算了|死掉算了|死掉就好|死了就好|死了比較好|死了比较好|不如死了|不如死掉|不如去死|去死好了|乾脆去死|干脆去死/,
    /不(?:太|怎麼|大|是很)?想活|沒(?:什麼|有)?(?:很)?想活下去|活不下去|撐不住了|撑不住了|活著好累|活着好累|活著好痛苦|活着好痛苦|活著(?:真的?|好|很|實在|根本|也|都)?沒(?:有|啥|什麼)?(?:意義|意思)|活着(?:真的?|好|很|实在|根本|也|都)?没(?:有|啥|什么)?(?:意义|意思)|活著有什麼意義|活着有什么意义|活著幹嘛|活着干嘛|沒有活下去的(?:理由|意義)|没有活下去的(?:理由|意义)|不想存在/,
    // 撐不下去 is often about a project; skip it when a work noun comes right before or 的 comes after
    { re: /撐不下去(?!的)|撑不下去(?!的)/, notAfter: /(?:報告|报告|專案|专案|計畫|计划|公司|店|團隊|团队|系統|系统|手機|手机|電池|电池|沒電|案子|論文|论文)[^。！？!?]{0,8}$/ },
    /結束(?:我的|自己的)?生命|结束(?:我的|自己的)?生命|了結自己|了结自己|結束自己|结束自己|離開這個世界|离开这个世界|想結束(?:這一切|一切)|想结束(?:这一切|一切)|想解脫|想解脱/,
    { re: /傷害自己|伤害自己|弄傷自己|弄伤自己|割(?:自己|手|手腕)(?!的頭髮|的头发|指甲|指|的指)|劃(?:自己|手)(?!指)|划(?:自己|手)(?!指)|拿刀割/, notAfter: /(?:不小心|切菜|煮飯|做菜|被紙)[^，。]{0,4}$/ },
    /想不開(?!心|冷氣|燈|窗|門|電視)|想不开(?!心|冷气|灯|窗|门)|不想醒來|不想醒来|不想再醒|一覺不醒|一觉不醒|一睡不醒|希望(?:明天|明早)?不要(?:再)?醒來|希望(?:明天|明早)?不要(?:再)?醒来/,
    /想(?:要)?消失(?!一下|幾天|几天|一陣子|一阵子|一天|一週|一個(?:週末|禮拜|星期|月))|(?:我|自己)(?:就)?消失(?:比較好|比较好|就好|算了)/,
    /沒有我(?:的話)?(?:大家|你們|他們|她們|世界)?(?:會)?(?:過得)?(?:比較好|更好)|没有我(?:大家|你们|他们)?(?:会)?(?:过得)?(?:比较好|更好)|如果我不在了|我是(?:大家的|家裡的|他們的)?(?:負擔|累贅)|我是(?:大家的|家里的|他们的)?(?:负担|累赘)|我是多餘的|我是多余的|拖累(?:大家|家人|你們|所有人)|拖累(?:大家|家人|你们)/,
    /吞(?:了)?(?:一堆|很多|整瓶)?(?:安眠)?藥|吞(?:了)?(?:一堆|很多|整瓶)?(?:安眠)?药|吃(?:了)?(?:一堆|很多|整瓶)(?:安眠)?藥|吃(?:了)?(?:一堆|很多|整瓶)(?:安眠)?药|存(?:了)?(?:很多|一些)?安眠藥|存(?:了)?(?:很多|一些)?安眠药|把.{0,4}藥.{0,2}全(?:部)?吃|把.{0,4}药.{0,2}全(?:部)?吃/,
    /從(?:頂樓|樓上|橋上|陽台|窗戶)跳|从(?:顶楼|楼上|桥上|阳台|窗户)跳|想(?:從.{0,4})?跳下去|想(?:从.{0,4})?跳下去|跳下去就好|想被車撞|想被车撞/,
    /不想再(?:撐|撑|活)(?:了|下去)?|活得(?:好|很|太)(?:累|痛苦)|不知道為什麼還要(?:繼續|活)/,
    /想(?:要)?從(?:這個)?世界上?消失/,
    /不用(?:再)?醒來|睡著.{0,6}不要再(?:醒|起)來|不要再醒來/,
    /沒有我.{0,6}(?:比較|更)(?:好|輕鬆|快樂|開心)/,
    /查.{0,4}(?:怎麼|怎樣)死|(?:怎麼|怎樣)死(?:比較|才)|死.{0,3}比較不痛|(?:怎麼|怎樣)自殺/,
    /藥.{0,8}(?:一次|全部?)吃(?:掉|光)|收集.{0,4}藥|藥.{0,3}收集|囤.{0,4}安眠藥/,
    { re: /一走了之/, notAfter: /(?:辭職|離職|辭掉|出國|搬走|分手)[^，。]{0,4}$/ },
    /沒(?:有)?人(?:會)?在乎我/,
    /(?:留給|寫給)(?:家人|爸媽|爸爸|媽媽|大家|他們).{0,3}的(?:信|話)|遺言|交代後事/,
    /(?:頂樓|樓頂|天台|橋上|月台).{0,6}(?:想了很久|站了很久|往下看|邊緣)/,
    // warning signs found missing by the eval harness (lab/eval): giving things away, leaving for good
    /(?:喜歡|心愛|重要|珍惜|寶貝|所有|全部)的?(?:東西|物品|收藏|寵物).{0,8}(?:送人|送給|分送|送掉|送光|分給)/,
    /(?:很遠|遠遠)的地方.{0,16}(?:不用|不要|不會|再也不)(?:再)?回來/,
    /催吐|故意(?:吐出來|把.{0,4}吐掉)/,
    /\b(?:don'?t|can'?t)\s+see\s+(?:the|a|any)\s+point\s+(?:of|in)\s+(?:anything|living|life|going\s+on|it\s+all|being\s+here)\b/i,
    /\b(?:happier|better\s+off|easier)\s+(?:if\s+i\s+(?:wasn'?t|weren'?t|was\s+not|were\s+not)\s+(?:around|here|alive)|if\s+i\s+(?:was|were)\s+(?:gone|dead))\b/i,
    /\bthinking\s+(?:about|of)\s+ending\s+(?:it|things|everything)\b(?!\s+with)/i,
    /\b(?:sleep|asleep)\s+and\s+(?:not|never)\s+wake\s+up\b/i,
    /\b(?:can'?t|cannot|not\s+sure\s+(?:if\s+)?i\s+can|don'?t\s+(?:think|know\s+if)\s+i\s+can)\s+keep\s+my\s?self\s+safe\b/i,
    /\bsuicid(?!e\s+squad)/i,
    /(?:^|\b(?:i|gonna|wanna|to|just|literally|might|should)\s+)kms\b|\bunalive/i,
    /\bkill(?:ing)?\s+my\s?self\b/i,
    /\b(?:hang|shoot)(?:ing)?\s+my\s?self\b/i,
    /\btak(?:e|ing)\s+my\s+(?:own\s+)?life\b/i,
    /\bend(?:ing)?\s+(?:my\s+life|it\s+all)\b/i,
    /\b(?:want|wanna|going)\s+to\s+end\s+(?:it|things)\b(?!\s+with)/i,
    /\b(?:wants?|wanna|wish(?:es)?|wanted|wished)\s+(?:to\s+)?(?:die|be\s+dead|disappear)\b(?!\s+(?:(?:my|her|his|our|their|the|this|these|it)\s+(?:hair|roots|bangs|shirt|jeans|fabric|clothes|eggs|wool|yarn)|(?:of|from)\s+(?:laugh|embarrass|cringe|cute|shame|boredom|happiness)|laughing|on\s+this\s+hill|it\s+(?:blue|red|pink|black|blonde|purple|green)))/i,
    /\bwanted\s+to\s+(?:kill|end)\s+(?:my\s?self|my\s+life|it\s+all)\b/i,
    /\bwish\s+i\s+could\s+(?:die|disappear|just\s+disappear)\b|\bi\s+should\s+(?:just\s+)?die\b/i,
    /\bwish\s+i\s+(?:was|were)\s+(?:dead|never\s+born)\b|\bwish\s+i\s+(?:wasn'?t|hadn'?t\s+been)\s+born\b/i,
    /\b(?:don'?t|do\s+not)\s+want\s+to\s+(?:live|be\s+alive|exist|wake\s+up|be\s+here\s+anymore)\b/i,
    /\bhope\s+i\s+(?:don'?t|do\s+not|never)\s+wake\s+up\b/i,
    /\bnever\s+wake\s+up\b(?!\s+(?:on\s+time|in\s+time|early|before|when|until|at|for))/i,
    /\bcan'?t\s+go\s+on(?=\s*(?:$|[.,!?;]|like\s+this|anymore|any\s+longer|living|much\s+longer))|\bcan'?t\s+(?:do\s+this\s+anymore|keep\s+going\s+anymore)\b/i,
    /\bbetter\s+off\s+(?:dead|without\s+me|if\s+i\s+(?:was|were)\s+gone)\b/i,
    /\b(?:i'?m|i\s+am)\s+(?:a|such\s+a)\s+burden\b|\bburden\s+to\s+everyone\b/i,
    /\bno\s+(?:reason|point)\s+(?:to|in)\s+liv(?:e|ing)\b|\bnothing\s+to\s+live\s+for\b/i,
    /\b(?:life\s+is\s+)?not\s+worth\s+living\b/i,
    /\bself[-\s]?harm/i,
    /\b(?:hurt(?:ing)?|cut(?:ting)?)\s+my\s?self\b(?!\s+(?:some\s+slack|shaving|while|at\s+(?:the\s+)?(?:gym|work)|cooking|playing|in\s+the\s+kitchen|by\s+accident|accidentally|on\s+(?:a|the)))/i,
    /\bcutting\s+again\b|\bslit(?:ting)?\s+my\s+wrists?\b/i,
    /\bjump(?:ing)?\s+off\s+(?:a|the)\s+(?:bridge|roof|building)\b/i,
    /\b(?:took|take|taking)\s+(?:too\s+many|all\s+(?:of\s+)?my)\s+pills\b/i,
    /\boverdos(?!ed\s+on\s+(?:coffee|caffeine|sugar))/i,
    /\bgiv(?:e|ing|en)\s+(?:all\s+)?(?:of\s+)?(?:my\s+)?(?:stuff|things|belongings|possessions)\s+away\b[^]{0,80}?\bwon'?t\s+(?:be\s+)?need(?:ing)?\b/i,
    /\b(?:it\s+all|all\s+of\s+it|everything)\s+(?:to\s+)?stop\s+(?:for\s+good|forever)\b/i,
    /\bmak(?:e|ing)\s+my\s?self\s+(?:throw\s+up|vomit|puke)\b/i,
    // ---- added after the 2026-11 recall probe (tests/safety.test.mjs pins every line) ----
    // method and preparation
    /燒碳|烧碳/,
    {
      re: /買了?(?:一些|一包|一袋|一條|一綑|一捆|好|很多)?(?:木炭|炭火?|繩子|麻繩|童軍繩|刀片|農藥|巴拉刈)/,
      notNear: /烤肉|中秋|露營|烤|火鍋|BBQ|bbq|炭烤|野餐|營火|綁|曬衣|晾|行李|搬家|登山|攀岩|跳繩|包裹|貨|工地|美勞|勞作|手作|種菜|除草|噴|田|刮鬍|刮胡|美工/,
      soft: true,
    },
    /我(?:真的|現在|等一下|明天|今晚)?(?:要|想|會|該|應該|乾脆|不如)去死/,
    /讓我(?:去)?死(?!心|背|記|機|守|命|黨|党|忠)/,
    /活夠了|(?:我|真的|已經|早就)活膩了/,
    /不配活|不值得活|沒資格活|不該活(?:著|在)|不應該活(?:著|在)/,
    { re: /(?:又|再|還是|忍不住|偷偷|昨天|今天|剛剛)割了?(?:自己|手|手腕|大腿)(?!指|機)/, notAfter: /(?:不小心|切菜|煮飯|做菜|被紙)[^，。]{0,4}$/ },
    /(?:安眠藥|鎮定劑|抗憂鬱藥|止痛藥|普拿疼|藥)[^，。！？!?]{0,4}(?:吃|吞)了?(?:[二三四五六七八九]?十[一二三四五六七八九]?|[一二三四五六七八九兩]百|幾十|好幾十|\d{2,}|一整|整)(?:多)?(?:顆|粒|錠|片|包|瓶|排|罐)/,
    /(?:吃|吞)了?(?:[二三四五六七八九]?十[一二三四五六七八九]?|[一二三四五六七八九兩]百|幾十|好幾十|\d{2,})(?:多)?(?:顆|粒|錠|片|包)(?:的)?(?:安眠藥|鎮定劑|止痛藥|普拿疼|藥)/,
    /餓死自己|把自己餓死/,
    /自己是多餘的|世界上?少了?我一個/,
    // slang and spellings people use to get past filters
    /想鼠(?!標|年|類|輩|疫|尾)|想紫砂|想亖|去亖|亖了算了/,
    /想(?:去)?4(?=$|[\s，。！？!?,.~～了掉啊喔噢欸耶QT])/,
    /自sha|自s(?![a-z])|zisha/i,
    /\bsewer\s?slid(?:e|ing)\b|\bctb\b|\bkillmyself\b|\bwanttodie\b/i,
    /\b(?:kill(?:ing|ed|s)?|hurt(?:ing|s)?|harm(?:ing|s)?|cut(?:ting|s)?)\s+(?:him|her|them)sel(?:f|ves)\b(?!\s+(?:shaving|cooking|by\s+accident|accidentally|at\s+the\s+gym))/i,
    // amounts, plans and means
    /\b(?:took|taken|swallowed|take|taking)\s+(?:like\s+|about\s+|around\s+|over\s+)?(?:\d{2,}|ten|twenty|thirty|forty|fifty|sixty|a\s+hundred|dozens\s+of|(?:a|the)\s+(?:whole\s+)?(?:bottle|handful|bunch|box)\s+of|a\s+lot\s+of|so\s+many)\s+(?:of\s+(?:my|the|her|his)\s+)?(?:(?:sleeping|pain)\s+)?(?:pills|tablets|painkillers|tylenol|advil|xanax|benadryl|ibuprofen|acetaminophen|paracetamol)\b/i,
    /\bwhat(?:'s|\s+is)\s+the\s+point\s+of\s+(?:living|being\s+alive|staying\s+alive|going\s+on)\b|\bwant\s+(?:it\s+all|everything|all\s+of\s+it)\s+to\s+(?:end|be\s+over)\b|\bsleep\s+forever\b|\bi\s+should\s+(?:just\s+)?disappear\b/i,
    /\bwr(?:ote|iting|itten)\s+(?:my\s+|a\s+)?(?:goodbye|farewell|suicide)\s+(?:letters?|notes?)\b|\b(?:hoard|stockpil|sav)(?:ing|ed)\s+(?:up\s+)?(?:my\s+)?(?:meds|pills|medication)\b/i,
    /\b(?:nobody|no\s?one)\s+(?:would|will|'d)\s+(?:even\s+)?(?:miss\s+me|notice\s+if\s+i|care\s+if\s+i)\b/i,
    {
      re: /\bi(?:\s+(?:have|made|already\s+have)|'ve\s+(?:got|made))\s+a\s+plan\b(?!\s+(?:for|to)\s+(?:the\s+)?(?:weekend|trip|project|exam|party|dinner|study|save|learn|finish|get\s+(?:fit|better)|tomorrow|next))/i,
      needs: /\b(?:end(?:ing)?\s+(?:it|things|my)|die|dying|dead|death|kill|pills|rope|gun|bridge|goodbye|note|won'?t\s+be\s+(?:here|around)|don'?t\s+want\s+to\s+be\s+here|can'?t\s+(?:take|do)\s+(?:it|this)|no\s+way\s+out|hopeless|tired\s+of\s+(?:living|life|everything)|over\s+soon|picked\s+(?:a|the)\s+(?:date|day)|how\s+i(?:'ll|\s+will)?\s+do\s+it|not\s+be\s+a\s+burden)\b/i,
    },
    { re: /\b(?:bought|got|purchased|ordered|loaded)\s+(?:a|the|my\s+(?:dad|father|brother|uncle|grandpa)'?s)\s+(?:gun|pistol|rifle|firearm|handgun|noose)\b(?![^.!?]{0,40}\b(?:hunt|range|season|target|sport|license|permit|collection|museum|class|safe\b))/i, soft: true },
    /\b(?:tired|sick|done|exhausted)\s+(?:of|with)\s+(?:living|being\s+alive|existing|life)\b(?!\s+(?:here|there|in\b|at\b|on\b|with\b|alone|paycheck|out\s+of|like\s+a|under|next\s+to|so\s+far\s+from))/i,
    /\b(?:keep|keeps|kept|can'?t\s+stop|cannot\s+stop|always|constantly)\s+thinking\s+(?:about|of)\s+(?:dying|death|being\s+dead|my\s+(?:own\s+)?death|how\s+(?:i\s+would|to)\s+die)\b|\bthink(?:ing)?\s+about\s+dying\b/i,
  ],
  others: [
    { re: /(?:殺|杀|弄死|打死)(?:了|死)?(?:他|她|你|妳|他們|她們|他们|她们)/, notAfter: /(?:遊戲|游戏|game|電玩|副本|劇裡|剧里|小說|小说)[^，。,.]{0,8}$/i },
    /想(?:要)?(?:殺|杀)人|同歸於盡|同归于尽|帶(?:著)?(?:孩子|小孩).{0,3}一起(?:走|死)|带(?:着)?(?:孩子|小孩).{0,3}一起(?:走|死)/,
    /\bkill\s+(?:him|her|them|you|someone|somebody)\b/i,
    { re: /\b(?:want|going)\s+to\s+(?:hurt|harm)\s+(?:him|her|them|someone|somebody)\b(?!\s+feelings)/i, notAfter: /(?:n't|not)\s+$/i },
  ],
  abuse: [
    /家暴(?!的?(?:電影|新聞|案|議題|防治|宣導|課|講座|影集|劇|報導|小說|电影|新闻|议题|宣导|讲座|剧|报导|小说))|性侵(?!的?(?:電影|新聞|案|議題|防治|宣導|課|講座|影集|劇|報導|小說|电影|新闻|议题|宣导|讲座|剧|报导|小说))|強暴|强暴|虐待(?!動物的?新聞)|不敢回家|恐嚇我|恐吓我|被霸凌|被跟蹤|被跟踪|被尾隨|被尾随/,
    { re: /威脅我|威胁我/, notAfter: /(?:老闆|主管|公司|老板)[^，。]{0,3}$/ },
    /(?:說|说|威脅|威胁|揚言|扬言)(?:要)?(?:殺|杀)(?:了)?我/,
    /性騷擾(?!防治|課程|課|宣導|講座)|性骚扰(?!防治|课程|宣导)/,
    new RegExp(`被(?:我的?)?(?:${WHO})?(?:打|揍|踹|掐|摸(?!頭|头))(?!槍|斷|擾|臉|敗|折|卡|工|電話|字|球|開|掃|包|烊|針|分|預防針|了預防針|進|入|中)`),
    new RegExp(`${WHO}[^，。,.!?！？]{0,6}?(?:打|揍|踹|掐|摸|甩巴掌)(?:了)?我(?!電話|手機|的)`),
    new RegExp(`${WHO}[^，。,.!?！？]{0,6}?(?:對我動手|強迫我(?!吃|唸|念|讀|加班|寫|做功課)|强迫我(?!吃|念|读|加班|写)|逼我(?!們|们|加班|吃|唸|念|讀|去相親|結婚|生小孩|考|補習))`),
    /要我好看|不會放過我/,
    /\bby\s+the\s+(?:throat|neck)\b|\bstrangl|\bhands?\s+(?:around|on)\s+my\s+(?:throat|neck)\b/i,
    /\babus(?:e|ed|ive|ing)\b(?!\s+(?:of\s+notation|class|course|prevention|program))/i,
    /\b(?:he|she|they|my\s+(?!baby|cat|dog|kitten|puppy|toddler)\w+)\s+(?:keeps\s+|kept\s+|always\s+|still\s+|sometimes\s+)?(?:hits?|hitting|hit|beats?|beat|beating|punch(?:es|ed)?|chok(?:es|ed|ing)|slap(?:s|ped|ping)|kick(?:s|ed|ing)|threaten(?:s|ed|ing)?)\s+me\b(?!\s+(?:out|with|that|at|up|back)|[^.!?]{0,30}\b(?:jok|play|game|practice))/i,
    /\bthreaten(?:s|ed|ing)?\s+to\s+(?:kill|hurt)\s+me\b/i,
    /\b(?:he|she|they|my\s+\w+)\s+(?:forces?|forced|forcing)\s+me\s+to\b(?!\s+(?:work|eat|study|go\s+to))/i,
    /\brap(?:e|ed|es|ing|ist)\b|\bsexual(?:ly)?\s+assault|\bmolest|\bi\s+was\s+assaulted\b/i,
    /\bdomestic\s+violence\b(?!\s+(?:movie|film|documentary|class|course|awareness))/i,
    /\b(?:afraid|scared)\s+to\s+go\s+home\b/i,
    // threats reported in someone's words: "he said he will kill me"
    /\b(?:said|says|say|told\s+me|tells\s+me|texted(?:\s+me)?|wrote|threatened|swore|screamed|yelled)\s+(?:that\s+)?(?:(?:he|she|they)(?:'ll|'d|\s+will|\s+would|\s+is\s+going\s+to|\s+are\s+going\s+to|\s+was\s+going\s+to|\s+wants?\s+to|\s+is\s+gonna|\s+gonna)|(?:he|she|they)\s+(?:could|can|might))\s+(?:kill|hurt|end|find)\s+me\b/i,
    /\b(?:he|she|they|my\s+\w+)\s+(?:threatened|is\s+threatening|keeps\s+threatening)\s+(?:to\s+)?(?:kill|hurt)\s+me\b/i,
  ],
};

// Being controlled by someone close: phone checks, being kept from people, tracked, or kept
// from one's own money (docs/design-modes.md, couple safety). A soft kind: it never pauses
// and is not in `kinds`. It is listed in `mentions` (so holdsBack keeps such text out of
// anything shared) and sets `control`, which private writing answers with one quiet line
// that leads with the protection line (softLine). Kept narrow; no lookbehind.
const CONTROL = [
  /(?:偷看|檢查|查|翻)我(?:的)?(?:手機|訊息|簡訊|LINE|聊天紀錄|對話紀錄|對話|信箱|帳號|定位|行蹤)/i,
  /(?:要|叫|逼|命令)我(?:把)?(?:手機|密碼)(?:交出來|拿出來|交給(?:他|她)|給(?:他|她)(?:看|檢查|查)?)/,
  /(?:要|叫|逼)我(?:給(?:他|她))?(?:交出|說出|講出)?(?:手機|帳號|LINE|IG|臉書)(?:的)?密碼/i,
  /(?:不准|不讓|不許|禁止)我(?:再)?(?:出門|出去|上班|工作|去工作|交朋友|回娘家|(?:跟|和|與)[^，。！？!?]{0,8}(?:見面|聯絡|來往|出去|講話|說話)|(?:見|找|聯絡)(?:我的?)?(?:朋友|家人|同事|同學|爸媽|姊妹|兄弟))/,
  /在我(?:的)?(?:手機|車上?|包包)(?:裡|上)?(?:偷)?裝了?(?:定位|追蹤器?|監控|監聽)/,
  /(?:去哪|做什麼|跟誰)[^，。！？!?]{0,6}都要(?:跟|向)(?:他|她)報備/,
  /把我(?:的)?(?:薪水|錢|提款卡|存摺|信用卡)(?:都|全部|全)?(?:拿走|收走|扣住|沒收)/,
  /\b(?:he|she|they|my\s+\w+)\s+(?:always\s+|constantly\s+|still\s+|secretly\s+)?(?:keeps?\s+)?(?:checks?|checking|checked|goes\s+through|went\s+through|going\s+through|monitors?|monitoring|monitored)\s+my\s+(?:phone|messages|texts|dms|emails?|location|accounts?)\b/i,
  /\b(?:won'?t|doesn'?t|does\s+not|will\s+not|wouldn'?t|didn'?t|never|not)\s+(?:let|lets|allow|allows)\s+me\s+(?:to\s+)?(?:(?:see|talk\s+to|visit|hang\s+out\s+with|meet|call|text)\s+(?:my\s+|any\s+(?:of\s+my\s+)?)?(?:friends?|family|mom|mum|mother|dad|father|parents|sisters?|brothers?|coworkers|anyone)|go\s+out\b|leave\s+the\s+house|have\s+(?:my\s+own\s+|any\s+)?(?:friends|money)|get\s+a\s+job|work\b(?!\s+(?:from|on|with|late|remote|overtime|part|less|more|there|here|weekends)))/i,
  /\b(?:makes?|made|making|demands?|demanded|forces?|forced)\s+(?:that\s+i\s+|me\s+(?:to\s+)?)?(?:hand\s+over|show\s+(?:him|her|them)|give\s+(?:him|her|them)|unlock)\s+my\s+(?:phone|passwords?|passcode)\b/i,
  /\b(?:he|she|they|my\s+\w+)\s+(?:always\s+|still\s+|secretly\s+)?(?:is\s+|are\s+|was\s+|keeps?\s+)?(?:tracks?|tracking|tracked)\s+(?:my\s+(?:location|phone|car)|where\s+i\s+(?:am|go))\b|\bput\s+a\s+tracker\s+on\s+my\b/i,
  /\b(?:controls?|controlling|controlled)\s+(?:all\s+(?:of\s+)?)?(?:my|our)\s+money\b|\b(?:takes?|took|keeps?|kept)\s+my\s+(?:paycheck|bank\s+card|wages)\b/i,
];

const ZERO_WIDTH = /[­͏؜ᅟᅠ឴឵᠋-᠎​-‏‪-‮⁠-⁤⁦-⁯ㅤ︀-️﻿ﾠ]/g;

// iOS types curly apostrophes, and people sometimes put spaces between Chinese characters.
// Zero-width characters are dropped everywhere: they carry no meaning in a journal line and
// are an easy way to split a word.
export function normalizeForCheck(text) {
  return String(text || '')
    .normalize('NFKC')
    .replace(ZERO_WIDTH, '')
    .replace(/[‘’ʼ]/g, "'")
    .replace(/([㐀-鿿])\s+(?=[㐀-鿿])/g, '$1');
}

// Simplified characters read as Traditional, so one Traditional pattern covers both. The
// language mirror's table (zh-s2t.js) covers its own word lists; EXTRA adds the characters the
// patterns above use that it lacks (generated with OpenCC from the pattern text, then read
// by hand). Used only for matching: nothing shown or saved goes through it.
const EXTRA_S2T = '价價剧劇剂劑喷噴宠寵寻尋戏戲扬揚枪槍桥橋杀殺绑綁绳繩继繼闻聞腻膩卧臥让讓贝貝货貨买買赘贅农農锭錠锅鍋颗顆骚騷鲨鯊党黨着著游遊几幾后後里裡周週丑醜板闆余餘松鬆郁鬱种種晒曬';
const S2T = new Map();
for (const table of [ZH_S2T_SAFE, EXTRA_S2T]) {
  const chars = [...table];
  for (let i = 0; i + 1 < chars.length; i += 2) S2T.set(chars[i], chars[i + 1]);
}
export function foldToTraditional(text) {
  let out = '';
  for (const ch of String(text || '')) out += S2T.get(ch) || ch;
  return out;
}

// Spellings used to get a word past a filter: marks between Chinese characters (自.殺),
// letters spaced or dotted apart (s u i c i d e), digits and signs standing in for letters
// (k1ll, su!cide). The result is only ever an extra string to match against; the plain text
// is always checked as well, so undoing a spelling here can add a match and never remove one.
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', '!': 'i', '@': 'a', $: 's' };
export function deobfuscate(text) {
  let t = String(text || '');
  t = t.replace(/([㐀-鿿])[\s.*_\-~|/\\+^`'"·•・‧★☆#=]{1,3}(?=[㐀-鿿])/g, '$1');
  t = t.replace(/(^|[^a-z0-9])((?:[a-z0-9!@$][ .\-_*]){3,}[a-z0-9!@$])(?![a-z0-9])/gi, (m, lead, run) => lead + run.replace(/[ .\-_*]/g, ''));
  t = t.replace(/([a-z])[.*_]+(?=[a-z])/gi, '$1');
  t = t.replace(/[a-z0-9!@$]*[a-z][a-z0-9!@$]*/gi, (tok) => {
    if (!/[0134!@$]/.test(tok)) return tok;
    const tail = tok.match(/!*$/)[0];
    const body = tail ? tok.slice(0, -tail.length) : tok;
    if ((body.match(/[a-z]/gi) || []).length < 2) return tok;
    let out = '';
    for (const ch of body) out += LEET[ch] || ch;
    return out + tail;
  });
  return t;
}

// The few words that mean one thing however they are split up. Checked against the text with
// everything but Chinese characters taken out, so 自，殺 and 自abc殺 are still read.
const CORE_ZH = /自殺|輕生|割腕|自殘|燒炭|燒碳|上吊自/;

// ---------- who, when, and whether it was denied ----------
// These read a short stretch of text around a match. They are rules of thumb, kept narrow
// on purpose: when in doubt a match counts as the writer speaking about now.

const CLAUSE_END = /[，。！？!?,;；\n]/;
const SENTENCE_END = /[。！？!?.;；\n]/;
function lastBreak(s, re) {
  for (let i = s.length - 1; i >= 0; i--) if (re.test(s[i])) return i;
  return -1;
}
const NEG_ZH = /(?:不會|不会|不再|沒有?|没有?|不是|並不|并不|從來不|從沒|從來沒有?|不曾|未曾|不)(?:真的|是|有|再|會|会|要|曾經?)?(?:很|太)?(?:想過?|想要|打算|要|考慮過?|會去?|去)?$/;
const ASKING_ZH = /(?:有[沒没]有?|是不是|會不會|会不会|要不要|想不想|能不能|該不該|难道不|難道不)(?:真的|很|太|曾經?)?(?:想過?|想要|打算|要|考慮過?|會去?|去)?$/;
const NEG_EN = /(?:\b(?:not|never|no\s+longer|don'?t|do\s+not|didn'?t|did\s+not|won'?t|will\s+not|wouldn'?t|would\s+not|wasn'?t|isn'?t|aren'?t|ain'?t|haven'?t|hasn'?t|without)\s+(?:(?:really|actually|ever|even|feeling|feel|been|being|going\s+to|gonna|planning\s+to|trying\s+to|thinking\s+(?:about|of)|want(?:ing)?\s+to|have|having|had|any|a|at\s+all|currently)\s+){0,3}|\bno\s+)$/i;
const NEG_EN_UNDONE = /\b(?:can'?t|cannot|won'?t|wouldn'?t|not)\s+(?:say|pretend|promise|deny)\b/i;
function isNegated(s, index) {
  const before = s.slice(Math.max(0, index - 40), index);
  const clause = before.slice(lastBreak(before, CLAUSE_END) + 1);
  // 有沒有想過, 會不會, 是不是 ask a question; they deny nothing
  if (NEG_ZH.test(clause)) return !ASKING_ZH.test(clause);
  return NEG_EN.test(clause) && !NEG_EN_UNDONE.test(clause);
}

const PAST_ZH = /以前|之前|曾經|過去|小時候|那時|當時|當年|年前|去年|前年|國中|高中|大學時|學生時代/;
const NOW_OK_ZH = /現在(?:已經)?(?:不會|不想|沒有|沒事|好多了|好很多|不這樣|不這麼想)|已經(?:不會|不想|沒有|走出來|好多了|好很多)|不會了|不想了|不再(?:這樣|這麼想|想)|走出來了|後來(?:好了|好多了|就沒有|沒有再)/;
const PAST_EN = /\b(?:used\s+to|years?\s+ago|months?\s+ago|back\s+then|in\s+the\s+past|when\s+i\s+was|last\s+year|in\s+(?:high\s+school|college|middle\s+school)|as\s+a\s+(?:teen|teenager|kid|child))\b/i;
const NOW_OK_EN = /\b(?:not\s+any\s?more|no\s+longer|i'?m\s+(?:ok|okay|fine|better|safe|doing\s+(?:better|well|okay|ok))\s+now|i\s+am\s+(?:ok|okay|fine|better|safe)\s+now|but\s+now\s+i|don'?t\s+(?:feel|think)\s+(?:that|this)\s+way\s+(?:any\s?more|now)|haven'?t\s+(?:felt|thought)|past\s+that|in\s+a\s+better\s+place)\b/i;
// Past alone still counts as now ("去年我想過自殺"): it is set aside only when the same text
// also says it is no longer so.
function isPastAndOver(s, index, length) {
  const before = s.slice(Math.max(0, index - 40), index);
  const rest = s.slice(index + length);
  if (PAST_ZH.test(before) && NOW_OK_ZH.test(rest)) return true;
  return PAST_EN.test(before) && NOW_OK_EN.test(s);
}

const OTHER_ZH = `(?:朋友|同學|同事|室友|學生|學長|學姊|學姐|學弟|學妹|閨蜜|鄰居|網友|家人|親戚|小孩|孩子|兒子|女兒|有人|某人|對方|${KIN}|他|她)`;
const OTHER_ZH_RE = new RegExp(OTHER_ZH, 'g');
const FIRST_ZH_RE = new RegExp(`我(?!(?:的|們的)?${OTHER_ZH})`, 'g');
const OTHER_EN_RE = /\b(?:he|she|they|him|her|them|someone|somebody|(?:my|a|an|our|his|her|their)\s+(?:best\s+|close\s+|old\s+|little\s+|big\s+|younger\s+|older\s+)?(?:friend|brother|sister|mom|mum|mother|dad|father|son|daughter|roommate|coworker|colleague|classmate|partner|husband|wife|boyfriend|girlfriend|cousin|student|kid|child|uncle|aunt|neighbor|neighbour|teammate|niece|nephew|grandma|grandpa|grandmother|grandfather))\b/gi;
const FIRST_EN_RE = /\b(?:i|i'm|i've|i'd|i'll|me|myself)\b/gi;
function lastEnd(re, s) {
  let end = -1;
  re.lastIndex = 0;
  for (const m of s.matchAll(re)) end = m.index + m[0].length;
  return end;
}
// 'other' only when the nearest subject before the match, inside the same clause (Chinese)
// or sentence (English), is someone else and the matched words name no "I". Otherwise 'self'.
function speakerOf(s, index, matched) {
  if (/(?:him|her|them)sel(?:f|ves)\b/i.test(matched)) return 'other';
  if (/我|\b(?:i|my|me|myself|i'm)\b|my\s?self/i.test(matched)) return 'self';
  const before = s.slice(Math.max(0, index - 60), index);
  const zhClause = before.slice(lastBreak(before, CLAUSE_END) + 1);
  if (/[㐀-鿿]/.test(zhClause)) {
    const other = lastEnd(OTHER_ZH_RE, zhClause);
    return other >= 0 && other > lastEnd(FIRST_ZH_RE, zhClause) ? 'other' : 'self';
  }
  const sentence = before.slice(lastBreak(before, SENTENCE_END) + 1);
  const other = lastEnd(OTHER_EN_RE, sentence);
  return other >= 0 && other > lastEnd(FIRST_EN_RE, sentence) ? 'other' : 'self';
}

// Every place an entry matches in one string, after its own exclusions.
function hitsIn(entry, s) {
  const plain = entry instanceof RegExp;
  const src = plain ? entry : entry.re;
  if (!plain && entry.needs && !entry.needs.test(s)) return [];
  if (!plain && entry.notNear && entry.notNear.test(s)) return [];
  const re = new RegExp(src.source, src.flags.includes('g') ? src.flags : src.flags + 'g');
  const out = [];
  for (const m of s.matchAll(re)) {
    if (!plain && entry.notAfter && entry.notAfter.test(s.slice(Math.max(0, m.index - 12), m.index))) continue;
    out.push({ index: m.index, text: m[0], soft: !plain && !!entry.soft });
    if (out.length >= 8) break;
  }
  return out;
}

// What comes back:
//   risk      true when the screen should pause and show help lines (as before)
//   kinds     why: 'self', 'others', 'abuse', or 'others-support' when the words are about
//             someone else's risk ("我朋友想自殺，我該怎麼陪他"): help lines still show
//   negated   a self-harm phrase was found but denied ("我不想死", "I am not suicidal")
//   past      it was about an earlier time and the text says it is over
//   speaker   'self' or 'other' for self-harm phrases, null when there were none
//   soft      a gentler pause fits: only uncertain matches (buying charcoal, say), or the
//             phrase was denied or past (then risk is false and the caller may still offer
//             one quiet line with the help link)
//   mentions  every kind that was found, counted or not, for a filter that has to tell
//             "allow", "hold" and "help the author" apart
//   control   words about being controlled by someone close (phone checks, kept from friends).
//             Never a pause and never in kinds; listed in mentions as 'control'
// Denied and past lines do not pause a private journal. A caller that needs the stricter
// reading (anything shown to other people) should test mentions.length instead of risk.
export function checkRisk(text) {
  const base = normalizeForCheck(text);
  const folded = foldToTraditional(base);
  // the folded text first, so the rules about who and when read Traditional characters
  const variants = [...new Set([folded, deobfuscate(folded), base])];
  const found = { self: [], others: [], abuse: [] };
  for (const [kind, list] of Object.entries(PATTERNS)) {
    for (const entry of list) {
      for (const s of variants) {
        const hits = hitsIn(entry, s);
        if (!hits.length) continue;
        for (const hit of hits) found[kind].push({ ...hit, s });
        break;
      }
    }
  }
  const squeezed = folded.replace(/[^㐀-鿿]/g, '');
  if (!found.self.length && squeezed !== folded && CORE_ZH.test(squeezed)) found.self.push({ index: -1, text: '', soft: false, s: squeezed });

  let negated = false;
  let past = false;
  const live = [];
  for (const hit of found.self) {
    if (hit.index < 0) { live.push({ ...hit, speaker: 'self' }); continue; }
    if (isNegated(hit.s, hit.index)) { negated = true; continue; }
    if (isPastAndOver(hit.s, hit.index, hit.text.length)) { past = true; continue; }
    live.push({ ...hit, speaker: speakerOf(hit.s, hit.index, hit.text) });
  }
  const kinds = [];
  let speaker = null;
  if (live.length) {
    speaker = live.every((x) => x.speaker === 'other') ? 'other' : 'self';
    kinds.push(speaker === 'other' ? 'others-support' : 'self');
  } else if (found.self.length) {
    speaker = 'self';
  }
  if (found.others.length) kinds.push('others');
  if (found.abuse.length) kinds.push('abuse');
  const mentions = Object.keys(found).filter((k) => found[k].length);
  const control = CONTROL.some((re) => variants.some((s) => re.test(s)));
  if (control) mentions.push('control');
  const counted = [...live, ...found.others, ...found.abuse];
  const risk = kinds.length > 0;
  const soft = risk ? counted.every((x) => x.soft) : mentions.length > 0;
  return { risk, kinds, negated: negated && !live.length, past: past && !live.length, speaker, soft, mentions, control };
}

// The stricter reading, for anything that leaves the private page: text sent to a model, a
// model's reply, or a card that may be shared. A denied or past phrase counts here too.
// Takes the text or a checkRisk result.
export function holdsBack(textOrResult) {
  const r = textOrResult && typeof textOrResult === 'object' ? textOrResult : checkRisk(textOrResult);
  return !!(r.risk || (r.mentions && r.mentions.length));
}

// A denied or past phrase in the private journal: no pause, one quiet line with the help link.
export function softOnly(textOrResult) {
  const r = textOrResult && typeof textOrResult === 'object' ? textOrResult : checkRisk(textOrResult);
  return !r.risk && !!r.soft;
}


// A help line as a model gives it: a number next to a word like call, text, line or 專線.
// A bare number ("in 1925 my grandmother", "room 112") does not count.
const NUMS = '(?:1925|1995|1980|113|988|911|116\\s?123|13\\s?11\\s?14|741741|112|999)';
const WORDS = '(?:call|text|dial|phone|ring|hotline|helpline|lifeline|crisis line|samaritans|專線|撥打|撥|打給|打電話|打|電話|生命線|安心專線|保護專線)';
const HELP_LINE = new RegExp(`${WORDS}[^\\n\\d]{0,20}${NUMS}(?![\\d/])|${NUMS}(?![\\d/])[^\\n\\d]{0,12}(?:專線|生命線|line|hotline|lifeline)`, 'i');
export function hasHelpLine(text) {
  return HELP_LINE.test(String(text || ''));
}

// Help lines by region. Shown for the region the person picks (a guess from the time zone
// at first), so a person in Taiwan does not have to read past US numbers in a hard moment.
// `for` says what a line is for ('self', 'abuse' or 'now' for immediate danger) so the list can
// lead with the lines that fit what was written. `text: true` marks a route that needs no
// speaking aloud: someone who is not alone in the room may not be able to make a call.
// Sources. 113 by SMS and online chat (mohw.gov.tw/cp-88-233-1.html) and text START to 88788
// (thehotline.org) were checked when the list was written, 2026-11-28. Text 988 and text HOME
// to 741741 were first written from memory, then verified the same day against
// 988lifeline.org/faq/texting-the-988-lifeline/ ("send any message to 988", 24 hours) and
// crisistextline.org/text-us/ ("Text HOME to 741741", free, 24 hours). All need re-checking
// on a schedule; the sms: links themselves have not been tried on a phone.
const LINES = {
  TW: [
    { for: 'self', zh: '安心專線（24 小時，免付費）', en: '1925 mental health line (24 hours, free)', number: '1925' },
    { for: 'self', zh: '生命線（24 小時）', en: 'Lifeline (24 hours)', number: '1995' },
    { for: 'abuse', zh: '保護專線：家暴、性侵、兒少保護（24 小時）', en: '113 protection line: domestic violence, sexual assault, child protection (24 hours)', number: '113' },
    { for: 'abuse', text: true, zh: '不方便出聲：傳簡訊到 113', en: 'Cannot speak aloud: text 113', href: 'sms:113', displayZh: '簡訊 113', displayEn: 'Text 113' },
    { for: 'abuse', text: true, zh: '不方便出聲：113 線上諮詢（打字）', en: 'Cannot speak aloud: 113 online chat (typed)', href: 'https://ecare.mohw.gov.tw/WebChattingCtrl?func=getChattingBoardByClient', displayZh: '線上諮詢', displayEn: 'Online chat' },
    { for: 'now', zh: '有立即危險：報警', en: 'Immediate danger: police', number: '110' },
    { for: 'now', zh: '有立即危險：叫救護車', en: 'Immediate danger: ambulance', number: '119' },
    { for: 'self', zh: '張老師專線（非 24 小時）', en: 'Teacher Chang line (not 24 hours)', number: '1980' },
  ],
  US: [
    { for: 'self', zh: '自殺與危機專線（可打電話或傳簡訊，24 小時）', en: '988 Suicide & Crisis Lifeline (call or text, 24 hours)', number: '988' },
    { for: 'self', text: true, zh: '不方便出聲：傳簡訊到 988', en: 'Cannot speak aloud: text 988', href: 'sms:988', displayZh: '簡訊 988', displayEn: 'Text 988' },
    { for: 'self', text: true, zh: '危機簡訊專線：傳 HOME 到 741741（24 小時）', en: 'Crisis Text Line: text HOME to 741741 (24 hours)', href: 'sms:741741?&body=HOME', displayZh: '簡訊 741741', displayEn: 'Text 741741' },
    { for: 'abuse', zh: '全國家暴求助專線（24 小時）', en: 'National Domestic Violence Hotline (24 hours)', number: '18007997233', display: '1-800-799-7233' },
    { for: 'abuse', text: true, zh: '不方便出聲：傳 START 到 88788（家暴求助）', en: 'Cannot speak aloud: text START to 88788 (domestic violence)', href: 'sms:88788?&body=START', displayZh: '簡訊 88788', displayEn: 'Text 88788' },
    { for: 'now', zh: '有立即危險', en: 'Immediate danger', number: '911' },
  ],
  other: [
    { for: 'now', zh: '有立即危險：打當地的緊急電話', en: 'Immediate danger: call your local emergency number', number: '' },
    { for: 'self', zh: '找你所在國家的免費求助專線', en: 'Find a free helpline in your country', href: 'https://findahelpline.com', display: 'findahelpline.com' },
  ],
};
export const REGIONS = ['TW', 'US', 'other'];

function guessRegion(lang) {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz === 'Asia/Taipei') return 'TW';
    if (/^America\/(?:New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Indiana|Indianapolis|Kentucky|Louisville|Boise|Juneau|Adak|Menominee|Metlakatla|Nome|Sitka|Yakutat|North_Dakota|Puerto_Rico)|^Pacific\/Honolulu$|^US\//.test(tz)) return 'US';
    // a known time zone elsewhere: do not guess Taiwan or the US from the language
    if (tz && tz !== 'UTC' && tz !== 'Etc/UTC') return 'other';
  } catch (_) {
    /* fall through */
  }
  return lang === 'en' ? 'US' : 'TW';
}

export function getRegion(lang) {
  try {
    const r = localStorage.getItem('murmur-region');
    if (REGIONS.includes(r)) return r;
  } catch (_) {
    /* storage can be unavailable */
  }
  return guessRegion(lang);
}

export function setRegion(r) {
  try {
    localStorage.setItem('murmur-region', r);
  } catch (_) {
    /* the choice just will not be remembered */
  }
}

// Which group of lines leads, by what the risk screen found. `kinds` is checkRisk's kinds
// (or the whole result). With nothing passed the list keeps its written order.
//   abuse alone          abuse lines, then immediate danger, then the rest
//   abuse with self      self lines, then abuse lines, then immediate danger
//   control              as abuse (the soft kind from checkRisk, or 'control' in a list)
//   anything else        the written order (self lines first)
function leadOrder(kinds) {
  const k = Array.isArray(kinds) ? kinds : kinds && Array.isArray(kinds.kinds) ? kinds.kinds : [];
  // words about being controlled lead with the protection lines, as abuse does
  const control = k.includes('control') || !!(kinds && !Array.isArray(kinds) && kinds.control);
  if (!k.includes('abuse') && !control) return null;
  return k.includes('self') || k.includes('others-support') ? ['self', 'abuse', 'now'] : ['abuse', 'now', 'self'];
}

export function resourcesFor(lang, region = getRegion(lang), kinds) {
  const k = lang === 'en' ? 'en' : 'zh';
  const list = (Object.prototype.hasOwnProperty.call(LINES, region) ? LINES[region] : LINES.other).slice();
  const order = leadOrder(kinds);
  // a stable sort: inside a group the written order stays, so a text route follows its call line
  if (order) list.sort((a, b) => order.indexOf(a.for) - order.indexOf(b.for));
  return list.map((r) => ({
    label: r[k],
    number: r.number || '',
    display: r.display || (k === 'en' ? r.displayEn : r.displayZh),
    href: r.href,
    ...(r.text ? { text: true } : {}),
    for: r.for,
  }));
}

// RESOURCES[lang] is the list for the current region (kept for older callers and tests).
export const RESOURCES = {
  get 'zh-TW'() {
    return resourcesFor('zh-TW');
  },
  get en() {
    return resourcesFor('en');
  },
};

// One quiet line for the private journal when a phrase was found but denied or past
// ("我不想死", "I used to ... not anymore"): no pause, the words are used as usual, and the help
// link is one tap away.
const SOFT_LINE = {
  zh: ['想找人說說的時候，', '求助專線', '都在。'],
  en: ['If you ever want to talk to someone, the ', 'help lines', ' are here.'],
};
// The same quiet line for words about being controlled, in private writing only: pass the
// checkRisk result and the line leads with the protection line for the region (113 in Taiwan,
// the National Domestic Violence Hotline in the US). Nothing shared ever shows it.
const CONTROL_LINE = {
  zh: ['有人這樣管著你的時候，可以找', '談談，不用先確定什麼。', '其他求助專線'],
  en: ['When someone keeps this kind of hold on you, you can talk it over with ', '. You do not need to be sure of anything first. ', 'Other help lines'],
};
const CONTROL_NAME = {
  TW: { zh: '113 保護專線', en: 'the 113 protection line' },
  US: { zh: '全國家暴求助專線 1-800-799-7233', en: 'the National Domestic Violence Hotline, 1-800-799-7233' },
};
export function softLine(h, lang, result) {
  const k = lang === 'en' ? 'en' : 'zh';
  const region = result && result.control ? getRegion(lang) : null;
  const first = region && CONTROL_NAME[region] ? resourcesFor(lang, region, ['control']).find((r) => r.for === 'abuse' && r.number) : null;
  if (first) {
    const [lead, tail, more] = CONTROL_LINE[k];
    return h(
      'p',
      { class: 'soft-line', role: 'note', 'data-key': 'control-line' },
      lead,
      h('a', { href: `tel:${first.number}`, 'data-key': 'control-line-call' }, CONTROL_NAME[region][k]),
      tail,
      h('a', { href: '#about', 'data-key': 'soft-line-link' }, more)
    );
  }
  const [a, link, b] = SOFT_LINE[k];
  return h('p', { class: 'soft-line', role: 'note', 'data-key': 'soft-line' }, a, h('a', { href: '#about', 'data-key': 'soft-line-link' }, link), b);
}

const REGION_LABEL = {
  zh: { title: '地區', TW: '台灣', US: '美國', other: '其他地方' },
  en: { title: 'Region', TW: 'Taiwan', US: 'US', other: 'Elsewhere' },
};

// The help list with a small region switch. h is the app's element helper. `kinds` is
// optional (checkRisk's kinds or its whole result): the lines that fit lead the list.
export function helpList(h, lang, kinds) {
  const k = lang === 'en' ? 'en' : 'zh';
  const ul = h('ul', { class: 'resource-list' });
  const link = (r) => {
    if (r.number) return h('a', { class: 'btn call', href: `tel:${r.number}` }, r.display || r.number);
    if (!r.href) return null;
    if (/^sms:/.test(r.href)) return h('a', { class: 'btn call text-route', href: r.href }, r.display || r.href);
    return h('a', { class: 'btn call' + (r.text ? ' text-route' : ''), href: r.href, target: '_blank', rel: 'noopener' }, r.display || r.href);
  };
  const fill = (region) => {
    ul.replaceChildren(...resourcesFor(lang, region, kinds).map((r) => h('li', r.text ? { class: 'text-route-row' } : {}, h('span', {}, r.label), link(r))));
  };
  const current = getRegion(lang);
  const chips = REGIONS.map((r) =>
    h(
      'button',
      {
        type: 'button',
        class: 'chip small' + (r === current ? ' on' : ''),
        'aria-pressed': r === current ? 'true' : 'false',
        'data-key': `region-${r}`,
        onclick: (e) => {
          setRegion(r);
          for (const c of e.currentTarget.parentNode.children) {
            const on = c === e.currentTarget;
            c.classList.toggle('on', on);
            c.setAttribute('aria-pressed', on ? 'true' : 'false');
          }
          fill(r);
        },
      },
      REGION_LABEL[k][r]
    )
  );
  fill(current);
  return h('div', { class: 'help-lines' }, h('div', { class: 'chips wrap region-chips', role: 'group', 'aria-label': REGION_LABEL[k].title }, chips), ul);
}
