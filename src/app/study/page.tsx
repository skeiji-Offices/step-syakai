"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
    Map,
    Landmark,
    Search,
    X,
    CheckCircle2,
    Play,
    Layers,
    Award,
    CalendarClock,
    History,
    BookOpen,
    RotateCcw,
} from "lucide-react";
import {
    ALL_SOCIAL_TERMS,
    GEOGRAPHY_SCENES,
    HISTORY_SCENES,
    SCENE_BY_ID,
    SOCIAL_SCENES,
} from "@/data/socialData";
import { SocialScene, SocialSubject, SocialTerm } from "@/types/social";
import {
    awardSessionCompletion,
    createInitialStore,
    isTermDue,
    loadSocialProgress,
    recordTermRating,
    recordTermRetrieval,
    SocialMetacogRating,
    SocialProgressStore,
} from "@/lib/socialProgress";
import SocialInputView from "@/components/study/SocialInputView";
import SocialQuizView, { SocialQuizStyle } from "@/components/study/SocialQuizView";

type ActiveView =
    | { kind: "hub" }
    | { kind: "input"; scene: SocialScene }
    | { kind: "scene_quiz"; scene: SocialScene; runKey: number }
    | {
          kind: "summary_test";
          terms: SocialTerm[];
          title: string;
          subtitle: string;
          label: string;
          runKey: number;
      };

