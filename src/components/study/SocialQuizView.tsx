"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    CheckCircle2,
    XCircle,
    Image as ImageIcon,
    RotateCcw,
    Trophy,
    ArrowRight,
    Brain,
    CalendarClock,
    Lightbulb,
} from "lucide-react";
import { SocialScene, SocialTerm } from "@/types/social";
import { SocialProgressStore } from "@/lib/socialProgress";
import { recordWrongToRevengeBox } from "@/lib/revengeBox";
import SceneBanner from "@/components/study/SceneBanner";

export type SocialQuestionType = "cloze_choice" | "meaning_choice" | "typing";
export type SocialQuizStyle = "mixed" | "choice_only" | "typing_focus";

interface GeneratedSocialQ {
    term: SocialTerm;
    type: SocialQuestionType;
    choices?: string[];
    isRetry?: boolean;
}

interface SocialQuizViewProps {
    title: string;
    subtitle: string;
    terms: SocialTerm[];
    allTermsPool: SocialTerm[];
    sceneMap: Record<string, SocialScene>;
    mode: "scene_retrieval" | "summary_test";
    style: SocialQuizStyle;
    progress: SocialProgressStore;
    onRecordTerm: (
        termId: string,
        sceneId: string,
        isCorrect: boolean,
        usedHint: boolean
    ) => void;
    onFinish: (score: number, total: number, missed: SocialTerm[]) => void;
    onBack: () => void;
    onStartSummary?: () => void;
    onStartRevenge?: (missed: SocialTerm[]) => void;
}

