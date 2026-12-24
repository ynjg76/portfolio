export const descriptions = {
  "embodied-ai":
    "A robotic arm picks up an orange cup beside a book and places it on a coaster.",
  orbit:
    "Isometric roundabout with cars merging, circulating and following a marked exit route.",
  "monte-carlo-localization":
    "Orange particles converge as a six-wheel robot measures its distance from the arena walls. A green ring marks the estimated position.",
  "collision-prediction":
    "A turning car yields as a pedestrian enters the marked conflict zone on the crossing.",
};
export type SceneSlug = keyof typeof descriptions;
export function hasScene(slug: string): slug is SceneSlug {
  return Object.hasOwn(descriptions, slug);
}
