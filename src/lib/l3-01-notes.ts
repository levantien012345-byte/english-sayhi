/** Word note shape. English SayHi takes its notes from EN_GLOSS, so the table is empty. */

export type WordNote = {
  usage: string;
  usageTh: string;
  examples: { hanzi: string; pinyin: string; vi: string; th: string }[];
};

export const L3_01_NOTES: Record<string, WordNote> = {};
