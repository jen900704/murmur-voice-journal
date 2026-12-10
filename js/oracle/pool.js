// 五詞心籤 / Five-word card: the words for 「直接抽一張」 (2026-12-09). A person who is too tired
// to think of five words can have them drawn. Every word here was chosen by hand: a concrete,
// everyday, gentle thing (a place, a plant, an animal, something to eat or hold), nothing
// about feelings, health, work, heights, edges, sharp things or the dark. Each line is one
// family of words, and a draw takes its five words from five different families, so the card
// always has something for the sky, the ground and the figure. tests/oracle.test.mjs puts
// every word through checkRisk and holdsBack and counts at least 300 a language.
//
// Simplified Chinese uses the Traditional list through js/zh-t2s.js. These are sample words,
// not interface copy, so they are not in locales/*.json and nobody translates them.
import { toSimplified } from '../zh-t2s.js';

const zh = [
  '河 湖 溪 池塘 噴泉 水窪 泉水 溫泉 小船 水滴 海 海邊 沙灘 海浪 小島 貝殼 燈塔 鯨魚 海豚 珊瑚 港口 海風 海草 海星',
  '天空 微風 風箏 氣球 羽毛 翅膀 藍天 雲 白雲 彩虹 晚霞 朝霞',
  '星星 月亮 月光 檯燈 蠟燭 燈籠 貓頭鷹 螢火蟲 星座 流星 銀河 夜燈',
  '太陽 陽光 晴天 早晨 清晨 日出 夕陽 鏡子 玻璃 窗戶 金色',
  '花 花園 院子 草地 葉子 種子 苔蘚 蕨類 仙人掌 花苞 花瓣 嫩芽 春天 花束 香菇 玫瑰 鬱金香 雛菊 百合 向日葵 薰衣草 薄荷 竹子 幸運草 盆栽 蘭花 茉莉 櫻花 蒲公英',
  '樹 森林 樹枝 樹蔭 橡實 松樹 楓葉 秋天 落葉 松鼠 小鹿 小徑 柳樹 木屋 松果',
  '山 山丘 山谷 石頭 鵝卵石 水晶 寶石 草原',
  '兔子 小熊 狐狸 大象 小馬 綿羊 乳牛 小豬 猴子 熊貓 長頸鹿 刺蝟 水獺 無尾熊 袋鼠 斑馬 駱駝 山羊 青蛙 企鵝 水豚 樹懶 浣熊 羊駝 烏龜 海獺',
  '貓 貓咪 小狗 柴犬 倉鼠 金魚 鸚鵡 天竺鼠 橘貓 小貓',
  '小鳥 鳥巢 麻雀 燕子 鴿子 鴨子 天鵝 白鷺 蜂鳥 小雞 白鵝',
  '蝴蝶 蜜蜂 蝸牛 蜻蜓 瓢蟲 蟋蟀 蟬 蜂蜜',
  '水果 白飯 熱湯 麵條 起司 三明治 水餃 沙拉 早餐 野餐 豆腐 番茄 蘋果 橘子 香蕉 水蜜桃 梨子 葡萄 芒果 草莓 檸檬 西瓜 玉米 紅蘿蔔 南瓜 地瓜 飯糰 粥',
  '饅頭 蛋糕 糖果 麵包 餅乾 巧克力 冰淇淋 果醬 布丁 鬆餅 甜甜圈 麵包店 奶油 焦糖 紅豆湯 豆花 湯圓 麻糬 吐司 肉桂捲',
  '茶 咖啡 牛奶 果汁 杯子 茶壺 馬克杯 可可 檸檬水 咖啡店 保溫瓶 拿鐵 抹茶 奶茶 豆漿 麥茶',
  '廚房 鍋子 烤箱 食譜 湯匙 筷子 碗 盤子 圍裙 麵粉 麵團 薑',
  '家 房間 床 棉被 毯子 枕頭 沙發 椅子 桌子 門 窗簾 地毯 架子 拖鞋 抱枕 鑰匙 角落 書桌 抽屜',
  '夜市 街道 小店 市場 公園 巷子 圖書館 書店 廣場 花店 雜貨店',
  '旅行 公車 腳踏車 小路 地圖 行李箱 車票 指南針 背包 明信片 帳篷 散步',
  '音樂 歌 旋律 合唱 搖籃曲 爵士 唱片 耳機 鋼琴 吉他 小提琴 長笛 烏克麗麗 口琴 收音機 風鈴',
  '書 信 詩 故事 日記 鉛筆 紙 小說 字典 墨水 筆記本 書籤 信封 郵票 繪本',
  '顏色 畫 照片 畫筆 蠟筆 素描 水彩 美術館 相機 電影',
  '毛線 黏土 陶藝 編織 刺繡 摺紙 鈕扣 棉花 緞帶 籃子 盒子 貼紙 積木',
  '壁爐 夏天 毛衣 圍巾 手套 外套 暖爐 暖暖包 熱水袋 雪 冬天 雪人 雪花 雪橇 北極熊',
  '花香 肉桂 肥皂 香水 檀香 尤加利 柑橘',
  '泡泡 拼圖 玩具 骰子 娃娃 彈珠 溜溜球 旋轉木馬 紙飛機 老街 書法 博物館 城堡 節日 時鐘',
];

