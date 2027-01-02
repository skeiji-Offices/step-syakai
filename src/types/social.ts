export type SocialSubject = "geography" | "history" | "civics";

export interface KeyFlowStep {
    step: string;
    text: string;
}

export interface SocialTerm {
    id: string;
    sceneId: string;
    subject: SocialSubject;
    term: string;
    reading: string;
    acceptedAnswers: string[];
    shortMeaning: string;
    clueJa: string;
    whyItMattersJa: string;
    clozeSentenceJa: string;
    yearOrRegion: string;
}

export interface SocialScene {
    id: string;
    subject: SocialSubject;
    subCategory: string;
    levelLabel: string;
    eraOrRegion: string;
    titleJa: string;
    descriptionJa: string;
    imagePath: string;
    storyJa: string;
    keyFlow: KeyFlowStep[];
    terms: SocialTerm[];
}

export interface TimelineEvent {
    id: string;
    year: string;
    title: string;
    hint: string;
    causeEffectJa: string;
}

export interface TimelineChallenge {
    id: string;
    titleJa: string;
    eraLabel: string;
    levelLabel: string;
    tipJa: string;
    events: TimelineEvent[];
}
