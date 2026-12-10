"use client";

/**
 * Remote course data for store builds (NEXT_PUBLIC_COURSE_ORIGIN, e.g. https://levantien012345-byte.github.io/english-sayhi).
 * The app ships Levels 1-3 compiled in. At launch it fetches <origin>/course/remote-v1.json, written on every website deploy
 * by scripts/remote-course/build.mjs, which holds the course index plus every clip id, gloss and Bài khóa pack the store build
 * (frozen in scripts/remote-course/baseline-v1.json) does not have. New topics and levels then appear without a new build.
 * The last good copy is kept in localStorage and applied before the first render, so it also works offline.
 * Web builds leave the origin empty and skip all of this (they are rebuilt with the data anyway).
 */
import { useSyncExternalStore } from "react";
import indexJson from "@/data/course-index.json";
import { SENTENCE_COUNTS, WORD_COUNTS } from "@/data/course-stats";
import { VOCAB_CLIP_LESSONS } from "./clip-id";
import { CLIP_FIRST_STILL } from "./clip-first";
import { CLIP_READY } from "./clip-ready";
import { COURSE_GLOSS } from "./course-gloss";
import { EN_GLOSS } from "./en-gloss";
import { SLOW_CLIP_IDS } from "./slow-clip-ids";
import { STUDIO_PACKS } from "./studio-pack";
import { VOCAB_CLIP_IDS } from "./vocab-clip-ids";

export const COURSE_ORIGIN = (process.env.NEXT_PUBLIC_COURSE_ORIGIN ?? "").replace(/\/$/, "");
const TAG = "v1";
const CACHE_KEY = `englishsayhi.remote-course.${TAG}`;

type Delta = {
  tag: string;
  built: string;
  index: { levels: unknown[] };
  wordCounts?: Record<number, number>;
  sentenceCounts?: Record<number, number>;
  sets?: Partial<Record<"clipReady" | "clipFirst" | "vocabIds" | "slowIds" | "vocabLessons", string[]>>;
  records?: Partial<Record<"enGloss" | "courseGloss" | "studio", Record<string, unknown>>>;
};

const index = indexJson as { levels: unknown[] };
const BUNDLED_LEVELS = new Set((index.levels as { level: number }[]).map((item) => item.level));
let applied = "";
let version = 0;
const listeners = new Set<() => void>();

function apply(delta: Delta) {
  if (!delta || delta.tag !== TAG || !Array.isArray(delta.index?.levels) || delta.built === applied) return false;
  index.levels.splice(0, index.levels.length, ...delta.index.levels);
  Object.assign(WORD_COUNTS, delta.wordCounts ?? {});
  Object.assign(SENTENCE_COUNTS, delta.sentenceCounts ?? {});
  const sets = { clipReady: CLIP_READY, clipFirst: CLIP_FIRST_STILL, vocabIds: VOCAB_CLIP_IDS, slowIds: SLOW_CLIP_IDS, vocabLessons: VOCAB_CLIP_LESSONS };
  for (const [name, set] of Object.entries(sets)) for (const item of delta.sets?.[name as keyof typeof sets] ?? []) set.add(item);
  Object.assign(EN_GLOSS, delta.records?.enGloss ?? {});
  Object.assign(COURSE_GLOSS, delta.records?.courseGloss ?? {});
  Object.assign(STUDIO_PACKS, delta.records?.studio ?? {});
  applied = delta.built;
  version += 1;
  return true;
}

/** Level JSON: the website copy first (store builds), then the copy inside the app. */
export function remoteLevelUrl(level: number) {
  return COURSE_ORIGIN ? `${COURSE_ORIGIN}/course/level-${level}.json` : "";
}

export function isBundledLevel(level: number) {
  return BUNDLED_LEVELS.has(level);
}

// Cached copy first, synchronously, so the first render already shows the levels seen last time.
if (COURSE_ORIGIN && typeof window !== "undefined") {
  try {
    const cached = window.localStorage.getItem(CACHE_KEY);
    if (cached) apply(JSON.parse(cached) as Delta);
  } catch {
    /* ignore a bad cache */
  }
}

let started = false;
/** Call once after mount. Fetches the newest course data and re-renders subscribers when it changed. */
export function startRemoteCourse() {
  if (!COURSE_ORIGIN || started || typeof window === "undefined") return;
  started = true;
  void fetch(`${COURSE_ORIGIN}/course/remote-${TAG}.json`, { cache: "no-cache" })
    .then((response) => (response.ok ? response.text() : Promise.reject(new Error(String(response.status)))))
    .then((body) => {
      const delta = JSON.parse(body) as Delta;
      if (!apply(delta)) return;
      try {
        window.localStorage.setItem(CACHE_KEY, body);
      } catch {
        /* storage full: still applied for this session */
      }
      listeners.forEach((listener) => listener());
    })
    .catch(() => undefined);
}

export function subscribeCourse(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function courseVersion() {
  return version;
}

/** Re-render when newer course data arrived (new topics/levels on the map). */
export function useCourseVersion() {
  return useSyncExternalStore(subscribeCourse, courseVersion, () => 0);
}
