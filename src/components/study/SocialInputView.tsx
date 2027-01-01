"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
    Eye,
    Sparkles,
    ArrowRight,
    CheckCircle2,
    HelpCircle,
    Lightbulb,
    GitBranch,
    BookOpen,
} from "lucide-react";
import { SocialScene } from "@/types/social";
import { SocialMetacogRating } from "@/lib/socialProgress";

interface SocialInputViewProps {
    scene: SocialScene;
    onBack: () => void;
    onRateTerm: (termId: string, rating: SocialMetacogRating) => void;
    onStartQuiz: () => void;
}

export default function SocialInputView({
    scene,
    onBack,
    onRateTerm,
    onStartQuiz,
}: SocialInputViewProps) {
    const [revealed, setRevealed] = useState<Record<string, boolean>>({});
    const [ratings, setRatings] = useState<Record<string, SocialMetacogRating>>({});

    const revealedCount = Object.keys(revealed).length;
    const allRevealed = revealedCount === scene.terms.length;
    const isHistory = scene.subject === "history";

    const handleReveal = (termId: string) => {
        setRevealed((prev) => ({ ...prev, [termId]: true }));
    };

    const handleRate = (termId: string, rating: SocialMetacogRating) => {
        setRatings((prev) => ({ ...prev, [termId]: rating }));
        onRateTerm(termId, rating);
    };

    return (
        <div className="min-h-screen bg-slate-900 text-slate-100 p-4 pb-28">
            <div className="max-w-2xl mx-auto space-y-6">
                {/* Header */}
                <header className="flex items-center justify-between gap-2 flex-wrap">
                    <button
                        onClick={onBack}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-full border border-slate-700 text-sm font-bold transition"
                    >
                        ← シーン一覧
                    </button>
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                        STEP 1：因果ストーリー＆用語めくり（{revealedCount}/{scene.terms.length}）
                    </span>
                </header>

                {/* Scene Illustration + Cause & Effect Card */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-slate-800 rounded-3xl overflow-hidden border border-slate-700 shadow-2xl"
                >
                    <div className="relative aspect-video w-full bg-slate-950">
                        <img
                            src={scene.imagePath}
                            alt={scene.titleJa}
                            className="w-full h-full object-cover"
                        />
                        <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                            <span
                                className={`px-3 py-1 rounded-full text-xs font-bold backdrop-blur ${
                                    isHistory
                                        ? "bg-amber-600/90 text-white"
                                        : "bg-emerald-600/90 text-white"
                                }`}
                            >
                                {isHistory ? "🏯 日本史" : "🗺️ 日本地理"}：{scene.eraOrRegion}
                            </span>
                            <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-900/80 text-white backdrop-blur">
                                {scene.levelLabel}
                            </span>
                        </div>
                    </div>

                    <div className="p-5 space-y-4">
                        <div>
                            <h1 className="text-xl sm:text-2xl font-black text-white">
                                {scene.titleJa}
                            </h1>
                            <p className="text-xs text-slate-400 mt-1">
                                {scene.descriptionJa}
                            </p>
                        </div>

                        {/* 3-Step Cause -> Event -> Result Flow */}
                        {scene.keyFlow.length > 0 && (
                            <div className="bg-slate-900/70 rounded-2xl border border-slate-700/80 p-4 space-y-2.5">
                                <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                                    <GitBranch size={14} />
                                    丸暗記しない！3ステップつながりフロー
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                    {scene.keyFlow.map((step, idx) => (
                                        <div
                                            key={idx}
                                            className="bg-slate-800/90 rounded-xl p-3 border border-slate-700 space-y-1"
                                        >
                                            <div className="text-[11px] font-black text-emerald-400">
                                                {idx + 1}. {step.step}
                                            </div>
                                            <div className="text-xs text-slate-200 leading-relaxed">
                                                {step.text}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Narrative Story */}
                        <div className="bg-slate-900/50 rounded-2xl border border-slate-700/60 p-4 space-y-1.5">
                            <div className="text-xs font-bold text-sky-300 flex items-center gap-1.5">
                                <BookOpen size={14} />
                                シーンのストーリー
                            </div>
                            <p className="text-sm text-slate-200 leading-relaxed">
                                {scene.storyJa}
                            </p>
                        </div>
                    </div>
                </motion.div>

                {/* Active Recall Term Cards */}
                <section className="space-y-3">
                    <div className="flex items-center justify-between px-1">
                        <h2 className="text-sm font-bold text-slate-300 flex items-center gap-2">
                            <Sparkles size={16} className="text-amber-400" />
                            頭の中で用語を思い浮かべてからタップ！
                        </h2>
                        {!allRevealed && (
                            <button
                                onClick={() => {
                                    const all: Record<string, boolean> = {};
                                    scene.terms.forEach((t) => (all[t.id] = true));
                                    setRevealed(all);
                                }}
                                className="text-xs text-slate-400 hover:text-slate-200 underline"
                            >
                                すべて開く
                            </button>
                        )}
                    </div>

                    {scene.terms.map((item, idx) => {
                        const isOpen = !!revealed[item.id];
                        const rating = ratings[item.id];

                        return (
                            <motion.div
                                key={item.id}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.03 }}
                                className={`rounded-2xl border p-4 transition-all ${
                                    isOpen
                                        ? "bg-slate-800 border-slate-600"
                                        : "bg-slate-800/70 border-slate-700 hover:border-emerald-500/60"
                                }`}
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="space-y-1 flex-1">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-700 text-slate-300">
                                                #{idx + 1} {item.yearOrRegion}
                                            </span>
                                            <span className="text-sm sm:text-base font-bold text-white">
                                                {item.shortMeaning}
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-400">
                                            ヒント：{item.clueJa}
                                        </p>
                                    </div>

                                    {!isOpen ? (
                                        <button
                                            onClick={() => handleReveal(item.id)}
                                            className="shrink-0 flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 text-emerald-300 border border-emerald-400/50 font-bold text-xs sm:text-sm transition"
                                        >
                                            <Eye size={15} />
                                            用語を見る
                                        </button>
                                    ) : (
                                        <div className="shrink-0 text-right bg-slate-900 border border-amber-400/50 px-3.5 py-2 rounded-xl">
                                            <div className="text-lg font-black text-amber-300">
                                                {item.term}
                                            </div>
                                            <div className="text-[11px] text-slate-400">
                                                {item.reading}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {isOpen && (
                                    <div className="mt-3 pt-3 border-t border-slate-700/80 space-y-3">
                                        <div className="bg-amber-950/30 border border-amber-500/30 rounded-xl px-3 py-2 text-xs text-amber-200 flex items-start gap-2">
                                            <Lightbulb
                                                size={15}
                                                className="shrink-0 mt-0.5 text-amber-400"
                                            />
                                            <span>{item.whyItMattersJa}</span>
                                        </div>

                                        {/* Metacognition Check */}
                                        <div className="flex items-center justify-between gap-2 flex-wrap">
                                            <span className="text-[11px] text-slate-400 font-bold">
                                                友だちに説明できそう？（メタ認知）
                                            </span>
                                            <div className="flex gap-2">
                                                {(
                                                    [
                                                        {
                                                            key: "explainable",
                                                            label: "説明できる",
                                                            active:
                                                                "bg-emerald-600 text-white border-emerald-400",
                                                            icon: CheckCircle2,
                                                        },
                                                        {
                                                            key: "unsure",
                                                            label: "あやしい",
                                                            active:
                                                                "bg-amber-600 text-white border-amber-400",
                                                            icon: HelpCircle,
                                                        },
                                                        {
                                                            key: "new",
                                                            label: "初めて",
                                                            active:
                                                                "bg-rose-600 text-white border-rose-400",
                                                            icon: Sparkles,
                                                        },
                                                    ] as const
                                                ).map((opt) => {
                                                    const Icon = opt.icon;
                                                    const selected = rating === opt.key;
                                                    return (
                                                        <button
                                                            key={opt.key}
                                                            onClick={() =>
                                                                handleRate(item.id, opt.key)
                                                            }
                                                            className={`flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-lg border transition ${
                                                                selected
                                                                    ? opt.active
                                                                    : "bg-slate-900 text-slate-400 border-slate-700 hover:text-slate-200"
                                                            }`}
                                                        >
                                                            <Icon size={13} />
                                                            {opt.label}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        );
                    })}
                </section>
            </div>

            {/* Sticky Bottom CTA */}
            <div className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur border-t border-slate-800 p-4">
                <div className="max-w-2xl mx-auto">
                    <button
                        onClick={onStartQuiz}
                        className="btn-primary w-full text-base sm:text-lg py-3.5 flex items-center justify-center gap-2"
                    >
                        <span>
                            {allRevealed
                                ? "記憶チェック！直後リトリーバル練習へ"
                                : "直後リトリーバル練習（テスト）へ進む"}
                        </span>
                        <ArrowRight size={20} />
                    </button>
                </div>
            </div>
        </div>
    );
}
