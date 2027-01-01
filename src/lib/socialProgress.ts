export type SocialMetacogRating = "explainable" | "unsure" | "new";

export interface TermMemoryState {
    termId: string;
    sceneId: string;
    streak: number;
    intervalDays: number;
    nextReviewDate: string; // YYYY-MM-DD
    correctCount: number;
    wrongCount: number;
    lastRating?: SocialMetacogRating;
    lastReviewedAt: string;
}

export interface SocialDailyMission {
    id: string;
    description: string;
    target: number;
    progress: number;
    reward: number;
    completed: boolean;
}

export interface SocialProgressStore {
    profile: {
        handleName: string;
        avatarEmoji: string;
    };
    exp: number;
    level: number;
    streakCount: number;
    lastStudyDate: string | null;
    studyCalendar: string[];
    totalAnswered: number;
    totalCorrect: number;
    dailyMission: SocialDailyMission | null;
    lastMissionDate: string | null;
    terms: Record<string, TermMemoryState>;
    completedScenes: Record<string, string>;
    completedTimelines: Record<string, string>;
    summaryHistory: Array<{
        date: string;
        subjectLabel: string;
        score: number;
        total: number;
    }>;
}

const STORAGE_KEY = "step_social_progress_v1";
const INTERVAL_LADDER = [1, 3, 7, 14, 30];

const MISSIONS = [
    { id: "answer_8", description: "社会クイズを8問解こう", target: 8, reward: 50 },
    { id: "answer_16", description: "社会クイズを16問解こう", target: 16, reward: 100 },
    { id: "correct_6", description: "6問正解しよう", target: 6, reward: 40 },
];

export function getTodayStr(): string {
    return new Date()
        .toLocaleDateString("ja-JP", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
        })
        .replace(/\//g, "-");
}

export function addDaysToDate(dateStr: string, days: number): string {
    const [y, m, d] = dateStr.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + days);
    return dt
        .toLocaleDateString("ja-JP", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
        })
        .replace(/\//g, "-");
}

export function getLevelTitle(level: number): string {
    if (level >= 40) return "レジェンド博士";
    if (level >= 30) return "社会マスター";
    if (level >= 20) return "歴史の語り部";
    if (level >= 10) return "日本探検家";
    if (level >= 5) return "物知り旅人";
    return "見習い旅人";
}

export function createInitialStore(): SocialProgressStore {
    const today = getTodayStr();
    const picked = MISSIONS[0];
    return {
        profile: { handleName: "", avatarEmoji: "🧭" },
        exp: 0,
        level: 1,
        streakCount: 0,
        lastStudyDate: null,
        studyCalendar: [],
        totalAnswered: 0,
        totalCorrect: 0,
        dailyMission: { ...picked, progress: 0, completed: false },
        lastMissionDate: today,
        terms: {},
        completedScenes: {},
        completedTimelines: {},
        summaryHistory: [],
    };
}

export function loadSocialProgress(): SocialProgressStore {
    if (typeof window === "undefined") return createInitialStore();
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return createInitialStore();
        const parsed = JSON.parse(raw) as Partial<SocialProgressStore>;
        const base = createInitialStore();
        const merged: SocialProgressStore = {
            ...base,
            ...parsed,
            profile: { ...base.profile, ...(parsed.profile ?? {}) },
            terms: parsed.terms ?? {},
            completedScenes: parsed.completedScenes ?? {},
            completedTimelines: parsed.completedTimelines ?? {},
            summaryHistory: parsed.summaryHistory ?? [],
            studyCalendar: parsed.studyCalendar ?? [],
        };

        // Check daily mission & streak reset
        const today = getTodayStr();
        if (merged.lastMissionDate !== today) {
            const pick = MISSIONS[Math.floor(Math.random() * MISSIONS.length)];
            merged.dailyMission = { ...pick, progress: 0, completed: false };
            merged.lastMissionDate = today;
        }
        if (merged.lastStudyDate) {
            const lastDt = new Date(merged.lastStudyDate.replace(/-/g, "/"));
            const todayDt = new Date(today.replace(/-/g, "/"));
            const diffDays = Math.round(
                (todayDt.getTime() - lastDt.getTime()) / 86_400_000
            );
            if (diffDays > 1) merged.streakCount = 0;
        }
        return merged;
    } catch {
        return createInitialStore();
    }
}

export function saveSocialProgress(store: SocialProgressStore): void {
    if (typeof window === "undefined") return;
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (e) {
        console.error("Failed to save social progress:", e);
    }
}

export function updateSocialProfile(
    store: SocialProgressStore,
    handleName: string,
    avatarEmoji: string
): SocialProgressStore {
    const next: SocialProgressStore = {
        ...store,
        profile: {
            handleName: handleName.trim().slice(0, 16),
            avatarEmoji: avatarEmoji || "🧭",
        },
    };
    saveSocialProgress(next);
    return next;
}

