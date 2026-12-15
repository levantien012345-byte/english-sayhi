import data from "../data/v2-lessons.json";

/**
 * Lessons rebuilt with the SayHi v2 spec (talking MP4 clips, own cast, 8 lines, words from the dialogue).
 * Source: scripts/course-en/<id>.py with `V2 = True`; scripts/course-en/build.py writes src/data/v2-lessons.json.
 * English: `hanzi` holds the English text, `pinyin` holds IPA (empty for lines), `th` packs zh␞hi␞id.
 */
export type V2Character = { id: string; name: string; voice: string; pitch?: string; look: string };
export type V2Line = { speaker: string; hanzi: string; pinyin: string; vi: string; th: string; zh: string; hi: string; id: string };
export type V2Word = {
  hanzi: string;
  pinyin: string;
  pos: string;
  image: string;
  emoji: string;
  meaning: { vi: string; zh: string; hi: string; id: string };
  example: { hanzi: string; pinyin: string; vi: string; th: string; zh: string; hi: string; id: string };
};
export type V2Lesson = { id: string; version: number; title: string; characters: V2Character[]; lines: V2Line[]; words: V2Word[] };

export const V2_LESSONS: Record<string, V2Lesson> = data as Record<string, V2Lesson>;

export function v2Lesson(lessonId: string | null | undefined): V2Lesson | null {
  return (lessonId && V2_LESSONS[lessonId]) || null;
}

export function isV2Lesson(lessonId: string | null | undefined) {
  return Boolean(v2Lesson(lessonId));
}
