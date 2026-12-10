import type { IntroGloss } from "./intro-lexicon";

const CHAR_ROWS: readonly [string, string, string, string][] = [];

function gloss(hanzi: string, pinyin: string, vi: string, th: string): IntroGloss {
  return { hanzi, pinyin, pos: "chữ", vi, th, inSentence: vi, usage: "", examples: [] };
}

const BY_CHAR = new Map(CHAR_ROWS.map(([hanzi, pinyin, vi, th]) => [hanzi, gloss(hanzi, pinyin, vi, th)]));

export function lookupChar(hanzi: string) {
  return BY_CHAR.get(hanzi) ?? null;
}

