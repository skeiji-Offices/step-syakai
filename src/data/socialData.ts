import rawScenes from "./socialScenes.json";
import rawTimelines from "./timelineChallenges.json";
import { SocialScene, SocialTerm, TimelineChallenge } from "@/types/social";

export const SOCIAL_BASE_PATH = "/syakai";

function withBasePath(path: string): string {
  if (!path) return path;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  if (path.startsWith(`${SOCIAL_BASE_PATH}/`)) return path;
  return `${SOCIAL_BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`;
}

export const SOCIAL_SCENES: SocialScene[] = (rawScenes as SocialScene[]).map(
  (scene) => ({
    ...scene,
    imagePath: withBasePath(scene.imagePath),
  })
);
export const ALL_SOCIAL_TERMS: SocialTerm[] = SOCIAL_SCENES.flatMap(
  (s) => s.terms
);
export const TIMELINE_CHALLENGES: TimelineChallenge[] =
  rawTimelines as TimelineChallenge[];

export const SCENE_BY_ID: Record<string, SocialScene> = Object.fromEntries(
  SOCIAL_SCENES.map((s) => [s.id, s])
);

export const GEOGRAPHY_SCENES = SOCIAL_SCENES.filter(
  (s) => s.subject === "geography"
);
export const HISTORY_SCENES = SOCIAL_SCENES.filter(
  (s) => s.subject === "history"
);
