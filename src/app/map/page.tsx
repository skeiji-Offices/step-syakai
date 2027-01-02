"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
    Map,
    Globe2,
    Mountain,
    CheckCircle2,
    XCircle,
    ArrowRight,
    RotateCcw,
    Trophy,
    Lightbulb,
    Eye,
    Sparkles,
    Compass,
} from "lucide-react";
import { useSocialAuth } from "@/contexts/SocialAuthContext";
import { awardSessionCompletion } from "@/lib/socialProgress";
import { recordWrongToRevengeBox } from "@/lib/revengeBox";

/* ============================================================
   MODE A: JAPAN 47 PREFECTURES TILE MAP DATA (ZERO OVERLAP!)
   ============================================================ */
type RegionName =
    | "北海道"
    | "東北"
    | "関東"
    | "中部"
    | "近畿"
    | "中国"
    | "四国"
    | "九州沖縄";

interface PrefectureTile {
    code: string;
    name: string;
    short: string;
    capital: string;
    region: RegionName;
    c: number;
    r: number;
    w?: number;
    h?: number;
    hint: string;
}

const REGION_FILLS: Record<
    RegionName,
    { base: string; hover: string; stroke: string; badge: string }
> = {
    北海道: {
        base: "#1e3a5f",
        hover: "#2563eb",
        stroke: "#38bdf8",
        badge: "bg-sky-500/20 text-sky-300 border-sky-400/40",
    },
    東北: {
        base: "#164e63",
        hover: "#0891b2",
        stroke: "#22d3ee",
        badge: "bg-cyan-500/20 text-cyan-300 border-cyan-400/40",
    },
    関東: {
        base: "#14532d",
        hover: "#16a34a",
        stroke: "#4ade80",
        badge: "bg-emerald-500/20 text-emerald-300 border-emerald-400/40",
    },
    中部: {
        base: "#365314",
        hover: "#65a30d",
        stroke: "#a3e635",
        badge: "bg-lime-500/20 text-lime-300 border-lime-400/40",
    },
    近畿: {
        base: "#713f12",
        hover: "#ca8a04",
        stroke: "#facc15",
        badge: "bg-amber-500/20 text-amber-300 border-amber-400/40",
    },
    中国: {
        base: "#7c2d12",
        hover: "#ea580c",
        stroke: "#fb923c",
        badge: "bg-orange-500/20 text-orange-300 border-orange-400/40",
    },
    四国: {
        base: "#701a75",
        hover: "#c026d3",
        stroke: "#e879f9",
        badge: "bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-400/40",
    },
    九州沖縄: {
        base: "#4c1d95",
        hover: "#7c3aed",
        stroke: "#a78bfa",
        badge: "bg-violet-500/20 text-violet-300 border-violet-400/40",
    },
};

const PREFECTURES: PrefectureTile[] = [
    // 北海道 (1)
    { code: "01", name: "北海道", short: "北海", capital: "札幌市", region: "北海道", c: 12, r: 0, w: 3, h: 2, hint: "石狩平野や十勝平野・根釧台地が広がり、酪農や畑作が日本一" },
    // 東北 (6)
    { code: "02", name: "青森県", short: "青森", capital: "青森市", region: "東北", c: 12, r: 2, w: 2, h: 1, hint: "本州最北端。津軽平野でのりんご生産は日本一" },
    { code: "05", name: "秋田県", short: "秋田", capital: "秋田市", region: "東北", c: 12, r: 3, hint: "日本海側に面し、大潟村やあきたこまちなど稲作が盛ん" },
    { code: "03", name: "岩手県", short: "岩手", capital: "盛岡市", region: "東北", c: 13, r: 3, hint: "都道府県で2番目に広く、北上高地と三陸海岸がある" },
    { code: "06", name: "山形県", short: "山形", capital: "山形市", region: "東北", c: 12, r: 4, hint: "最上川が流れ、さくらんぼ生産日本一・庄内平野の米も有名" },
    { code: "04", name: "宮城県", short: "宮城", capital: "仙台市", region: "東北", c: 13, r: 4, hint: "東北最大の都市・仙台市があり、松島や牡蠣養殖で知られる" },
    { code: "07", name: "福島県", short: "福島", capital: "福島市", region: "東北", c: 12, r: 5, w: 2, h: 1, hint: "東北最南端で面積全国3位。会津・中通り・浜通りの3地域に分かれる" },
    // 関東 (7)
    { code: "10", name: "群馬県", short: "群馬", capital: "前橋市", region: "関東", c: 11, r: 6, hint: "海なし県。嬬恋村の高原キャベツや富岡製糸場が有名" },
    { code: "09", name: "栃木県", short: "栃木", capital: "宇都宮市", region: "関東", c: 12, r: 6, hint: "海なし県。いちご生産日本一、日光東照宮がある" },
    { code: "08", name: "茨城県", short: "茨城", capital: "水戸市", region: "関東", c: 13, r: 6, hint: "鹿島臨海工業地域やつくば研究学園都市、近郊農業が盛ん" },
    { code: "11", name: "埼玉県", short: "埼玉", capital: "さいたま市", region: "関東", c: 11, r: 7, hint: "東京の北に接する海なし県。人口が多くベッドタウンが発達" },
    { code: "13", name: "東京都", short: "東京", capital: "東京(新宿)", region: "関東", c: 12, r: 7, hint: "日本の首都。政治・経済・文化の中心で人口日本一" },
    { code: "12", name: "千葉県", short: "千葉", capital: "千葉市", region: "関東", c: 13, r: 7, hint: "房総半島・成田国際空港・京葉工業地域があり落花生が特産" },
    { code: "14", name: "神奈川県", short: "神奈", capital: "横浜市", region: "関東", c: 12, r: 8, hint: "横浜港・川崎の京浜工業地帯、箱根や鎌倉がある" },
    // 中部 (9)
    { code: "15", name: "新潟県", short: "新潟", capital: "新潟市", region: "中部", c: 11, r: 5, hint: "信濃川下流の越後平野は日本有数の米どころ（コシヒカリ）" },
    { code: "16", name: "富山県", short: "富山", capital: "富山市", region: "中部", c: 10, r: 5, hint: "黒部ダムや立山連峰、アルミ・医薬品産業で知られる北陸の県" },
    { code: "17", name: "石川県", short: "石川", capital: "金沢市", region: "中部", c: 9, r: 5, hint: "能登半島が日本海に突き出し、城下町・金沢と輪島塗が有名" },
    { code: "18", name: "福井県", short: "福井", capital: "福井市", region: "中部", c: 9, r: 6, hint: "若狭湾のリアス海岸や鯖江のめがね産業、恐竜博物館が有名" },
    { code: "20", name: "長野県", short: "長野", capital: "長野市", region: "中部", c: 10, r: 6, hint: "日本アルプスに囲まれた内陸県。レタスなど高原野菜の産地" },
    { code: "21", name: "岐阜県", short: "岐阜", capital: "岐阜市", region: "中部", c: 10, r: 7, hint: "海なし県。世界遺産の白川郷や輪中地帯で知られる" },
    { code: "23", name: "愛知県", short: "愛知", capital: "名古屋市", region: "中部", c: 10, r: 8, hint: "中京工業地帯の中心で自動車工業の出荷額が日本一" },
    { code: "19", name: "山梨県", short: "山梨", capital: "甲府市", region: "中部", c: 11, r: 8, hint: "甲府盆地の扇状地でぶどう・ももの生産が日本一" },
    { code: "22", name: "静岡県", short: "静岡", capital: "静岡市", region: "中部", c: 11, r: 9, hint: "富士山・駿河湾があり、お茶やみかん、東海工業地域が有名" },
    // 近畿 (7)
    { code: "25", name: "滋賀県", short: "滋賀", capital: "大津市", region: "近畿", c: 9, r: 7, hint: "県の中央に日本最大の湖・琵琶湖がある内陸県" },
    { code: "24", name: "三重県", short: "三重", capital: "津市", region: "近畿", c: 9, r: 8, hint: "伊勢志摩のリアス海岸（真珠養殖）と四日市の石油化学工業" },
    { code: "26", name: "京都府", short: "京都", capital: "京都市", region: "近畿", c: 8, r: 7, hint: "平安京以来の古都。西陣織や清水焼などの伝統工芸と観光地" },
    { code: "29", name: "奈良県", short: "奈良", capital: "奈良市", region: "近畿", c: 8, r: 8, hint: "平城京や東大寺・法隆寺がある海なし県" },
    { code: "30", name: "和歌山県", short: "和歌", capital: "和歌山市", region: "近畿", c: 8, r: 9, hint: "紀伊半島の南西部にあり、みかん・梅の生産が日本一" },
    { code: "28", name: "兵庫県", short: "兵庫", capital: "神戸市", region: "近畿", c: 7, r: 7, hint: "日本海と瀬戸内海の両方に面し、神戸港・姫路城・淡路島がある" },
    { code: "27", name: "大阪府", short: "大阪", capital: "大阪市", region: "近畿", c: 7, r: 8, hint: "西日本の商業・経済の中心で、阪神工業地帯の核をなす" },
    // 中国 (5)
    { code: "31", name: "鳥取県", short: "鳥取", capital: "鳥取市", region: "中国", c: 6, r: 7, hint: "鳥取砂丘と二十世紀梨が有名。日本で最も人口が少ない県" },
    { code: "32", name: "島根県", short: "島根", capital: "松江市", region: "中国", c: 5, r: 7, hint: "出雲大社・石見銀山・宍道湖・隠岐諸島がある山陰の県" },
    { code: "33", name: "岡山県", short: "岡山", capital: "岡山市", region: "中国", c: 6, r: 8, hint: "晴れの国と呼ばれ、水島コンビナートや白桃・マスカットが有名" },
    { code: "34", name: "広島県", short: "広島", capital: "広島市", region: "中国", c: 5, r: 8, hint: "原爆ドーム・厳島神社があり、自動車工業や牡蠣養殖が盛ん" },
    { code: "35", name: "山口県", short: "山口", capital: "山口市", region: "中国", c: 4, r: 8, hint: "本州最西端。関門海峡をへだてて九州と向かい合い、秋吉台がある" },
    // 四国 (4)
    { code: "38", name: "愛媛県", short: "愛媛", capital: "松山市", region: "四国", c: 5, r: 10, hint: "四国北西部。みかん栽培や今治のタオル・造船業が有名" },
    { code: "37", name: "香川県", short: "香川", capital: "高松市", region: "四国", c: 6, r: 10, hint: "日本最小の面積。ため池が多く、讃岐うどんや瀬戸大橋で有名" },
    { code: "39", name: "高知県", short: "高知", capital: "高知市", region: "四国", c: 5, r: 11, hint: "太平洋に面し温暖多雨。高知平野の促成栽培（なす・ピーマン）が盛ん" },
    { code: "36", name: "徳島県", short: "徳島", capital: "徳島市", region: "四国", c: 6, r: 11, hint: "四国東部。鳴門海峡のうずしおや阿波おどり、吉野川が有名" },
    // 九州・沖縄 (8)
    { code: "41", name: "佐賀県", short: "佐賀", capital: "佐賀市", region: "九州沖縄", c: 1, r: 8, hint: "筑紫平野の米・のり養殖、有田焼・吉野ヶ里遺跡が有名" },
    { code: "40", name: "福岡県", short: "福岡", capital: "福岡市", region: "九州沖縄", c: 2, r: 8, hint: "九州最大の都市・福岡市と北九州工業地域を擁する交通の要衝" },
    { code: "42", name: "長崎県", short: "長崎", capital: "長崎市", region: "九州沖縄", c: 0, r: 9, hint: "五島列島・対馬など島が多く、江戸時代の出島や造船業が有名" },
    { code: "43", name: "熊本県", short: "熊本", capital: "熊本市", region: "九州沖縄", c: 2, r: 9, hint: "世界有数のカルデラをもつ阿蘇山があり、トマト・すいか生産が日本一" },
    { code: "44", name: "大分県", short: "大分", capital: "大分市", region: "九州沖縄", c: 3, r: 9, hint: "別府・湯布院など温泉の湧出量日本一。地熱発電も盛ん" },
    { code: "46", name: "鹿児島県", short: "鹿児", capital: "鹿児島市", region: "九州沖縄", c: 2, r: 10, hint: "桜島とシラス台地があり、さつまいも栽培・畜産や種子島が有名" },
    { code: "45", name: "宮崎県", short: "宮崎", capital: "宮崎市", region: "九州沖縄", c: 3, r: 10, hint: "温暖な宮崎平野での促成栽培（きゅうり・ピーマン）や畜産が盛ん" },
    { code: "47", name: "沖縄県", short: "沖縄", capital: "那覇市", region: "九州沖縄", c: 0, r: 11, w: 2, h: 1, hint: "亜熱帯気候の南西諸島。観光業やサトウキビ栽培が盛ん" },
];