const en = [
  'river lake stream pond waterfall fountain puddle creek brook boat sea ocean beach shore wave island tide shell seashell lighthouse whale dolphin coral sand harbor seaweed starfish',
  'sky breeze kite balloon feather wing cloud rainbow horizon',
  'star moon moonlight lamp candle lantern owl firefly constellation comet',
  'sun sunlight sunshine morning dawn sunrise sunset mirror glass window daylight',
  'flower garden grass leaf seed moss fern cactus vine bud petal sprout spring bouquet mushroom rose tulip daisy lily sunflower lavender mint basil bamboo clover orchid jasmine blossom dandelion meadow',
  'tree forest woods branch acorn pine oak maple autumn squirrel deer trail path cedar willow cabin pinecone birch',
  'mountain hill valley stone pebble crystal gem',
  'turtle seal rabbit bunny bear fox elephant horse pony sheep lamb cow piglet monkey panda giraffe hedgehog otter koala kangaroo zebra camel goat frog penguin capybara sloth raccoon alpaca llama donkey',
  'cat kitten dog puppy hamster goldfish parrot',
  'bird nest sparrow swallow dove duck swan robin hummingbird heron goose hen duckling',
  'butterfly bee snail dragonfly ladybug cricket honey',
  'fruit rice soup pasta noodles cheese sandwich dumpling salad breakfast picnic tofu tomato apple orange banana peach pear grape mango strawberry lemon watermelon corn carrot pumpkin potato porridge',
  'cake bread cookie chocolate pie pastry jam pudding pancake waffle bakery butter caramel toast croissant vanilla cinnamon muffin biscuit',
  'tea coffee milk juice cup teapot mug cocoa lemonade kettle cafe thermos latte matcha',
  'kitchen pot oven recipe spoon chopsticks bowl plate apron flour dough ginger',
  'home room bed blanket pillow sofa chair table door curtain carpet shelf slippers cushion key corner desk drawer quilt',
  'street shop market park library bookshop square town village florist',
  'trip journey bus bicycle road map suitcase ticket compass backpack postcard tent stroll',
  'music song melody choir lullaby jazz record headphones piano guitar violin flute ukulele harp radio chime',
  'book letter poem story diary pencil paper novel page dictionary ink notebook bookmark envelope stamp',
  'color painting picture photo brush crayon sketch watercolor gallery camera film',
  'yarn clay pottery knitting embroidery origami button cotton ribbon basket box sticker',
  'fireplace summer sweater scarf mittens coat snow winter snowman snowflake sled',
  'soap perfume sandalwood eucalyptus citrus',
  'bubble puzzle toy dice doll marble carousel museum castle festival clock',
];

