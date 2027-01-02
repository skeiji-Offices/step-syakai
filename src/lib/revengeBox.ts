export interface RevengeBoxItem {
    id: string;
    subject: "syakai";
    tag: string;
    promptJa: string;
    context: string;
    choices: string[];
    answer: string;
    explanationJa: string;
    wrongCount: number;
    lastWrongAt: string;
    sourceHref: string;
}

export type RevengeBoxInput = Omit<RevengeBoxItem, "wrongCount" | "lastWrongAt">;

const REVENGE_BOX_KEY = "step_revenge_box_v1";
const MAX_REVENGE_ITEMS = 120;

export function recordWrongToRevengeBox(item: RevengeBoxInput): void {
    if (typeof window === "undefined") return;
    try {
        const raw = window.localStorage.getItem(REVENGE_BOX_KEY);
        let list: RevengeBoxItem[] = [];
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
                list = parsed as RevengeBoxItem[];
            }
        }

        const now = new Date().toISOString();
        const existingIdx = list.findIndex((x) => x && x.id === item.id);

        let updated: RevengeBoxItem;
        if (existingIdx >= 0) {
            const prev = list[existingIdx];
            updated = {
                ...item,
                wrongCount: (typeof prev.wrongCount === "number" ? prev.wrongCount : 1) + 1,
                lastWrongAt: now,
            };
            list.splice(existingIdx, 1);
        } else {
            updated = {
                ...item,
                wrongCount: 1,
                lastWrongAt: now,
            };
        }

        const nextList = [updated, ...list].slice(0, MAX_REVENGE_ITEMS);
        window.localStorage.setItem(REVENGE_BOX_KEY, JSON.stringify(nextList));
    } catch (e) {
        console.error("Failed to record wrong answer to revenge box:", e);
    }
}
