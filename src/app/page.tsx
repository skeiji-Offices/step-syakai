"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
    Flame,
    Target,
    CalendarDays,
    ChevronRight,
    Map,
    Globe2,
    Landmark,
    Scale,
    History,
    Pencil,
    CalendarClock,
    Compass,
    LayoutGrid,
    LogIn,
    LogOut,
    CloudCheck,
    MapPin,
} from "lucide-react";
import {
    ALL_SOCIAL_TERMS,
    CIVICS_SCENES,
    GEOGRAPHY_SCENES,
    HISTORY_SCENES,
    JAPAN_GEO_SCENES,
    SOCIAL_SCENES,
    TIMELINE_CHALLENGES,
    WORLD_GEO_SCENES,
} from "@/data/socialData";
import { getLevelTitle, isTermDue } from "@/lib/socialProgress";
import { useSocialAuth } from "@/contexts/SocialAuthContext";
import ProfileModal from "@/components/ProfileModal";

export default function HomePage() {
    const {
        user,
        authLoading,
        hydrated,
        error,
        store,
        login,
        logout,
        saveProfile,
    } = useSocialAuth();
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [dismissedFirst, setDismissedFirst] = useState(false);

    const stats = useMemo(() => {
        const dueCount = ALL_SOCIAL_TERMS.filter((t) =>
            isTermDue(store.terms[t.id])
        ).length;
        const geoDone = GEOGRAPHY_SCENES.filter(
            (s) => !!store.completedScenes[s.id]
        ).length;
        const histDone = HISTORY_SCENES.filter(
            (s) => !!store.completedScenes[s.id]
        ).length;
        const civDone = CIVICS_SCENES.filter(
            (s) => !!store.completedScenes[s.id]
        ).length;
        const tlDone = TIMELINE_CHALLENGES.filter(
            (t) => !!store.completedTimelines[t.id]
        ).length;
        return { dueCount, geoDone, histDone, civDone, tlDone };
    }, [store]);

    const levelTitle = getLevelTitle(store.level);
    const nextLevelExp = store.level * 100;
    const expPct = Math.min(100, ((store.exp % 100) / 100) * 100);
    const needsSetup = hydrated && !authLoading && !store.profile.handleName;
    const showModal = isProfileOpen || (needsSetup && !dismissedFirst);

    const renderCalendar = () => {
        const today = new Date();
        const days = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date(today);
            d.setDate(d.getDate() - i);
            const dateStr = d
                .toLocaleDateString("ja-JP", {
                    year: "numeric",
                    month: "2-digit",
                    day: "2-digit",
                })
                .replace(/\//g, "-");
            const isStudied = store.studyCalendar.includes(dateStr);
            const isToday = i === 0;
            days.push(
                <div
                    key={dateStr}
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                        isStudied
                            ? "bg-emerald-500 text-white shadow-md"
                            : "bg-slate-700 text-slate-500"
                    } ${isToday && !isStudied ? "ring-2 ring-amber-400" : ""}`}
                >
                    {d.getDate()}
                </div>
            );
        }
        return days;
    };

    return (
        <main className="min-h-screen bg-slate-900 text-slate-100 p-4 pb-16">
            <ProfileModal
                isOpen={showModal}
                isFirstTime={needsSetup && !isProfileOpen}
                currentName={store.profile.handleName}
                currentEmoji={store.profile.avatarEmoji}
                googlePhotoURL={user?.photoURL}
                onSave={saveProfile}
                onClose={() => {
                    setIsProfileOpen(false);
                    setDismissedFirst(true);
                }}
            />

            <div className="max-w-lg mx-auto mb-3 flex items-center justify-between gap-2">
                <a
                    href="/"
                    className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                >
                    <LayoutGrid size={13} className="text-indigo-400" />
                    ← 教科ポータル
                </a>
                {!authLoading &&
                    (user ? (
                        <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
                                <CloudCheck size={12} />
                                記録保存中
                            </span>
                            <button
                                type="button"
                                onClick={logout}
                                className="p-1.5 rounded-full text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition"
                                title="ログアウト"
                            >
                                <LogOut size={14} />
                            </button>
                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={login}
                            className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-full bg-white hover:bg-slate-100 text-slate-900 shadow transition"
                        >
                            <LogIn size={13} />
                            Googleログインで同期
                        </button>
                    ))}
            </div>

            {error && (
                <div className="max-w-lg mx-auto mb-3 text-xs font-bold text-rose-300 bg-rose-950/60 border border-rose-500/40 rounded-xl px-3.5 py-2">
                    {error}
                </div>
            )}

            <header className="max-w-lg mx-auto flex justify-between items-center bg-slate-800 rounded-full px-5 py-2.5 shadow-md mb-6 border border-slate-700">
                <div className="flex items-center gap-2">
                    <Compass className="text-emerald-400" size={22} />
                    <h1 className="font-black text-white text-lg sm:text-xl">
                        Step Syakai
                    </h1>
                </div>
                <button
                    type="button"
                    onClick={() => setIsProfileOpen(true)}
                    className="flex items-center gap-2.5 rounded-full pl-3 pr-1.5 py-1 hover:bg-slate-700/70 transition group text-right"
                    title="ハンドルネーム・アバター変更"
                >
                    <div>
                        <div className="font-bold text-slate-100 leading-none text-sm flex items-center justify-end gap-1">
                            <span>{store.profile.handleName || "プレイヤー"}</span>
                            <Pencil
                                size={11}
                                className="text-slate-400 group-hover:text-emerald-400"
                            />
                        </div>
                        <div className="text-[11px] text-amber-400 font-bold mt-1">
                            Lv.{store.level} {levelTitle}
                        </div>
                    </div>
                    {store.profile.avatarEmoji ? (
                        <div className="w-9 h-9 rounded-full border-2 border-emerald-400 bg-slate-900 flex items-center justify-center text-lg">
                            {store.profile.avatarEmoji}
                        </div>
                    ) : user?.photoURL ? (
                        <img
                            src={user.photoURL}
                            alt="User"
                            className="w-9 h-9 rounded-full border-2 border-emerald-400 object-cover"
                        />
                    ) : (
                        <div className="w-9 h-9 rounded-full border-2 border-emerald-400 bg-slate-900 flex items-center justify-center text-lg">
                            🧭
                        </div>
                    )}
                </button>
            </header>

            <div className="max-w-lg mx-auto space-y-5">
                {/* Streak & Interval Review Strip */}
                <div className="flex gap-3">
                    <div className="flex-1 bg-slate-800 rounded-2xl border border-slate-700 p-4 flex items-center gap-3">
                        <div className="bg-rose-500/20 p-2 rounded-full">
                            <Flame
                                className={`w-7 h-7 ${
                                    store.streakCount > 0
                                        ? "text-rose-500 animate-pulse"
                                        : "text-slate-500"
                                }`}
                            />
                        </div>
                        <div>
                            <div className="text-xs text-slate-400 font-bold">
                                連続学習記録
                            </div>
                            <div className="text-2xl font-black text-slate-100">
                                {store.streakCount}
                                <span className="text-sm font-normal text-slate-400 ml-1">
                                    日
                                </span>
                            </div>
                        </div>
                    </div>

                    <Link
                        href={stats.dueCount > 0 ? "/study?mode=due" : "/study"}
                        className={`flex-1 rounded-2xl border p-4 flex flex-col justify-center items-center gap-1 transition ${
                            stats.dueCount > 0
                                ? "bg-sky-900/30 border-sky-400/60 hover:bg-sky-900/50 cursor-pointer"
                                : "bg-slate-800 border-slate-700 hover:bg-slate-700/70"
                        }`}
                    >
                        <CalendarClock
                            className={`w-6 h-6 ${
                                stats.dueCount > 0 ? "text-sky-400" : "text-slate-500"
                            }`}
                        />
                        <div className="text-xs font-bold text-slate-300">
                            今日の復習テスト
                        </div>
                        <div
                            className={`text-xl font-black ${
                                stats.dueCount > 0 ? "text-sky-300" : "text-slate-500"
                            }`}
                        >
                            {stats.dueCount}
                            <span className="text-xs ml-1 font-normal">語</span>
                        </div>
                    </Link>
                </div>

                {/* Primary Entry Cards: Geography, History, Civics, World Drill, Blank Map, Timeline */}
                <motion.div
                    initial={{ scale: 0.96, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="space-y-3"
                >
                    <Link
                        href="/study?subject=geography"
                        className="w-full text-left bg-gradient-to-r from-emerald-950/90 via-slate-800 to-slate-800 hover:from-emerald-900/90 rounded-2xl border border-emerald-500/50 p-5 flex items-center justify-between gap-4 shadow-lg transition group"
                    >
                        <div className="space-y-1">
                            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                                <Map size={12} />
                                地理・日本{JAPAN_GEO_SCENES.length}＋世界{WORLD_GEO_SCENES.length}（{stats.geoDone}/{GEOGRAPHY_SCENES.length}）
                            </div>
                            <div className="font-black text-lg text-white">
                                地理（日本＋世界）シーン学習
                            </div>
                            <div className="text-xs text-slate-400">
                                日本の全地方から世界6州の自然・気候・産業まで因果で覚える！
                            </div>
                        </div>
                        <ChevronRight
                            className="text-emerald-400 group-hover:translate-x-1 transition-transform shrink-0"
                            size={24}
                        />
                    </Link>

                    <Link
                        href="/study?subject=history"
                        className="w-full text-left bg-gradient-to-r from-amber-950/80 via-slate-800 to-slate-800 hover:from-amber-900/80 rounded-2xl border border-amber-500/50 p-5 flex items-center justify-between gap-4 shadow-lg transition group"
                    >
                        <div className="space-y-1">
                            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30">
                                <Landmark size={12} />
                                日本史（{stats.histDone}/{HISTORY_SCENES.length}シーン）
                            </div>
                            <div className="font-black text-lg text-white">
                                歴史シーン学習 × まとめテスト
                            </div>
                            <div className="text-xs text-slate-400">
                                縄文〜現代まで「原因→できごと→結果」の流れで攻略！
                            </div>
                        </div>
                        <ChevronRight
                            className="text-amber-400 group-hover:translate-x-1 transition-transform shrink-0"
                            size={24}
                        />
                    </Link>

                    <Link
                        href="/study?subject=civics"
                        className="w-full text-left bg-gradient-to-r from-indigo-950/90 via-slate-800 to-slate-800 hover:from-indigo-900/90 rounded-2xl border border-indigo-500/50 p-5 flex items-center justify-between gap-4 shadow-lg transition group"
                    >
                        <div className="space-y-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                                    <Scale size={12} />
                                    公民（{stats.civDone}/{CIVICS_SCENES.length}シーン）
                                </span>
                                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-rose-500 text-white">
                                    NEW
                                </span>
                            </div>
                            <div className="font-black text-lg text-white">
                                公民シーン学習（政治・経済・国際）
                            </div>
                            <div className="text-xs text-slate-400">
                                憲法・三権分立・選挙・市場・金融・円高円安・国連＆SDGsを完全攻略！
                            </div>
                        </div>
                        <ChevronRight
                            className="text-indigo-400 group-hover:translate-x-1 transition-transform shrink-0"
                            size={24}
                        />
                    </Link>

                    <Link
                        href="/world"
                        className="w-full text-left bg-gradient-to-r from-teal-950/90 via-slate-800 to-slate-800 hover:from-teal-900/90 rounded-2xl border border-teal-500/50 p-5 flex items-center justify-between gap-4 shadow-lg transition group"
                    >
                        <div className="space-y-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-400/30">
                                    <Globe2 size={12} />
                                    12都市SVG雨温図 × 時差無限道場
                                </span>
                                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-rose-500 text-white">
                                    NEW
                                </span>
                            </div>
                            <div className="font-black text-lg text-white">
                                世界地理・雨温図＆時差ドリル
                            </div>
                            <div className="text-xs text-slate-400">
                                気温グラフ＆降水量棒グラフの判別と、東京基準の時差計算を完全習得！
                            </div>
                        </div>
                        <ChevronRight
                            className="text-teal-400 group-hover:translate-x-1 transition-transform shrink-0"
                            size={24}
                        />
                    </Link>

                    <Link
                        href="/map"
                        className="w-full text-left bg-gradient-to-r from-lime-950/80 via-slate-800 to-slate-800 hover:from-lime-900/80 rounded-2xl border border-lime-500/50 p-5 flex items-center justify-between gap-4 shadow-lg transition group"
                    >
                        <div className="space-y-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-lime-500/20 text-lime-300 border border-lime-400/30">
                                    <MapPin size={12} />
                                    47都道府県・日本16地形・世界20スポット
                                </span>
                                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-rose-500 text-white">
                                    NEW
                                </span>
                            </div>
                            <div className="font-black text-lg text-white">
                                白地図タップ道場（日本47都道府県・世界）
                            </div>
                            <div className="text-xs text-slate-400">
                                白地図の都道府県・工業地帯・世界の国と山脈を直接タップして暗記！
                            </div>
                        </div>
                        <ChevronRight
                            className="text-lime-400 group-hover:translate-x-1 transition-transform shrink-0"
                            size={24}
                        />
                    </Link>

                    <Link
                        href="/timeline"
                        className="w-full text-left bg-gradient-to-r from-sky-950/90 via-slate-800 to-slate-800 hover:from-sky-900/90 rounded-2xl border border-sky-500/50 p-5 flex items-center justify-between gap-4 shadow-lg transition group"
                    >
                        <div className="space-y-1">
                            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-400/30">
                                <History size={12} />
                                歴史専用（{stats.tlDone}/{TIMELINE_CHALLENGES.length}クリア）
                            </div>
                            <div className="font-black text-lg text-white">
                                歴史年表ならべ替え道場
                            </div>
                            <div className="text-xs text-slate-400">
                                出来事を古い順に並べて「時代のつながり」を完全マスター！
                            </div>
                        </div>
                        <ChevronRight
                            className="text-sky-400 group-hover:translate-x-1 transition-transform shrink-0"
                            size={24}
                        />
                    </Link>
                </motion.div>

                {/* Level & EXP Progress */}
                <div className="bg-slate-800 rounded-2xl border border-slate-700 p-5">
                    <div className="flex justify-between items-end mb-2">
                        <div className="font-bold text-slate-200">EXP・レベル</div>
                        <div className="text-xs text-emerald-400 font-bold">
                            あと {nextLevelExp - Math.floor(store.exp)} EXP でUP!
                        </div>
                    </div>
                    <div className="h-3 bg-slate-700 rounded-full overflow-hidden mb-2 relative">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${expPct}%` }}
                            className="absolute top-0 left-0 h-full bg-gradient-to-r from-emerald-500 to-amber-400"
                        />
                    </div>
                    <div className="text-right text-xs text-slate-500 font-mono">
                        {Math.floor(store.exp)} / {nextLevelExp}
                    </div>
                </div>

                {/* Daily Mission */}
                {store.dailyMission && (
                    <div className="bg-slate-800 rounded-2xl border border-slate-700 p-5 relative overflow-hidden">
                        {store.dailyMission.completed && (
                            <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl">
                                CLEAR!
                            </div>
                        )}
                        <div className="flex items-center gap-2 mb-3">
                            <Target
                                className={`w-5 h-5 ${
                                    store.dailyMission.completed
                                        ? "text-emerald-400"
                                        : "text-amber-400"
                                }`}
                            />
                            <h3 className="font-bold text-slate-200">今日のミッション</h3>
                        </div>
                        <div className="text-sm font-medium text-slate-300 mb-3">
                            {store.dailyMission.description}
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="flex-1 h-2 bg-slate-700 rounded-full overflow-hidden">
                                <div
                                    className={`h-full transition-all duration-500 ${
                                        store.dailyMission.completed
                                            ? "bg-emerald-500"
                                            : "bg-amber-400"
                                    }`}
                                    style={{
                                        width: `${Math.min(
                                            100,
                                            (store.dailyMission.progress /
                                                store.dailyMission.target) *
                                                100
                                        )}%`,
                                    }}
                                />
                            </div>
                            <div className="text-xs font-mono font-bold text-slate-400 w-12 text-right">
                                {Math.min(
                                    store.dailyMission.progress,
                                    store.dailyMission.target
                                )}
                                /{store.dailyMission.target}
                            </div>
                        </div>
                    </div>
                )}

                {/* 7-day Study Record */}
                <div className="bg-slate-800 rounded-2xl border border-slate-700 p-5">
                    <div className="flex items-center gap-2 mb-4">
                        <CalendarDays className="w-5 h-5 text-slate-400" />
                        <h3 className="font-bold text-slate-300">これまでの記録</h3>
                    </div>
                    <div className="flex justify-between items-center bg-slate-900/50 p-3 rounded-xl mb-4 border border-slate-700">
                        {renderCalendar()}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div className="bg-slate-700/60 rounded-xl p-3 flex flex-col items-center">
                            <div className="text-xs text-slate-400 font-medium mb-1">
                                収録シーン / 用語
                            </div>
                            <div className="font-black text-lg text-emerald-400">
                                {SOCIAL_SCENES.length}シーン / {ALL_SOCIAL_TERMS.length}語
                            </div>
                        </div>
                        <div className="bg-slate-700/60 rounded-xl p-3 flex flex-col items-center">
                            <div className="text-xs text-slate-400 font-medium mb-1">
                                総正解数
                            </div>
                            <div className="font-black text-lg text-amber-400">
                                {store.totalCorrect}
                                <span className="text-xs font-normal ml-1">問</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}