const ja = [
  '川 湖 小川 池 滝 噴水 水たまり 泉 温泉 小舟 海 浜辺 砂浜 波 島 貝殻 灯台 クジラ イルカ サンゴ 港 潮風 ヒトデ',
  '空 そよ風 凧 風船 羽 翼 雲 虹 青空 夕焼け 朝焼け',
  '星 月 月明かり ランプ ろうそく 提灯 フクロウ 蛍 星座 流れ星 天の川',
  '太陽 日なた 晴れ 朝 夜明け 日の出 夕日 鏡 ガラス 窓 木漏れ日',
  '花 庭 草原 葉っぱ 種 苔 シダ サボテン つぼみ 花びら 芽 春 花束 きのこ バラ チューリップ ヒナギク ゆり ひまわり ラベンダー ミント 竹 クローバー 鉢植え 蘭 ジャスミン 桜 たんぽぽ 紫陽花 梅',
  '木 森 枝 木陰 どんぐり 松 もみじ 秋 落ち葉 リス 小鹿 小道 柳 山小屋 松ぼっくり',
  '山 丘 谷 石 小石 水晶 宝石',
  'うさぎ くま きつね ゾウ 子馬 羊 牛 子豚 サル パンダ キリン はりねずみ カワウソ コアラ カンガルー シマウマ ラクダ ヤギ カエル ペンギン カピバラ ナマケモノ アライグマ アルパカ カメ ラッコ たぬき',
  '猫 子猫 犬 子犬 柴犬 ハムスター 金魚 インコ 三毛猫',
  '小鳥 鳥の巣 スズメ ツバメ ハト アヒル 白鳥 鶴 ひよこ うぐいす メジロ',
  '蝶 ミツバチ カタツムリ トンボ てんとう虫 コオロギ はちみつ セミ',
  '果物 ごはん スープ うどん そば チーズ サンドイッチ 餃子 サラダ 朝ごはん ピクニック 豆腐 トマト りんご みかん バナナ 桃 梨 ぶどう マンゴー いちご レモン すいか とうもろこし にんじん かぼちゃ さつまいも おにぎり おかゆ 味噌汁',
  'ケーキ パン クッキー チョコレート アイス ジャム プリン パンケーキ ドーナツ パン屋 バター キャラメル トースト 大福 団子 おしるこ たい焼き カステラ どら焼き',
  'お茶 コーヒー 牛乳 ジュース カップ 急須 マグカップ ココア レモネード やかん 喫茶店 水筒 ラテ 抹茶 麦茶 ほうじ茶',
  '台所 鍋 オーブン レシピ スプーン お箸 お椀 お皿 エプロン 小麦粉 ショウガ',
  '家 部屋 ベッド 毛布 まくら ソファ 椅子 テーブル ドア カーテン じゅうたん 棚 スリッパ クッション 鍵 机 引き出し こたつ 布団 縁側 畳',
  '通り 店 市場 公園 路地 図書館 本屋 広場 花屋 商店街',
  '旅 バス 自転車 道 地図 スーツケース 切符 コンパス リュック 絵はがき テント 散歩',
  '音楽 歌 メロディー 合唱 子守唄 ジャズ レコード イヤホン ピアノ ギター バイオリン フルート ウクレレ ハープ ラジオ 風鈴',
  '本 手紙 詩 物語 日記 鉛筆 紙 小説 辞書 インク ノート しおり 封筒 切手 絵本',
  '色 絵 写真 絵筆 クレヨン スケッチ 水彩 美術館 カメラ 映画',
  '毛糸 粘土 陶芸 編み物 刺しゅう 折り紙 ボタン 木綿 リボン かご 箱 シール 積み木',
  '暖炉 夏 セーター マフラー 手袋 コート 湯たんぽ カイロ 雪 冬 雪だるま 雪の結晶 そり かまくら',
  '石けん 香水 白檀 ゆず 柑橘 お香',
  'しゃぼん玉 パズル おもちゃ さいころ 人形 ビー玉 けん玉 紙飛行機 メリーゴーランド 博物館 お城 お祭り 時計 書道',
];

