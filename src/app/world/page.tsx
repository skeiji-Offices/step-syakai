"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
    Globe2,
    CloudRain,
    Clock,
    CheckCircle2,
    XCircle,
    ArrowRight,
    RotateCcw,
    Lightbulb,
    Trophy,
    BookOpen,
    Eye,
    Sparkles,
} from "lucide-react";
import { useSocialAuth } from "@/contexts/SocialAuthContext";
import { awardSessionCompletion } from "@/lib/socialProgress";
import { recordWrongToRevengeBox } from "@/lib/revengeBox";

interface ClimographCity {
    id: string;
    cityJa: string;
    countryJa: string;
    regionHint: string;
    latitudeLabel: string;
    climateZone: string;
    climateCode: string;
    /** 12 monthly mean temperatures in °C (Jan -> Dec) */
    temps: [
        number, number, number, number, number, number,
        number, number, number, number, number, number
    ];
    /** 12 monthly precipitations in mm (Jan -> Dec) */
    precips: [
        number, number, number, number, number, number,
        number, number, number, number, number, number
    ];
    readGuideJa: string;
    featurePoints: string[];
}

const CLIMOGRAPH_CITIES: ClimographCity[] = [
    {
        id: "singapore",
        cityJa: "シンガポール",
        countryJa: "シンガポール",
        regionHint: "東南アジア・赤道直下",
        latitudeLabel: "北緯1°",
        climateZone: "熱帯雨林気候",
        climateCode: "Af",
        temps: [26.5, 27.1, 27.5, 28.0, 28.3, 28.3, 27.9, 27.9, 27.6, 27.6, 27.0, 26.4],
        precips: [235, 161, 185, 178, 171, 162, 158, 175, 169, 193, 256, 287],
        readGuideJa:
            "気温の折れ線が1年中27℃前後でほぼまっすぐ横ばい！降水量もすべての月で150mm以上と非常に多く、赤道直下の熱帯雨林気候の典型です。",
        featurePoints: ["年較差が約2℃と極めて小さい", "毎月150mm以上の多雨（スコール）", "乾季が存在しない"],
    },
    {
        id: "bangkok",
        cityJa: "バンコク",
        countryJa: "タイ",
        regionHint: "東南アジア・インドシナ半島",
        latitudeLabel: "北緯14°",
        climateZone: "サバナ気候",
        climateCode: "Aw",
        temps: [27.0, 28.3, 29.5, 30.5, 29.9, 29.5, 29.0, 28.8, 28.3, 28.1, 27.8, 26.5],
        precips: [13, 20, 42, 91, 248, 157, 175, 219, 334, 292, 50, 7],
        readGuideJa:
            "気温は1年中26〜30℃と高温ですが、5〜10月の「雨季」と12〜2月の「乾季」の差が極端に大きいのがサバナ気候を見抜く決定打です。",
        featurePoints: ["最寒月も25℃以上の熱帯", "5〜10月に雨が集中（雨季）", "冬はほとんど降らない（乾季）"],
    },
    {
        id: "cairo",
        cityJa: "カイロ",
        countryJa: "エジプト",
        regionHint: "アフリカ北部・ナイル川河口",
        latitudeLabel: "北緯30°",
        climateZone: "砂漠気候",
        climateCode: "BW",
        temps: [13.9, 15.2, 17.8, 21.4, 25.0, 27.7, 28.3, 28.1, 26.5, 23.8, 19.3, 15.3],
        precips: [5, 4, 4, 1, 1, 0, 0, 0, 0, 1, 3, 6],
        readGuideJa:
            "青い降水量の棒グラフがほとんど見えない（年降水量約25mm）！気温は夏に28℃前後、冬は14℃前後で、雨が極端に少ない乾燥帯の砂漠気候です。",
        featurePoints: ["年間降水量がわずか約25mm", "夏はほぼ0mmで乾燥", "ナイル川沿いのオアシス都市"],
    },
    {
        id: "rome",
        cityJa: "ローマ",
        countryJa: "イタリア",
        regionHint: "南ヨーロッパ・地中海沿岸",
        latitudeLabel: "北緯42°",
        climateZone: "地中海性気候",
        climateCode: "Cs",
        temps: [7.8, 8.6, 11.0, 13.7, 18.0, 22.1, 25.1, 25.1, 21.4, 17.1, 12.2, 8.8],
        precips: [73, 72, 65, 68, 49, 28, 18, 27, 74, 113, 110, 96],
        readGuideJa:
            "気温が上がる6〜8月に降水量がガクンとへこみ（U字型）、冬に雨が多いのが地中海性気候！夏の乾燥に強いオリーブやブドウの産地です。",
        featurePoints: ["夏の降水量だけ極端に少ない", "冬は温暖で雨が多い", "北半球なので7〜8月が最高気温"],
    },
    {
        id: "london",
        cityJa: "ロンドン",
        countryJa: "イギリス",
        regionHint: "西ヨーロッパ・島国",
        latitudeLabel: "北緯51°",
        climateZone: "西岸海洋性気候",
        climateCode: "Cfb",
        temps: [5.2, 5.3, 7.6, 9.9, 13.3, 16.5, 18.7, 18.5, 15.7, 12.0, 8.0, 5.5],
        precips: [55, 41, 42, 44, 49, 45, 45, 50, 49, 69, 59, 55],
        readGuideJa:
            "北緯51°（北海道より北！）なのに冬でも5℃前後と氷点下にならず、夏も約19℃と涼しい！降水量は毎月40〜70mmで1年中均等な西岸海洋性気候です。",
        featurePoints: ["北大西洋海流＋偏西風で冬も温暖", "夏の最高気温は20℃未満で涼しい", "1年中ほぼ同じ量の雨が降る"],
    },
    {
        id: "tokyo",
        cityJa: "東京",
        countryJa: "日本",
        regionHint: "東アジア・太平洋側",
        latitudeLabel: "北緯36°",
        climateZone: "温暖湿潤気候",
        climateCode: "Cfa",
        temps: [5.4, 6.1, 9.4, 14.3, 18.8, 21.9, 25.7, 26.9, 23.3, 18.0, 12.5, 7.7],
        precips: [52, 56, 118, 125, 153, 168, 154, 168, 210, 198, 93, 51],
        readGuideJa:
            "夏は27℃近くまで上がり冬は5℃前後と四季がはっきり！夏の季節風（モンスーン）と梅雨・台風で6〜10月に雨が多く、冬は晴れが多い温暖湿潤気候です。",
        featurePoints: ["四季の気温変化が明瞭（年較差約21℃）", "6月（梅雨）と9〜10月（台風）に雨が多い", "年降水量は約1,500mmと多め"],
    },
    {
        id: "moscow",
        cityJa: "モスクワ",
        countryJa: "ロシア",
        regionHint: "東ヨーロッパ・内陸部",
        latitudeLabel: "北緯56°",
        climateZone: "亜寒帯気候",
        climateCode: "Df",
        temps: [-6.5, -6.7, -1.0, 6.7, 13.2, 17.0, 19.2, 17.0, 11.3, 5.6, -1.2, -5.2],
        precips: [52, 41, 35, 37, 49, 80, 85, 82, 68, 71, 55, 52],
        readGuideJa:
            "11〜3月は0℃未満の厳しい冬ですが、夏は19℃近くまで上がり気温の年較差が25℃以上！針葉樹林（タイガ）が広がる亜寒帯（冷帯）気候の代表です。",
        featurePoints: ["最寒月が-3℃未満の厳しい冬", "最暖月は10℃以上（約19℃）まで上昇", "気温の年較差が非常に大きい"],
    },
    {
        id: "barrow",
        cityJa: "バロー（ウトキアグヴィク）",
        countryJa: "アメリカ（アラスカ）",
        regionHint: "北アメリカ北部・北極海沿岸",
        latitudeLabel: "北緯71°",
        climateZone: "ツンドラ気候",
        climateCode: "ET",
        temps: [-25.2, -26.4, -24.1, -16.6, -6.2, 1.8, 4.9, 3.9, -0.3, -8.8, -17.5, -22.7],
        precips: [4, 4, 3, 5, 5, 9, 25, 27, 18, 11, 5, 4],
        readGuideJa:
            "1年の大半が0℃未満で、もっとも暖かい7月でも5℃ほど（0〜10℃の間）！短い夏だけコケ類が生え、地下に永久凍土がある寒帯のツンドラ気候です。",
        featurePoints: ["最暖月でも0℃以上10℃未満", "冬は-25℃を下回る極寒", "蒸発が少なく降水量も年間約120mmと極少"],
    },
    {
        id: "nairobi",
        cityJa: "ナイロビ",
        countryJa: "ケニア",
        regionHint: "アフリカ東部・標高約1,660mの高原",
        latitudeLabel: "南緯1°",
        climateZone: "高原・サバナ気候",
        climateCode: "Aw/高山",
        temps: [19.8, 20.6, 20.8, 20.1, 19.0, 17.6, 16.8, 17.2, 18.6, 19.8, 19.3, 19.4],
        precips: [42, 48, 86, 209, 162, 37, 18, 24, 29, 55, 134, 88],
        readGuideJa:
            "赤道すぐそばなのに標高約1,660mの高原にあるため、気温は1年中17〜21℃と涼しく過ごしやすい（常春）！雨季（4〜5月・11月）と乾季（6〜9月）がはっきりしています。",
        featurePoints: ["赤道付近でも標高が高いため年平均約19℃", "気温の年較差がわずか約4℃", "雨季と乾季がある東アフリカの高原都市"],
    },
    {
        id: "riyadh",
        cityJa: "リヤド",
        countryJa: "サウジアラビア",
        regionHint: "西アジア・アラビア半島内陸",
        latitudeLabel: "北緯25°",
        climateZone: "砂漠気候",
        climateCode: "BW",
        temps: [14.4, 17.0, 21.1, 26.8, 32.8, 35.6, 36.7, 36.5, 33.4, 28.2, 21.4, 16.1],
        precips: [12, 9, 25, 22, 5, 0, 0, 0, 0, 1, 8, 14],
        readGuideJa:
            "夏は月平均36℃を超える猛暑で6〜9月は雨が0mm！年間降水量も約100mm未満と乾燥が厳しく、アラビア半島内陸の砂漠気候の典型です。",
        featurePoints: ["夏の平均気温が35℃を超える猛暑", "6〜9月は完全に降水ゼロ", "年降水量100mm未満の強い乾燥"],
    },
    {
        id: "sydney",
        cityJa: "シドニー",
        countryJa: "オーストラリア",
        regionHint: "オセアニア・南半球の太平洋岸",
        latitudeLabel: "南緯34°",
        climateZone: "南半球の温暖湿潤気候",
        climateCode: "Cfa(南)",
        temps: [22.9, 22.8, 21.4, 18.8, 15.8, 13.3, 12.4, 13.6, 16.0, 18.4, 20.1, 21.8],
        precips: [101, 119, 131, 126, 121, 132, 97, 81, 69, 77, 84, 78],
        readGuideJa:
            "赤い気温のグラフが7月に下がる「V字（下に凸）」に注目！これが南半球のサインです。冬（7月）も12℃と温暖で1年中雨がある南半球の温暖湿潤気候です。",
        featurePoints: ["7月がもっとも寒い＝南半球！", "1〜2月が夏（約23℃）、7月が冬（約12℃）", "年間を通じて十分な降水量（約1,200mm）"],
    },
    {
        id: "paris",
        cityJa: "パリ",
        countryJa: "フランス",
        regionHint: "西ヨーロッパ・セーヌ川流域",
        latitudeLabel: "北緯49°",
        climateZone: "西岸海洋性気候",
        climateCode: "Cfb",
        temps: [4.9, 5.6, 8.8, 11.4, 15.1, 18.2, 20.4, 20.2, 16.9, 12.9, 8.1, 5.4],
        precips: [51, 41, 48, 52, 63, 50, 62, 53, 48, 62, 51, 58],
        readGuideJa:
            "北緯49°の高緯度ながら冬の平均気温が5℃前後、夏は20℃前後とおだやかで、降水量も毎月40〜65mmと均等。ロンドンと並ぶ西岸海洋性気候の代表都市です。",
        featurePoints: ["高緯度でも冬に氷点下にならない", "年間降水量は約640mmで季節差が小さい", "偏西風と北大西洋海流の恩恵"],
    },
];