function shuffle<T>(arr: T[]): T[] {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function normalizeAnswer(s: string): string {
    return s
        .trim()
        .toLowerCase()
        .replace(/[\s　・\-ー()（）「」]/g, "");
}

function pickDistractors(
    term: SocialTerm,
    pool: SocialTerm[],
    count: number
): SocialTerm[] {
    const sameSubject = pool.filter(
        (t) =>
            t.id !== term.id &&
            t.term !== term.term &&
            t.shortMeaning !== term.shortMeaning &&
            t.subject === term.subject
    );
    const src = sameSubject.length >= count ? sameSubject : pool.filter((t) => t.id !== term.id);
    return shuffle(src).slice(0, count);
}

function buildQuestion(
    term: SocialTerm,
    type: SocialQuestionType,
    pool: SocialTerm[],
    isRetry = false
): GeneratedSocialQ {
    if (type === "cloze_choice") {
        const dists = pickDistractors(term, pool, 3).map((t) => t.term);
        return {
            term,
            type,
            choices: shuffle([term.term, ...dists]),
            isRetry,
        };
    }
    if (type === "meaning_choice") {
        const dists = pickDistractors(term, pool, 3).map((t) => t.shortMeaning);
        return {
            term,
            type,
            choices: shuffle([term.shortMeaning, ...dists]),
            isRetry,
        };
    }
    return { term, type: "typing", isRetry };
}

function buildQueue(
    terms: SocialTerm[],
    pool: SocialTerm[],
    mode: "scene_retrieval" | "summary_test",
    style: SocialQuizStyle
): GeneratedSocialQ[] {
    const list = shuffle(terms);
    return list.map((term, idx) => {
        if (style === "choice_only") {
            return buildQuestion(
                term,
                idx % 2 === 0 ? "cloze_choice" : "meaning_choice",
                pool
            );
        }
        if (style === "typing_focus") {
            return buildQuestion(
                term,
                idx % 3 === 0 ? "cloze_choice" : "typing",
                pool
            );
        }
        const types: SocialQuestionType[] =
            mode === "scene_retrieval"
                ? ["cloze_choice", "meaning_choice", "cloze_choice", "typing"]
                : ["cloze_choice", "meaning_choice", "typing"];
        return buildQuestion(term, types[idx % types.length], pool);
    });
}

export default function SocialQuizView({
    title,
    subtitle,
    terms,
    allTermsPool,
    sceneMap,
    mode,
    style,
    progress,
    onRecordTerm,
    onFinish,
    onBack,
    onStartSummary,
    onStartRevenge,
}: SocialQuizViewProps) {
    const [queue, setQueue] = useState<GeneratedSocialQ[]>(() =>
        buildQueue(terms, allTermsPool, mode, style)
    );
    const [idx, setIdx] = useState(0);
    const [inputVal, setInputVal] = useState("");
    const [showSceneHint, setShowSceneHint] = useState(mode === "scene_retrieval");
    const [usedHint, setUsedHint] = useState(false);
    const [feedback, setFeedback] = useState<{
        isCorrect: boolean;
        picked: string;
        correct: string;
    } | null>(null);
    const [firstTryScore, setFirstTryScore] = useState(0);
    const [missedMap, setMissedMap] = useState<Record<string, SocialTerm>>({});
    const [completed, setCompleted] = useState(false);

    const inputRef = useRef<HTMLInputElement>(null);
    const currentQ = queue[idx];
    const currentScene = useMemo(
        () => (currentQ ? sceneMap[currentQ.term.sceneId] : undefined),
        [currentQ, sceneMap]
    );

    useEffect(() => {
        if (currentQ?.type === "typing" && !feedback) {
            setTimeout(() => inputRef.current?.focus(), 80);
        }
    }, [idx, currentQ?.type, feedback]);

    const handleSubmit = (answer: string) => {
        if (!currentQ || feedback) return;

        let isCorrect = false;
        let correctDisplay = currentQ.term.term;

        if (currentQ.type === "meaning_choice") {
            correctDisplay = currentQ.term.shortMeaning;
            isCorrect = answer === currentQ.term.shortMeaning;
        } else if (currentQ.type === "cloze_choice") {
            correctDisplay = currentQ.term.term;
            isCorrect = answer === currentQ.term.term;
        } else {
            // Typing mode: accept kanji, hiragana, or accepted aliases!
            const norm = normalizeAnswer(answer);
            const validSet = new Set(
                currentQ.term.acceptedAnswers.map(normalizeAnswer)
            );
            isCorrect = validSet.has(norm);
            correctDisplay = `${currentQ.term.term}（${currentQ.term.reading}）`;
        }

        const hintPenalty = mode === "summary_test" && usedHint;

        if (!currentQ.isRetry) {
            onRecordTerm(currentQ.term.id, currentQ.term.sceneId, isCorrect, hintPenalty);
            if (isCorrect) {
                setFirstTryScore((s) => s + 1);
            } else {
                setMissedMap((prev) => ({
                    ...prev,
                    [currentQ.term.id]: currentQ.term,
                }));

                const fallbackChoices =
                    currentQ.choices && currentQ.choices.length > 0
                        ? currentQ.choices
                        : shuffle([
                              currentQ.term.term,
                              ...pickDistractors(currentQ.term, allTermsPool, 3).map(
                                  (t) => t.term
                              ),
                          ]);
                const tagLabel =
                    currentScene?.subject === "civics"
                        ? "公民"
                        : currentScene?.subject === "history"
                        ? "日本史"
                        : currentScene?.subCategory === "世界地理"
                        ? "世界地理"
                        : "日本地理";

                recordWrongToRevengeBox({
                    id: `syakai_${currentQ.term.id}_${currentQ.type}`,
                    subject: "syakai",
                    tag: `${tagLabel}・${currentQ.term.yearOrRegion}`,
                    promptJa:
                        currentQ.type === "meaning_choice"
                            ? `「${currentQ.term.term}（${currentQ.term.reading}）」の説明として正しいものはどれ？`
                            : currentQ.term.clozeSentenceJa,
                    context: currentScene
                        ? `${currentScene.titleJa}（${currentScene.eraOrRegion}）`
                        : currentQ.term.yearOrRegion,
                    choices: fallbackChoices,
                    answer:
                        currentQ.type === "meaning_choice"
                            ? currentQ.term.shortMeaning
                            : currentQ.term.term,
                    explanationJa: `${currentQ.term.term}（${currentQ.term.reading}）：${currentQ.term.shortMeaning}。${currentQ.term.whyItMattersJa}`,
                    sourceHref: "/syakai/study",
                });

                if (mode === "scene_retrieval") {
                    setQueue((prev) => [
                        ...prev,
                        buildQuestion(currentQ.term, "cloze_choice", allTermsPool, true),
                    ]);
                }
            }
        }

        setFeedback({ isCorrect, picked: answer, correct: correctDisplay });
    };

    const handleNext = () => {
        setFeedback(null);
        setInputVal("");
        setUsedHint(false);
        setShowSceneHint(mode === "scene_retrieval");

        if (idx + 1 < queue.length) {
            setIdx((i) => i + 1);
        } else {
            const missed = Object.values(missedMap);
            setCompleted(true);
            onFinish(firstTryScore, terms.length, missed);
        }
    };

    if (completed) {
        const missedList = Object.values(missedMap);
        const accuracy = Math.round(
            (firstTryScore / Math.max(1, terms.length)) * 100
        );

        return (
            <div className="min-h-screen bg-slate-900 text-slate-100 p-4 pb-16">
                <div className="max-w-xl mx-auto space-y-6 pt-4">
                    <motion.div
                        initial={{ scale: 0.94, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="bg-slate-800 rounded-3xl border border-slate-700 p-6 text-center space-y-4 shadow-2xl"
                    >
                        <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center">
                            <Trophy className="w-9 h-9 text-amber-400" />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                                {mode === "summary_test"
                                    ? "SUMMARY TEST COMPLETE"
                                    : "SCENE RETRIEVAL COMPLETE"}
                            </p>
                            <h1 className="text-2xl font-black text-white mt-1">
                                {accuracy >= 90
                                    ? "すごい！バッチリ定着してるね！"
                                    : accuracy >= 70
                                    ? "いい調子！つながりで思い出せてるよ"
                                    : "間違いは記憶の接着剤！次はもっと解けるよ"}
                            </h1>
                        </div>

                        <div className="grid grid-cols-2 gap-3 pt-2">
                            <div className="bg-slate-900/70 rounded-2xl p-4 border border-slate-700">
                                <div className="text-xs text-slate-400">初回正答数</div>
                                <div className="text-3xl font-black text-emerald-400 mt-1">
                                    {firstTryScore}
                                    <span className="text-base text-slate-400 font-normal">
                                        {" "}
                                        / {terms.length}
                                    </span>
                                </div>
                            </div>
                            <div className="bg-slate-900/70 rounded-2xl p-4 border border-slate-700">
                                <div className="text-xs text-slate-400">正答率</div>
                                <div className="text-3xl font-black text-amber-400 mt-1">
                                    {accuracy}%
                                </div>
                            </div>
                        </div>

                        <div className="bg-sky-950/40 border border-sky-500/30 rounded-2xl p-3 text-left text-xs text-sky-200 flex items-start gap-2">
                            <CalendarClock
                                size={16}
                                className="shrink-0 mt-0.5 text-sky-400"
                            />
                            <span>
                                結果に合わせて<strong>インターバル復習日</strong>を自動設定しました。正解した用語は1日後→3日後→7日後と最適な間隔で再テストされます！
                            </span>
                        </div>
                    </motion.div>

                    <div className="bg-slate-800 rounded-2xl border border-slate-700 p-5 space-y-3">
                        <h2 className="text-sm font-bold text-slate-300 flex items-center gap-2">
                            <Brain size={16} className="text-emerald-400" />
                            今回の用語と次回テスト予定
                        </h2>
                        <div className="space-y-2">
                            {terms.map((t) => {
                                const missed = !!missedMap[t.id];
                                const mem = progress.terms[t.id];
                                return (
                                    <div
                                        key={t.id}
                                        className="flex items-center justify-between gap-2 bg-slate-900/60 px-3.5 py-2.5 rounded-xl border border-slate-700/60"
                                    >
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            {missed ? (
                                                <XCircle
                                                    size={18}
                                                    className="text-rose-400 shrink-0"
                                                />
                                            ) : (
                                                <CheckCircle2
                                                    size={18}
                                                    className="text-emerald-400 shrink-0"
                                                />
                                            )}
                                            <div className="truncate">
                                                <span className="font-bold text-white text-sm">
                                                    {t.term}
                                                </span>
                                                <span className="text-slate-400 text-xs ml-2">
                                                    {t.shortMeaning}
                                                </span>
                                            </div>
                                        </div>
                                        <span
                                            className={`shrink-0 text-[11px] font-bold px-2.5 py-1 rounded-full ${
                                                missed
                                                    ? "bg-rose-500/20 text-rose-300"
                                                    : "bg-emerald-500/20 text-emerald-300"
                                            }`}
                                        >
                                            {missed
                                                ? "すぐ再挑戦"
                                                : `次回：${mem?.intervalDays ?? 1}日後`}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="space-y-3">
                        {missedList.length > 0 && onStartRevenge && (
                            <button
                                onClick={() => onStartRevenge(missedList)}
                                className="w-full py-3.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-bold flex items-center justify-center gap-2 shadow-lg transition"
                            >
                                <RotateCcw size={18} />
                                間違えた {missedList.length} 問だけ今すぐリベンジ！
                            </button>
                        )}
                        {mode === "scene_retrieval" && onStartSummary && (
                            <button
                                onClick={onStartSummary}
                                className="btn-amber w-full py-3.5 flex items-center justify-center gap-2"
                            >
                                <span>横断まとめテストに挑戦する</span>
                                <ArrowRight size={18} />
                            </button>
                        )}
                        <button
                            onClick={onBack}
                            className="w-full py-3 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold border border-slate-700 transition"
                        >
                            シーン一覧へ戻る
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (!currentQ) return null;
    const pct = Math.round(((idx + 1) / queue.length) * 100);

    return (
        <div className="min-h-screen bg-slate-900 text-slate-100 p-4 pb-16">
            <div className="max-w-xl mx-auto space-y-5">
                <header className="flex items-center justify-between gap-3">
                    <button
                        onClick={onBack}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-full border border-slate-700 text-xs font-bold"
                    >
                        終了
                    </button>
                    <div className="text-center flex-1">
                        <div className="text-sm font-black text-white">{title}</div>
                        <div className="text-[11px] text-slate-400">{subtitle}</div>
                    </div>
                    <span className="text-xs font-mono font-bold text-emerald-400">
                        {idx + 1} / {queue.length}
                    </span>
                </header>

                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-emerald-500 to-amber-400 transition-all duration-300"
                        style={{ width: `${pct}%` }}
                    />
                </div>

                {currentQ.isRetry && (
                    <div className="bg-rose-900/40 border border-rose-500/50 text-rose-200 text-xs font-bold px-4 py-2 rounded-xl text-center">
                        リトライ問題！さっき間違えた用語を今度こそ引き出そう
                    </div>
                )}

                {currentScene && (
                    <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
                        {showSceneHint ? (
                            <div className="relative aspect-video max-h-48 w-full bg-slate-950">
                                <SceneBanner scene={currentScene} compact />
                                {currentScene.imagePath && (
                                    <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded-full bg-slate-900/80 text-[11px] font-bold text-slate-200 backdrop-blur">
                                        {currentScene.eraOrRegion}：{currentScene.titleJa}
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="p-3.5 flex items-center justify-between gap-3">
                                <span className="text-xs text-slate-400">
                                    画像なしで自力リトリーバル中！（思い出すほど定着UP）
                                </span>
                                <button
                                    onClick={() => {
                                        setShowSceneHint(true);
                                        setUsedHint(true);
                                    }}
                                    className="shrink-0 flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-100 transition"
                                >
                                    <ImageIcon size={14} />
                                    シーン画像をヒントで見る
                                </button>
                            </div>
                        )}
                    </div>
                )}

                <AnimatePresence mode="wait">
                    <motion.div
                        key={`${idx}-${currentQ.term.id}`}
                        initial={{ opacity: 0, x: 16 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -16 }}
                        className="bg-slate-800 rounded-3xl border border-slate-700 p-6 space-y-5 shadow-xl"
                    >
                        {currentQ.type === "cloze_choice" && (
                            <>
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-bold text-sky-400">
                                        因果・文脈穴埋め（空欄に入る用語は？）
                                    </span>
                                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-900 text-amber-300 font-bold">
                                        {currentQ.term.yearOrRegion}
                                    </span>
                                </div>
                                <div className="text-lg sm:text-xl font-black text-white leading-relaxed">
                                    {currentQ.term.clozeSentenceJa}
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {currentQ.choices?.map((choice) => {
                                        const isPicked = feedback?.picked === choice;
                                        const isAnswer = choice === currentQ.term.term;
                                        let styleCls =
                                            "bg-slate-700 hover:bg-slate-600 text-white border-slate-600";
                                        if (feedback) {
                                            if (isAnswer) {
                                                styleCls =
                                                    "bg-emerald-600/30 border-emerald-400 text-emerald-200";
                                            } else if (isPicked && !isAnswer) {
                                                styleCls =
                                                    "bg-rose-600/30 border-rose-400 text-rose-200";
                                            } else {
                                                styleCls =
                                                    "bg-slate-800 border-slate-700 text-slate-500";
                                            }
                                        }
                                        return (
                                            <button
                                                key={choice}
                                                disabled={!!feedback}
                                                onClick={() => handleSubmit(choice)}
                                                className={`p-4 rounded-2xl border-2 font-black text-base transition ${styleCls}`}
                                            >
                                                {choice}
                                            </button>
                                        );
                                    })}
                                </div>
                            </>
                        )}

                        {currentQ.type === "meaning_choice" && (
                            <>
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-bold text-amber-400">
                                        用語リトリーバル（この用語の説明は？）
                                    </span>
                                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-900 text-slate-300 font-bold">
                                        {currentQ.term.yearOrRegion}
                                    </span>
                                </div>
                                <div className="text-center py-2 space-y-1">
                                    <div className="text-3xl font-black text-white">
                                        {currentQ.term.term}
                                    </div>
                                    <div className="text-xs text-slate-400">
                                        （{currentQ.term.reading}）
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 gap-2.5">
                                    {currentQ.choices?.map((choice) => {
                                        const isPicked = feedback?.picked === choice;
                                        const isAnswer =
                                            choice === currentQ.term.shortMeaning;
                                        let styleCls =
                                            "bg-slate-700 hover:bg-slate-600 text-white border-slate-600";
                                        if (feedback) {
                                            if (isAnswer) {
                                                styleCls =
                                                    "bg-emerald-600/30 border-emerald-400 text-emerald-200";
                                            } else if (isPicked && !isAnswer) {
                                                styleCls =
                                                    "bg-rose-600/30 border-rose-400 text-rose-200";
                                            } else {
                                                styleCls =
                                                    "bg-slate-800 border-slate-700 text-slate-500";
                                            }
                                        }
                                        return (
                                            <button
                                                key={choice}
                                                disabled={!!feedback}
                                                onClick={() => handleSubmit(choice)}
                                                className={`p-3.5 rounded-2xl border-2 font-bold text-sm sm:text-base text-left transition ${styleCls}`}
                                            >
                                                {choice}
                                            </button>
                                        );
                                    })}
                                </div>
                            </>
                        )}

                        {currentQ.type === "typing" && (
                            <>
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-bold text-emerald-400">
                                        記述リトリーバル（漢字でもひらがなでもOK！）
                                    </span>
                                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-900 text-amber-300 font-bold">
                                        {currentQ.term.yearOrRegion}
                                    </span>
                                </div>
                                <div className="space-y-2">
                                    <div className="text-lg font-black text-white leading-relaxed">
                                        {currentQ.term.clozeSentenceJa}
                                    </div>
                                    <div className="text-xs text-slate-400 bg-slate-900/60 px-3 py-2 rounded-xl">
                                        ヒント：{currentQ.term.clueJa}（読み：{currentQ.term.reading.length}文字・先頭「
                                        <span className="text-amber-300 font-bold">
                                            {currentQ.term.reading[0]}
                                        </span>
                                        」）
                                    </div>
                                </div>
                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        if (inputVal.trim()) handleSubmit(inputVal);
                                    }}
                                    className="space-y-3"
                                >
                                    <input
                                        ref={inputRef}
                                        type="text"
                                        value={inputVal}
                                        disabled={!!feedback}
                                        onChange={(e) => setInputVal(e.target.value)}
                                        placeholder="用語を入力（ひらがなOK）..."
                                        autoComplete="off"
                                        className="w-full bg-slate-900 border-2 border-slate-600 focus:border-emerald-400 focus:outline-none rounded-2xl px-4 py-4 text-center text-xl font-black text-white"
                                    />
                                    {!feedback && (
                                        <button
                                            type="submit"
                                            className="btn-primary w-full py-3.5 text-base"
                                        >
                                            回答する
                                        </button>
                                    )}
                                </form>
                            </>
                        )}

                        {feedback && (
                            <motion.div
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={`rounded-2xl p-4 border space-y-3 ${
                                    feedback.isCorrect
                                        ? "bg-emerald-950/50 border-emerald-500/50"
                                        : "bg-rose-950/50 border-rose-500/50"
                                }`}
                            >
                                <div className="flex items-center gap-2 font-black text-lg">
                                    {feedback.isCorrect ? (
                                        <>
                                            <CheckCircle2 className="text-emerald-400 shrink-0" />
                                            <span className="text-emerald-300">正解！</span>
                                        </>
                                    ) : (
                                        <>
                                            <XCircle className="text-rose-400 shrink-0" />
                                            <span className="text-rose-300">
                                                正解は「{feedback.correct}」
                                            </span>
                                        </>
                                    )}
                                </div>
                                <div className="text-sm text-slate-200 bg-slate-900/60 p-3 rounded-xl space-y-1">
                                    <div className="font-bold text-white">
                                        {currentQ.term.term}（{currentQ.term.reading}）
                                    </div>
                                    <div className="text-xs text-slate-300">
                                        {currentQ.term.shortMeaning}
                                    </div>
                                </div>
                                <div className="text-xs text-amber-200 flex items-start gap-1.5">
                                    <Lightbulb
                                        size={14}
                                        className="shrink-0 mt-0.5 text-amber-400"
                                    />
                                    <span>{currentQ.term.whyItMattersJa}</span>
                                </div>
                                <button
                                    onClick={handleNext}
                                    className="btn-secondary w-full py-3 flex items-center justify-center gap-2"
                                >
                                    <span>
                                        {idx + 1 < queue.length
                                            ? "次の問題へ"
                                            : "結果を見る"}
                                    </span>
                                    <ArrowRight size={18} />
                                </button>
                            </motion.div>
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}
