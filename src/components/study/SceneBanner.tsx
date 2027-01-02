"use client";

import { SocialScene } from "@/types/social";

interface SceneBannerProps {
    scene: SocialScene;
    compact?: boolean;
}

export function getSceneCategoryMeta(scene: SocialScene): {
    label: string;
    emoji: string;
    badgeCls: string;
    btnCls: string;
} {
    if (scene.subject === "civics") {
        return {
            label: "公民",
            emoji: "⚖️",
            badgeCls: "bg-indigo-600/90 text-white",
            btnCls: "bg-indigo-600 hover:bg-indigo-500",
        };
    }
    if (scene.subject === "history") {
        return {
            label: "日本史",
            emoji: "🏯",
            badgeCls: "bg-amber-600/90 text-white",
            btnCls: "bg-amber-600 hover:bg-amber-500",
        };
    }
    if (scene.subCategory === "世界地理") {
        return {
            label: "世界地理",
            emoji: "🌍",
            badgeCls: "bg-teal-600/90 text-white",
            btnCls: "bg-teal-600 hover:bg-teal-500",
        };
    }
    return {
        label: "日本地理",
        emoji: "🗺️",
        badgeCls: "bg-emerald-600/90 text-white",
        btnCls: "bg-emerald-600 hover:bg-emerald-500",
    };
}

export default function SceneBanner({ scene, compact = false }: SceneBannerProps) {
    if (scene.imagePath) {
        return (
            <img
                src={scene.imagePath}
                alt={scene.titleJa}
                loading="lazy"
                className="w-full h-full object-cover"
            />
        );
    }

    const isCivics = scene.subject === "civics";
    const isWorld = scene.subject === "geography" && scene.subCategory === "世界地理";
    const isHistory = scene.subject === "history";

    const gradientCls = isCivics
        ? "from-indigo-950 via-violet-900/80 to-slate-900"
        : isWorld
        ? "from-teal-950 via-cyan-900/75 to-slate-900"
        : isHistory
        ? "from-amber-950 via-orange-900/70 to-slate-900"
        : "from-emerald-950 via-teal-900/75 to-slate-900";

    const accentStroke = isCivics
        ? "#818cf8"
        : isWorld
        ? "#2dd4bf"
        : isHistory
        ? "#fbbf24"
        : "#34d399";

    const accentFill = isCivics
        ? "rgba(99,102,241,0.18)"
        : isWorld
        ? "rgba(20,184,166,0.18)"
        : isHistory
        ? "rgba(245,158,11,0.18)"
        : "rgba(16,185,129,0.18)";

    return (
        <div
            className={`relative w-full h-full bg-gradient-to-br ${gradientCls} flex flex-col justify-end overflow-hidden select-none`}
        >
            {/* Decorative geometric SVG motif */}
            <svg
                viewBox="0 0 400 225"
                className="absolute inset-0 w-full h-full pointer-events-none"
                aria-hidden="true"
            >
                <defs>
                    <pattern
                        id={`grid-${scene.id}`}
                        width="28"
                        height="28"
                        patternUnits="userSpaceOnUse"
                    >
                        <path
                            d="M 28 0 L 0 0 0 28"
                            fill="none"
                            stroke={accentStroke}
                            strokeOpacity="0.12"
                            strokeWidth="1"
                        />
                    </pattern>
                </defs>
                <rect width="400" height="225" fill={`url(#grid-${scene.id})`} />

                {isCivics ? (
                    /* Scales / Pillars / Democracy motif */
                    <g transform="translate(275, 110)" opacity="0.9">
                        <circle r="76" fill={accentFill} />
                        <circle
                            r="58"
                            fill="none"
                            stroke={accentStroke}
                            strokeOpacity="0.35"
                            strokeWidth="1.5"
                            strokeDasharray="4 4"
                        />
                        {/* Stylized balance scale */}
                        <line
                            x1="0"
                            y1="-38"
                            x2="0"
                            y2="34"
                            stroke={accentStroke}
                            strokeWidth="3"
                            strokeLinecap="round"
                        />
                        <line
                            x1="-36"
                            y1="-20"
                            x2="36"
                            y2="-20"
                            stroke={accentStroke}
                            strokeWidth="3"
                            strokeLinecap="round"
                        />
                        <path
                            d="M -36 -20 L -46 6 L -26 6 Z"
                            fill="none"
                            stroke={accentStroke}
                            strokeWidth="2"
                        />
                        <path
                            d="M -48 6 Q -36 16 -24 6"
                            fill={accentStroke}
                            fillOpacity="0.35"
                            stroke={accentStroke}
                            strokeWidth="2"
                        />
                        <path
                            d="M 36 -20 L 26 6 L 46 6 Z"
                            fill="none"
                            stroke={accentStroke}
                            strokeWidth="2"
                        />
                        <path
                            d="M 24 6 Q 36 16 48 6"
                            fill={accentStroke}
                            fillOpacity="0.35"
                            stroke={accentStroke}
                            strokeWidth="2"
                        />
                        <line
                            x1="-22"
                            y1="34"
                            x2="22"
                            y2="34"
                            stroke={accentStroke}
                            strokeWidth="3.5"
                            strokeLinecap="round"
                        />
                    </g>
                ) : (
                    /* Globe / Latitude-Longitude motif for World Geography */
                    <g transform="translate(285, 112)" opacity="0.9">
                        <circle r="76" fill={accentFill} />
                        <circle
                            r="52"
                            fill="none"
                            stroke={accentStroke}
                            strokeWidth="2"
                            strokeOpacity="0.7"
                        />
                        <ellipse
                            rx="26"
                            ry="52"
                            fill="none"
                            stroke={accentStroke}
                            strokeWidth="1.5"
                            strokeOpacity="0.5"
                        />
                        <line
                            x1="-52"
                            y1="0"
                            x2="52"
                            y2="0"
                            stroke={accentStroke}
                            strokeWidth="1.5"
                            strokeOpacity="0.6"
                        />
                        <path
                            d="M -45 -24 Q 0 -16 45 -24"
                            fill="none"
                            stroke={accentStroke}
                            strokeWidth="1.2"
                            strokeOpacity="0.45"
                        />
                        <path
                            d="M -45 24 Q 0 16 45 24"
                            fill="none"
                            stroke={accentStroke}
                            strokeWidth="1.2"
                            strokeOpacity="0.45"
                        />
                        <circle cx="-18" cy="-12" r="4" fill={accentStroke} />
                        <circle cx="20" cy="8" r="3.5" fill="#fbbf24" />
                        <circle cx="6" cy="-26" r="3" fill="#38bdf8" />
                    </g>
                )}

                <circle
                    cx="44"
                    cy="195"
                    r="62"
                    fill={accentFill}
                    opacity="0.5"
                />
            </svg>

            <div className={`relative z-10 ${compact ? "p-3" : "p-4 sm:p-5"}`}>
                <div className="text-[11px] font-bold text-slate-300/90 tracking-wide">
                    {scene.subCategory} ・ {scene.eraOrRegion}
                </div>
                <div
                    className={`font-black text-white drop-shadow leading-snug mt-0.5 ${
                        compact ? "text-sm line-clamp-1" : "text-lg sm:text-xl"
                    }`}
                >
                    {scene.titleJa}
                </div>
            </div>
        </div>
    );
}
