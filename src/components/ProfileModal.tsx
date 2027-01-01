"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X, Check } from "lucide-react";

const AVATAR_EMOJIS = [
    "🧭",
    "🏯",
    "🗾",
    "🦊",
    "🐱",
    "🐶",
    "🐼",
    "🦉",
    "🚀",
    "⭐",
    "🔥",
    "🎓",
];

interface ProfileModalProps {
    isOpen: boolean;
    isFirstTime: boolean;
    currentName: string;
    currentEmoji: string;
    onSave: (handleName: string, avatarEmoji: string) => void;
    onClose: () => void;
}

export default function ProfileModal({
    isOpen,
    isFirstTime,
    currentName,
    currentEmoji,
    onSave,
    onClose,
}: ProfileModalProps) {
    const [name, setName] = useState(currentName);
    const [emoji, setEmoji] = useState(currentEmoji || "🧭");
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (isOpen) {
            setName(currentName);
            setEmoji(currentEmoji || "🧭");
            setError(null);
        }
    }, [isOpen, currentName, currentEmoji]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = name.trim();
        if (!trimmed) {
            setError("ハンドルネームを入力してください。");
            return;
        }
        if (trimmed.length > 16) {
            setError("16文字以内で入力してください。");
            return;
        }
        onSave(trimmed, emoji);
        onClose();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
                    <motion.div
                        initial={{ scale: 0.92, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.92, opacity: 0 }}
                        className="w-full max-w-md bg-slate-800 border border-slate-700 rounded-3xl p-6 shadow-2xl space-y-5 relative"
                    >
                        {!isFirstTime && (
                            <button
                                type="button"
                                onClick={onClose}
                                className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-700 transition"
                            >
                                <X size={18} />
                            </button>
                        )}

                        <div className="space-y-1.5">
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                                <Sparkles size={13} />
                                {isFirstTime ? "ようこそ Step Social へ！" : "プロフィール設定"}
                            </span>
                            <h2 className="text-xl font-black text-white">
                                ハンドルネームを決めよう
                            </h2>
                            <p className="text-xs text-slate-400">
                                本名ではなく好きなニックネームで学習できます（あとからいつでも変更OK）。
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="space-y-1.5">
                                <div className="flex justify-between text-xs">
                                    <label className="font-bold text-slate-200">
                                        ハンドルネーム
                                    </label>
                                    <span className="font-mono text-slate-400">
                                        {name.trim().length} / 16
                                    </span>
                                </div>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    maxLength={16}
                                    placeholder="例：れきし博士、ケント、Sora"
                                    autoFocus
                                    className="w-full bg-slate-900 border-2 border-slate-600 focus:border-emerald-500 focus:outline-none rounded-2xl px-4 py-3 text-base font-bold text-white placeholder-slate-500"
                                />
                            </div>

                            <div className="space-y-2">
                                <div className="text-xs font-bold text-slate-200">
                                    アバターアイコン
                                </div>
                                <div className="grid grid-cols-6 gap-2">
                                    {AVATAR_EMOJIS.map((em) => (
                                        <button
                                            key={em}
                                            type="button"
                                            onClick={() => setEmoji(em)}
                                            className={`h-11 rounded-xl border-2 text-xl flex items-center justify-center transition ${
                                                emoji === em
                                                    ? "bg-emerald-500/25 border-emerald-400 scale-105"
                                                    : "bg-slate-900/70 border-slate-700 hover:border-slate-500"
                                            }`}
                                        >
                                            {em}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {error && (
                                <p className="text-xs font-bold text-rose-400 bg-rose-950/50 border border-rose-500/40 rounded-xl px-3 py-2">
                                    {error}
                                </p>
                            )}

                            <div className="flex gap-2.5">
                                {isFirstTime && (
                                    <button
                                        type="button"
                                        onClick={onClose}
                                        className="px-4 py-3 rounded-full bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-bold transition"
                                    >
                                        あとで
                                    </button>
                                )}
                                <button
                                    type="submit"
                                    disabled={!name.trim()}
                                    className="btn-primary flex-1 py-3 text-sm flex items-center justify-center gap-1.5 disabled:opacity-50"
                                >
                                    <Check size={16} />
                                    決定する
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
