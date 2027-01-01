"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
    History,
    CheckCircle2,
    XCircle,
    RotateCcw,
    ArrowRight,
    Lightbulb,
    Sparkles,
    Play,
    BookOpen,
} from "lucide-react";
import { TIMELINE_CHALLENGES } from "@/data/socialData";
import { TimelineChallenge, TimelineEvent } from "@/types/social";
import {
    awardSessionCompletion,
    createInitialStore,
    loadSocialProgress,
    SocialProgressStore,
} from "@/lib/socialProgress";

function shuffleEvents(events: TimelineEvent[]): TimelineEvent[] {
    const copy = [...events];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    // Avoid accidentally starting already solved
    if (copy.every((ev, idx) => ev.id === events[idx].id) && copy.length > 1) {
        [copy[0], copy[1]] = [copy[1], copy[0]];
    }
    return copy;
}

export default function TimelineDojoPage() {
    const router = useRouter();
    const [store, setStore] = useState<SocialProgressStore>(() => createInitialStore());
    const [activeChallenge, setActiveChallenge] = useState<TimelineChallenge | null>(null);
    const [pool, setPool] = useState<TimelineEvent[]>([]);
    const [ordered, setOrdered] = useState<TimelineEvent[]>([]);
    const [submitted, setSubmitted] = useState(false);

    useEffect(() => {
        setStore(loadSocialProgress());
    }, []);

    const startChallenge = (challenge: TimelineChallenge) => {
        setActiveChallenge(challenge);
        setPool(shuffleEvents(challenge.events));
        setOrdered([]);
        setSubmitted(false);
    };

    const handlePickFromPool = (ev: TimelineEvent) => {
        if (submitted) return;
        setPool((prev) => prev.filter((x) => x.id !== ev.id));
        setOrdered((prev) => [...prev, ev]);
    };

    const handleRemoveFromOrdered = (ev: TimelineEvent) => {
        if (submitted) return;
        setOrdered((prev) => prev.filter((x) => x.id !== ev.id));
        setPool((prev) => [...prev, ev]);
    };

    const handleCheck = () => {
        if (!activeChallenge || ordered.length !== activeChallenge.events.length) return;
        setSubmitted(true);
        const correctSlots = ordered.filter(
            (ev, idx) => ev.id === activeChallenge.events[idx].id
        ).length;
        const isPerfect = correctSlots === activeChallenge.events.length;
        setStore((prev) =>
            awardSessionCompletion(prev, correctSlots, activeChallenge.events.length, {
                completedTimelineId: isPerfect ? activeChallenge.id : undefined,
            })
        );
    };

    if (activeChallenge) {
        const correctCount = submitted
            ? ordered.filter((ev, i) => ev.id === activeChallenge.events[i].id).length
            : 0;
        const isPerfect =
            submitted && correctCount === activeChallenge.events.length;
        const nextIdx =
            TIMELINE_CHALLENGES.findIndex((c) => c.id === activeChallenge.id) + 1;
        const nextChallenge = TIMELINE_CHALLENGES[nextIdx];

        return (
            <div className="min-h-screen bg-slate-900 text-slate-100 p-4 pb-24">
                <div className="max-w-2xl mx-auto space-y-5">
                    <header className="flex items-center justify-between gap-2">
                        <button
                            onClick={() => setActiveChallenge(null)}
                            className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-full border border-slate-700 text-xs font-bold"
                        >
                            ← 道場一覧
                        </button>
                        <span className="text-xs font-bold px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 border border-sky-400/40">
                            {activeChallenge.eraLabel}（{activeChallenge.levelLabel}）
                        </span>
                    </header>

                    <div className="bg-slate-800 rounded-3xl border border-slate-700 p-5 sm:p-6 space-y-5 shadow-xl">
                        <div className="space-y-1">
                            <h1 className="text-xl font-black text-white">
                                {activeChallenge.titleJa}
                            </h1>
                            <p className="text-xs text-slate-400">
                                下の出来事カードを<strong>古い順（1番目 → 4番目）</strong>にタップして並べてね！
                            </p>
                        </div>

                        {/* Ordered Timeline Slots */}
                        <div className="space-y-2.5">
                            <div className="text-xs font-bold text-sky-300">
                                あなたの並べた順番（古い順 ↓）
                            </div>
                            {[0, 1, 2, 3].map((slotIdx) => {
                                const ev = ordered[slotIdx];
                                const rightEv = activeChallenge.events[slotIdx];
                                const isRightSlot =
                                    submitted && ev && ev.id === rightEv.id;

                                return (
                                    <div
                                        key={slotIdx}
                                        onClick={() => ev && handleRemoveFromOrdered(ev)}
                                        className={`rounded-2xl border-2 p-3.5 transition ${
                                            !ev
                                                ? "border-dashed border-slate-700 bg-slate-900/40 text-slate-500"
                                                : submitted
                                                ? isRightSlot
                                                    ? "border-emerald-400 bg-emerald-950/40"
                                                    : "border-rose-400 bg-rose-950/40"
                                                : "border-sky-500/60 bg-slate-900/80 hover:border-sky-400 cursor-pointer"
                                        }`}
                                    >
                                        <div className="flex items-center justify-between gap-3">
                                            <div className="flex items-center gap-3">
                                                <span className="w-7 h-7 rounded-full bg-slate-800 border border-slate-600 flex items-center justify-center font-black text-xs text-sky-300 shrink-0">
                                                    {slotIdx + 1}
                                                </span>
                                                {ev ? (
                                                    <div>
                                                        <div className="font-black text-white text-sm sm:text-base">
                                                            {ev.title}
                                                        </div>
                                                        <div className="text-xs text-slate-400">
                                                            {submitted
                                                                ? `${ev.year} — ${ev.causeEffectJa}`
                                                                : ev.hint}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <span className="text-xs">
                                                        {slotIdx + 1}番目に起きた出来事を選択...
                                                    </span>
                                                )}
                                            </div>
                                            {submitted && ev && (
                                                isRightSlot ? (
                                                    <CheckCircle2 className="text-emerald-400 shrink-0" />
                                                ) : (
                                                    <XCircle className="text-rose-400 shrink-0" />
                                                )
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Remaining Pool */}
                        {!submitted && pool.length > 0 && (
                            <div className="space-y-2 pt-2 border-t border-slate-700">
                                <div className="text-xs font-bold text-slate-400">
                                    残りのカード（タップして追加）：
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                    {pool.map((ev) => (
                                        <button
                                            key={ev.id}
                                            onClick={() => handlePickFromPool(ev)}
                                            className="text-left p-3.5 rounded-2xl bg-slate-700/80 hover:bg-slate-600 border border-slate-600 transition active:scale-95"
                                        >
                                            <div className="font-black text-white text-sm">
                                                {ev.title}
                                            </div>
                                            <div className="text-[11px] text-slate-300 mt-0.5">
                                                {ev.hint}
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {!submitted ? (
                            <div className="flex gap-2.5 pt-2">
                                {ordered.length > 0 && (
                                    <button
                                        onClick={() => startChallenge(activeChallenge)}
                                        className="px-4 py-3 rounded-full bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-bold flex items-center gap-1"
                                    >
                                        <RotateCcw size={14} />
                                        やり直す
                                    </button>
                                )}
                                <button
                                    onClick={handleCheck}
                                    disabled={ordered.length !== activeChallenge.events.length}
                                    className="btn-primary flex-1 py-3.5 text-base disabled:opacity-40"
                                >
                                    この順番で決定！
                                </button>
                            </div>
                        ) : (
                            <motion.div
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="space-y-4 pt-3 border-t border-slate-700"
                            >
                                <div
                                    className={`rounded-2xl p-4 border ${
                                        isPerfect
                                            ? "bg-emerald-950/50 border-emerald-500/50"
                                            : "bg-amber-950/40 border-amber-500/50"
                                    }`}
                                >
                                    <div className="font-black text-lg text-white">
                                        {isPerfect
                                            ? "🎉 パーフェクト！時代の流れがバッチリ見えているよ！"
                                            : `${correctCount} / ${activeChallenge.events.length} 正解！下の「正しい年表と因果」をチェックしよう`}
                                    </div>
                                    <p className="text-xs text-amber-200 mt-2 flex items-start gap-1.5">
                                        <Lightbulb
                                            size={15}
                                            className="shrink-0 mt-0.5 text-amber-400"
                                        />
                                        <span>{activeChallenge.tipJa}</span>
                                    </p>
                                </div>

                                {/* Correct Chronological Answer */}
                                {!isPerfect && (
                                    <div className="bg-slate-900/70 rounded-2xl border border-slate-700 p-4 space-y-2.5">
                                        <div className="text-xs font-bold text-emerald-400">
                                            正しい順番（古い順）：
                                        </div>
                                        {activeChallenge.events.map((ev, i) => (
                                            <div
                                                key={ev.id}
                                                className="flex items-start gap-2.5 text-xs"
                                            >
                                                <span className="font-mono font-bold text-amber-300 shrink-0 w-16">
                                                    {i + 1}. {ev.year}
                                                </span>
                                                <div>
                                                    <div className="font-bold text-white">
                                                        {ev.title}
                                                    </div>
                                                    <div className="text-slate-400">
                                                        {ev.causeEffectJa}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div className="flex flex-wrap gap-2.5">
                                    <button
                                        onClick={() => startChallenge(activeChallenge)}
                                        className="px-5 py-3 rounded-full bg-slate-700 hover:bg-slate-600 text-white text-sm font-bold flex items-center gap-1.5"
                                    >
                                        <RotateCcw size={15} />
                                        もう一度挑戦
                                    </button>
                                    {nextChallenge && (
                                        <button
                                            onClick={() => startChallenge(nextChallenge)}
                                            className="btn-primary flex-1 py-3 text-sm flex items-center justify-center gap-1.5"
                                        >
                                            <span>次の時代へ（{nextChallenge.eraLabel}）</span>
                                            <ArrowRight size={16} />
                                        </button>
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    const doneCount = TIMELINE_CHALLENGES.filter(
        (c) => !!store.completedTimelines[c.id]
    ).length;

    return (
        <div className="min-h-screen bg-slate-900 text-slate-100 p-4 pb-24">
            <div className="max-w-3xl mx-auto space-y-6">
                <header className="flex items-center justify-between gap-2 flex-wrap">
                    <button
                        onClick={() => router.push("/")}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-full border border-slate-700 text-sm font-bold transition"
                    >
                        ← ホーム
                    </button>
                    <button
                        onClick={() => router.push("/study?subject=history")}
                        className="text-xs font-bold px-3.5 py-2 rounded-full bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-400/40 flex items-center gap-1.5 transition"
                    >
                        <BookOpen size={13} />
                        歴史シーン学習へ →
                    </button>
                </header>

                <motion.section
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gradient-to-br from-sky-950/80 via-slate-800 to-slate-800 rounded-3xl border border-sky-500/40 p-6 space-y-3 shadow-xl"
                >
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 border border-sky-400/30">
                        <Sparkles size={13} />
                        歴史専用トレーニング（全{TIMELINE_CHALLENGES.length}ステージ・{doneCount}クリア）
                    </span>
                    <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
                        <History className="text-sky-400 shrink-0" size={28} />
                        歴史タイムライン道場
                    </h1>
                    <p className="text-sm text-slate-300 leading-relaxed">
                        年号の丸暗記ではなく、<strong>「何が原因で、次に何が起きたか」</strong>を考えながら出来事を古い順に並べ替えるリトリーバル道場です！
                    </p>
                </motion.section>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {TIMELINE_CHALLENGES.map((ch, idx) => {
                        const isCleared = !!store.completedTimelines[ch.id];
                        return (
                            <motion.div
                                key={ch.id}
                                whileHover={{ y: -2 }}
                                className={`bg-slate-800 rounded-2xl border p-5 flex flex-col justify-between space-y-4 shadow-lg ${
                                    isCleared ? "border-emerald-500/50" : "border-slate-700"
                                }`}
                            >
                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sky-500/20 text-sky-300">
                                            STAGE {idx + 1}・{ch.eraLabel}
                                        </span>
                                        {isCleared && (
                                            <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
                                                <CheckCircle2 size={13} />
                                                CLEAR
                                            </span>
                                        )}
                                    </div>
                                    <h2 className="font-black text-base text-white">
                                        {ch.titleJa}
                                    </h2>
                                    <p className="text-xs text-slate-400">
                                        対象：{ch.levelLabel}・4つの出来事を並べ替え
                                    </p>
                                </div>

                                <button
                                    onClick={() => startChallenge(ch)}
                                    className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition"
                                >
                                    <Play size={14} fill="currentColor" />
                                    {isCleared ? "もう一度挑戦する" : "並べ替えスタート"}
                                </button>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