export function recordTermRating(
    store: SocialProgressStore,
    termId: string,
    sceneId: string,
    rating: SocialMetacogRating
): SocialProgressStore {
    const today = getTodayStr();
    const prev = store.terms[termId];
    const next: SocialProgressStore = {
        ...store,
        terms: {
            ...store.terms,
            [termId]: {
                termId,
                sceneId,
                streak: prev?.streak ?? 0,
                intervalDays: prev?.intervalDays ?? 0,
                nextReviewDate: prev?.nextReviewDate ?? today,
                correctCount: prev?.correctCount ?? 0,
                wrongCount: prev?.wrongCount ?? 0,
                lastRating: rating,
                lastReviewedAt: new Date().toISOString(),
            },
        },
    };
    saveSocialProgress(next);
    return next;
}

export function recordTermRetrieval(
    store: SocialProgressStore,
    termId: string,
    sceneId: string,
    isCorrect: boolean,
    usedHint: boolean = false
): SocialProgressStore {
    const today = getTodayStr();
    const prev = store.terms[termId];
    let streak = prev?.streak ?? 0;
    let intervalDays = 1;

    if (isCorrect && !usedHint) {
        streak += 1;
        intervalDays =
            INTERVAL_LADDER[Math.min(streak - 1, INTERVAL_LADDER.length - 1)];
    } else if (isCorrect && usedHint) {
        streak = Math.max(1, streak);
        intervalDays = 1;
    } else {
        streak = 0;
        intervalDays = 0;
    }

    const next: SocialProgressStore = {
        ...store,
        terms: {
            ...store.terms,
            [termId]: {
                termId,
                sceneId,
                streak,
                intervalDays,
                nextReviewDate: addDaysToDate(today, intervalDays),
                correctCount: (prev?.correctCount ?? 0) + (isCorrect ? 1 : 0),
                wrongCount: (prev?.wrongCount ?? 0) + (isCorrect ? 0 : 1),
                lastRating: prev?.lastRating,
                lastReviewedAt: new Date().toISOString(),
            },
        },
    };
    saveSocialProgress(next);
    return next;
}

export function awardSessionCompletion(
    store: SocialProgressStore,
    score: number,
    total: number,
    opts?: {
        completedSceneId?: string;
        completedTimelineId?: string;
        summaryLabel?: string;
    }
): SocialProgressStore {
    const today = getTodayStr();
    let streakCount = store.streakCount;
    let studyCalendar = store.studyCalendar;

    if (store.lastStudyDate !== today) {
        if (store.lastStudyDate) {
            const lastDt = new Date(store.lastStudyDate.replace(/-/g, "/"));
            const todayDt = new Date(today.replace(/-/g, "/"));
            const diffDays = Math.round(
                (todayDt.getTime() - lastDt.getTime()) / 86_400_000
            );
            streakCount = diffDays === 1 ? streakCount + 1 : 1;
        } else {
            streakCount = 1;
        }
        if (!studyCalendar.includes(today)) {
            studyCalendar = [...studyCalendar, today];
        }
    }

    let gainedExp = score * 12 + (score === total && total > 0 ? 25 : 0);
    let mission = store.dailyMission ? { ...store.dailyMission } : null;

    if (mission && !mission.completed) {
        if (mission.id.startsWith("answer")) {
            mission.progress += total;
        } else if (mission.id.startsWith("correct")) {
            mission.progress += score;
        }
        if (mission.progress >= mission.target) {
            mission.progress = mission.target;
            mission.completed = true;
            gainedExp += mission.reward;
        }
    }

    const exp = store.exp + gainedExp;
    const level = Math.floor(exp / 100) + 1;

    const completedScenes = opts?.completedSceneId
        ? { ...store.completedScenes, [opts.completedSceneId]: today }
        : store.completedScenes;

    const completedTimelines = opts?.completedTimelineId
        ? { ...store.completedTimelines, [opts.completedTimelineId]: today }
        : store.completedTimelines;

    const summaryHistory = opts?.summaryLabel
        ? [
              {
                  date: new Date().toISOString(),
                  subjectLabel: opts.summaryLabel,
                  score,
                  total,
              },
              ...store.summaryHistory,
          ].slice(0, 20)
        : store.summaryHistory;

    const next: SocialProgressStore = {
        ...store,
        exp,
        level,
        streakCount,
        lastStudyDate: today,
        studyCalendar,
        totalAnswered: store.totalAnswered + total,
        totalCorrect: store.totalCorrect + score,
        dailyMission: mission,
        completedScenes,
        completedTimelines,
        summaryHistory,
    };
    saveSocialProgress(next);
    return next;
}

export function isTermDue(state: TermMemoryState | undefined): boolean {
    if (!state) return false;
    return state.nextReviewDate <= getTodayStr();
}
