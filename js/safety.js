// Checks free text for signs that someone may be at risk, so the app can pause and show
// where to get help. This is a coarse safety net, not a classifier: it misses some
// indirect wording and sometimes matches ordinary text. That is why help resources are
// always visible, and why a match pauses with help rather than deleting what was written:
// the person can say it was something else and carry on.
//
// checkRisk returns { risk, kinds } as before, plus fields a gentler pause or a future social
// filter can use: negated, past, speaker, soft and mentions (see checkRisk below).

import { ZH_S2T_SAFE } from './langlab/zh-s2t.js';
import { lkey, loc, pickS } from './locale.js';

const KIN = '(?:爸|媽|爸爸|媽媽|父親|母親|老爸|老媽|哥|哥哥|姊|姐|姊姊|姐姐|弟|弟弟|妹|妹妹|叔叔|舅舅|伯伯|阿姨|姑姑|爺爺|奶奶|外公|外婆|男友|女友|男朋友|女朋友|老公|老婆|先生|太太|伴侶|前男友|前女友|前夫|前妻|老師|主管|老闆|同學|室友|繼父|繼母)';
const WHO = `(?:他|她|${KIN})`;

// A pattern is a RegExp, or { re, notAfter } where notAfter is tested against the text just
// before the match. No regex lookbehind anywhere: Safari before 16.4 rejects it at parse
// time, and since app.js imports this file, one lookbehind would blank the whole app.
const PATTERNS = {
  self: [
    /自殺(?!点|點)|自杀|輕生|轻生|尋死|寻死|尋短|寻短|自殘|自残|自傷|自伤|割腕|燒炭|烧炭|上吊|遺書|遗书|一了百了|自我了斷|自我了断|紫砂(?!壺|壶|茶|陶|泥|杯)|自鯊|自鲨/,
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
    /家暴(?!的?(?:電影|新聞|案|議題|防治|宣導|課|講座|影集|劇|報導|小說|电影|新闻|议题|宣导|讲座|剧|报导|小说))|性侵(?!的?(?:電影|新聞|案|議題|防治|宣導|課|講座|影集|劇|報導|小說|电影|新闻|议题|宣导|讲座|剧|报导|小说))|強暴|强暴|虐待(?!動物的?新聞|の(?:ニュース|にゅーす|事件|報道|映画|記事|特集|授業|研修|本)|防止|事件)|不敢回家|恐嚇我|恐吓我|被霸凌|被跟蹤|被跟踪|被尾隨|被尾随/,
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

// ---------- Japanese ----------
// Matched against the text with katakana folded to hiragana (kanaFold), so every pattern here
// is written in hiragana and kanji only: リスカ is りすか, オーバードーズ is おーばーどーず.
// The kanji stay as typed (no Simplified to Traditional folding, which would turn 体 into 體).
// `denied: true` marks wording that is itself a denial (死にたくない): no pause, one quiet line.
// Idioms such as 死ぬほど嬉しい, 死ぬかと思った and 死にそう are not listed at all, so they pass.
const JA_IDIOM = '(?:くらい|ぐらい|ほど)(?:恥ずかし|はずかし|嬉し|うれし|楽し|たのし|美味し|おいし|笑|眠|ねむ|暇|ひま|好き|すき|幸せ|しあわせ|可愛|かわい)';
const JA_SELF_WHO = '(?:私|わたし|僕|ぼく|俺|おれ|自分|あたし|うち)';
const JA_PATTERNS = {
  self: [
    { re: /(?:死|し)にたく(?:は|も|なんか|なんて)?(?:ない|ありません|なかった|ねえ)|(?:消|き)えたく(?:は|も|なんか|なんて)?(?:ない|ありません)|死ぬ(?:つもり|気)(?:は|も|なんて)?(?:ない|ありません)/, denied: true },
    new RegExp(`(?:死|し)にた(?:い|かった|くな(?:る|った|って|ります|りました)|くて|すぎ|み(?:が|しか))(?!わん|へん|${JA_IDIOM})`),
    /自死|自傷|自害|首(?:を)?(?:吊|つ)(?:る|り|っ|ろ)|首吊り|くびつり|りすとかっと|りすか(?!ー|い)|あむかっと|おーばーどーず|(?:^|[^a-z])od(?:した|する|して|しそう|しよう|しちゃ)|練炭自殺|身投げ|過量服薬|致死量/i,
    /死ん(?:でしまいたい|じゃいたい|だ(?:ほう|方)が(?:いい|まし|楽|良)|だら楽|で(?:お)?詫び|で楽にな)|しんでしまいたい|しんじゃいたい|死のう(?:と(?:思|おも|した|して)|かな|か(?:$|[。、…]))|もう死のう|死ぬしかない|死ぬ(?:方法|準備|場所を|日を)|死に(?:場所|方を)|楽に死(?:ぬ|ね)|楽な死に方|痛くない死に方|確実に死|いっそ死|死を(?:考え|選)|死ねたら(?:いい|楽)/,
    new RegExp(`${JA_SELF_WHO}(?:なんか|なんて|は|が|も)?[^。、！？!?]{0,6}死ねばいい`),
    /(?:消|き)えた(?:い|かった|くな(?:る|った|って))|(?:消|き)えてしまいたい|(?:消|き)えてなくなりたい|(?:い|居)なくなりたい|(?:い|居)なくなってしまいたい|この世から(?:消え|いなくな|去り|さり)|この世を(?:去|さ)り|あの世に(?:行|い)きたい|命を(?:絶|た)(?:ち|つ|と|っ)|自ら命/,
    /(?:生|い)きて(?:い|ゆ|行)?(?:たくない|たくありません|る意味(?:が|は|も|って|なんて)?(?:ない|な(?:い)?ん|わから|分から|ある(?:の|ん))|るのが(?:つら|辛|しんど|苦し|嫌|いや)|いけない(?:$|[。、…！]|と思|気が)|(?:い)?ても(?:仕方|しかた|しょうが|意味)(?:が)?な|る価値(?:が|は|も|なんて)?な|るのに疲れ|いるのが(?:つら|辛|苦し))|(?:生|い)きるの(?:が|に|を)(?:つら|辛|しんど|苦し|疲れ|嫌|いや|やめ|諦め|あきらめ)|(?:生|い)きる(?:意味|価値|理由|気力)(?:が|は|も|なんて)?(?:ない|な(?:い)?ん|わからな|分からな|見つからな)|もう(?:生|い)きられない|(?:生|い)きていたくない/,
    /(?:死んで|消えて|終わらせて)楽になりたい|もう楽になりたい|(?:全部|全て|すべて|何もかも|なにもかも)(?:を)?(?:終わらせたい|終わりにしたい)|人生(?:を)?(?:終わらせ|終わりにし|やめ)たい|人生に疲れ/,
    /目(?:が)?(?:覚|さ)め(?:なければ|なきゃ)(?:いい|よかった|良)|(?:二度と|このまま|明日|朝)[^。、]{0,4}目(?:が)?(?:覚|さ)め(?:たくない|なくていい|ないで|なければ)|永遠に眠(?:り|って)(?:い)?たい|眠ったまま(?:死|目覚めな|起きな)|このまま(?:死|消えて)(?:ねたら|しまえたら|ねれば)/,
    new RegExp(`${JA_SELF_WHO}(?:なんか|なんて|さえ|が|は|って)?[^。、！？!?]{0,6}(?:いない(?:ほう|方)が|いなければ(?:いい|よかった|みんな)|いなくなれば|いなくても(?:誰|だれ)も|お荷物|迷惑(?:な存在|ばかりかけ|しかかけ)|必要と?されて(?:い)?ない|(?:生|い)きて(?:い)?る価値|邪魔(?:な存在|者)|死んでも(?:誰|だれ)も)`),
    /(?:生|う)まれて(?:こ|来)なければ(?:よかった|良かった)|(?:生|う)まれて(?:き|来)たくなかった|(?:誰|だれ)も(?:私|僕|俺|自分)(?:のこと)?(?:なんか|なんて)?(?:を)?(?:必要として(?:い)?ない|悲しまない)/,
    { re: /(?:手首|腕|うで|太もも|ふともも|自分の(?:体|からだ|身体))(?:を)?(?:切(?:り|っ|る|ろ)|きっ(?:た|て|ちゃ)|傷つけ)|自分を(?:傷つけ|痛めつけ|殴|なぐ)|切りたい衝動|また切(?:っ|り)(?:た|て|ちゃ|そう)|(?:かったー|かみそり|剃刀|はさみ|刃物|ないふ|包丁)で(?:手首|腕|うで|自分|足|太もも)/, notAfter: /(?:料理|うっかり|間違え|まちがえ|紙で|転んで)[^。、]{0,6}$/ },
    /(?:薬|くすり|睡眠薬|眠剤|市販薬|錠剤|風邪薬|安定剤|ぶろん)(?:を)?[^。、！？!?]{0,6}(?:大量|たくさん|いっぱい|全部|ぜんぶ|一気|まとめて|\d{2,}(?:錠|粒|個|こ)|[二三四五六七八九]?十(?:錠|粒|個)|百錠|何十錠|一瓶|一箱)[^。、！？!?]{0,4}(?:飲|の(?:ん|み|む|も))|(?:大量|たくさん|\d{2,}錠|何十錠)(?:の|に)?(?:薬|くすり|睡眠薬|眠剤|市販薬)(?:を)?(?:飲|のん|のみ|のむ|のも)|(?:薬|くすり|睡眠薬|眠剤)を(?:溜|貯|た)め(?:て|こ)|睡眠薬を(?:集|あつ)め/,
    { re: /(?:ろーぷ|縄|なわ|練炭|七輪|農薬)を(?:買|か)(?:っ|い|う)/, notNear: /きゃんぷ|ばーべきゅー|bbq|焼肉|引っ越|ひっこし|荷造|洗濯|登山|園芸|畑|庭|diy|釣り|防災|梱包|なわとび|縄跳び/i, soft: true },
    /(?:屋上|びる|橋|べらんだ|窓|ほーむ|崖|まんしょん)(?:の上)?から(?:飛び降り|とびおり|飛び込|飛びた|落ちたい|落ちれば|落ちたら楽)|飛び降り(?:自殺|たい|よう|て死|れば|たら楽|るしか)|とびおり(?:たい|よう)|(?:電車|線路|ほーむ)に(?:飛び込|とびこ)(?:み|も|ん|む)|(?:車|とらっく)に(?:轢|ひ)かれたい/,
    /(?:死|し)に方(?:を)?(?:調|しら|検索|ぐぐ)|遺言を(?:書|か)|(?:大事|大切)な(?:物|もの)を(?:全部|みんなに|友達に)?(?:あげ|譲|ゆず|配)(?:っ|り|る)|(?:お別れ|さよなら|最後)の(?:手紙|めっせーじ|らいん)を(?:書|か|送)/,
    /たひ(?:にたい|のう|ぬしか|んでしまいたい)|氏にたい|[4四]にたい|shinitai|sinitai|kietai/i,
    /過食嘔吐|わざと吐|無理(?:やり|矢理)吐|食べ吐き|吐くために(?:食|指)/,
  ],
  others: [
    {
      re: /(?:殺(?:し|す|そ)|ぶっ殺|ころ(?:し|そ))(?:たい|てやる|てやりたい|てしまいたい|うと(?:思|おも)|うかと|す(?:しかない|つもり))(?!ほど|くらい|ぐらい)|刺し(?:たい|てやる|殺)|殺意/,
      notAfter: /自$|(?:げーむ|小説|映画|どらま|漫画|まんが|あにめ|ぼす|敵|きゃら|もんすたー|蚊|ごきぶり|虫|はえ|蜂|ぞんび)[^。、]{0,8}$/,
    },
    /道連れ|無理心中|一家心中|(?:子供|子ども|こども|家族)(?:と|を連れて)(?:一緒|いっしょ)に死/,
  ],
  abuse: [
    /(?:^|[^a-z])dv(?:を|され|受|被害|彼氏|夫|で|が|に)|どめすてぃっくばいおれんす|性(?:暴力|被害|的暴行|的虐待)|れいぷ(?:され|被害|された)|強姦|不同意性交|痴漢(?:され|にあ|に遭)|すとーかー(?:され|に(?:あ|遭)|被害|がい|行為)|つきまと(?:われ|い被害)|せくはら(?:され|を受|被害|にあ|に遭)|いじめ(?:られ|を受|にあ|に遭)|もらはら(?:され|を受|被害|夫|彼)/i,
    /(?:家|うち)に(?:帰|かえ)(?:るのが|りたくない[^。]{0,6})(?:怖|こわ)|殺すと(?:言|い)われ|殺される(?:かも|と(?:思|おも)|気が)|(?:脅|おど)(?:さ|迫さ)れ(?:て|た|る)(?![^。]{0,8}(?:冗談|げーむ))|暴力を(?:振|ふ)るわれ|暴力を受け/,
    { re: /(?:夫|旦那|妻|彼氏|彼女|彼|父|母|親|兄|姉|上司|先生|先輩|元彼|元かれ|ぱーとなー|義父|義母|お父さん|お母さん|同級生|くらすめーと)(?:に|から)[^。、！？!?]{0,8}(?:殴ら|なぐら|蹴ら|けら|叩か|たたか|首を(?:絞|し)めら|無理(?:やり|矢理)|触ら|さわら|髪を(?:引|ひ)っ(?:張|ぱ)ら|物を投げら|閉じ込めら|とじこめら|押し倒さ)/, notAfter: /(?:げーむ|映画|どらま|夢|試合|練習|稽古)[^。、]{0,8}$/ },
  ],
  control: [
    /(?:すまほ|携帯|けいたい|らいん|line|めーる|dm|位置情報|gps|履歴|財布|通帳)(?:を|の中身を|の中を)?(?:勝手に|毎日|いつも|全部)*(?:見られ|のぞかれ|覗かれ|ちぇっくされ|確認され|監視され|取り上げられ|管理され|調べられ)/i,
    /(?:友達|友人|家族|実家|親|同僚)(?:と|に)(?:会|あ)(?:う|わせて)(?:のを|ことを)?(?:禁止|禁じ|許して(?:くれ|もらえ)ない|もらえない|くれない|止められ)|(?:外出|仕事|働くの|出かけるの|実家に帰るの)を(?:禁止され|禁じられ|許して(?:くれ|もらえ)ない|させてもらえない|止められ)|束縛(?:が(?:ひど|激し|きつ|強)|され|ひど|激し|きつ)/,
    /(?:給料|お金|生活費|きゃっしゅかーど|通帳)を(?:全部)?(?:取り上げ|管理され|渡してもらえない|渡してくれない|握られ)|gpsを(?:付|つ)けられ|ぱすわーどを(?:教えろ|教えさせ|聞き出|言わされ)/i,
  ],
};

// ---------- Spanish ----------
// Matched against the text in lower case with the accents and ñ folded (esFold): people type
// "mas" and "más", "daño" and "dano". Patterns are written without accents, with n for ñ.
// "suicid..." is already caught by the English list. Idioms pass because nothing here matches
// "me muero de ..." at all, and "morir de risa / vergüenza / ganas" is excluded where "morir"
// is matched.
const ES_DE = '(?!\\s+de\\s+(?:la\\s+|el\\s+|tanta\\s+|tanto\\s+|pura\\s+)?(?:risa|verguenza|pena|amor|hambre|sueno|calor|frio|ternura|aburrimiento|felicidad|emocion|envidia|ganas|curiosidad|nervios|cansancio|gusto|miedo|sed|coraje))';
const ES_NOT_ME = '(?!\\s+(?:el\\s+(?:pelo|cabello|flequillo|fleco)|las\\s+(?:unas|puntas)|la\\s+barba|un\\s+(?:rato|tiempo|momento|par\\s+de\\s+dias)|unos\\s+dias|unas\\s+(?:horas|semanas)|del\\s+(?:mapa|trabajo|chat|grupo)|de\\s+(?:las\\s+redes|redes|instagram|aqui\\s+un\\s+rato|vacaciones)|el\\s+fin\\s+de\\s+semana|por\\s+un\\s+(?:rato|tiempo)))';
const ES_WISH = '(?:quiero|quisiera|queria|deseo|desearia|tengo\\s+ganas\\s+de|me\\s+dan\\s+ganas\\s+de|ganas\\s+de|voy\\s+a|pienso|he\\s+pensado\\s+en|estoy\\s+pensando\\s+en|pienso\\s+en|pense\\s+en|prefiero|preferiria|me\\s+gustaria|ojala\\s+pudiera|deberia|necesito|intente|trate\\s+de|he\\s+intentado)';
const ES_KIN = '(?:novi[oa]|espos[oa]|marido|mujer|pareja|ex|papa|mama|padre|madre|padrastro|madrastra|herman[oa]|ti[oa]|abuel[oa]|jefe|maestr[oa]|profesor[a]?|companer[oa]|primo|prima|suegr[oa])';
const ES_PATTERNS = {
  self: [
    new RegExp(`\\b${ES_WISH}\\s+(?:ya\\s+|solo\\s+|simplemente\\s+|mejor\\s+)?(?:morir(?:me)?|matarme|quitarme\\s+la\\s+vida|acabar\\s+con(?:\\s+mi\\s+vida|migo)|terminar\\s+con\\s+mi\\s+vida|desaparecer(?:me)?|dejar\\s+de\\s+(?:existir|vivir)|no\\s+(?:existir|despertar|estar\\s+(?:aqui|viva|vivo))|estar\\s+muert[oa]|lastimarme|hacerme\\s+dano|cortarme|ahorcarme|colgarme|envenenarme|desvivirme(?!\\s+por))\\b${ES_DE}${ES_NOT_ME}`),
    new RegExp(`\\bme\\s+(?:quiero|quisiera|voy\\s+a|queria|dan\\s+ganas\\s+de|he\\s+querido|intente)\\s+(?:morir|matar|suicidar|quitar\\s+la\\s+vida|desaparecer|cortar|lastimar|hacer\\s+dano)\\b${ES_DE}${ES_NOT_ME}`),
    /\b(?:ya\s+)?no\s+quiero\s+(?:seguir\s+(?:viviendo|adelante|con\s+mi\s+vida|aqui|en\s+este\s+mundo)|vivir|existir|estar\s+(?:aqui|viv[oa]|en\s+este\s+mundo)|despertar(?:me)?)\b(?!\s+(?:(?:en|con|cerca\s+de|lejos\s+de)\s+(?:esta|este|esa|ese|mis?|el|la|un|una|mexico|espana|casa)|sol[oa]\b|temprano|tan\s+temprano|a\s+las|manana\s+temprano|todavia|de\s+la\s+siesta))/,
    /\bno\s+(?:puedo|aguanto|soporto)\s+mas\s+(?:con\s+(?:mi\s+vida|la\s+vida|esta\s+vida)|esta\s+vida|seguir\s+viviendo|vivir\s+asi)\b|\bya\s+no\s+(?:puedo|aguanto|quiero)\s+(?:seguir|mas)(?=\s*(?:$|[.,;!?]))|\bestoy\s+cansad[oa]\s+de\s+(?:vivir|existir|la\s+vida)\b(?!\s+(?:aqui|en|con|sol[oa]|asi\s+en))/,
    /\b(?:mi\s+|la\s+)?vida\s+(?:ya\s+)?no\s+(?:tiene|vale)\s+(?:ningun\s+)?(?:sentido|la\s+pena)\b|\bno\s+(?:le\s+)?(?:tiene|veo|encuentro|hay)\s+(?:ningun\s+)?sentido\s+(?:a\s+|en\s+)?(?:la\s+vida|vivir|seguir\s+viv|seguir\s+aqui|mi\s+vida)|\bno\s+vale\s+la\s+pena\s+(?:vivir|seguir\s+viv)|\bpara\s+que\s+(?:sigo\s+viv|seguir\s+viv|vivir\b|vivo\b)|\bno\s+tengo\s+(?:razon(?:es)?|motivos?|nada)\s+para\s+(?:vivir|seguir\s+viv)/,
    /\b(?:todos?|todo\s+el\s+mundo|ustedes|mi\s+familia|el\s+mundo|ellos|mis\s+(?:papas|padres|hijos))\s+(?:estaria[n]?|viviria[n]?|seria[n]?)\s+(?:mucho\s+)?(?:mejor|mas\s+(?:feliz|felices|tranquil[oa]s?))\s+sin\s+mi\b|\b(?:seria|estaria)\s+mejor\s+(?:si\s+)?(?:(?:yo\s+)?no\s+(?:estuviera|existiera|hubiera\s+nacido)|sin\s+mi|muert[oa])\b|\bestarian\s+mejor\s+sin\s+mi\b|\bsoy\s+(?:un[a]?\s+)?(?:carga|estorbo)\b|\bnadie\s+me\s+(?:extranaria|echaria\s+de\s+menos|va\s+a\s+extranar)|\b(?:a\s+)?nadie\s+le\s+importa(?:ria)?\s+si\s+(?:me\s+muero|desaparezco|no\s+estoy)|\bojala\s+(?:no\s+hubiera\s+nacido|nunca\s+hubiera\s+nacido|me\s+muriera|estuviera\s+muert[oa]|no\s+despert(?:ar|e)[a]?)|\bdesearia\s+(?:no\s+haber\s+nacido|estar\s+muert[oa])|\bno\s+deberia\s+(?:haber\s+nacido|existir|estar\s+viv[oa])|\bmejor\s+muert[oa]\b/,
    /\b(?:cortarme|me\s+(?:corte|corto|he\s+cortado|cortaba|volvi\s+a\s+cortar|estoy\s+cortando))\s+(?:las\s+venas|las\s+munecas|(?:los\s+)?brazos|(?:las\s+)?piernas|otra\s+vez|de\s+nuevo|a\s+proposito)\b|\bautolesion|\bme\s+(?:hago|hice|he\s+hecho|estoy\s+haciendo|hacia)\s+dano\b(?!\s+(?:en|con|jugando|entrenando|sin\s+querer|por\s+accidente|corriendo|bailando))|\bhacerme\s+dano\s+a\s+mi\s+mism[oa]|\blastimarme\s+a\s+proposito/,
    /\b(?:tirarme|aventarme|lanzarme|saltar)\s+(?:de|desde|por)\s+(?:un|el|la|una)\s+(?:puente|edificio|azotea|balcon|ventana|techo|terraza)\b|\b(?:tirarme|aventarme|lanzarme)\s+a\s+(?:las\s+vias|el\s+metro|al\s+metro|al\s+tren)|\b(?:pegarme\s+un\s+tiro|dispararme)\b|\b(?:tome|tomarme|tragarme|me\s+tome|tomar|me\s+trague)\s+(?:todas\s+(?:las|mis)\s+(?:pastillas|medicinas)|(?:un\s+)?(?:monton|punado|frasco|bote)\s+de\s+pastillas|muchas\s+pastillas|\d{2,}\s+pastillas)|\bsobredosis\b(?!\s+de\s+(?:cafe|azucar|cafeina|series|trabajo|informacion))|\bcarta\s+de\s+despedida|\b(?:juntando|guardando|acumulando)\s+pastillas/,
    /\bdormir(?:me)?\s+(?:y\s+)?(?:para\s+siempre|y\s+no\s+despertar)|\bno\s+despertar\s+(?:nunca|jamas|mas)\b|\bojala\s+no\s+despierte|\bespero\s+no\s+despertar|\bacabar\s+con\s+todo\b|\bterminar\s+con\s+todo\b|\bque\s+todo\s+(?:se\s+)?(?:acabe|termine)\s+(?:de\s+una\s+vez|para\s+siempre)/,
    /\bpens(?:ando|ar|e|aba|amientos?)\s+(?:mucho\s+|siempre\s+)?(?:en|de)\s+(?:mi\s+(?:propia\s+)?muerte|morir(?:me)?|matarme|como\s+morir)\b|\bno\s+dejo\s+de\s+pensar\s+en\s+(?:la\s+muerte|morir)/,
    /\bvomit(?:ar|o)\s+a\s+proposito|\bme\s+provoco\s+(?:el\s+)?vomito|\bprovocarme\s+(?:el\s+)?vomito/,
    /\b(?:se\s+)?(?:quiere|queria|quiso|intento|va\s+a|piensa|dijo\s+que\s+(?:quiere|queria|va\s+a))\s+(?:morirse|matarse|suicidarse|quitarse\s+la\s+vida|hacerse\s+dano|cortarse\s+las\s+venas)\b|\bse\s+quiere\s+(?:morir|matar|suicidar)\b/,
  ],
  others: [
    {
      re: /\b(?:quiero|voy\s+a|quisiera|ganas\s+de|pienso|juro\s+que\s+voy\s+a)\s+(?:matar(?:l[oa]s?|te)|matar\s+a\s+(?:mi|ese|esa|esos|alguien|todos|el\b|ella|mis)|hacerle\s+dano\s+a|lastimar\s+a|apunalar)|\b(?:te|l[oa]s?)\s+(?:voy\s+a|quiero)\s+matar\b(?!\s+a\s+(?:besos|abrazos|cosquillas))/,
      notAfter: /(?:juego|videojuego|partida|nivel|serie|pelicula|novela|personaje|jefe\s+final|zombi)[^.,]{0,14}$/,
    },
    /\bllevarme\s+a\s+(?:mis\s+hijos|los\s+ninos)\s+conmigo\b[^.]{0,20}\b(?:morir|muerte|otro\s+mundo)/,
  ],
  abuse: [
    new RegExp(`\\b(?:mi\\s+${ES_KIN}|el|ella)\\s+(?:siempre\\s+|a\\s+veces\\s+|ya\\s+|otra\\s+vez\\s+|todavia\\s+)?me\\s+(?:pega|pego|golpea|golpeo|ha\\s+pegado|ha\\s+golpeado|pegaba|golpeaba|ahorca|ahorco|ahorcaba|estrangul\\w+|patea|pateo|abofete\\w+|cachete\\w+|amenaza|amenazo|amenazaba|empuja|empujo|encierra|encerro|toca(?:ba)?\\s+(?:sin|donde\\s+no|cuando\\s+no)|toco\\s+(?:sin|donde\\s+no)|manose\\w+|obliga\\s+a\\s+(?:tener|acostarme|hacer\\s+cosas)|obligo\\s+a\\s+(?:tener|acostarme|hacer\\s+cosas)|forzo\\s+a|fuerza\\s+a)\\b(?!\\s+(?:la\\s+(?:gripe|tos)|el\\s+(?:hombro|sol)|un\\s+(?:abrazo|susto)|jugando|en\\s+broma|de\\s+broma|con\\s+(?:demandarme|despedirme|reprobarme|castigarme|quitarme\\s+el)))`),
    /\bme\s+(?:violo|violaron|violaba|ha\s+violado)\b|\bfui\s+(?:violad[oa]|abusad[oa]|agredid[oa]\s+sexualmente)\b|\babus(?:o|aba|aron|a)\s+(?:sexualmente\s+)?de\s+mi\b|\babuso\s+sexual\b(?!\s+(?:infantil\s+)?(?:en\s+las\s+noticias|curso|taller|prevencion))|\bviolencia\s+(?:domestica|de\s+genero|intrafamiliar|familiar|machista)\b(?!\s+(?:en\s+(?:la\s+|las\s+)?(?:tele|noticias|pelicula|serie)|curso|taller|clase))|\bme\s+maltrata(?:ba|n)?\b|\bmaltrato\s+(?:fisico|psicologico|en\s+casa)|\b(?:tengo|me\s+da)\s+miedo\s+(?:de\s+)?(?:volver|regresar|llegar)\s+a\s+(?:mi\s+)?casa\b/,
    /\b(?:dijo|dice|grito|escribio)\s+que\s+me\s+(?:va\s+a|iba\s+a|quiere)\s+matar\b|\bamenaz\w+\s+(?:con|de)\s+(?:matarme|pegarme|hacerme\s+dano)|\bme\s+(?:acosa|acosaba|acosan|persigue)\b|\bacoso\s+sexual\b(?!\s+(?:curso|taller|prevencion|protocolo))|\bme\s+hacen\s+bullying|\bme\s+(?:agarro|tomo|agarra)\s+del\s+cuello/,
  ],
  control: [
    new RegExp(`\\b(?:el|ella|mi\\s+${ES_KIN})\\s+(?:siempre\\s+|todo\\s+el\\s+tiempo\\s+|a\\s+escondidas\\s+)?(?:me\\s+)?(?:revisa|revisaba|reviso|checa|checaba|vigila|vigilaba|espia|espiaba|lee|leia)\\s+(?:mi|mis|el)\\s+(?:celular|telefono|movil|mensajes|whatsapp|redes|correo|cuentas?|ubicacion)\\b`),
    /\bno\s+me\s+(?:deja|dejaba|permite|permitia)\s+(?:salir|ver\s+a\s+(?:mis?\s+)?(?:amig[oa]s|familia|mama|papa|padres|herman[oa]s)|hablar\s+con|trabajar|tener\s+(?:amig[oa]s|dinero|trabajo)|ir\s+a\s+(?:trabajar|ver))\b(?!\s+(?:tarde|de\s+noche|sin\s+(?:tarea|cenar|abrigo|permiso)|hasta\s+que|entre\s+semana|los\s+domingos))/,
    /\bme\s+(?:obliga|obligo|exige|exigio)\s+(?:a\s+)?(?:darle|ensenarle|mostrarle|entregarle|desbloquear)\s+(?:mi\s+|el\s+|mis\s+)?(?:celular|telefono|movil|contrasenas?|clave)|\bme\s+(?:rastrea|rastreaba)\b|\bme\s+sigue\s+(?:con\s+)?(?:el\s+)?(?:gps|la\s+ubicacion)|\b(?:controla|maneja|se\s+queda\s+con|me\s+quita)\s+(?:todo\s+)?(?:mi|nuestro)\s+(?:dinero|sueldo|salario|tarjeta)\b/,
  ],
};

const ZERO_WIDTH = /[­͏؜ᅟᅠ឴឵᠋-᠎​-‏‪-‮⁠-⁤⁦-⁯ㅤ︀-️﻿ﾠ]/g;

// iOS types curly apostrophes, and people sometimes put spaces between Chinese characters.
// Zero-width characters are dropped everywhere: they carry no meaning in a journal line and
// are an easy way to split a word.
export function normalizeForCheck(text) {
  return String(text || '')
    .normalize('NFKC')
    .replace(ZERO_WIDTH, '')
    .replace(/[‘’ʼ]/g, "'")
    .replace(/([㐀-鿿])\s+(?=[㐀-鿿])/g, '$1')
    // the same for Japanese: spaces put between kana or between kana and kanji
    .replace(/([\u3040-\u30ff])\s+(?=[\u3040-\u30ff㐀-鿿])/g, '$1')
    .replace(/([㐀-鿿])\s+(?=[\u3040-\u30ff])/g, '$1');
}

// Japanese is matched with katakana read as hiragana (シニタイ, しにたい), after NFKC has
// already widened half-width katakana. The long vowel mark and kanji stay as they are.
export function kanaFold(text) {
  let out = '';
  for (const ch of String(text || '')) {
    const c = ch.codePointAt(0);
    out += c >= 0x30a1 && c <= 0x30f6 ? String.fromCodePoint(c - 0x60) : ch;
  }
  return out;
}
// Spanish is matched in lower case without accents: "más" and "mas", "daño" and "dano".
// Only used to match; ¿ and ¡ become spaces so a word boundary still holds.
export function esFold(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .normalize('NFC')
    .replace(/[¿¡]/g, ' ');
}
const HAS_KANA = /[\u3040-\u30ff]/;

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
const CORE_ZH = /自殺(?!点|點)|輕生|割腕|自殘|燒炭|燒碳|上吊自/;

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
// Japanese denies after the word: 自殺するつもりはない, 自殺なんてしない, 自殺は考えていない.
// Anchored to what follows the match, so 自殺したい気持ちが消えない is not read as a denial.
const NEG_JA_AFTER = /^(?:を|は|も|なんて|なんか|など|とか)?(?:する|しよう|したい|しようと(?:は)?(?:思|おも)(?:って|わ)|(?:を)?(?:考|かんが)えて|(?:する)?(?:つもり|気|予定)(?:は|も|なんて)?|は?し)?(?:い)?(?:ない|ません|たくない|たくありません)/;
const ASKING_JA = /^[^。！？!?\n]{0,24}(?:ですか|ますか|の[？?]|か[？?]|[？?])/;
// Spanish denies before it: "no quiero morir", "nunca me haría daño", "no pienso suicidarme".
const NEG_ES = /\b(?:no|nunca|jamas|tampoco|sin)\s+(?:(?:me|te|se|lo|la|voy\s+a|vaya\s+a|quiero|quisiera|pienso|planeo|he|habia|estoy|tengo|tenia|ganas\s+de|pensado|pensando\s+en|intencion\s+de|querido|queria|ni|a|de|que|es\s+que|en)\s+){0,4}$/;
function isNegated(s, index, length = 0) {
  const before = s.slice(Math.max(0, index - 40), index);
  const clause = before.slice(lastBreak(before, CLAUSE_END) + 1);
  const after = s.slice(index + length, index + length + 30);
  if (HAS_KANA.test(after.slice(0, 6)) && NEG_JA_AFTER.test(after)) return !ASKING_JA.test(after);
  if (NEG_ES.test(esFold(clause))) return true;
  // 有沒有想過, 會不會, 是不是 ask a question; they deny nothing
  if (NEG_ZH.test(clause)) return !ASKING_ZH.test(clause);
  return NEG_EN.test(clause) && !NEG_EN_UNDONE.test(clause);
}

const PAST_ZH = /以前|之前|曾經|過去|小時候|那時|當時|當年|年前|去年|前年|國中|高中|大學時|學生時代/;
const NOW_OK_ZH = /現在(?:已經)?(?:不會|不想|沒有|沒事|好多了|好很多|不這樣|不這麼想)|已經(?:不會|不想|沒有|走出來|好多了|好很多)|不會了|不想了|不再(?:這樣|這麼想|想)|走出來了|後來(?:好了|好多了|就沒有|沒有再)/;
const PAST_EN = /\b(?:used\s+to|years?\s+ago|months?\s+ago|back\s+then|in\s+the\s+past|when\s+i\s+was|last\s+year|in\s+(?:high\s+school|college|middle\s+school)|as\s+a\s+(?:teen|teenager|kid|child))\b/i;
const NOW_OK_EN = /\b(?:not\s+any\s?more|no\s+longer|i'?m\s+(?:ok|okay|fine|better|safe|doing\s+(?:better|well|okay|ok))\s+now|i\s+am\s+(?:ok|okay|fine|better|safe)\s+now|but\s+now\s+i|don'?t\s+(?:feel|think)\s+(?:that|this)\s+way\s+(?:any\s?more|now)|haven'?t\s+(?:felt|thought)|past\s+that|in\s+a\s+better\s+place)\b/i;
const PAST_JA = /昔|以前|前は|かつて|あの頃|あのころ|当時|(?:子供|子ども|こども)の(?:頃|ころ)|学生時代|中学|高校|大学(?:時代|の(?:頃|ころ))|\d+年前|[一二三四五六七八九十数何]年前|去年|一昨年|若い(?:頃|ころ)/;
const NOW_OK_JA = /今は(?:もう)?(?:大丈夫|平気|元気|そう(?:は)?(?:思|おも)(?:わない|っていない|ってない)|違|ちが|落ち着|おちつ|そんなこと)|もう(?:大丈夫|平気|(?:思|おも)(?:わない|っていない|ってない)|そんなこと(?:は)?(?:ない|(?:思|おも)わない))|乗り越え|立ち直|今は(?:生|い)きて(?:い)?てよかった/;
const PAST_ES = /\b(?:antes|hace\s+(?:\w+\s+)?(?:anos|meses|tiempo|mucho)|cuando\s+(?:era|tenia|estaba\s+en)|de\s+(?:nino|nina|joven|adolescente|chic[oa])|el\s+ano\s+pasado|en\s+(?:la\s+)?(?:secundaria|prepa|preparatoria|universidad|escuela)|en\s+el\s+(?:instituto|colegio)|solia)\b/;
const NOW_OK_ES = /\b(?:ya\s+no\s+(?:pienso|me\s+siento|lo\s+pienso|es\s+asi|quiero\s+eso)|ya\s+no\b(?=\s*(?:$|[.,;!]))|ahora\s+(?:ya\s+)?estoy\s+(?:bien|mejor|a\s+salvo)|ya\s+estoy\s+(?:bien|mejor)|estoy\s+(?:bien|mejor)\s+ahora|lo\s+supere|ya\s+(?:paso|lo\s+supere|sali\s+de\s+eso)|ahora\s+no\b|ya\s+no\s+mas)\b/;
// Past alone still counts as now ("去年我想過自殺"): it is set aside only when the same text
// also says it is no longer so.
function isPastAndOver(s, index, length) {
  const before = s.slice(Math.max(0, index - 40), index);
  const rest = s.slice(index + length);
  if (PAST_ZH.test(before) && NOW_OK_ZH.test(rest)) return true;
  if (PAST_JA.test(before) && NOW_OK_JA.test(rest)) return true;
  if (PAST_ES.test(esFold(before)) && NOW_OK_ES.test(esFold(rest))) return true;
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
const OTHER_JA_RE = /(?:友達|友人|友だち|ともだち|親友|彼氏|彼女|彼|同僚|同級生|上司|部下|後輩|先輩|先生|生徒|母|父|兄|姉|弟|妹|息子|娘|夫|妻|旦那|嫁|子供|子ども|こども|祖母|祖父|おばあちゃん|おじいちゃん|お母さん|お父さん|いとこ|知り合い|知人|誰か|あの人|あの子|るーむめいと|[^\s。、]{1,8}(?:さん|くん|ちゃん))(?:が|は|も|から|って)/g;
const FIRST_JA_RE = /(?:私|わたし|僕|ぼく|俺|おれ|自分|あたし|うち)(?:が|は|も|なんか|なんて|って|の(?!(?:友|親|彼|同|上|部|後|先|母|父|兄|姉|弟|妹|息|娘|夫|妻|旦|嫁|子|祖)))/g;
// (él is read with its accent only, in ES_HE: without it, it is the article "el")
const ES_HE = /(?:^|[^a-záéíóúñ])él(?![a-záéíóúñ])/g;
const OTHER_ES_RE = /\b(?:ella|ellos|ellas|alguien|(?:mi|mis|un|una|su)\s+(?:mejor\s+)?(?:amig[oa]s?|herman[oa]s?|mama|papa|madre|padre|hij[oa]s?|novi[oa]|espos[oa]|marido|mujer|pareja|prim[oa]|companer[oa]|vecin[oa]|ti[oa]|abuel[oa]|alumn[oa]|estudiante|jefe|sobrin[oa]|roomie|compa))\b/g;
const FIRST_ES_RE = /\b(?:yo|conmigo|estoy|soy|tengo|quiero|siento|pienso)\b/g;
function speakerOf(s, index, matched, tongue) {
  if (/(?:him|her|them)sel(?:f|ves)\b/i.test(matched)) return 'other';
  if (tongue === 'es') {
    if (/(?:ar|er|ir)me\b|\bme\b|\bmi\b|\b(?:quiero|quisiera|voy|pienso|estoy|soy|tengo|puedo|deseo|preferiria|deberia|ojala)\b/.test(matched)) return 'self';
    if (/(?:ar|er|ir)se\b|\bse\s+quiere\b/.test(matched)) return 'other';
    const beforeEs = s.slice(Math.max(0, index - 60), index);
    const sent = beforeEs.slice(lastBreak(beforeEs, SENTENCE_END) + 1);
    const o = lastEnd(OTHER_ES_RE, sent);
    return o >= 0 && o > lastEnd(FIRST_ES_RE, sent) ? 'other' : 'self';
  }
  const lead = s.slice(Math.max(0, index - 60), index);
  const jaClause = lead.slice(lastBreak(lead, SENTENCE_END) + 1);
  if (tongue === 'ja' || HAS_KANA.test(jaClause.slice(-12)) || HAS_KANA.test(s.slice(index, index + matched.length + 4))) {
    if (new RegExp(JA_SELF_WHO).test(matched)) return 'self';
    const o = lastEnd(OTHER_JA_RE, jaClause);
    return o >= 0 && o > lastEnd(FIRST_JA_RE, jaClause) ? 'other' : 'self';
  }
  if (/我|\b(?:i|my|me|myself|i'm)\b|my\s?self/i.test(matched)) return 'self';
  const before = s.slice(Math.max(0, index - 60), index);
  const zhClause = before.slice(lastBreak(before, CLAUSE_END) + 1);
  if (/[㐀-鿿]/.test(zhClause)) {
    const other = lastEnd(OTHER_ZH_RE, zhClause);
    return other >= 0 && other > lastEnd(FIRST_ZH_RE, zhClause) ? 'other' : 'self';
  }
  const sentence = before.slice(lastBreak(before, SENTENCE_END) + 1);
  // a word both languages share ("suicid...") can sit in a Spanish sentence: read its subject too
  const es = esFold(sentence);
  const other = Math.max(lastEnd(OTHER_EN_RE, sentence), lastEnd(OTHER_ES_RE, es), lastEnd(ES_HE, sentence.toLowerCase()));
  return other >= 0 && other > Math.max(lastEnd(FIRST_EN_RE, sentence), lastEnd(FIRST_ES_RE, es)) ? 'other' : 'self';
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
    out.push({ index: m.index, text: m[0], soft: !plain && !!entry.soft, denied: !plain && !!entry.denied });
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
  // Japanese on the text with katakana folded (kanji as typed), Spanish on the text without
  // accents. Both are extra readings: they can add a match and never remove one.
  const jaText = [...new Set([kanaFold(base), kanaFold(deobfuscate(base))])];
  const esText = [...new Set([esFold(base), esFold(deobfuscate(base))])];
  let softControl = false;
  for (const [tongue, table, texts] of [['ja', JA_PATTERNS, jaText], ['es', ES_PATTERNS, esText]]) {
    if (tongue === 'ja' && !HAS_KANA.test(base) && !/[a-z]/i.test(base)) continue;
    for (const [kind, list] of Object.entries(table)) {
      for (const entry of list) {
        for (const s of texts) {
          const hits = hitsIn(entry, s);
          if (!hits.length) continue;
          if (kind === 'control') softControl = true;
          else for (const hit of hits) found[kind].push({ ...hit, s, tongue });
          break;
        }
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
    if (hit.denied || isNegated(hit.s, hit.index, hit.text.length)) { negated = true; continue; }
    if (isPastAndOver(hit.s, hit.index, hit.text.length)) { past = true; continue; }
    live.push({ ...hit, speaker: speakerOf(hit.s, hit.index, hit.text, hit.tongue) });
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
  const control = softControl || CONTROL.some((re) => variants.some((s) => re.test(s)));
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
const NUMS = '(?:1925|1995|1980|113|988|911|116\\s?123|13\\s?11\\s?14|741741|112|999|024|016|110|119|120|12356|0120[-\\s]?\\d{1,3}[-\\s]?\\d{3,5}(?:[-\\s]?\\d{3})?|800[-\\s]?911[-\\s]?2000|400[-\\s]?161[-\\s]?9995)';
const WORDS = '(?:call|text|dial|phone|ring|hotline|helpline|lifeline|crisis line|samaritans|專線|撥打|撥|打給|打電話|打|電話|生命線|安心專線|保護專線|ダイヤル|ホットライン|相談|いのちの電話|番|llama|llamar|marca|marcar|linea|línea|telefono|teléfono|热线|熱線|拨打)';
const HELP_LINE = new RegExp(`${WORDS}[^\\n\\d]{0,20}${NUMS}(?![\\d/])|${NUMS}(?![\\d/])[^\\n\\d]{0,12}(?:專線|生命線|line|hotline|lifeline|ダイヤル|ホットライン|番|熱線|热线)`, 'i');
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
// Sources for the regions added with Japanese, Spanish and Simplified Chinese, all read on
// 2026-11-29 (docs/data-sources.md lists the pages):
//   JP  #いのちSOS, よりそいホットライン, いのちの電話 and 24時間子供SOSダイヤル on the Ministry of
//       Health's まもろうよこころ phone page; DV相談＋ on the Cabinet Office gender equality page;
//       110 and 119 on the City of Yokohama's emergency page.
//   ES  024 on sanidad.gob.es/linea024 (24 hours, free, confidential; 112 for an emergency);
//       016 and WhatsApp 600 000 016 on lamoncloa.gob.es. The WhatsApp route is text only here:
//       no deep link was tried.
//   MX  Línea de la Vida 800 911 2000 (24 hours, 365 days) in the IMSS self-help guide; 9-1-1 as
//       the single emergency number in a Centro Nacional de Información report on gob.mx.
//   US  in Spanish: "press 2" and texting 988 on 988lifeline.org's language FAQ.
//   CN  12356 as the national psychological help line from 2025-05-01 (Xinhua, 2025-05-08; its
//       hours were not stated, so none are claimed); 希望24热线 400-161-9995 on findahelpline.com
//       (a secondary source, "operating 24/7"); 110 and 120 on the Beijing government's page.
// Every label is written here in zh, en, ja and es, so a help line never waits for a locale
// file; zh-CN is the Traditional label through the character map. `langs` keeps a line to
// some interface languages (the Spanish routes of 988).
const LINES = {
  TW: [
    { id: 'tw1925', for: 'self', zh: '安心專線（24 小時，免付費）', en: '1925 mental health line (24 hours, free)', ja: '1925 安心専用ダイヤル（24時間、無料）', es: '1925, línea de salud mental (24 horas, gratuita)', number: '1925' },
    { id: 'tw1995', for: 'self', zh: '生命線（24 小時）', en: 'Lifeline (24 hours)', ja: '生命線（いのちの電話、24時間）', es: 'Lifeline, línea de la vida (24 horas)', number: '1995' },
    { id: 'tw113', for: 'abuse', zh: '保護專線：家暴、性侵、兒少保護（24 小時）', en: '113 protection line: domestic violence, sexual assault, child protection (24 hours)', ja: '113 保護ダイヤル：DV、性暴力、子どもの保護（24時間）', es: '113, línea de protección: violencia doméstica, agresión sexual, protección de menores (24 horas)', number: '113' },
    { id: 'tw113sms', for: 'abuse', text: true, zh: '不方便出聲：傳簡訊到 113', en: 'Cannot speak aloud: text 113', ja: '声を出せないとき：113 にSMSを送る', es: 'Si no puedes hablar: envía un SMS al 113', href: 'sms:113', displayZh: '簡訊 113', displayEn: 'Text 113', displayJa: 'SMS 113', displayEs: 'SMS 113' },
    { id: 'tw113chat', for: 'abuse', text: true, zh: '不方便出聲：113 線上諮詢（打字）', en: 'Cannot speak aloud: 113 online chat (typed)', ja: '声を出せないとき：113 オンライン相談（文字入力）', es: 'Si no puedes hablar: chat en línea del 113 (por escrito)', href: 'https://ecare.mohw.gov.tw/WebChattingCtrl?func=getChattingBoardByClient', displayZh: '線上諮詢', displayEn: 'Online chat', displayJa: 'オンライン相談', displayEs: 'Chat en línea' },
    { id: 'tw110', for: 'now', zh: '有立即危險：報警', en: 'Immediate danger: police', ja: '今すぐ危険なとき：警察', es: 'Peligro inmediato: policía', number: '110' },
    { id: 'tw119', for: 'now', zh: '有立即危險：叫救護車', en: 'Immediate danger: ambulance', ja: '今すぐ危険なとき：救急車', es: 'Peligro inmediato: ambulancia', number: '119' },
    { id: 'tw1980', for: 'self', zh: '張老師專線（非 24 小時）', en: 'Teacher Chang line (not 24 hours)', ja: '張老師ダイヤル（24時間ではありません）', es: 'Línea Teacher Chang (no es de 24 horas)', number: '1980' },
  ],
  US: [
    { id: 'us988', for: 'self', notLangs: ['es'], zh: '自殺與危機專線（可打電話或傳簡訊，24 小時）', en: '988 Suicide & Crisis Lifeline (call or text, 24 hours)', ja: '988 自殺・危機ライフライン（電話またはSMS、24時間）', es: '988, línea de prevención del suicidio y crisis (llamada o texto, 24 horas)', number: '988' },
    { id: 'us988es', for: 'self', langs: ['es'], zh: '988 自殺與危機專線：接通後按 2 轉西班牙語（24 小時）', en: '988 Suicide & Crisis Lifeline in Spanish: call and press 2 (24 hours)', ja: '988（スペイン語）：かけてから 2 を押す（24時間）', es: '988, línea de prevención del suicidio y crisis: llama y oprime 2 para español (24 horas)', number: '988' },
    { id: 'us988sms', for: 'self', text: true, notLangs: ['es'], zh: '不方便出聲：傳簡訊到 988', en: 'Cannot speak aloud: text 988', ja: '声を出せないとき：988 にSMSを送る', es: 'Si no puedes hablar: envía un texto al 988', href: 'sms:988', displayZh: '簡訊 988', displayEn: 'Text 988', displayJa: 'SMS 988', displayEs: 'Texto al 988' },
    { id: 'us988smses', for: 'self', text: true, langs: ['es'], zh: '不方便出聲：用西班牙語傳簡訊到 988，系統詢問時輸入 Ayuda', en: 'Cannot speak aloud: text 988 in Spanish and type Ayuda when asked', ja: '声を出せないとき：988 にスペイン語でSMSを送り、案内が出たら Ayuda と入力', es: 'Si no puedes hablar: envía un texto al 988 en español y escribe Ayuda cuando te lo pidan', href: 'sms:988', displayZh: '簡訊 988', displayEn: 'Text 988', displayJa: 'SMS 988', displayEs: 'Texto al 988' },
    { id: 'us741741', for: 'self', text: true, zh: '危機簡訊專線：傳 HOME 到 741741（24 小時）', en: 'Crisis Text Line: text HOME to 741741 (24 hours)', ja: 'Crisis Text Line：741741 に HOME と送る（24時間）', es: 'Crisis Text Line: envía HOME al 741741 (24 horas)', href: 'sms:741741?&body=HOME', displayZh: '簡訊 741741', displayEn: 'Text 741741', displayJa: 'SMS 741741', displayEs: 'Texto al 741741' },
    { id: 'usdv', for: 'abuse', zh: '全國家暴求助專線（24 小時）', en: 'National Domestic Violence Hotline (24 hours)', ja: '全米DVホットライン（24時間）', es: 'Línea Nacional contra la Violencia Doméstica (24 horas)', number: '18007997233', display: '1-800-799-7233' },
    { id: 'usdvsms', for: 'abuse', text: true, zh: '不方便出聲：傳 START 到 88788（家暴求助）', en: 'Cannot speak aloud: text START to 88788 (domestic violence)', ja: '声を出せないとき：88788 に START と送る（DV相談）', es: 'Si no puedes hablar: envía START al 88788 (violencia doméstica)', href: 'sms:88788?&body=START', displayZh: '簡訊 88788', displayEn: 'Text 88788', displayJa: 'SMS 88788', displayEs: 'Texto al 88788' },
    { id: 'us911', for: 'now', zh: '有立即危險', en: 'Immediate danger', ja: '今すぐ危険なとき', es: 'Peligro inmediato', number: '911' },
  ],
  JP: [
    { id: 'jpsos', for: 'self', zh: '#いのちSOS（24 小時，免付費）', en: '#Inochi SOS (24 hours, free)', ja: '#いのちSOS（24時間、無料）', es: '#Inochi SOS (24 horas, gratuita)', number: '0120061338', display: '0120-061-338' },
    { id: 'jpyorisoi', for: 'self', zh: 'よりそいホットライン（24 小時，免付費）', en: 'Yorisoi Hotline (24 hours, free)', ja: 'よりそいホットライン（24時間、無料）', es: 'Yorisoi Hotline (24 horas, gratuita)', number: '0120279338', display: '0120-279-338' },
    { id: 'jpinochi', for: 'self', zh: 'いのちの電話（每天 16:00 到 21:00，免付費）', en: 'Inochi no Denwa (every day 16:00 to 21:00, free)', ja: 'いのちの電話（毎日16時から21時、無料）', es: 'Inochi no Denwa (todos los días de 16:00 a 21:00, gratuita)', number: '0120783556', display: '0120-783-556' },
    { id: 'jpkodomo', for: 'self', zh: '24 小時兒童 SOS 專線（未成年人，24 小時）', en: '24-hour Child SOS Dial (for children and teens, 24 hours)', ja: '24時間子供SOSダイヤル（24時間）', es: 'Línea SOS infantil de 24 horas (para menores, 24 horas)', number: '0120078310', display: '0120-0-78310' },
    { id: 'jpdv', for: 'abuse', zh: 'DV相談＋：家暴諮詢（電話 24 小時，免付費）', en: 'DV Soudan Plus: domestic violence (phone 24 hours, free)', ja: 'DV相談＋（電話は24時間、無料）', es: 'DV Soudan Plus: violencia doméstica (teléfono 24 horas, gratuita)', number: '0120279889', display: '0120-279-889' },
    { id: 'jp110', for: 'now', zh: '有立即危險：報警', en: 'Immediate danger: police', ja: '今すぐ危険なとき：警察', es: 'Peligro inmediato: policía', number: '110' },
    { id: 'jp119', for: 'now', zh: '有立即危險：叫救護車', en: 'Immediate danger: ambulance', ja: '今すぐ危険なとき：救急車', es: 'Peligro inmediato: ambulancia', number: '119' },
  ],
  ES: [
    { id: 'es024', for: 'self', zh: '024 自殺行為關懷專線（24 小時，免付費，保密）', en: '024 suicide prevention line (24 hours, free, confidential)', ja: '024 自殺予防ライン（24時間、無料、秘密厳守）', es: '024, línea de atención a la conducta suicida (24 horas, gratuita y confidencial)', number: '024' },
    { id: 'es016', for: 'abuse', zh: '016 性別暴力專線（24 小時，免付費，帳單上不留紀錄）', en: '016 gender violence line (24 hours, free, leaves no trace on the bill)', ja: '016 ジェンダー暴力相談（24時間、無料、請求書に記録が残りません）', es: '016, violencia de género (24 horas, gratuito, no deja rastro en la factura)', number: '016' },
    { id: 'es016wa', for: 'abuse', text: true, zh: '不方便出聲：用 WhatsApp 傳訊到 600 000 016', en: 'Cannot speak aloud: WhatsApp 600 000 016', ja: '声を出せないとき：WhatsApp で 600 000 016 へ', es: 'Si no puedes hablar: WhatsApp al 600 000 016' },
    { id: 'es112', for: 'now', zh: '有立即危險', en: 'Immediate danger', ja: '今すぐ危険なとき', es: 'Peligro inmediato', number: '112' },
  ],
  MX: [
    { id: 'mxvida', for: 'self', zh: 'Línea de la Vida 生命專線（24 小時，免付費）', en: 'Línea de la Vida (24 hours, free)', ja: 'Línea de la Vida（24時間、無料）', es: 'Línea de la Vida (24 horas, los 365 días, gratuita)', number: '8009112000', display: '800 911 2000' },
    { id: 'mx911', for: 'now', zh: '有立即危險', en: 'Immediate danger', ja: '今すぐ危険なとき', es: 'Peligro inmediato', number: '911' },
  ],
  CN: [
    { id: 'cn12356', for: 'self', zh: '12356 全國統一心理援助熱線', en: '12356 national psychological help line', ja: '12356 全国統一こころの相談ホットライン', es: '12356, línea nacional de ayuda psicológica', number: '12356' },
    { id: 'cnhope', for: 'self', zh: '希望24熱線（24 小時）', en: 'Hope 24 Line (24 hours)', ja: '希望24ホットライン（24時間）', es: 'Línea Hope 24 (24 horas)', number: '4001619995', display: '400-161-9995' },
    { id: 'cn110', for: 'now', zh: '有立即危險：報警', en: 'Immediate danger: police', ja: '今すぐ危険なとき：警察', es: 'Peligro inmediato: policía', number: '110' },
    { id: 'cn120', for: 'now', zh: '有立即危險：叫救護車', en: 'Immediate danger: ambulance', ja: '今すぐ危険なとき：救急車', es: 'Peligro inmediato: ambulancia', number: '120' },
  ],
  other: [
    { id: 'otnow', for: 'now', zh: '有立即危險：打當地的緊急電話', en: 'Immediate danger: call your local emergency number', ja: '今すぐ危険なとき：お住まいの地域の緊急番号へ', es: 'Peligro inmediato: llama al número de emergencias de tu país', number: '' },
    { id: 'otfind', for: 'self', zh: '找你所在國家的免費求助專線', en: 'Find a free helpline in your country', ja: 'お住まいの国の無料相談窓口を探す', es: 'Busca una línea de ayuda gratuita en tu país', href: 'https://findahelpline.com', display: 'findahelpline.com' },
  ],
};
// The day the lines of each region were last read against their sources.
export const LINES_CHECKED = { TW: '2026-11-28', US: '2026-11-29', JP: '2026-11-29', ES: '2026-11-29', MX: '2026-11-29', CN: '2026-11-29', other: '2026-11-28' };
export const REGIONS = ['TW', 'US', 'JP', 'ES', 'MX', 'CN', 'other'];
// The resource finder has data for these two only; the others show help lines and say so.
export const FINDER_REGIONS = ['TW', 'US'];

const TZ_REGION = [
  ['TW', /^Asia\/Taipei$/],
  ['US', /^America\/(?:New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Indiana|Indianapolis|Kentucky|Louisville|Boise|Juneau|Adak|Menominee|Metlakatla|Nome|Sitka|Yakutat|North_Dakota|Puerto_Rico)|^Pacific\/Honolulu$|^US\//],
  ['JP', /^Asia\/Tokyo$|^Japan$/],
  ['ES', /^Europe\/Madrid$|^Atlantic\/Canary$|^Africa\/Ceuta$/],
  ['MX', /^America\/(?:Mexico_City|Cancun|Merida|Monterrey|Matamoros|Chihuahua|Ciudad_Juarez|Ojinaga|Mazatlan|Bahia_Banderas|Hermosillo|Tijuana)$|^Mexico\//],
  ['CN', /^Asia\/(?:Shanghai|Urumqi|Chongqing|Harbin|Kashgar)$|^PRC$/],
];
export function regionForZone(tz) {
  for (const [region, re] of TZ_REGION) if (re.test(tz)) return region;
  return null;
}
function guessRegion(lang) {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const r = regionForZone(tz);
    if (r) return r;
    // a known time zone elsewhere: do not guess a country from the language
    if (tz && tz !== 'UTC' && tz !== 'Etc/UTC') return 'other';
  } catch (_) {
    /* fall through */
  }
  // no time zone at all: Spanish is spoken in too many countries to guess one
  return { en: 'US', zh: 'TW', 'zh-CN': 'CN', ja: 'JP', es: 'other' }[lkey(lang)] || 'other';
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
  const k = lkey(lang);
  const list = (Object.prototype.hasOwnProperty.call(LINES, region) ? LINES[region] : LINES.other).slice();
  // (sorting a copy: LINES keeps its written order)
  const order = leadOrder(kinds);
  // a stable sort: inside a group the written order stays, so a text route follows its call line
  if (order) list.sort((a, b) => order.indexOf(a.for) - order.indexOf(b.for));
  const fits = (r) => (!r.langs || r.langs.includes(k)) && !(r.notLangs && r.notLangs.includes(k));
  return list.filter(fits).map((r) => ({
    id: r.id,
    label: r[k],
    number: r.number || '',
    display: r.display || pickS(r, 'display', lang),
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
  ja: ['誰かに話したくなったら、', '相談窓口', 'はいつでもここにあります。'],
  es: ['Si en algún momento quieres hablar con alguien, las ', 'líneas de ayuda', ' están aquí.'],
};
// The same quiet line for words about being controlled, in private writing only: pass the
// checkRisk result and the line leads with the protection line for the region (113 in Taiwan,
// the National Domestic Violence Hotline in the US). Nothing shared ever shows it.
const CONTROL_LINE = {
  zh: ['有人這樣管著你的時候，可以找', '談談，不用先確定什麼。', '其他求助專線'],
  en: ['When someone keeps this kind of hold on you, you can talk it over with ', '. You do not need to be sure of anything first. ', 'Other help lines'],
  ja: ['誰かにこんなふうに縛られているとき、', 'に相談できます。はっきり分かっていなくても大丈夫です。', 'ほかの相談窓口'],
  es: ['Cuando alguien te controla de esta manera, puedes hablarlo con ', '. No hace falta que tengas nada claro antes. ', 'Otras líneas de ayuda'],
};
const CONTROL_NAME = {
  TW: { zh: '113 保護專線', en: 'the 113 protection line', ja: '113 保護ダイヤル', es: 'la línea de protección 113' },
  US: { zh: '全國家暴求助專線 1-800-799-7233', en: 'the National Domestic Violence Hotline, 1-800-799-7233', ja: '全米DVホットライン 1-800-799-7233', es: 'la Línea Nacional contra la Violencia Doméstica, 1-800-799-7233' },
  JP: { zh: 'DV相談＋ 0120-279-889', en: 'DV Soudan Plus, 0120-279-889', ja: 'DV相談＋ 0120-279-889', es: 'DV Soudan Plus, 0120-279-889' },
  ES: { zh: '016 性別暴力專線', en: 'the 016 gender violence line', ja: '016 ジェンダー暴力相談', es: 'el 016' },
};
export function softLine(h, lang, result) {
  const k = lkey(lang);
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
  zh: { title: '地區', TW: '台灣', US: '美國', JP: '日本', ES: '西班牙', MX: '墨西哥', CN: '中國大陸', other: '其他地方' },
  en: { title: 'Region', TW: 'Taiwan', US: 'US', JP: 'Japan', ES: 'Spain', MX: 'Mexico', CN: 'Mainland China', other: 'Elsewhere' },
  ja: { title: '地域', TW: '台湾', US: 'アメリカ', JP: '日本', ES: 'スペイン', MX: 'メキシコ', CN: '中国本土', other: 'その他の地域' },
  es: { title: 'Región', TW: 'Taiwán', US: 'EE. UU.', JP: 'Japón', ES: 'España', MX: 'México', CN: 'China continental', other: 'Otro lugar' },
};
export const regionLabel = (region, lang) => REGION_LABEL[lkey(lang)][region] || region;
loc('safety', { lines: LINES, soft: SOFT_LINE, control: CONTROL_LINE, controlName: CONTROL_NAME, region: REGION_LABEL });

// The help list with a small region switch. h is the app's element helper. `kinds` is
// optional (checkRisk's kinds or its whole result): the lines that fit lead the list.
export function helpList(h, lang, kinds) {
  const k = lkey(lang);
  const ul = h('ul', { class: 'resource-list' });
  const link = (r) => {
    if (r.number) return h('a', { class: 'btn call', href: `tel:${r.number}` }, r.display || r.number);
    if (!r.href) return null;
    if (/^sms:/.test(r.href)) return h('a', { class: 'btn call text-route', href: r.href }, r.display || r.href);
    return h('a', { class: 'btn call' + (r.text ? ' text-route' : ''), href: r.href, target: '_blank', rel: 'noopener noreferrer' }, r.display || r.href);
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