const REGION_FILTERS: Array<{ id: "random10" | RegionName; label: string }> = [
    { id: "random10", label: "全国ランダム10問" },
    { id: "北海道", label: "北海道" },
    { id: "東北", label: "東北" },
    { id: "関東", label: "関東" },
    { id: "中部", label: "中部" },
    { id: "近畿", label: "近畿" },
    { id: "中国", label: "中国" },
    { id: "四国", label: "四国" },
    { id: "九州沖縄", label: "九州・沖縄" },
];

/* ============================================================
   MODE B: JAPAN 16 LANDFORMS & INDUSTRIAL ZONES
   ============================================================ */
interface MapSpot {
    id: string;
    num: number;
    name: string;
    category: "地形・海流" | "工業地帯・地域" | "主要国" | "世界地形";
    x: number;
    y: number;
    clue: string;
    explanation: string;
}

const JAPAN_16_SPOTS: MapSpot[] = [
    { id: "jp-hokkaido-mt", num: 1, name: "北海道山地", category: "地形・海流", x: 468, y: 92, clue: "北海道の中央を南北に連なり、大雪山系や日高山脈を含む山地", explanation: "北海道を東西の気候に分ける背骨のような山地群。東側には十勝平野・根釧台地が広がる。" },
    { id: "jp-ishikari", num: 2, name: "石狩平野", category: "地形・海流", x: 426, y: 108, clue: "北海道西部に広がり、泥炭地を客土で改良した北海道一の稲作地帯", explanation: "石狩川が運んだ土砂でできた平野。札幌市があり、ゆめぴりか・ななつぼし等の米どころ。" },
    { id: "jp-kitakami", num: 3, name: "北上高地", category: "地形・海流", x: 444, y: 202, clue: "岩手県の太平洋側に広がるなだらかな高地（東側は三陸海岸）", explanation: "夏に冷たい北東風「やませ」の影響を受けやすく、酪農や牧畜も盛ん。" },
    { id: "jp-kanto-plain", num: 4, name: "関東平野", category: "地形・海流", x: 398, y: 300, clue: "利根川が流れ、関東ローム層の台地が広がる日本最大の平野", explanation: "日本の人口の約3割が暮らす大都市圏であり、近郊農業も非常に発達している。" },
    { id: "jp-alps", num: 5, name: "日本アルプス", category: "地形・海流", x: 336, y: 294, clue: "本州中央部の飛騨・木曽・赤石の3山脈の総称（日本の屋根）", explanation: "標高3,000m級の山々が連なり、日本海側と太平洋側の気候を分ける壁となる。" },
    { id: "jp-shinano", num: 6, name: "信濃川", category: "地形・海流", x: 368, y: 256, clue: "長野県から新潟県を通って日本海に注ぐ、日本最長の川（367km）", explanation: "下流の越後平野に豊かな水と肥沃な土をもたらし、日本有数の米どころを支えている。" },
    { id: "jp-nobi", num: 7, name: "濃尾平野", category: "地形・海流", x: 312, y: 334, clue: "木曽三川が流れ、水害を防ぐ「輪中」で知られる東海地方の平野", explanation: "愛知県・岐阜県に広がり、名古屋市や中京工業地帯の土台になっている。" },
    { id: "jp-biwa", num: 8, name: "琵琶湖", category: "地形・海流", x: 280, y: 342, clue: "滋賀県の中央にあり、京阪神の水がめとなっている日本最大の湖", explanation: "淀川を通じて大阪湾へ流れ、近畿地方約1,450万人の生活用水・工業用水を支える。" },
    { id: "jp-setonaikai", num: 9, name: "瀬戸内海", category: "地形・海流", x: 206, y: 378, clue: "中国地方と四国地方にはさまれ、波が静かで雨が少ない内海", explanation: "中国山地と四国山地に挟まれて季節風がさえぎられるため、年間を通じて温暖少雨。" },
    { id: "jp-chikushi", num: 10, name: "筑紫平野", category: "地形・海流", x: 122, y: 414, clue: "筑後川が流れ、クリーク（水路網）を使った稲作が盛んな九州最大の平野", explanation: "福岡県と佐賀県に広がり、米と麦の二毛作が行われる九州の穀倉地帯。" },
    { id: "jp-keihin", num: 11, name: "京浜工業地帯", category: "工業地帯・地域", x: 408, y: 334, clue: "東京・川崎・横浜の臨海部に広がり、印刷・情報通信機器の割合が高い工業地帯", explanation: "大消費地・首都圏をひかえ、印刷・出版や機械・臨海部の化学工業が発達。" },
    { id: "jp-chukyo", num: 12, name: "中京工業地帯", category: "工業地帯・地域", x: 324, y: 366, clue: "名古屋市や豊田市を中心に、工業製品出荷額が日本第1位の工業地帯", explanation: "自動車を中心とした機械工業の割合が飛び抜けて高く、日本経済をけん引している。" },
    { id: "jp-hanshin", num: 13, name: "阪神工業地帯", category: "工業地帯・地域", x: 266, y: 374, clue: "大阪・神戸を中心に、金属・化学・中小工場のモノづくりが盛んな工業地帯", explanation: "東大阪などの優れた技術をもつ中小企業と臨海部の重化学工業が共存している。" },
    { id: "jp-setouchi-ind", num: 14, name: "瀬戸内工業地域", category: "工業地帯・地域", x: 196, y: 348, clue: "倉敷（水島）・福山・広島など瀬戸内海沿岸に石油化学・鉄鋼・造船が並ぶ工業地域", explanation: "波静かな内海で大型タンカーが接岸しやすく、石油化学コンビナートが発達した。" },
    { id: "jp-kitakyushu", num: 15, name: "北九州工業地域", category: "工業地帯・地域", x: 132, y: 380, clue: "かつて官営八幡製鉄所で栄え、現在は自動車や環境産業（エコタウン）へ転換した地域", explanation: "筑豊炭田を背景に発展し、現在は九州各地の自動車・IC（シリコンアイランド）と連携。" },
    { id: "jp-kuroshio", num: 16, name: "黒潮", category: "地形・海流", x: 326, y: 444, clue: "日本列島の太平洋側を南西から北東へ流れる暖流（日本海流）", explanation: "東北沖で寒流の親潮とぶつかって豊かな漁場（潮目）をつくり、太平洋岸を温暖にする。" },
];