function StudyPageInner() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [store, setStore] = useState<SocialProgressStore>(() => createInitialStore());
    const [view, setView] = useState<ActiveView>({ kind: "hub" });
    const [activeSubject, setActiveSubject] = useState<"all" | SocialSubject>("all");
    const [activeSubCat, setActiveSubCat] = useState<string>("すべて");
    const [searchQuery, setSearchQuery] = useState<string>("");

    // Summary test setup
    const [summaryScope, setSummaryScope] = useState<"all" | "geography" | "history" | "studied">("all");
    const [summaryStyle, setSummaryStyle] = useState<SocialQuizStyle>("mixed");
    const [summaryCount, setSummaryCount] = useState<10 | 20 | 30>(10);

    useEffect(() => {
        const loaded = loadSocialProgress();
        setStore(loaded);

        const subj = searchParams.get("subject");
        if (subj === "geography" || subj === "history") {
            setActiveSubject(subj);
            setSummaryScope(subj);
        }

        if (searchParams.get("mode") === "due") {
            const due = ALL_SOCIAL_TERMS.filter((t) => isTermDue(loaded.terms[t.id]));
            if (due.length > 0) {
                setView({
                    kind: "summary_test",
                    terms: due.slice(0, 20),
                    title: "今日のインターバル復習テスト",
                    subtitle: `忘れかけたタイミングの${Math.min(20, due.length)}用語を再テスト`,
                    label: "復習テスト",
                    runKey: Date.now(),
                });
            }
        }
    }, [searchParams]);

    const stats = useMemo(() => {
        const dueTerms = ALL_SOCIAL_TERMS.filter((t) => isTermDue(store.terms[t.id]));
        const masteredCount = ALL_SOCIAL_TERMS.filter(
            (t) => (store.terms[t.id]?.streak ?? 0) >= 2
        ).length;
        const completedCount = SOCIAL_SCENES.filter(
            (s) => !!store.completedScenes[s.id]
        ).length;
        return { dueTerms, masteredCount, completedCount };
    }, [store]);

    const subCategories = useMemo(() => {
        const base =
            activeSubject === "all"
                ? SOCIAL_SCENES
                : SOCIAL_SCENES.filter((s) => s.subject === activeSubject);
        return ["すべて", ...Array.from(new Set(base.map((s) => s.subCategory)))];
    }, [activeSubject]);

    const filteredScenes = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (q) {
            return SOCIAL_SCENES.filter(
                (s) =>
                    s.titleJa.toLowerCase().includes(q) ||
                    s.eraOrRegion.toLowerCase().includes(q) ||
                    s.subCategory.toLowerCase().includes(q) ||
                    s.terms.some(
                        (t) =>
                            t.term.toLowerCase().includes(q) ||
                            t.reading.toLowerCase().includes(q) ||
                            t.shortMeaning.toLowerCase().includes(q)
                    )
            );
        }
        return SOCIAL_SCENES.filter((s) => {
            if (activeSubject !== "all" && s.subject !== activeSubject) return false;
            if (activeSubCat !== "すべて" && s.subCategory !== activeSubCat) return false;
            return true;
        });
    }, [activeSubject, activeSubCat, searchQuery]);

    const startSummaryTest = (overrideScope?: "all" | "geography" | "history" | "studied") => {
        const scope = overrideScope ?? summaryScope;
        let scenes: SocialScene[];
        let label: string;

        if (scope === "geography") {
            scenes = GEOGRAPHY_SCENES;
            label = "日本地理";
        } else if (scope === "history") {
            scenes = HISTORY_SCENES;
            label = "日本史";
        } else if (scope === "studied") {
            scenes = SOCIAL_SCENES.filter((s) => !!store.completedScenes[s.id]);
            if (scenes.length === 0) scenes = SOCIAL_SCENES;
            label = "学習済み横断";
        } else {
            scenes = SOCIAL_SCENES;
            label = "地理・歴史ミックス";
        }

        const pool = scenes.flatMap((s) => s.terms);
        const picked = [...pool]
            .sort(() => Math.random() - 0.5)
            .slice(0, Math.min(summaryCount, pool.length));

        setView({
            kind: "summary_test",
            terms: picked,
            title: `横断まとめテスト（${label}）`,
            subtitle: `${scenes.length}シーン横断シャッフル・${picked.length}問`,
            label,
            runKey: Date.now(),
        });
    };

    const startDueReview = () => {
        if (stats.dueTerms.length === 0) return;
        const picked = [...stats.dueTerms]
            .sort(() => Math.random() - 0.5)
            .slice(0, 20);
        setView({
            kind: "summary_test",
            terms: picked,
            title: "今日のインターバル復習テスト",
            subtitle: `忘れかけたタイミングの${picked.length}用語を再テスト`,
            label: "インターバル復習",
            runKey: Date.now(),
        });
    };

    if (view.kind === "input") {
        return (
            <SocialInputView
                scene={view.scene}
                onBack={() => setView({ kind: "hub" })}
                onRateTerm={(termId: string, rating: SocialMetacogRating) =>
                    setStore((prev) =>
                        recordTermRating(prev, termId, view.scene.id, rating)
                    )
                }
                onStartQuiz={() =>
                    setView({ kind: "scene_quiz", scene: view.scene, runKey: Date.now() })
                }
            />
        );
    }

    if (view.kind === "scene_quiz") {
        return (
            <SocialQuizView
                key={view.runKey}
                title={`${view.scene.titleJa}：直後リトリーバル`}
                subtitle={`シーン画像をヒントに${view.scene.terms.length}用語を思い出そう`}
                terms={view.scene.terms}
                allTermsPool={ALL_SOCIAL_TERMS}
                sceneMap={SCENE_BY_ID}
                mode="scene_retrieval"
                style="mixed"
                progress={store}
                onRecordTerm={(termId, sceneId, ok, hint) =>
                    setStore((prev) =>
                        recordTermRetrieval(prev, termId, sceneId, ok, hint)
                    )
                }
                onFinish={(score, total) =>
                    setStore((prev) =>
                        awardSessionCompletion(prev, score, total, {
                            completedSceneId: view.scene.id,
                        })
                    )
                }
                onBack={() => setView({ kind: "hub" })}
                onStartSummary={() => startSummaryTest(view.scene.subject)}
                onStartRevenge={(missed) =>
                    setView({
                        kind: "summary_test",
                        terms: missed,
                        title: `${view.scene.titleJa}：リベンジテスト`,
                        subtitle: "間違えた用語を今すぐ定着させよう！",
                        label: "リベンジ",
                        runKey: Date.now(),
                    })
                }
            />
        );
    }

    if (view.kind === "summary_test") {
        return (
            <SocialQuizView
                key={view.runKey}
                title={view.title}
                subtitle={view.subtitle}
                terms={view.terms}
                allTermsPool={ALL_SOCIAL_TERMS}
                sceneMap={SCENE_BY_ID}
                mode="summary_test"
                style={summaryStyle}
                progress={store}
                onRecordTerm={(termId, sceneId, ok, hint) =>
                    setStore((prev) =>
                        recordTermRetrieval(prev, termId, sceneId, ok, hint)
                    )
                }
                onFinish={(score, total) =>
                    setStore((prev) =>
                        awardSessionCompletion(prev, score, total, {
                            summaryLabel: view.label,
                        })
                    )
                }
                onBack={() => setView({ kind: "hub" })}
                onStartRevenge={(missed) =>
                    setView({
                        kind: "summary_test",
                        terms: missed,
                        title: "間違いリベンジテスト",
                        subtitle: "悔しさを記憶の接着剤にしよう！",
                        label: "リベンジ",
                        runKey: Date.now(),
                    })
                }
            />
        );
    }

    return (
        <div className="min-h-screen bg-slate-900 text-slate-100 p-4 pb-24">
            <div className="max-w-4xl mx-auto space-y-6">
                <header className="flex items-center justify-between gap-2 flex-wrap">
                    <button
                        onClick={() => router.push("/")}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-full border border-slate-700 text-sm font-bold transition"
                    >
                        ← ホーム
                    </button>
                    <button
                        onClick={() => router.push("/timeline")}
                        className="text-xs font-bold px-3.5 py-2 rounded-full bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-400/40 flex items-center gap-1.5 transition"
                    >
                        <History size={14} />
                        歴史タイムライン道場へ →
                    </button>
                </header>

                {/* Hero & Stats */}
                <motion.section
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gradient-to-br from-slate-800 via-slate-800 to-emerald-950/60 rounded-3xl border border-slate-700 p-6 space-y-4 shadow-xl"
                >
                    <div className="space-y-1">
                        <h1 className="text-2xl sm:text-3xl font-black text-white">
                            社会シーン学習 × まとめテスト
                        </h1>
                        <p className="text-sm text-slate-300">
                            日本地理（{GEOGRAPHY_SCENES.length}シーン）・日本史（{HISTORY_SCENES.length}シーン）の<strong>全{ALL_SOCIAL_TERMS.length}重要用語</strong>を、因果ストーリー＆思い出すテストで定着させよう！
                        </p>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                        <div className="bg-slate-900/70 rounded-2xl p-3.5 border border-slate-700/80 text-center">
                            <div className="text-[11px] text-slate-400 font-bold">完了シーン</div>
                            <div className="text-2xl font-black text-emerald-400 mt-0.5">
                                {stats.completedCount}
                                <span className="text-xs text-slate-400 font-normal">
                                    {" "}
                                    / {SOCIAL_SCENES.length}
                                </span>
                            </div>
                        </div>
                        <div className="bg-slate-900/70 rounded-2xl p-3.5 border border-slate-700/80 text-center">
                            <div className="text-[11px] text-slate-400 font-bold">定着した用語</div>
                            <div className="text-2xl font-black text-amber-400 mt-0.5">
                                {stats.masteredCount}
                                <span className="text-xs text-slate-400 font-normal">
                                    {" "}
                                    / {ALL_SOCIAL_TERMS.length}
                                </span>
                            </div>
                        </div>
                        <div className="bg-slate-900/70 rounded-2xl p-3.5 border border-slate-700/80 text-center">
                            <div className="text-[11px] text-slate-400 font-bold">今日の復習</div>
                            <div className="text-2xl font-black text-sky-400 mt-0.5">
                                {stats.dueTerms.length}
                                <span className="text-xs text-slate-400 font-normal"> 語</span>
                            </div>
                        </div>
                    </div>

                    {stats.dueTerms.length > 0 && (
                        <button
                            onClick={startDueReview}
                            className="w-full py-3 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition"
                        >
                            <CalendarClock size={18} />
                            今日のインターバル復習テストを始める（対象 {stats.dueTerms.length}語）
                        </button>
                    )}
                </motion.section>

                {/* Cross-Scene Summary Test */}
                <section className="bg-slate-800 rounded-3xl border border-slate-700 p-5 sm:p-6 space-y-4 shadow-xl">
                    <div className="space-y-1">
                        <h2 className="text-lg font-black text-white flex items-center gap-2">
                            <Layers size={20} className="text-amber-400" />
                            横断まとめテスト（リトリーバル × シャッフル）
                        </h2>
                        <p className="text-xs text-slate-400">
                            複数シーンを混ぜて画像なしで出題します。学習前の「プレテスト」にもおすすめ！
                        </p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {(
                            [
                                { id: "all", label: "地理＋歴史すべて" },
                                { id: "geography", label: "🗺️ 日本地理のみ" },
                                { id: "history", label: "🏯 日本史のみ" },
                                { id: "studied", label: "学習済みシーンのみ" },
                            ] as const
                        ).map((opt) => (
                            <button
                                key={opt.id}
                                onClick={() => setSummaryScope(opt.id)}
                                className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition ${
                                    summaryScope === opt.id
                                        ? "bg-emerald-500/20 border-emerald-400 text-white"
                                        : "bg-slate-900/60 border-slate-700 text-slate-400"
                                }`}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <div className="text-xs font-bold text-slate-300">出題形式：</div>
                            <div className="grid grid-cols-3 gap-1.5">
                                {(
                                    [
                                        { id: "mixed", label: "ミックス" },
                                        { id: "choice_only", label: "4択のみ" },
                                        { id: "typing_focus", label: "記述重視" },
                                    ] as const
                                ).map((opt) => (
                                    <button
                                        key={opt.id}
                                        onClick={() => setSummaryStyle(opt.id)}
                                        className={`py-2 rounded-xl text-xs font-bold border transition ${
                                            summaryStyle === opt.id
                                                ? "bg-amber-500/25 border-amber-400 text-amber-300"
                                                : "bg-slate-900/60 border-slate-700 text-slate-400"
                                        }`}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <div className="text-xs font-bold text-slate-300">問題数：</div>
                            <div className="grid grid-cols-3 gap-1.5">
                                {([10, 20, 30] as const).map((cnt) => (
                                    <button
                                        key={cnt}
                                        onClick={() => setSummaryCount(cnt)}
                                        className={`py-2 rounded-xl text-xs font-bold border transition ${
                                            summaryCount === cnt
                                                ? "bg-sky-500/20 border-sky-400 text-sky-300"
                                                : "bg-slate-900/60 border-slate-700 text-slate-400"
                                        }`}
                                    >
                                        {cnt} 問
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={() => startSummaryTest()}
                        className="btn-amber w-full py-3.5 text-base flex items-center justify-center gap-2"
                    >
                        <Award size={20} />
                        まとめテストをスタート！
                    </button>

                    {store.summaryHistory.length > 0 && (
                        <div className="pt-3 border-t border-slate-700/80 space-y-2">
                            <div className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
                                <RotateCcw size={13} />
                                最近のまとめテスト記録
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {store.summaryHistory.slice(0, 5).map((h, i) => (
                                    <span
                                        key={i}
                                        className="text-xs px-3 py-1 rounded-full bg-slate-900 border border-slate-700 text-slate-300"
                                    >
                                        {h.subjectLabel}：
                                        <span className="font-mono font-bold text-white ml-1">
                                            {h.score}/{h.total}
                                        </span>
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </section>

                {/* Scene Browser */}
                <section className="space-y-4">
                    <div className="flex items-center justify-between flex-wrap gap-3 px-1">
                        <h2 className="text-base font-black text-white flex items-center gap-2">
                            <BookOpen size={18} className="text-emerald-400" />
                            シーンを選んで学習（全{SOCIAL_SCENES.length}シーン）
                        </h2>
                        <div className="relative w-full sm:w-64">
                            <Search
                                size={15}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="用語・時代・地域を検索..."
                                className="w-full bg-slate-800 border border-slate-700 focus:border-emerald-400 focus:outline-none rounded-full pl-9 pr-8 py-1.5 text-xs text-white placeholder-slate-500"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery("")}
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                                >
                                    <X size={14} />
                                </button>
                            )}
                        </div>
                    </div>

                    {!searchQuery && (
                        <>
                            <div className="grid grid-cols-3 gap-2">
                                {(
                                    [
                                        { id: "all", label: `すべて (${SOCIAL_SCENES.length})`, icon: BookOpen },
                                        { id: "geography", label: `日本地理 (${GEOGRAPHY_SCENES.length})`, icon: Map },
                                        { id: "history", label: `日本史 (${HISTORY_SCENES.length})`, icon: Landmark },
                                    ] as const
                                ).map((tab) => {
                                    const Icon = tab.icon;
                                    const active = activeSubject === tab.id;
                                    return (
                                        <button
                                            key={tab.id}
                                            onClick={() => {
                                                setActiveSubject(tab.id);
                                                setActiveSubCat("すべて");
                                            }}
                                            className={`py-2.5 px-3 rounded-2xl border text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 transition ${
                                                active
                                                    ? "bg-emerald-600/25 border-emerald-400 text-white"
                                                    : "bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200"
                                            }`}
                                        >
                                            <Icon size={15} />
                                            {tab.label}
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="flex flex-wrap gap-1.5">
                                {subCategories.map((cat) => (
                                    <button
                                        key={cat}
                                        onClick={() => setActiveSubCat(cat)}
                                        className={`px-3 py-1 rounded-full text-xs font-bold border transition ${
                                            activeSubCat === cat
                                                ? "bg-amber-500/25 border-amber-400 text-amber-200"
                                                : "bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200"
                                        }`}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>
                        </>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredScenes.map((scene) => {
                            const isDone = !!store.completedScenes[scene.id];
                            const learned = scene.terms.filter(
                                (t) => (store.terms[t.id]?.correctCount ?? 0) > 0
                            ).length;
                            const isHistory = scene.subject === "history";

                            return (
                                <motion.div
                                    key={scene.id}
                                    whileHover={{ y: -2 }}
                                    className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden flex flex-col shadow-lg"
                                >
                                    <div className="relative aspect-video bg-slate-950">
                                        <img
                                            src={scene.imagePath}
                                            alt={scene.titleJa}
                                            loading="lazy"
                                            className="w-full h-full object-cover"
                                        />
                                        <span
                                            className={`absolute top-2 left-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold backdrop-blur ${
                                                isHistory
                                                    ? "bg-amber-600/90 text-white"
                                                    : "bg-emerald-600/90 text-white"
                                            }`}
                                        >
                                            {scene.eraOrRegion}
                                        </span>
                                        {isDone && (
                                            <span className="absolute top-2 right-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-600/95 text-white flex items-center gap-1">
                                                <CheckCircle2 size={11} />
                                                学習済
                                            </span>
                                        )}
                                    </div>

                                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                                        <div className="space-y-1.5">
                                            <div className="flex items-baseline justify-between gap-2">
                                                <h3 className="font-black text-base text-white leading-snug">
                                                    {scene.titleJa}
                                                </h3>
                                                <span className="text-[11px] text-slate-400 font-mono shrink-0">
                                                    {learned}/{scene.terms.length}語
                                                </span>
                                            </div>
                                            <p className="text-xs text-slate-400 line-clamp-2">
                                                {scene.descriptionJa}
                                            </p>
                                            <div className="flex flex-wrap gap-1 pt-0.5">
                                                {scene.terms.slice(0, 5).map((t) => (
                                                    <span
                                                        key={t.id}
                                                        className="text-[10px] px-1.5 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-700"
                                                    >
                                                        {t.term}
                                                    </span>
                                                ))}
                                                {scene.terms.length > 5 && (
                                                    <span className="text-[10px] px-1 text-slate-400">
                                                        +{scene.terms.length - 5}語
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <button
                                            onClick={() =>
                                                setView({ kind: "input", scene })
                                            }
                                            className={`w-full py-2.5 rounded-xl text-white font-bold text-xs flex items-center justify-center gap-1.5 transition ${
                                                isHistory
                                                    ? "bg-amber-600 hover:bg-amber-500"
                                                    : "bg-emerald-600 hover:bg-emerald-500"
                                            }`}
                                        >
                                            <Play size={14} fill="currentColor" />
                                            {isDone ? "もう一度シーン学習" : "シーン学習を始める"}
                                        </button>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </section>
            </div>
        </div>
    );
}

export default function StudyPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-slate-900 text-slate-400 flex items-center justify-center">
                    Loading...
                </div>
            }
        >
            <StudyPageInner />
        </Suspense>
    );
}