const ALL_CLIMATE_CHOICES = [
    "熱帯雨林気候",
    "サバナ気候",
    "砂漠気候",
    "地中海性気候",
    "西岸海洋性気候",
    "温暖湿潤気候",
    "亜寒帯気候",
    "ツンドラ気候",
    "高原・サバナ気候",
    "南半球の温暖湿潤気候",
];

function shuffle<T>(arr: T[]): T[] {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

/** Crisp SVG Climograph: Left Y = °C (-30..40), Right Y = mm (0..400), X = Jan..Dec */
function ClimographSvg({
    city,
    compact = false,
}: {
    city: ClimographCity;
    compact?: boolean;
}) {
    const W = 420;
    const H = 250;
    const padL = 44;
    const padR = 48;
    const padT = 22;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const minTemp = -30;
    const maxTemp = 40;
    const maxPrecip = 400;

    const yTemp = (t: number) => {
        const clamped = Math.max(minTemp, Math.min(maxTemp, t));
        return padT + ((maxTemp - clamped) / (maxTemp - minTemp)) * plotH;
    };
    const yPrecip = (p: number) => {
        const clamped = Math.max(0, Math.min(maxPrecip, p));
        return padT + ((maxPrecip - clamped) / maxPrecip) * plotH;
    };

    const colW = plotW / 12;
    const xCenter = (mIdx: number) => padL + colW * mIdx + colW / 2;

    const tempPoints = city.temps
        .map((t, i) => `${xCenter(i).toFixed(1)},${yTemp(t).toFixed(1)}`)
        .join(" ");

    const tempTicks = [-30, -20, -10, 0, 10, 20, 30, 40];
    const precipTicks = [0, 100, 200, 300, 400];

    const avgTemp = (city.temps.reduce((a, b) => a + b, 0) / 12).toFixed(1);
    const totalPrecip = Math.round(city.precips.reduce((a, b) => a + b, 0));
    const tempRange = (
        Math.max(...city.temps) - Math.min(...city.temps)
    ).toFixed(1);

    return (
        <div className="space-y-2">
            <div className="bg-slate-950/90 rounded-2xl border border-slate-700/80 p-2 sm:p-3">
                <svg
                    viewBox={`0 0 ${W} ${H}`}
                    className="w-full h-auto block select-none"
                    role="img"
                    aria-label="雨温図グラフ（赤：気温℃、青：降水量mm）"
                >
                    {/* Plot background */}
                    <rect
                        x={padL}
                        y={padT}
                        width={plotW}
                        height={plotH}
                        fill="#0f172a"
                        stroke="#334155"
                        strokeWidth="1"
                    />

                    {/* Horizontal grid lines for temperature */}
                    {tempTicks.map((tick) => {
                        const y = yTemp(tick);
                        const isZero = tick === 0;
                        return (
                            <g key={`t-${tick}`}>
                                <line
                                    x1={padL}
                                    y1={y}
                                    x2={W - padR}
                                    y2={y}
                                    stroke={isZero ? "#94a3b8" : "#1e293b"}
                                    strokeWidth={isZero ? 1.4 : 1}
                                    strokeDasharray={isZero ? "4 3" : undefined}
                                />
                                <text
                                    x={padL - 6}
                                    y={y + 3.5}
                                    textAnchor="end"
                                    fontSize="9.5"
                                    fill={isZero ? "#f8fafc" : "#f87171"}
                                    fontWeight={isZero ? "700" : "600"}
                                >
                                    {tick}
                                </text>
                            </g>
                        );
                    })}

                    {/* Right Y-axis ticks for precipitation */}
                    {precipTicks.map((tick) => {
                        const y = yPrecip(tick);
                        return (
                            <g key={`p-${tick}`}>
                                <line
                                    x1={W - padR}
                                    y1={y}
                                    x2={W - padR + 4}
                                    y2={y}
                                    stroke="#38bdf8"
                                    strokeWidth="1"
                                />
                                <text
                                    x={W - padR + 7}
                                    y={y + 3.5}
                                    textAnchor="start"
                                    fontSize="9.5"
                                    fill="#38bdf8"
                                    fontWeight="600"
                                >
                                    {tick}
                                </text>
                            </g>
                        );
                    })}

                    {/* Axis headers */}
                    <text
                        x={padL - 6}
                        y={padT - 8}
                        textAnchor="end"
                        fontSize="10"
                        fill="#f87171"
                        fontWeight="800"
                    >
                        気温(℃)
                    </text>
                    <text
                        x={W - padR + 6}
                        y={padT - 8}
                        textAnchor="start"
                        fontSize="10"
                        fill="#38bdf8"
                        fontWeight="800"
                    >
                        降水(mm)
                    </text>

                    {/* Blue precipitation bars */}
                    {city.precips.map((p, i) => {
                        const barW = colW * 0.62;
                        const x = padL + colW * i + (colW - barW) / 2;
                        const yTop = yPrecip(p);
                        const barH = Math.max(0, padT + plotH - yTop);
                        return (
                            <rect
                                key={`bar-${i}`}
                                x={x}
                                y={yTop}
                                width={barW}
                                height={barH}
                                rx="2"
                                fill="#0284c7"
                                fillOpacity="0.72"
                                stroke="#38bdf8"
                                strokeWidth="0.8"
                            />
                        );
                    })}

                    {/* Red temperature polyline */}
                    <polyline
                        fill="none"
                        stroke="#ef4444"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={tempPoints}
                    />
                    {city.temps.map((t, i) => (
                        <circle
                            key={`pt-${i}`}
                            cx={xCenter(i)}
                            cy={yTemp(t)}
                            r="3.4"
                            fill="#fecaca"
                            stroke="#dc2626"
                            strokeWidth="1.8"
                        />
                    ))}

                    {/* X-axis month labels */}
                    {Array.from({ length: 12 }, (_, i) => (
                        <text
                            key={`m-${i}`}
                            x={xCenter(i)}
                            y={H - padB + 15}
                            textAnchor="middle"
                            fontSize="10"
                            fill="#cbd5e1"
                            fontWeight="700"
                        >
                            {i + 1}
                        </text>
                    ))}
                    <text
                        x={padL + plotW / 2}
                        y={H - 5}
                        textAnchor="middle"
                        fontSize="9.5"
                        fill="#64748b"
                    >
                        月（1月〜12月）
                    </text>
                </svg>
            </div>

            {!compact && (
                <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-slate-900/70 rounded-xl p-2 border border-slate-700/70">
                        <div className="text-[10px] text-slate-400 font-bold">年平均気温</div>
                        <div className="text-sm font-black text-rose-300 font-mono">
                            {avgTemp}℃
                        </div>
                    </div>
                    <div className="bg-slate-900/70 rounded-xl p-2 border border-slate-700/70">
                        <div className="text-[10px] text-slate-400 font-bold">年間降水量</div>
                        <div className="text-sm font-black text-sky-300 font-mono">
                            {totalPrecip}mm
                        </div>
                    </div>
                    <div className="bg-slate-900/70 rounded-xl p-2 border border-slate-700/70">
                        <div className="text-[10px] text-slate-400 font-bold">気温の年較差</div>
                        <div className="text-sm font-black text-amber-300 font-mono">
                            {tempRange}℃
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

/* ===========================
   TIME DIFFERENCE GENERATOR
   =========================== */
interface TimeCity {
    id: string;
    nameJa: string;
    countryJa: string;
    /** Longitude in degrees: positive = East, negative = West */
    lon: number;
    lonLabel: string;
    utcOffset: number;
}

const TIME_CITIES: TimeCity[] = [
    { id: "london", nameJa: "ロンドン", countryJa: "イギリス", lon: 0, lonLabel: "経度0°（本初子午線）", utcOffset: 0 },
    { id: "newyork", nameJa: "ニューヨーク", countryJa: "アメリカ", lon: -75, lonLabel: "西経75°", utcOffset: -5 },
    { id: "la", nameJa: "ロサンゼルス", countryJa: "アメリカ", lon: -120, lonLabel: "西経120°", utcOffset: -8 },
    { id: "paris", nameJa: "パリ", countryJa: "フランス", lon: 15, lonLabel: "東経15°", utcOffset: 1 },
    { id: "cairo", nameJa: "カイロ", countryJa: "エジプト", lon: 30, lonLabel: "東経30°", utcOffset: 2 },
    { id: "beijing", nameJa: "北京", countryJa: "中国", lon: 120, lonLabel: "東経120°", utcOffset: 8 },
    { id: "sydney", nameJa: "シドニー", countryJa: "オーストラリア", lon: 150, lonLabel: "東経150°", utcOffset: 10 },
    { id: "saopaulo", nameJa: "サンパウロ", countryJa: "ブラジル", lon: -45, lonLabel: "西経45°", utcOffset: -3 },
];

interface TimeQuestion {
    id: string;
    city: TimeCity;
    kind: "diff_hours" | "local_time";
    promptJa: string;
    subPromptJa: string;
    choices: string[];
    answer: string;
    steps: string[];
    explanationJa: string;
}

function formatMonthDayHour(dt: Date): string {
    const m = dt.getUTCMonth() + 1;
    const d = dt.getUTCDate();
    const h = dt.getUTCHours();
    const period = h < 12 ? `午前${h}時` : h === 12 ? "正午（12時）" : `午後${h - 12}時`;
    return `${m}月${d}日 ${String(h).padStart(2, "0")}:00（${period}）`;
}

function generateTimeQuestion(questionNumber: number): TimeQuestion {
    const city = TIME_CITIES[Math.floor(Math.random() * TIME_CITIES.length)];
    // Tokyo = East 135° (UTC+9)
    const tokyoLon = 135;
    const lonDiff = Math.abs(tokyoLon - city.lon); // always positive
    const diffHoursAbs = lonDiff / 15;
    // Signed offset of target relative to Tokyo (e.g. Sydney = +1, London = -9)
    const signedOffset = (city.lon - tokyoLon) / 15;
    const directionText = signedOffset > 0 ? "進んでいる" : "遅れている";

    const lonCalcStep =
        city.lon >= 0
            ? `同じ東経どうしなので引き算：|135° − ${city.lon}°| = ${lonDiff}°`
            : `東経と西経なので足し算：135° + ${Math.abs(city.lon)}° = ${lonDiff}°`;
    const hourCalcStep = `経度15°で1時間の時差なので：${lonDiff}° ÷ 15° = ${diffHoursAbs}時間`;
    const dirStep =
        signedOffset > 0
            ? `${city.nameJa}（${city.lonLabel}）は東京（東経135°）より東にあるため、${diffHoursAbs}時間進んでいる（＋${diffHoursAbs}時間）。`
            : `${city.nameJa}（${city.lonLabel}）は東京（東経135°）より西にあるため、${diffHoursAbs}時間遅れている（−${diffHoursAbs}時間）。`;

    const kind: "diff_hours" | "local_time" =
        questionNumber % 2 === 1 ? "diff_hours" : "local_time";

    if (kind === "diff_hours") {
        const answer = `${city.nameJa}は東京より${diffHoursAbs}時間${directionText}`;
        const oppositeDir = signedOffset > 0 ? "遅れている" : "進んでいる";
        const candidateWrongs = new Set<string>();
        candidateWrongs.add(`${city.nameJa}は東京より${diffHoursAbs}時間${oppositeDir}`);
        if (city.lon < 0) {
            const wrongDiff = Math.abs(135 - Math.abs(city.lon)) / 15;
            if (wrongDiff > 0 && wrongDiff !== diffHoursAbs) {
                candidateWrongs.add(`${city.nameJa}は東京より${wrongDiff}時間遅れている`);
            }
        }
        const altOffsets = [diffHoursAbs + 2, Math.max(1, diffHoursAbs - 2), diffHoursAbs + 3, Math.max(1, diffHoursAbs - 1)];
        for (const h of altOffsets) {
            if (candidateWrongs.size >= 3) break;
            if (h !== diffHoursAbs) {
                candidateWrongs.add(`${city.nameJa}は東京より${h}時間${directionText}`);
            }
        }
        const choices = shuffle([answer, ...Array.from(candidateWrongs).slice(0, 3)]);
        return {
            id: `tz_diff_${city.id}_${Date.now()}_${questionNumber}`,
            city,
            kind,
            promptJa: `東京（東経135°）と${city.nameJa}（${city.lonLabel}）の時差は？`,
            subPromptJa: "※サマータイムは考慮せず、標準時子午線で計算します",
            choices,
            answer,
            steps: [lonCalcStep, hourCalcStep, dirStep],
            explanationJa: `${lonCalcStep} → ${hourCalcStep}。${dirStep}`,
        };
    }

    // Local time question with clean UTC Date math
    const months = [4, 5, 7, 8, 10, 11];
    const month = months[Math.floor(Math.random() * months.length)];
    const day = 10 + Math.floor(Math.random() * 12); // 10..21 (avoids weird Feb edge)
    const hour = Math.floor(Math.random() * 24);
    const tokyoDate = new Date(Date.UTC(2026, month - 1, day, hour));
    const localDate = new Date(tokyoDate.getTime() + signedOffset * 3600_000);

    const answer = formatMonthDayHour(localDate);
    const wrongSet = new Set<string>();

    // Trap 1: reversed sign (+ instead of -, or - instead of +)
    const reversedDate = new Date(tokyoDate.getTime() - signedOffset * 3600_000);
    if (formatMonthDayHour(reversedDate) !== answer) {
        wrongSet.add(formatMonthDayHour(reversedDate));
    }
    // Trap 2: off by 1 day (classic date-crossing mistake)
    const wrongDayDate = new Date(
        localDate.getTime() + (signedOffset < 0 ? 24 : -24) * 3600_000
    );
    if (formatMonthDayHour(wrongDayDate) !== answer) {
        wrongSet.add(formatMonthDayHour(wrongDayDate));
    }
    // Trap 3: off by ±2 or ±3 hours
    for (const delta of [2, -2, 3, -3, 1, -1]) {
        if (wrongSet.size >= 3) break;
        const cand = formatMonthDayHour(
            new Date(localDate.getTime() + delta * 3600_000)
        );
        if (cand !== answer) wrongSet.add(cand);
    }

    const choices = shuffle([answer, ...Array.from(wrongSet).slice(0, 3)]);
    const tokyoStr = formatMonthDayHour(tokyoDate);
    const finalStep = `東京の「${tokyoStr}」から ${
        signedOffset > 0 ? `+${diffHoursAbs}時間` : `−${diffHoursAbs}時間`
    } すると → ${answer}`;

    return {
        id: `tz_local_${city.id}_${Date.now()}_${questionNumber}`,
        city,
        kind,
        promptJa: `東京（東経135°）が ${tokyoStr} のとき、${city.nameJa}（${city.lonLabel}）は何月何日の何時？`,
        subPromptJa: "※サマータイムは考慮せず、標準時子午線で計算します",
        choices,
        answer,
        steps: [lonCalcStep, hourCalcStep, dirStep, finalStep],
        explanationJa: `${lonCalcStep} → ${hourCalcStep}。${finalStep}`,
    };
}

export default function WorldDrillPage() {
    const { updateStore } = useSocialAuth();
    const [activeTab, setActiveTab] = useState<"climograph" | "timezone">("climograph");

    /* --- Tab 1: Climograph Drill state --- */
    const [climoMode, setClimoMode] = useState<"quiz" | "gallery">("quiz");
    const [climoQueue, setClimoQueue] = useState<ClimographCity[]>(() =>
        shuffle(CLIMOGRAPH_CITIES)
    );
    const [climoIdx, setClimoIdx] = useState(0);
    const [climoShowRegionHint, setClimoShowRegionHint] = useState(false);
    const [climoPicked, setClimoPicked] = useState<string | null>(null);
    const [climoScore, setClimoScore] = useState(0);
    const [climoDone, setClimoDone] = useState(false);

    const currentCity = climoQueue[climoIdx];
    const climoChoices = useMemo(() => {
        if (!currentCity) return [];
        const wrongs = shuffle(
            ALL_CLIMATE_CHOICES.filter((c) => c !== currentCity.climateZone)
        ).slice(0, 3);
        return shuffle([currentCity.climateZone, ...wrongs]);
    }, [currentCity]);

    const restartClimo = (count: 6 | 12 = 12) => {
        setClimoQueue(shuffle(CLIMOGRAPH_CITIES).slice(0, count));
        setClimoIdx(0);
        setClimoShowRegionHint(false);
        setClimoPicked(null);
        setClimoScore(0);
        setClimoDone(false);
        setClimoMode("quiz");
    };

    const handleClimoPick = (choice: string) => {
        if (!currentCity || climoPicked) return;
        setClimoPicked(choice);
        const ok = choice === currentCity.climateZone;
        if (ok) {
            setClimoScore((s) => s + 1);
        } else {
            recordWrongToRevengeBox({
                id: `syakai_climo_${currentCity.id}`,
                subject: "syakai",
                tag: `雨温図・${currentCity.cityJa}`,
                promptJa: `${currentCity.cityJa}（${currentCity.countryJa}・${currentCity.latitudeLabel}）の雨温図にあてはまる気候区分はどれ？`,
                context: `${currentCity.regionHint}（特徴：${currentCity.featurePoints.join("／")}）`,
                choices: climoChoices,
                answer: currentCity.climateZone,
                explanationJa: `${currentCity.cityJa}は「${currentCity.climateZone}」。${currentCity.readGuideJa}`,
                sourceHref: "/syakai/world",
            });
        }
    };

    const handleClimoNext = () => {
        if (climoIdx + 1 < climoQueue.length) {
            setClimoIdx((i) => i + 1);
            setClimoPicked(null);
            setClimoShowRegionHint(false);
        } else {
            setClimoDone(true);
            updateStore((prev) =>
                awardSessionCompletion(prev, climoScore, climoQueue.length, {
                    summaryLabel: "世界地理・雨温図ドリル",
                })
            );
        }
    };

    /* --- Tab 2: Time Difference Unlimited Dojo state --- */
    const [tzQNum, setTzQNum] = useState(1);
    const [tzQuestion, setTzQuestion] = useState<TimeQuestion>(() =>
        generateTimeQuestion(1)
    );
    const [tzPicked, setTzPicked] = useState<string | null>(null);
    const [tzStreak, setTzStreak] = useState(0);
    const [tzBestStreak, setTzBestStreak] = useState(0);
    const [tzSetAnswered, setTzSetAnswered] = useState(0);
    const [tzSetCorrect, setTzSetCorrect] = useState(0);
    const [tzRewardToast, setTzRewardToast] = useState<string | null>(null);

    const handleTzPick = (choice: string) => {
        if (tzPicked) return;
        setTzPicked(choice);
        const ok = choice === tzQuestion.answer;
        const nextSetAns = tzSetAnswered + 1;
        const nextSetCor = tzSetCorrect + (ok ? 1 : 0);

        if (ok) {
            const nextStreak = tzStreak + 1;
            setTzStreak(nextStreak);
            setTzBestStreak((b) => Math.max(b, nextStreak));
        } else {
            setTzStreak(0);
            recordWrongToRevengeBox({
                id: `syakai_tz_${tzQuestion.city.id}_${tzQuestion.kind}`,
                subject: "syakai",
                tag: `時差計算・${tzQuestion.city.nameJa}`,
                promptJa: tzQuestion.promptJa,
                context: `東京（東経135°）と${tzQuestion.city.nameJa}（${tzQuestion.city.lonLabel}）の時差計算`,
                choices: tzQuestion.choices,
                answer: tzQuestion.answer,
                explanationJa: tzQuestion.explanationJa,
                sourceHref: "/syakai/world",
            });
        }

        if (nextSetAns >= 5) {
            updateStore((prev) =>
                awardSessionCompletion(prev, nextSetCor, 5, {
                    summaryLabel: "時差計算道場（5問セット）",
                })
            );
            setTzRewardToast(`5問達成！ ${nextSetCor}/5正解でEXPを獲得したよ！`);
            setTzSetAnswered(0);
            setTzSetCorrect(0);
        } else {
            setTzSetAnswered(nextSetAns);
            setTzSetCorrect(nextSetCor);
            setTzRewardToast(null);
        }
    };

    const handleTzNext = () => {
        const nextNum = tzQNum + 1;
        setTzQNum(nextNum);
        setTzQuestion(generateTimeQuestion(nextNum));
        setTzPicked(null);
    };

    return (
        <div className="min-h-screen bg-slate-900 text-slate-100 p-4 pb-24">
            <div className="max-w-3xl mx-auto space-y-5">
                <header className="flex items-center justify-between gap-2 flex-wrap">
                    <Link
                        href="/"
                        className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-full border border-slate-700 text-sm font-bold transition"
                    >
                        ← ホーム
                    </Link>
                    <div className="flex items-center gap-2">
                        <Link
                            href="/map"
                            className="text-xs font-bold px-3.5 py-2 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-400/40 transition"
                        >
                            白地図タップ道場 →
                        </Link>
                        <Link
                            href="/study?subject=world"
                            className="text-xs font-bold px-3.5 py-2 rounded-full bg-teal-500/20 hover:bg-teal-500/30 text-teal-300 border border-teal-400/40 flex items-center gap-1 transition"
                        >
                            <BookOpen size={13} />
                            世界地理シーン
                        </Link>
                    </div>
                </header>

                {/* Hero */}
                <motion.section
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gradient-to-br from-teal-950/90 via-slate-800 to-slate-800 rounded-3xl border border-teal-500/40 p-5 sm:p-6 space-y-3 shadow-xl"
                >
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 border border-teal-400/30">
                        <Sparkles size={12} />
                        入試必出スキルを体得！
                    </span>
                    <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
                        <Globe2 className="text-teal-400 shrink-0" size={28} />
                        世界地理・雨温図＆時差ドリル
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        12都市の本格SVG雨温図グラフを読み取る「雨温図判別ドリル」と、経度差から一瞬で解ける「時差計算無限道場」で世界地理を得点源にしよう！
                    </p>

                    {/* Tab Switcher */}
                    <div className="grid grid-cols-2 gap-2 pt-2">
                        <button
                            onClick={() => setActiveTab("climograph")}
                            className={`py-3 px-4 rounded-2xl border font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition ${
                                activeTab === "climograph"
                                    ? "bg-teal-500/25 border-teal-400 text-white shadow-md"
                                    : "bg-slate-900/60 border-slate-700 text-slate-400 hover:text-slate-200"
                            }`}
                        >
                            <CloudRain size={17} />
                            雨温図判別ドリル（12都市）
                        </button>
                        <button
                            onClick={() => setActiveTab("timezone")}
                            className={`py-3 px-4 rounded-2xl border font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition ${
                                activeTab === "timezone"
                                    ? "bg-sky-500/25 border-sky-400 text-white shadow-md"
                                    : "bg-slate-900/60 border-slate-700 text-slate-400 hover:text-slate-200"
                            }`}
                        >
                            <Clock size={17} />
                            時差計算無限道場
                        </button>
                    </div>
                </motion.section>

                {/* ======================= TAB 1: CLIMOGRAPH ======================= */}
                {activeTab === "climograph" && (
                    <section className="space-y-4">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setClimoMode("quiz")}
                                    className={`px-4 py-2 rounded-full text-xs font-bold border transition ${
                                        climoMode === "quiz"
                                            ? "bg-teal-600 border-teal-400 text-white"
                                            : "bg-slate-800 border-slate-700 text-slate-400"
                                    }`}
                                >
                                    判別クイズに挑戦
                                </button>
                                <button
                                    onClick={() => setClimoMode("gallery")}
                                    className={`px-4 py-2 rounded-full text-xs font-bold border transition ${
                                        climoMode === "gallery"
                                            ? "bg-teal-600 border-teal-400 text-white"
                                            : "bg-slate-800 border-slate-700 text-slate-400"
                                    }`}
                                >
                                    12都市雨温図ずかん
                                </button>
                            </div>
                            {climoMode === "quiz" && (
                                <div className="flex gap-1.5">
                                    <button
                                        onClick={() => restartClimo(6)}
                                        className="px-3 py-1.5 rounded-full text-[11px] font-bold bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300"
                                    >
                                        6問コース
                                    </button>
                                    <button
                                        onClick={() => restartClimo(12)}
                                        className="px-3 py-1.5 rounded-full text-[11px] font-bold bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300"
                                    >
                                        全12問コース
                                    </button>
                                </div>
                            )}
                        </div>

                        {climoMode === "gallery" ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {CLIMOGRAPH_CITIES.map((city) => (
                                    <div
                                        key={city.id}
                                        className="bg-slate-800 rounded-2xl border border-slate-700 p-4 space-y-2.5"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <div>
                                                <div className="font-black text-white text-base">
                                                    {city.cityJa}
                                                    <span className="text-xs text-slate-400 font-normal ml-1.5">
                                                        ({city.countryJa}・{city.latitudeLabel})
                                                    </span>
                                                </div>
                                            </div>
                                            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-400/30 shrink-0">
                                                {city.climateZone}
                                            </span>
                                        </div>
                                        <ClimographSvg city={city} compact />
                                        <p className="text-xs text-slate-300 leading-relaxed">
                                            {city.readGuideJa}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        ) : climoDone ? (
                            <motion.div
                                initial={{ scale: 0.96, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                className="bg-slate-800 rounded-3xl border border-slate-700 p-6 text-center space-y-4 shadow-xl"
                            >
                                <div className="w-16 h-16 mx-auto rounded-full bg-teal-500/20 border border-teal-400/40 flex items-center justify-center">
                                    <Trophy className="w-9 h-9 text-amber-400" />
                                </div>
                                <h2 className="text-2xl font-black text-white">
                                    雨温図ドリル完了！
                                </h2>
                                <div className="text-4xl font-black text-teal-400">
                                    {climoScore}
                                    <span className="text-lg text-slate-400 font-normal">
                                        {" "}
                                        / {climoQueue.length} 問正解
                                    </span>
                                </div>
                                <p className="text-xs text-slate-400">
                                    EXPを獲得して学習記録に保存しました！（間違えた問題はリベンジボックスにも自動登録済み）
                                </p>
                                <div className="flex flex-wrap gap-2.5 justify-center pt-2">
                                    <button
                                        onClick={() => restartClimo(12)}
                                        className="btn-primary flex items-center gap-2 text-sm"
                                    >
                                        <RotateCcw size={16} />
                                        もう一度12都市に挑戦
                                    </button>
                                    <button
                                        onClick={() => setClimoMode("gallery")}
                                        className="px-5 py-3 rounded-full bg-slate-700 hover:bg-slate-600 text-white text-sm font-bold"
                                    >
                                        12都市ずかんで復習
                                    </button>
                                </div>
                            </motion.div>
                        ) : (
                            currentCity && (
                                <div className="bg-slate-800 rounded-3xl border border-slate-700 p-5 sm:p-6 space-y-4 shadow-xl">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-bold text-teal-300">
                                            問題 {climoIdx + 1} / {climoQueue.length}
                                        </span>
                                        <span className="text-xs font-mono font-bold text-amber-300">
                                            現在の正解：{climoScore}
                                        </span>
                                    </div>

                                    <div className="h-2 bg-slate-900 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-teal-500 to-sky-400 transition-all"
                                            style={{
                                                width: `${Math.round(
                                                    ((climoIdx + 1) / climoQueue.length) * 100
                                                )}%`,
                                            }}
                                        />
                                    </div>

                                    <div className="flex items-center justify-between gap-2 flex-wrap">
                                        <h2 className="text-base sm:text-lg font-black text-white">
                                            この雨温図にあてはまる気候区分はどれ？
                                        </h2>
                                        {!climoPicked && !climoShowRegionHint && (
                                            <button
                                                onClick={() => setClimoShowRegionHint(true)}
                                                className="text-xs font-bold px-3 py-1 rounded-full bg-slate-700 hover:bg-slate-600 text-amber-200 flex items-center gap-1"
                                            >
                                                <Eye size={13} />
                                                地域ヒントを見る
                                            </button>
                                        )}
                                    </div>

                                    {(climoShowRegionHint || climoPicked) && (
                                        <div className="text-xs font-bold text-amber-200 bg-amber-950/40 border border-amber-500/30 rounded-xl px-3.5 py-2">
                                            ヒント：{currentCity.regionHint}（{currentCity.latitudeLabel}）
                                            {climoPicked &&
                                                ` — 都市名：${currentCity.cityJa}（${currentCity.countryJa}）`}
                                        </div>
                                    )}

                                    <ClimographSvg city={currentCity} />

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                                        {climoChoices.map((choice) => {
                                            const isPicked = climoPicked === choice;
                                            const isAnswer = choice === currentCity.climateZone;
                                            let cls =
                                                "bg-slate-700 hover:bg-slate-600 border-slate-600 text-white";
                                            if (climoPicked) {
                                                if (isAnswer) {
                                                    cls =
                                                        "bg-emerald-600/30 border-emerald-400 text-emerald-200";
                                                } else if (isPicked) {
                                                    cls =
                                                        "bg-rose-600/30 border-rose-400 text-rose-200";
                                                } else {
                                                    cls =
                                                        "bg-slate-900/50 border-slate-700 text-slate-500";
                                                }
                                            }
                                            return (
                                                <button
                                                    key={choice}
                                                    disabled={!!climoPicked}
                                                    onClick={() => handleClimoPick(choice)}
                                                    className={`p-3.5 rounded-2xl border-2 font-black text-sm sm:text-base transition ${cls}`}
                                                >
                                                    {choice}
                                                </button>
                                            );
                                        })}
                                    </div>

                                    {climoPicked && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 6 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className={`rounded-2xl p-4 border space-y-3 ${
                                                climoPicked === currentCity.climateZone
                                                    ? "bg-emerald-950/50 border-emerald-500/50"
                                                    : "bg-rose-950/50 border-rose-500/50"
                                            }`}
                                        >
                                            <div className="flex items-center gap-2 font-black text-base sm:text-lg">
                                                {climoPicked === currentCity.climateZone ? (
                                                    <>
                                                        <CheckCircle2 className="text-emerald-400 shrink-0" />
                                                        <span className="text-emerald-300">
                                                            正解！{currentCity.cityJa}（{currentCity.climateZone}）
                                                        </span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <XCircle className="text-rose-400 shrink-0" />
                                                        <span className="text-rose-300">
                                                            正解は「{currentCity.climateZone}」（{currentCity.cityJa}）
                                                        </span>
                                                    </>
                                                )}
                                            </div>
                                            <div className="text-xs sm:text-sm text-slate-200 leading-relaxed flex items-start gap-2">
                                                <Lightbulb
                                                    size={16}
                                                    className="text-amber-400 shrink-0 mt-0.5"
                                                />
                                                <span>{currentCity.readGuideJa}</span>
                                            </div>
                                            <div className="flex flex-wrap gap-1.5">
                                                {currentCity.featurePoints.map((fp, i) => (
                                                    <span
                                                        key={i}
                                                        className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-900/80 border border-slate-700 text-teal-200"
                                                    >
                                                        ✓ {fp}
                                                    </span>
                                                ))}
                                            </div>
                                            <button
                                                onClick={handleClimoNext}
                                                className="btn-secondary w-full py-3 flex items-center justify-center gap-2 text-sm"
                                            >
                                                <span>
                                                    {climoIdx + 1 < climoQueue.length
                                                        ? "次の雨温図へ"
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

                {/* ======================= TAB 2: TIME DIFFERENCE ======================= */}
                {activeTab === "timezone" && (
                    <section className="space-y-4">
                        {/* Mini Formula Cheat Sheet */}
                        <div className="bg-slate-800/90 rounded-2xl border border-slate-700 p-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                            <div className="bg-slate-900/70 rounded-xl p-3 border border-slate-700/70">
                                <div className="font-black text-sky-300">① 経度差を出す</div>
                                <div className="text-slate-300 mt-0.5">
                                    東経どうし＝引き算／東経と西経＝足し算
                                </div>
                            </div>
                            <div className="bg-slate-900/70 rounded-xl p-3 border border-slate-700/70">
                                <div className="font-black text-amber-300">② 15°で割る</div>
                                <div className="text-slate-300 mt-0.5">
                                    地球は24時間で360°回転 → 経度15°＝1時間
                                </div>
                            </div>
                            <div className="bg-slate-900/70 rounded-xl p-3 border border-slate-700/70">
                                <div className="font-black text-emerald-300">③ 東ほど早い</div>
                                <div className="text-slate-300 mt-0.5">
                                    シドニー(東経150°)は東京より＋1時間、西の都市は引き算！
                                </div>
                            </div>
                        </div>

                        {/* Streak & Set Progress Strip */}
                        <div className="grid grid-cols-3 gap-2.5">
                            <div className="bg-slate-800 rounded-2xl p-3 border border-slate-700 text-center">
                                <div className="text-[11px] text-slate-400 font-bold">連続正解</div>
                                <div className="text-xl font-black text-emerald-400 font-mono">
                                    {tzStreak}
                                </div>
                            </div>
                            <div className="bg-slate-800 rounded-2xl p-3 border border-slate-700 text-center">
                                <div className="text-[11px] text-slate-400 font-bold">最高連続</div>
                                <div className="text-xl font-black text-amber-400 font-mono">
                                    {tzBestStreak}
                                </div>
                            </div>
                            <div className="bg-slate-800 rounded-2xl p-3 border border-slate-700 text-center">
                                <div className="text-[11px] text-slate-400 font-bold">EXP獲得まで</div>
                                <div className="text-xl font-black text-sky-400 font-mono">
                                    {tzSetAnswered} / 5問
                                </div>
                            </div>
                        </div>

                        {tzRewardToast && (
                            <div className="bg-emerald-950/60 border border-emerald-400/50 rounded-2xl px-4 py-3 text-xs sm:text-sm font-bold text-emerald-200 flex items-center gap-2">
                                <Trophy size={16} className="text-amber-400 shrink-0" />
                                <span>{tzRewardToast}</span>
                            </div>
                        )}

                        {/* Active Question Card */}
                        <div className="bg-slate-800 rounded-3xl border border-slate-700 p-5 sm:p-6 space-y-5 shadow-xl">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                                <span className="text-xs font-bold px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 border border-sky-400/30">
                                    第 {tzQNum} 問・
                                    {tzQuestion.kind === "diff_hours"
                                        ? "時差は何時間？"
                                        : "現地の日時計算"}
                                </span>
                                <span className="text-xs font-mono text-slate-400">
                                    {tzQuestion.city.nameJa}（{tzQuestion.city.countryJa}）
                                </span>
                            </div>

                            <div className="space-y-1.5">
                                <h2 className="text-lg sm:text-xl font-black text-white leading-relaxed">
                                    {tzQuestion.promptJa}
                                </h2>
                                <p className="text-xs text-slate-400">
                                    {tzQuestion.subPromptJa}
                                </p>
                            </div>

                            <div className="grid grid-cols-1 gap-2.5">
                                {tzQuestion.choices.map((choice) => {
                                    const isPicked = tzPicked === choice;
                                    const isAnswer = choice === tzQuestion.answer;
                                    let cls =
                                        "bg-slate-700 hover:bg-slate-600 border-slate-600 text-white";
                                    if (tzPicked) {
                                        if (isAnswer) {
                                            cls =
                                                "bg-emerald-600/30 border-emerald-400 text-emerald-200";
                                        } else if (isPicked) {
                                            cls =
                                                "bg-rose-600/30 border-rose-400 text-rose-200";
                                        } else {
                                            cls =
                                                "bg-slate-900/50 border-slate-700 text-slate-500";
                                        }
                                    }
                                    return (
                                        <button
                                            key={choice}
                                            disabled={!!tzPicked}
                                            onClick={() => handleTzPick(choice)}
                                            className={`p-3.5 rounded-2xl border-2 font-bold text-sm sm:text-base text-left transition ${cls}`}
                                        >
                                            {choice}
                                        </button>
                                    );
                                })}
                            </div>

                            {tzPicked && (
                                <motion.div
                                    initial={{ opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className={`rounded-2xl p-4 border space-y-3 ${
                                        tzPicked === tzQuestion.answer
                                            ? "bg-emerald-950/50 border-emerald-500/50"
                                            : "bg-rose-950/50 border-rose-500/50"
                                    }`}
                                >
                                    <div className="flex items-center gap-2 font-black text-base sm:text-lg">
                                        {tzPicked === tzQuestion.answer ? (
                                            <>
                                                <CheckCircle2 className="text-emerald-400 shrink-0" />
                                                <span className="text-emerald-300">正解！完璧な経度計算！</span>
                                            </>
                                        ) : (
                                            <>
                                                <XCircle className="text-rose-400 shrink-0" />
                                                <span className="text-rose-300">
                                                    正解：{tzQuestion.answer}
                                                </span>
                                            </>
                                        )}
                                    </div>

                                    <div className="bg-slate-900/75 rounded-xl p-3.5 border border-slate-700/80 space-y-1.5">
                                        <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                                            <Lightbulb size={14} />
                                            ステップ解説（経度から時差を出す手順）
                                        </div>
                                        {tzQuestion.steps.map((st, idx) => (
                                            <div
                                                key={idx}
                                                className="text-xs sm:text-sm text-slate-200 flex items-start gap-2"
                                            >
                                                <span className="font-mono font-bold text-sky-400 shrink-0">
                                                    {idx + 1}.
                                                </span>
                                                <span>{st}</span>
                                            </div>
                                        ))}
                                    </div>

                                    <button
                                        onClick={handleTzNext}
                                        className="btn-secondary w-full py-3 flex items-center justify-center gap-2 text-sm"
                                    >
                                        <span>次の時差問題へ（無限出題）</span>
                                        <ArrowRight size={16} />
                                    </button>
                                </motion.div>
                            )}
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
}