/* ============================================================
   MODE C: WORLD 20 COUNTRIES & MAJOR FEATURES
   ============================================================ */
const WORLD_20_SPOTS: MapSpot[] = [
    // Major Countries (12)
    { id: "w-usa", num: 1, name: "アメリカ合衆国", category: "主要国", x: 146, y: 138, clue: "西経100度線を境とする適地適作とサンベルト・シリコンバレーのIT産業を誇る大国", explanation: "世界最大の経済大国であり、農産物輸出・先端技術産業ともに世界をリードする。" },
    { id: "w-brazil", num: 2, name: "ブラジル", category: "主要国", x: 252, y: 268, clue: "公用語はポルトガル語。コーヒー・大豆・鉄鉱石・バイオエタノールが有名な南米最大国", explanation: "アマゾン熱帯雨林を抱え、BRICSの一角として工業化と資源輸出を進める。" },
    { id: "w-uk", num: 3, name: "イギリス", category: "主要国", x: 350, y: 96, clue: "本初子午線が通るロンドンを首都とし、産業革命発祥の地でもあるヨーロッパの島国", explanation: "北海油田の資源や国際金融都市ロンドンをもち、2020年にEUを離脱した。" },
    { id: "w-france", num: 4, name: "フランス", category: "主要国", x: 362, y: 126, clue: "EU最大の農業大国（小麦・ワイン）で、航空機産業や原子力発電の割合も高い国", explanation: "首都パリは西岸海洋性気候。EU統合の中心メンバーのひとつ。" },
    { id: "w-germany", num: 5, name: "ドイツ", category: "主要国", x: 396, y: 98, clue: "ライン川沿いのルール工業地域や自動車・環境技術でEU最大の経済規模を誇る国", explanation: "再生可能エネルギーへの転換や脱原発を進めたヨーロッパの工業大国。" },
    { id: "w-italy", num: 6, name: "イタリア", category: "主要国", x: 406, y: 154, clue: "長靴形の半島をもち、地中海性気候のローマやファッション・自動車工業が有名な国", explanation: "オリーブ・ブドウの栽培と北部ミラノ・トリノ周辺の工業が盛ん。" },
    { id: "w-egypt", num: 7, name: "エジプト", category: "主要国", x: 450, y: 176, clue: "ナイル川の恵みとスエズ運河を擁し、砂漠気候の首都カイロがある北アフリカの国", explanation: "地中海と紅海を結ぶスエズ運河は、アジアとヨーロッパを結ぶ海上交通の要衝。" },
    { id: "w-kenya", num: 8, name: "ケニア", category: "主要国", x: 476, y: 252, clue: "赤道直下の東アフリカにあり、標高の高い首都ナイロビやお茶・切り花栽培で有名な国", explanation: "高原の涼しい気候を活かし、ヨーロッパ向けのお茶やバラ栽培、サファリ観光が盛ん。" },
    { id: "w-saudi", num: 9, name: "サウジアラビア", category: "主要国", x: 496, y: 190, clue: "アラビア半島の大半を占め、OPECの中心として日本最大の原油輸入先となっている産油国", explanation: "イスラム教の聖地メッカがあり、豊富な石油収入をもとに産業の多角化を進めている。" },
    { id: "w-india", num: 10, name: "インド", category: "主要国", x: 558, y: 206, clue: "世界最多の人口を擁し、ベンガルールなどICT（IT）産業が急成長している南アジアの大国", explanation: "夏のモンスーンを利用した稲作・小麦・綿花栽培に加え、英語人材を活かしたIT産業が躍進。" },
    { id: "w-china", num: 11, name: "中国", category: "主要国", x: 616, y: 144, clue: "沿岸部の経済特区で「世界の工場」へ急成長し、世界第2位の経済規模をもつ東アジアの大国", explanation: "長江流域の米・黄河流域の小麦など農業も大規模で、日本最大の貿易相手国。" },
    { id: "w-australia", num: 12, name: "オーストラリア", category: "主要国", x: 648, y: 308, clue: "鉄鉱石・石炭の露天掘り輸出と羊・牛の放牧が盛んな、南半球の資源大国", explanation: "白豪主義を廃止して多文化主義へ転換し、APECを通じてアジアとの結びつきを強めている。" },
    // Major Geographic Features (8)
    { id: "w-rocky", num: 13, name: "ロッキー山脈", category: "世界地形", x: 106, y: 124, clue: "北アメリカ大陸の西部を南北に連なる、環太平洋造山帯の険しい大山脈", explanation: "太平洋からの湿った風をさえぎり、東側に乾燥したグレートプレーンズを生み出す。" },
    { id: "w-andes", num: 14, name: "アンデス山脈", category: "世界地形", x: 204, y: 294, clue: "南アメリカ大陸西岸を約7,500kmにわたり貫く世界最長の山脈", explanation: "標高が高く高山気候となり、ジャガイモ栽培やリャマ・アルパカの放牧、チリの銅採掘が有名。" },
    { id: "w-amazon", num: 15, name: "アマゾン川", category: "世界地形", x: 234, y: 234, clue: "流域面積が世界最大で、「地球の肺」と呼ばれる広大な熱帯雨林を育む大河", explanation: "赤道直下のブラジル北部を流れ、森林伐採による地球温暖化への影響が懸念されている。" },
    { id: "w-alps", num: 16, name: "アルプス山脈", category: "世界地形", x: 394, y: 126, clue: "スイスやオーストリアなどにまたがるヨーロッパ最高峰級の山脈（アルプス・ヒマラヤ造山帯）", explanation: "氷河地形と観光、豊かな水資源による水力発電、ライン川などの源流となっている。" },
    { id: "w-sahara", num: 17, name: "サハラ砂漠", category: "世界地形", x: 392, y: 198, clue: "アフリカ大陸北部に東西約5,000kmにわたって広がる世界最大の砂漠", explanation: "南縁のサヘル地域では過放牧や森林伐採による砂漠化の進行が大きな課題。" },
    { id: "w-nile", num: 18, name: "ナイル川", category: "世界地形", x: 454, y: 214, clue: "アフリカ東北部を北へ流れ地中海に注ぐ世界最長級の川", explanation: "乾燥したサハラ砂漠の中を貫く外来河川で、古代エジプト文明と現代の農業を支えている。" },
    { id: "w-himalaya", num: 19, name: "ヒマラヤ山脈", category: "世界地形", x: 564, y: 162, clue: "インドとチベットの間にそびえ、世界最高峰エベレスト（8,848m）を擁する大山脈", explanation: "インド亜大陸がユーラシア大陸に衝突して隆起した新期造山帯で、今もわずかに高くなっている。" },
    { id: "w-gbr", num: 20, name: "グレートバリアリーフ", category: "世界地形", x: 692, y: 272, clue: "オーストラリア北東岸に約2,300kmにわたり広がる世界最大のサンゴ礁地帯", explanation: "世界自然遺産だが、海水温の上昇によるサンゴの白化現象が環境問題になっている。" },
];