const es = [
  'río lago arroyo estanque cascada fuente charco manantial barca bote mar océano playa orilla ola isla marea concha faro ballena delfín coral arena puerto alga gaviota tortuga foca',
  'cielo brisa cometa globo pluma ala nube arcoíris horizonte',
  'estrella luna lámpara farol vela búho luciérnaga constelación',
  'sol luz mañana amanecer atardecer espejo vidrio ventana',
  'flor planta hierba jardín césped hoja semilla musgo helecho cactus capullo pétalo brote primavera ramo seta rosa tulipán margarita lirio girasol lavanda menta albahaca bambú trébol maceta orquídea jazmín cerezo prado',
  'árbol bosque rama bellota pino roble arce otoño ardilla ciervo sendero sauce cabaña piña cedro abedul',
  'montaña colina valle piedra guijarro cristal gema',
  'conejo oso zorro elefante caballo oveja cordero vaca cerdito mono panda jirafa erizo nutria koala canguro cebra camello cabra rana pingüino capibara perezoso mapache burro alpaca',
  'gato gatito perro cachorro hámster periquito loro',
  'pájaro nido gorrión golondrina paloma pato cisne grulla colibrí garza ganso gallina canario pollito',
  'mariposa abeja caracol libélula mariquita grillo miel cigarra',
  'fruta arroz sopa pasta fideos queso bocadillo empanada ensalada desayuno merienda picnic tofu tomate manzana naranja plátano melocotón pera uva mango fresa limón sandía maíz zanahoria calabaza patata tortilla',
  'pastel tarta pan galleta chocolate helado mermelada flan tortita gofre rosquilla panadería mantequilla magdalena bizcocho tostada cruasán vainilla canela churro turrón bollo',
  'té café leche zumo taza tetera cacao limonada hervidor cafetería batido termo mate infusión manzanilla',
  'cocina sartén olla horno receta cuchara cuenco tazón delantal harina masa jengibre',
  'casa hogar habitación cama manta almohada sofá silla mesa puerta cortina alfombra estante zapatillas cojín llave rincón escritorio cajón',
  'calle tienda mercado parque biblioteca librería plaza pueblo aldea barrio floristería quiosco',
  'viaje autobús bicicleta camino mapa maleta billete brújula mochila postal paseo',
  'música canción melodía coro nana jazz disco auriculares piano guitarra violín flauta ukelele arpa radio campana',
  'libro carta poema cuento diario lápiz papel novela página diccionario tinta cuaderno marcapáginas sobre sello',
  'color pintura dibujo foto pincel crayón boceto acuarela galería cámara película',
  'lana arcilla cerámica bordado origami botón algodón seda cinta cesta caja pegatina ganchillo',
  'chimenea verano jersey bufanda guantes abrigo nieve invierno copo trineo',
  'jabón perfume sándalo eucalipto aroma',
  'burbujas rompecabezas juguete dados muñeca canica yoyó carrusel museo castillo festival reloj',
];

const split = (rows) => rows.map((r) => r.split(' '));
export const POOL = { zh: split(zh), en: split(en), ja: split(ja), es: split(es) };
export const POOL_LANGS = Object.keys(POOL);
const poolKey = (lang) => (/^zh/i.test(lang) ? 'zh' : /^ja/i.test(lang) ? 'ja' : /^es/i.test(lang) ? 'es' : 'en');
// every word a language can draw, as the person will see it
export function poolWords(lang) {
  const all = POOL[poolKey(lang)].flat();
  return /^zh-CN$/i.test(lang) ? all.map(toSimplified) : all;
}

export const AUTO_SEEDS = 100000;
// Five words for one draw: five different families, one word from each. The same seed gives
// the same five words; a new draw takes a new seed (newAutoSeed), so draws differ.
export function autoWords(lang, seed = 0) {
  const groups = POOL[poolKey(lang)];
  let x = (Math.imul((Number(seed) >>> 0) + 1, 2654435761) ^ 0x9e3779b9) >>> 0 || 1;
  const rnd = () => {
    x ^= x << 13;
    x >>>= 0;
    x ^= x >>> 17;
    x ^= x << 5;
    x >>>= 0;
    return x / 4294967296;
  };
  const order = groups.map((_, i) => i);
  const out = [];
  for (let k = 0; k < 5; k++) {
    const at = k + Math.floor(rnd() * (order.length - k));
    [order[k], order[at]] = [order[at], order[k]];
    const g = groups[order[k]];
    out.push(g[Math.floor(rnd() * g.length)]);
  }
  return /^zh-CN$/i.test(lang) ? out.map(toSimplified) : out;
}
// a seed for the next draw: never the one just used
export function newAutoSeed(last = -1, rnd = Math.random) {
  let s = Math.floor(rnd() * AUTO_SEEDS);
  if (s === last) s = (s + 1) % AUTO_SEEDS;
  return s;
}
