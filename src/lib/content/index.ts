import { dailyTopics } from "./daily";
import { workTopics } from "./work";
import type { Topic } from "../types";

export { dailyTopics } from "./daily";
export { workTopics } from "./work";

export const allTopics: Topic[] = [...dailyTopics, ...workTopics];

export function getTopic(slug: string) {
  return allTopics.find((topic) => topic.slug === slug) ?? null;
}
