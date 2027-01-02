import rawScenes from "./socialScenes.json";
import rawTimelines from "./timelineChallenges.json";
import { CIVICS_AND_WORLD_SCENES } from "./civicsAndWorldData";
import { SocialScene, SocialTerm, TimelineChallenge } from "@/types/social";

export const SOCIAL_BASE_PATH = "/syakai";

function withBasePath(path: string): string {
  if (!path) return path;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  if (path.startsWith(`${SOCIAL_BASE_PATH}/`)) return path;
  return `${SOCIAL_BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`;
}

const BASE_SCENES: SocialScene[] = (rawScenes as SocialScene[]).map(
  (scene) => ({
    ...scene,
    imagePath: withBasePath(scene.imagePath),
  })
);

const EXTRA_SCENES: SocialScene[] = CIVICS_AND_WORLD_SCENES.map((scene) => ({
  ...scene,
  imagePath: withBasePath(scene.imagePath),
}));

export const SOCIAL_SCENES: SocialScene[] = [...BASE_SCENES, ...EXTRA_SCENES];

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
export const JAPAN_GEO_SCENES = SOCIAL_SCENES.filter(
  (s) => s.subject === "geography" && s.subCategory !== "世界地理"
);
export const WORLD_GEO_SCENES = SOCIAL_SCENES.filter(
  (s) => s.subject === "geography" && s.subCategory === "世界地理"
);
export const HISTORY_SCENES = SOCIAL_SCENES.filter(
  (s) => s.subject === "history"
);
export const CIVICS_SCENES = SOCIAL_SCENES.filter(
  (s) => s.subject === "civics"
);