function shuffle<T>(arr: T[]): T[] {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

export default function BlankMapDojoPage() {
    const { updateStore } = useSocialAuth();
    const [mode, setMode] = useState<"pref" | "japan_spot" | "world_spot">("pref");

    /* --- Mode A: 47 Prefectures --- */
    const [prefFilter, setPrefFilter] = useState<"random10" | RegionName>("random10");
    const [prefQueue, setPrefQueue] = useState<PrefectureTile[]>(() =>
        shuffle(PREFECTURES).slice(0, 10)
    );
    const [prefIdx, setPrefIdx] = useState(0);
    const [prefHover, setPrefHover] = useState<string | null>(null);
    const [prefPicked, setPrefPicked] = useState<PrefectureTile | null>(null);
    const [prefScore, setPrefScore] = useState(0);
    const [prefDone, setPrefDone] = useState(false);
    const [prefShowHint, setPrefShowHint] = useState(false);
    const [prefShowLabels, setPrefShowLabels] = useState(false);

    const currentPref = prefQueue[prefIdx];

    const startPrefQuiz = (filter: "random10" | RegionName) => {
        setPrefFilter(filter);
        const list =
            filter === "random10"
                ? shuffle(PREFECTURES).slice(0, 10)
                : shuffle(PREFECTURES.filter((p) => p.region === filter));
        setPrefQueue(list);
        setPrefIdx(0);
        setPrefPicked(null);
        setPrefScore(0);
        setPrefDone(false);
        setPrefShowHint(false);
    };

    const handlePrefTap = (tile: PrefectureTile) => {
        if (!currentPref || prefPicked || prefDone) return;
        setPrefPicked(tile);
        const ok = tile.code === currentPref.code;
        if (ok) {
            setPrefScore((s) => s + 1);
        } else {
            const wrongs = shuffle(
                PREFECTURES.filter((p) => p.code !== currentPref.code)
            )
                .slice(0, 3)
                .map((p) => p.name);
            recordWrongToRevengeBox({
                id: `syakai_map_pref_${currentPref.code}`,
                subject: "syakai",
                tag: `白地図・${currentPref.region}`,
                promptJa: `${currentPref.region}地方にあり、県庁所在地が「${currentPref.capital}」の都道府県はどこ？`,
                context: currentPref.hint,
                choices: shuffle([currentPref.name, ...wrongs]),
                answer: currentPref.name,
                explanationJa: `${currentPref.name}（県庁所在地：${currentPref.capital}・${currentPref.region}地方）。${currentPref.hint}`,
                sourceHref: "/syakai/map",
            });
        }
    };

    const handlePrefNext = () => {
        if (prefIdx + 1 < prefQueue.length) {
            setPrefIdx((i) => i + 1);
            setPrefPicked(null);
            setPrefShowHint(false);
        } else {
            setPrefDone(true);
            updateStore((prev) =>
                awardSessionCompletion(prev, prefScore, prefQueue.length, {
                    summaryLabel: `白地図・都道府県（${
                        prefFilter === "random10" ? "全国10問" : prefFilter
                    }）`,
                })
            );
        }
    };

    /* --- Mode B & C: Spot Map State (Japan 16 / World 20) --- */
    const [worldSubFilter, setWorldSubFilter] = useState<"all10" | "country" | "feature">("all10");
    const [spotQueue, setSpotQueue] = useState<MapSpot[]>(() => shuffle(JAPAN_16_SPOTS).slice(0, 10));
    const [spotIdx, setSpotIdx] = useState(0);
    const [spotHover, setSpotHover] = useState<string | null>(null);
    const [spotPicked, setSpotPicked] = useState<MapSpot | null>(null);
    const [spotScore, setSpotScore] = useState(0);
    const [spotDone, setSpotDone] = useState(false);

    const activeSpotsList = useMemo(
        () => (mode === "japan_spot" ? JAPAN_16_SPOTS : WORLD_20_SPOTS),
        [mode]
    );
    const currentSpot = spotQueue[spotIdx];

    const startJapanSpots = (count: 10 | 16 = 10) => {
        setSpotQueue(shuffle(JAPAN_16_SPOTS).slice(0, count));
        setSpotIdx(0);
        setSpotPicked(null);
        setSpotScore(0);
        setSpotDone(false);
    };

    const startWorldSpots = (sub: "all10" | "country" | "feature" = "all10") => {
        setWorldSubFilter(sub);
        const list =
            sub === "country"
                ? shuffle(WORLD_20_SPOTS.filter((s) => s.category === "主要国"))
                : sub === "feature"
                ? shuffle(WORLD_20_SPOTS.filter((s) => s.category === "世界地形"))
                : shuffle(WORLD_20_SPOTS).slice(0, 10);
        setSpotQueue(list);
        setSpotIdx(0);
        setSpotPicked(null);
        setSpotScore(0);
        setSpotDone(false);
    };

    const switchMode = (next: "pref" | "japan_spot" | "world_spot") => {
        setMode(next);
        if (next === "japan_spot") startJapanSpots(10);
        if (next === "world_spot") startWorldSpots("all10");
    };

    const handleSpotTap = (spot: MapSpot) => {
        if (!currentSpot || spotPicked || spotDone) return;
        setSpotPicked(spot);
        const ok = spot.id === currentSpot.id;
        if (ok) {
            setSpotScore((s) => s + 1);
        } else {
            const wrongs = shuffle(
                activeSpotsList.filter((s) => s.id !== currentSpot.id)
            )
                .slice(0, 3)
                .map((s) => s.name);
            recordWrongToRevengeBox({
                id: `syakai_map_${currentSpot.id}`,
                subject: "syakai",
                tag: `白地図・${currentSpot.category}`,
                promptJa: `次の説明にあてはまる場所・地形はどこ？「${currentSpot.clue}」`,
                context: mode === "japan_spot" ? "日本の重要地形・工業地帯" : "世界地図の主要国・重要地形",
                choices: shuffle([currentSpot.name, ...wrongs]),
                answer: currentSpot.name,
                explanationJa: `${currentSpot.name}：${currentSpot.explanation}`,
                sourceHref: "/syakai/map",
            });
        }
    };

    const handleSpotNext = () => {
        if (spotIdx + 1 < spotQueue.length) {
            setSpotIdx((i) => i + 1);
            setSpotPicked(null);
        } else {
            setSpotDone(true);
            updateStore((prev) =>
                awardSessionCompletion(prev, spotScore, spotQueue.length, {
                    summaryLabel:
                        mode === "japan_spot"
                            ? "白地図・日本の地形と工業地帯"
                            : "白地図・世界地図タップ道場",
                })
            );
        }
    };

    // Grid geometry constants for Mode A (47 prefectures tile map)
    const CELL_W = 42;
    const CELL_H = 36;
    const GAP = 4;
    const PAD = 14;
    const MAP_W = PAD * 2 + 15 * (CELL_W + GAP) - GAP;
    const MAP_H = PAD * 2 + 12 * (CELL_H + GAP) - GAP;

    return (
        <div className="min-h-screen bg-slate-900 text-slate-100 p-4 pb-24">
            <div className="max-w-4xl mx-auto space-y-5">
                <header className="flex items-center justify-between gap-2 flex-wrap">
                    <Link
                        href="/"
                        className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-full border border-slate-700 text-sm font-bold transition"
                    >
                        ← ホーム
                    </Link>
                    <div className="flex items-center gap-2">
                        <Link
                            href="/world"
                            className="text-xs font-bold px-3.5 py-2 rounded-full bg-teal-500/20 hover:bg-teal-500/30 text-teal-300 border border-teal-400/40 transition"
                        >
                            雨温図＆時差ドリル →
                        </Link>
                        <Link
                            href="/study?subject=geography"
                            className="text-xs font-bold px-3.5 py-2 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-400/40 transition"
                        >
                            地理シーン学習 →
                        </Link>
                    </div>
                </header>

                {/* Hero & Mode Tabs */}
                <motion.section
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gradient-to-br from-emerald-950/90 via-slate-800 to-slate-800 rounded-3xl border border-emerald-500/40 p-5 sm:p-6 space-y-4 shadow-xl"
                >
                    <div className="space-y-1.5">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                            <Sparkles size={12} />
                            地図を指でタップして位置を身体で覚えよう！
                        </span>
                        <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
                            <Map className="text-emerald-400 shrink-0" size={28} />
                            白地図タップ道場
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-300">
                            日本47都道府県・重要地形＆工業地帯16スポット・世界主要20カ国＆地形を直接タップして制覇しよう！
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <button
                            onClick={() => switchMode("pref")}
                            className={`py-3 px-3 rounded-2xl border font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 transition ${
                                mode === "pref"
                                    ? "bg-emerald-500/25 border-emerald-400 text-white shadow"
                                    : "bg-slate-900/60 border-slate-700 text-slate-400 hover:text-slate-200"
                            }`}
                        >
                            <Compass size={16} />
                            日本47都道府県
                        </button>
                        <button
                            onClick={() => switchMode("japan_spot")}
                            className={`py-3 px-3 rounded-2xl border font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 transition ${
                                mode === "japan_spot"
                                    ? "bg-amber-500/25 border-amber-400 text-white shadow"
                                    : "bg-slate-900/60 border-slate-700 text-slate-400 hover:text-slate-200"
                            }`}
                        >
                            <Mountain size={16} />
                            日本の地形・工業（16）
                        </button>
                        <button
                            onClick={() => switchMode("world_spot")}
                            className={`py-3 px-3 rounded-2xl border font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 transition ${
                                mode === "world_spot"
                                    ? "bg-sky-500/25 border-sky-400 text-white shadow"
                                    : "bg-slate-900/60 border-slate-700 text-slate-400 hover:text-slate-200"
                            }`}
                        >
                            <Globe2 size={16} />
                            世界地図（20）
                        </button>
                    </div>
                </motion.section>

                {/* ==================== MODE A: 47 PREFECTURES ==================== */}
                {mode === "pref" && (
                    <section className="space-y-4">
                        {/* Region Filter Chips */}
                        <div className="flex flex-wrap gap-1.5 items-center justify-between">
                            <div className="flex flex-wrap gap-1.5">
                                {REGION_FILTERS.map((rf) => (
                                    <button
                                        key={rf.id}
                                        onClick={() => startPrefQuiz(rf.id)}
                                        className={`px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                                            prefFilter === rf.id
                                                ? "bg-emerald-600 border-emerald-400 text-white"
                                                : "bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200"
                                        }`}
                                    >
                                        {rf.label}
                                    </button>
                                ))}
                            </div>
                            <button
                                onClick={() => setPrefShowLabels((v) => !v)}
                                className="text-[11px] font-bold px-3 py-1.5 rounded-full bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 flex items-center gap-1"
                            >
                                <Eye size={12} />
                                {prefShowLabels ? "県名ラベルを隠す" : "練習用：県名を表示"}
                            </button>
                        </div>

                        {prefDone ? (
                            <motion.div
                                initial={{ scale: 0.96, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                className="bg-slate-800 rounded-3xl border border-slate-700 p-6 text-center space-y-4 shadow-xl"
                            >
                                <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center">
                                    <Trophy className="w-9 h-9 text-amber-400" />
                                </div>
                                <h2 className="text-2xl font-black text-white">
                                    47都道府県タップ道場 クリア！
                                </h2>
                                <div className="text-4xl font-black text-emerald-400">
                                    {prefScore}
                                    <span className="text-lg text-slate-400 font-normal">
                                        {" "}
                                        / {prefQueue.length} 問正解
                                    </span>
                                </div>
                                <p className="text-xs text-slate-400">
                                    EXPを獲得して記録に保存したよ！
                                </p>
                                <div className="flex flex-wrap gap-2 justify-center">
                                    <button
                                        onClick={() => startPrefQuiz(prefFilter)}
                                        className="btn-primary flex items-center gap-2 text-sm"
                                    >
                                        <RotateCcw size={15} />
                                        同じコースにもう一度挑戦
                                    </button>
                                    {prefFilter !== "random10" && (
                                        <button
                                            onClick={() => startPrefQuiz("random10")}
                                            className="px-5 py-3 rounded-full bg-slate-700 hover:bg-slate-600 text-white text-sm font-bold"
                                        >
                                            全国ランダム10問へ
                                        </button>
                                    )}
                                </div>
                            </motion.div>
                        ) : (
                            currentPref && (
                                <div className="bg-slate-800 rounded-3xl border border-slate-700 p-4 sm:p-6 space-y-4 shadow-xl">
                                    {/* Prompt Header */}
                                    <div className="flex items-center justify-between gap-2 flex-wrap">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-slate-900 border border-slate-700 text-emerald-300">
                                                {prefIdx + 1} / {prefQueue.length}
                                            </span>
                                            <span
                                                className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
                                                    REGION_FILLS[currentPref.region].badge
                                                }`}
                                            >
                                                {currentPref.region}地方
                                            </span>
                                        </div>
                                        <span className="text-xs font-mono font-bold text-amber-300">
                                            正解数：{prefScore}
                                        </span>
                                    </div>

                                    <div className="bg-slate-900/80 rounded-2xl border border-emerald-500/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                        <div>
                                            <div className="text-xs text-slate-400 font-bold">
                                                地図からタップして選ぼう！
                                            </div>
                                            <div className="text-2xl sm:text-3xl font-black text-white mt-0.5">
                                                {currentPref.name}
                                            </div>
                                            {prefShowHint && (
                                                <div className="text-xs text-amber-200 mt-1.5">
                                                    ヒント：県庁所在地「{currentPref.capital}」／{currentPref.hint}
                                                </div>
                                            )}
                                        </div>
                                        {!prefPicked && !prefShowHint && (
                                            <button
                                                onClick={() => setPrefShowHint(true)}
                                                className="shrink-0 self-start sm:self-center text-xs font-bold px-3.5 py-2 rounded-full bg-slate-800 hover:bg-slate-700 border border-slate-600 text-amber-300 flex items-center gap-1"
                                            >
                                                <Lightbulb size={14} />
                                                ヒントを見る
                                            </button>
                                        )}
                                    </div>

                                    {/* Interactive 47-Prefecture SVG Tile Map */}
                                    <div className="bg-slate-950 rounded-2xl border border-slate-700/80 p-2 sm:p-3 overflow-x-auto">
                                        <svg
                                            viewBox={`0 0 ${MAP_W} ${MAP_H}`}
                                            className="w-full h-auto min-w-[340px] block select-none"
                                            role="img"
                                            aria-label="日本47都道府県タップ白地図"
                                        >
                                            {/* Okinawa Inset Frame */}
                                            <rect
                                                x={PAD - 6}
                                                y={PAD + 11 * (CELL_H + GAP) - 6}
                                                width={2 * CELL_W + GAP + 12}
                                                height={CELL_H + 12}
                                                rx="10"
                                                fill="none"
                                                stroke="#475569"
                                                strokeWidth="1.5"
                                                strokeDasharray="5 4"
                                            />
                                            <text
                                                x={PAD}
                                                y={PAD + 11 * (CELL_H + GAP) - 10}
                                                fontSize="10"
                                                fill="#94a3b8"
                                                fontWeight="700"
                                            >
                                                南西諸島（沖縄）
                                            </text>

                                            {/* Sea label */}
                                            <text
                                                x={PAD + 5.5 * (CELL_W + GAP)}
                                                y={PAD + 9 * (CELL_H + GAP) + 22}
                                                textAnchor="middle"
                                                fontSize="10"
                                                fill="#38bdf8"
                                                fillOpacity="0.45"
                                                fontWeight="700"
                                            >
                                                瀬戸内海
                                            </text>

                                            {PREFECTURES.map((tile) => {
                                                const x = PAD + tile.c * (CELL_W + GAP);
                                                const y = PAD + tile.r * (CELL_H + GAP);
                                                const w = (tile.w ?? 1) * CELL_W + ((tile.w ?? 1) - 1) * GAP;
                                                const h = (tile.h ?? 1) * CELL_H + ((tile.h ?? 1) - 1) * GAP;

                                                const isTarget = tile.code === currentPref.code;
                                                const isPicked = prefPicked?.code === tile.code;
                                                const isHovered = prefHover === tile.code;
                                                const colors = REGION_FILLS[tile.region];

                                                let fill = isHovered && !prefPicked ? colors.hover : colors.base;
                                                let stroke = isHovered && !prefPicked ? "#ffffff" : colors.stroke;
                                                let strokeWidth = isHovered && !prefPicked ? 2.2 : 1.2;

                                                if (prefPicked) {
                                                    if (isTarget) {
                                                        fill = "#10b981";
                                                        stroke = "#ecfdf5";
                                                        strokeWidth = 2.8;
                                                    } else if (isPicked) {
                                                        fill = "#e11d48";
                                                        stroke = "#ffe4e6";
                                                        strokeWidth = 2.5;
                                                    } else {
                                                        fill = "#1e293b";
                                                        stroke = "#334155";
                                                        strokeWidth = 1;
                                                    }
                                                } else if (prefFilter !== "random10" && tile.region !== prefFilter) {
                                                    fill = "#0f172a";
                                                    stroke = "#334155";
                                                }

                                                const showText =
                                                    prefShowLabels ||
                                                    (prefPicked && (isTarget || isPicked));

                                                return (
                                                    <g
                                                        key={tile.code}
                                                        onClick={() => handlePrefTap(tile)}
                                                        onMouseEnter={() => setPrefHover(tile.code)}
                                                        onMouseLeave={() => setPrefHover(null)}
                                                        className={
                                                            prefPicked
                                                                ? "cursor-default"
                                                                : "cursor-pointer"
                                                        }
                                                    >
                                                        <rect
                                                            x={x}
                                                            y={y}
                                                            width={w}
                                                            height={h}
                                                            rx="7"
                                                            fill={fill}
                                                            stroke={stroke}
                                                            strokeWidth={strokeWidth}
                                                        />
                                                        {showText && (
                                                            <text
                                                                x={x + w / 2}
                                                                y={y + h / 2 + 4}
                                                                textAnchor="middle"
                                                                fontSize={w > 60 ? "13" : "11"}
                                                                fontWeight="800"
                                                                fill="#ffffff"
                                                                className="pointer-events-none"
                                                            >
                                                                {w > 60 ? tile.name : tile.short}
                                                            </text>
                                                        )}
                                                    </g>
                                                );
                                            })}
                                        </svg>
                                    </div>

                                    {/* 8-Region Legend */}
                                    <div className="flex flex-wrap gap-1.5 justify-center">
                                        {(Object.keys(REGION_FILLS) as RegionName[]).map((rName) => (
                                            <span
                                                key={rName}
                                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${REGION_FILLS[rName].badge}`}
                                            >
                                                {rName}
                                            </span>
                                        ))}
                                    </div>

                                    {/* Feedback Box */}
                                    {prefPicked && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 6 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className={`rounded-2xl p-4 border space-y-2.5 ${
                                                prefPicked.code === currentPref.code
                                                    ? "bg-emerald-950/50 border-emerald-500/50"
                                                    : "bg-rose-950/50 border-rose-500/50"
                                            }`}
                                        >
                                            <div className="flex items-center gap-2 font-black text-base sm:text-lg">
                                                {prefPicked.code === currentPref.code ? (
                                                    <>
                                                        <CheckCircle2 className="text-emerald-400 shrink-0" />
                                                        <span className="text-emerald-300">
                                                            正解！{currentPref.name}（県庁所在地：{currentPref.capital}）
                                                        </span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <XCircle className="text-rose-400 shrink-0" />
                                                        <span className="text-rose-300">
                                                            残念！あなたが押したのは「{prefPicked.name}」— 緑色が正解の「{currentPref.name}」だよ
                                                        </span>
                                                    </>
                                                )}
                                            </div>
                                            <p className="text-xs sm:text-sm text-slate-200">
                                                {currentPref.hint}（県庁所在地：{currentPref.capital}）
                                            </p>
                                            <button
                                                onClick={handlePrefNext}
                                                className="btn-secondary w-full py-3 flex items-center justify-center gap-2 text-sm"
                                            >
                                                <span>
                                                    {prefIdx + 1 < prefQueue.length
                                                        ? "次の都道府県へ"
                                                        : "結果を見る（EXP獲得）"}
                                                </span>
                                                <ArrowRight size={16} />
                                            </button>
                                        </motion.div>
                                    )}
                                </div>
                            )
                        )}
                    </section>
                )}

                {/* ==================== MODE B & C: JAPAN 16 / WORLD 20 ==================== */}
                {(mode === "japan_spot" || mode === "world_spot") && (
                    <section className="space-y-4">
                        {/* Sub-filters */}
                        <div className="flex flex-wrap gap-2">
                            {mode === "japan_spot" ? (
                                <>
                                    <button
                                        onClick={() => startJapanSpots(10)}
                                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
                                            spotQueue.length === 10
                                                ? "bg-amber-600 border-amber-400 text-white"
                                                : "bg-slate-800 border-slate-700 text-slate-400"
                                        }`}
                                    >
                                        ランダム10スポット
                                    </button>
                                    <button
                                        onClick={() => startJapanSpots(16)}
                                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
                                            spotQueue.length === 16
                                                ? "bg-amber-600 border-amber-400 text-white"
                                                : "bg-slate-800 border-slate-700 text-slate-400"
                                        }`}
                                    >
                                        全16スポット完全制覇
                                    </button>
                                </>
                            ) : (
                                <>
                                    {(
                                        [
                                            { id: "all10", label: "全20問からランダム10問" },
                                            { id: "country", label: "主要12カ国すべて" },
                                            { id: "feature", label: "重要地形8選すべて" },
                                        ] as const
                                    ).map((opt) => (
                                        <button
                                            key={opt.id}
                                            onClick={() => startWorldSpots(opt.id)}
                                            className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
                                                worldSubFilter === opt.id
                                                    ? "bg-sky-600 border-sky-400 text-white"
                                                    : "bg-slate-800 border-slate-700 text-slate-400"
                                            }`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </>
                            )}
                        </div>

                        {spotDone ? (
                            <motion.div
                                initial={{ scale: 0.96, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                className="bg-slate-800 rounded-3xl border border-slate-700 p-6 text-center space-y-4 shadow-xl"
                            >
                                <div className="w-16 h-16 mx-auto rounded-full bg-amber-500/20 border border-amber-400/40 flex items-center justify-center">
                                    <Trophy className="w-9 h-9 text-amber-400" />
                                </div>
                                <h2 className="text-2xl font-black text-white">
                                    {mode === "japan_spot"
                                        ? "日本の重要地形・工業地帯 クリア！"
                                        : "世界地図タップ道場 クリア！"}
                                </h2>
                                <div className="text-4xl font-black text-amber-400">
                                    {spotScore}
                                    <span className="text-lg text-slate-400 font-normal">
                                        {" "}
                                        / {spotQueue.length} 問正解
                                    </span>
                                </div>
                                <p className="text-xs text-slate-400">
                                    EXPを獲得して記録に保存したよ！
                                </p>
                                <button
                                    onClick={() =>
                                        mode === "japan_spot"
                                            ? startJapanSpots(spotQueue.length === 16 ? 16 : 10)
                                            : startWorldSpots(worldSubFilter)
                                    }
                                    className="btn-primary inline-flex items-center gap-2 text-sm"
                                >
                                    <RotateCcw size={15} />
                                    もう一度挑戦する
                                </button>
                            </motion.div>
                        ) : (
                            currentSpot && (
                                <div className="bg-slate-800 rounded-3xl border border-slate-700 p-4 sm:p-6 space-y-4 shadow-xl">
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-slate-900 border border-slate-700 text-sky-300">
                                                {spotIdx + 1} / {spotQueue.length}
                                            </span>
                                            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30">
                                                {currentSpot.category}
                                            </span>
                                        </div>
                                        <span className="text-xs font-mono font-bold text-emerald-300">
                                            正解数：{spotScore}
                                        </span>
                                    </div>

                                    <div className="bg-slate-900/80 rounded-2xl border border-sky-500/40 p-4 space-y-1">
                                        <div className="text-xs text-slate-400 font-bold">
                                            次の場所のピンを地図からタップしよう！
                                        </div>
                                        <div className="text-2xl sm:text-3xl font-black text-white">
                                            {currentSpot.name}
                                        </div>
                                        <div className="text-xs text-slate-300">
                                            ヒント：{currentSpot.clue}
                                        </div>
                                    </div>

                                    {/* Interactive SVG Map (Japan Outline or World Outline) */}
                                    <div className="bg-slate-950 rounded-2xl border border-slate-700/80 p-2 sm:p-3 overflow-x-auto">
                                        {mode === "japan_spot" ? (
                                            <svg
                                                viewBox="0 0 640 500"
                                                className="w-full h-auto min-w-[340px] block select-none"
                                                role="img"
                                                aria-label="日本の重要地形・工業地帯タップ地図"
                                            >
                                                {/* Subtle Ocean Grid */}
                                                <rect width="640" height="500" fill="#082032" rx="12" />
                                                {[100, 200, 300, 400].map((y) => (
                                                    <line
                                                        key={y}
                                                        x1="0"
                                                        y1={y}
                                                        x2="640"
                                                        y2={y}
                                                        stroke="#1e3a5f"
                                                        strokeOpacity="0.45"
                                                        strokeDasharray="4 4"
                                                    />
                                                ))}

                                                {/* Stylized Japan Archipelago Silhouette */}
                                                {/* Hokkaido */}
                                                <path
                                                    d="M 412 135 L 408 104 L 440 52 L 465 44 L 490 78 L 538 82 L 518 118 L 478 134 L 442 128 L 424 146 Z"
                                                    fill="#1e3a2f"
                                                    stroke="#34d399"
                                                    strokeOpacity="0.65"
                                                    strokeWidth="2"
                                                />
                                                {/* Honshu */}
                                                <path
                                                    d="M 420 156 L 456 158 L 468 206 L 452 260 L 434 316 L 426 350 L 392 344 L 352 362 L 308 380 L 278 394 L 256 376 L 194 366 L 146 372 L 138 352 L 184 334 L 246 334 L 298 314 L 324 274 L 348 274 L 378 242 L 404 196 Z"
                                                    fill="#1e3a2f"
                                                    stroke="#34d399"
                                                    strokeOpacity="0.65"
                                                    strokeWidth="2"
                                                />
                                                {/* Shikoku */}
                                                <path
                                                    d="M 184 388 L 238 382 L 246 408 L 222 424 L 198 412 L 176 418 Z"
                                                    fill="#1e3a2f"
                                                    stroke="#34d399"
                                                    strokeOpacity="0.65"
                                                    strokeWidth="2"
                                                />
                                                {/* Kyushu */}
                                                <path
                                                    d="M 110 384 L 148 378 L 154 416 L 136 462 L 114 456 L 106 426 L 94 404 Z"
                                                    fill="#1e3a2f"
                                                    stroke="#34d399"
                                                    strokeOpacity="0.65"
                                                    strokeWidth="2"
                                                />

                                                {/* Kuroshio Warm Current Decorative Curve */}
                                                <path
                                                    d="M 155 470 Q 250 456 340 436 T 485 352"
                                                    fill="none"
                                                    stroke="#38bdf8"
                                                    strokeWidth="3.5"
                                                    strokeDasharray="8 6"
                                                    strokeLinecap="round"
                                                />
                                                <polygon
                                                    points="492,347 476,348 484,361"
                                                    fill="#38bdf8"
                                                />

                                                {/* 16 Interactive Pins */}
                                                {JAPAN_16_SPOTS.map((sp) => {
                                                    const isTarget = sp.id === currentSpot.id;
                                                    const isPicked = spotPicked?.id === sp.id;
                                                    const isHover = spotHover === sp.id;
                                                    const isIndustrial = sp.category === "工業地帯・地域";

                                                    let fill = isIndustrial ? "#d97706" : "#0284c7";
                                                    let stroke = "#f8fafc";
                                                    let r = isHover && !spotPicked ? 14 : 11.5;

                                                    if (spotPicked) {
                                                        if (isTarget) {
                                                            fill = "#10b981";
                                                            r = 15;
                                                        } else if (isPicked) {
                                                            fill = "#e11d48";
                                                            r = 14;
                                                        } else {
                                                            fill = "#334155";
                                                            stroke = "#64748b";
                                                            r = 10;
                                                        }
                                                    }

                                                    return (
                                                        <g
                                                            key={sp.id}
                                                            onClick={() => handleSpotTap(sp)}
                                                            onMouseEnter={() => setSpotHover(sp.id)}
                                                            onMouseLeave={() => setSpotHover(null)}
                                                            className={spotPicked ? "cursor-default" : "cursor-pointer"}
                                                        >
                                                            {spotPicked && isTarget && (
                                                                <circle
                                                                    cx={sp.x}
                                                                    cy={sp.y}
                                                                    r="22"
                                                                    fill="#10b981"
                                                                    fillOpacity="0.28"
                                                                />
                                                            )}
                                                            <circle
                                                                cx={sp.x}
                                                                cy={sp.y}
                                                                r={r}
                                                                fill={fill}
                                                                stroke={stroke}
                                                                strokeWidth="2"
                                                            />
                                                            <text
                                                                x={sp.x}
                                                                y={sp.y + 4}
                                                                textAnchor="middle"
                                                                fontSize="10"
                                                                fontWeight="800"
                                                                fill="#ffffff"
                                                                className="pointer-events-none"
                                                            >
                                                                {sp.num}
                                                            </text>
                                                            {spotPicked && (isTarget || isPicked) && (
                                                                <text
                                                                    x={sp.x}
                                                                    y={sp.y - 18}
                                                                    textAnchor="middle"
                                                                    fontSize="11.5"
                                                                    fontWeight="900"
                                                                    fill={isTarget ? "#6ee7b7" : "#fda4af"}
                                                                    className="pointer-events-none"
                                                                >
                                                                    {sp.name}
                                                                </text>
                                                            )}
                                                        </g>
                                                    );
                                                })}
                                            </svg>
                                        ) : (
                                            /* Stylized World SVG Map (20 Spots) */
                                            <svg
                                                viewBox="0 0 760 400"
                                                className="w-full h-auto min-w-[360px] block select-none"
                                                role="img"
                                                aria-label="世界地図タップ道場（主要20カ国・地形）"
                                            >
                                                <rect width="760" height="400" fill="#082032" rx="12" />

                                                {/* Equator & Tropics */}
                                                <line
                                                    x1="0"
                                                    y1="238"
                                                    x2="760"
                                                    y2="238"
                                                    stroke="#f59e0b"
                                                    strokeOpacity="0.4"
                                                    strokeWidth="1.2"
                                                    strokeDasharray="6 4"
                                                />
                                                <text x="12" y="233" fontSize="9.5" fill="#fbbf24" fillOpacity="0.7" fontWeight="700">
                                                    赤道 0°
                                                </text>
                                                {/* Prime Meridian */}
                                                <line
                                                    x1="358"
                                                    y1="0"
                                                    x2="358"
                                                    y2="400"
                                                    stroke="#38bdf8"
                                                    strokeOpacity="0.25"
                                                    strokeWidth="1"
                                                    strokeDasharray="4 4"
                                                />

                                                {/* Continent Silhouettes */}
                                                {/* North America */}
                                                <path
                                                    d="M 48 64 L 182 54 L 228 96 L 194 148 L 160 184 L 144 204 L 116 184 L 84 144 L 62 104 Z"
                                                    fill="#1e3a2f"
                                                    stroke="#34d399"
                                                    strokeOpacity="0.55"
                                                    strokeWidth="1.6"
                                                />
                                                {/* South America */}
                                                <path
                                                    d="M 188 214 L 246 218 L 288 260 L 266 318 L 226 368 L 198 352 L 190 288 L 174 244 Z"
                                                    fill="#1e3a2f"
                                                    stroke="#34d399"
                                                    strokeOpacity="0.55"
                                                    strokeWidth="1.6"
                                                />
                                                {/* Europe */}
                                                <path
                                                    d="M 340 76 L 444 64 L 460 132 L 424 156 L 392 154 L 354 142 L 340 112 Z"
                                                    fill="#1e3a2f"
                                                    stroke="#34d399"
                                                    strokeOpacity="0.55"
                                                    strokeWidth="1.6"
                                                />
                                                {/* Africa */}
                                                <path
                                                    d="M 348 168 L 448 162 L 494 214 L 484 278 L 446 334 L 414 330 L 392 264 L 346 226 Z"
                                                    fill="#1e3a2f"
                                                    stroke="#34d399"
                                                    strokeOpacity="0.55"
                                                    strokeWidth="1.6"
                                                />
                                                {/* Asia */}
                                                <path
                                                    d="M 452 64 L 688 68 L 704 128 L 664 188 L 614 226 L 564 236 L 528 214 L 478 216 L 462 162 Z"
                                                    fill="#1e3a2f"
                                                    stroke="#34d399"
                                                    strokeOpacity="0.55"
                                                    strokeWidth="1.6"
                                                />
                                                {/* Japan tiny accent */}
                                                <path
                                                    d="M 678 134 L 692 146 L 682 164 L 672 156 Z"
                                                    fill="#34d399"
                                                    fillOpacity="0.4"
                                                />
                                                {/* Australia */}
                                                <path
                                                    d="M 604 274 L 684 268 L 700 318 L 664 344 L 606 328 Z"
                                                    fill="#1e3a2f"
                                                    stroke="#34d399"
                                                    strokeOpacity="0.55"
                                                    strokeWidth="1.6"
                                                />

                                                {/* 20 Interactive World Spots */}
                                                {WORLD_20_SPOTS.map((sp) => {
                                                    const isTarget = sp.id === currentSpot.id;
                                                    const isPicked = spotPicked?.id === sp.id;
                                                    const isHover = spotHover === sp.id;
                                                    const isFeature = sp.category === "世界地形";

                                                    let fill = isFeature ? "#d97706" : "#0284c7";
                                                    let stroke = "#f8fafc";
                                                    let r = isHover && !spotPicked ? 13.5 : 11;

                                                    if (spotPicked) {
                                                        if (isTarget) {
                                                            fill = "#10b981";
                                                            r = 14.5;
                                                        } else if (isPicked) {
                                                            fill = "#e11d48";
                                                            r = 13.5;
                                                        } else {
                                                            fill = "#334155";
                                                            stroke = "#64748b";
                                                            r = 9.5;
                                                        }
                                                    }

                                                    return (
                                                        <g
                                                            key={sp.id}
                                                            onClick={() => handleSpotTap(sp)}
                                                            onMouseEnter={() => setSpotHover(sp.id)}
                                                            onMouseLeave={() => setSpotHover(null)}
                                                            className={spotPicked ? "cursor-default" : "cursor-pointer"}
                                                        >
                                                            {spotPicked && isTarget && (
                                                                <circle
                                                                    cx={sp.x}
                                                                    cy={sp.y}
                                                                    r="21"
                                                                    fill="#10b981"
                                                                    fillOpacity="0.28"
                                                                />
                                                            )}
                                                            <circle
                                                                cx={sp.x}
                                                                cy={sp.y}
                                                                r={r}
                                                                fill={fill}
                                                                stroke={stroke}
                                                                strokeWidth="2"
                                                            />
                                                            <text
                                                                x={sp.x}
                                                                y={sp.y + 3.8}
                                                                textAnchor="middle"
                                                                fontSize="9.5"
                                                                fontWeight="800"
                                                                fill="#ffffff"
                                                                className="pointer-events-none"
                                                            >
                                                                {sp.num}
                                                            </text>
                                                            {spotPicked && (isTarget || isPicked) && (
                                                                <text
                                                                    x={sp.x}
                                                                    y={sp.y - 16}
                                                                    textAnchor="middle"
                                                                    fontSize="11.5"
                                                                    fontWeight="900"
                                                                    fill={isTarget ? "#6ee7b7" : "#fda4af"}
                                                                    className="pointer-events-none"
                                                                >
                                                                    {sp.name}
                                                                </text>
                                                            )}
                                                        </g>
                                                    );
                                                })}
                                            </svg>
                                        )}
                                    </div>

                                    {/* Color Legend */}
                                    <div className="flex items-center justify-center gap-4 text-[11px] font-bold text-slate-300">
                                        <span className="flex items-center gap-1.5">
                                            <span className="w-3 h-3 rounded-full bg-sky-600 border border-white inline-block" />
                                            {mode === "japan_spot" ? "地形・川・湖・海流" : "主要12カ国"}
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <span className="w-3 h-3 rounded-full bg-amber-600 border border-white inline-block" />
                                            {mode === "japan_spot" ? "工業地帯・地域" : "世界の重要地形"}
                                        </span>
                                    </div>

                                    {spotPicked && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 6 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className={`rounded-2xl p-4 border space-y-2.5 ${
                                                spotPicked.id === currentSpot.id
                                                    ? "bg-emerald-950/50 border-emerald-500/50"
                                                    : "bg-rose-950/50 border-rose-500/50"
                                            }`}
                                        >
                                            <div className="flex items-center gap-2 font-black text-base sm:text-lg">
                                                {spotPicked.id === currentSpot.id ? (
                                                    <>
                                                        <CheckCircle2 className="text-emerald-400 shrink-0" />
                                                        <span className="text-emerald-300">
                                                            正解！#{currentSpot.num} {currentSpot.name}
                                                        </span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <XCircle className="text-rose-400 shrink-0" />
                                                        <span className="text-rose-300">
                                                            残念！#{spotPicked.num}は「{spotPicked.name}」— 緑色の#{currentSpot.num}が「{currentSpot.name}」だよ
                                                        </span>
                                                    </>
                                                )}
                                            </div>
                                            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                                                {currentSpot.explanation}
                                            </p>
                                            <button
                                                onClick={handleSpotNext}
                                                className="btn-secondary w-full py-3 flex items-center justify-center gap-2 text-sm"
                                            >
                                                <span>
                                                    {spotIdx + 1 < spotQueue.length
                                                        ? "次のスポットへ"
                                                        : "結果を見る（EXP獲得）"}
                                                </span>
                                                <ArrowRight size={16} />
                                            </button>
                                        </motion.div>
                                    )}
                                </div>
                            )
                        )}
                    </section>
                )}
            </div>
        </div>
    );
}
