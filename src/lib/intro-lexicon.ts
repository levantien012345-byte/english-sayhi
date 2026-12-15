import { lookupChar } from "./char-dict";
import { COURSE_GLOSS } from "./course-gloss";
import { V2_LESSONS } from "./v2-lessons";
import { EN_GLOSS } from "./en-gloss";

export type IntroGloss = {
  hanzi: string;
  pinyin: string;
  pos: string;
  vi: string;
  th: string;
  inSentence: string;
  usage: string;
  examples: { hanzi: string; pinyin: string; vi: string; th?: string }[];
  /** English: grammar note in zh␞hi␞id (usage holds the Vietnamese note). */
  usageTh?: string;
  /** English: base form, e.g. "eat" for "eats". */
  lemma?: string;
  /** English: the sentence this word was tapped in (opens the word-by-word analysis). */
  sentence?: string;
};

export const INTRO_LEXICON: IntroGloss[] = [];

const BY_HANZI = new Map(INTRO_LEXICON.map((item) => [item.hanzi, item]));

function fromCourse(hanzi: string): IntroGloss | null {
  const row = COURSE_GLOSS[hanzi];
  if (!row) return null;
  return { hanzi, pinyin: row[0], pos: "từ", vi: row[1], th: row[2], inSentence: row[1], usage: "", examples: [] };
}

/** v2 lesson words carry their own part of speech and example (src/data/v2-lessons.json). English words use the English dictionary first. */
const V2_GLOSS = new Map<string, IntroGloss>();
for (const lesson of Object.values(V2_LESSONS)) {
  for (const word of lesson.words) {
    V2_GLOSS.set(word.hanzi, {
      hanzi: word.hanzi,
      pinyin: word.pinyin,
      pos: word.pos,
      vi: word.meaning.vi,
      th: [word.meaning.zh, word.meaning.hi, word.meaning.id].join("\u241e"),
      inSentence: word.meaning.vi,
      usage: "",
      examples: [{ hanzi: word.example.hanzi, pinyin: word.example.pinyin, vi: word.example.vi, th: word.example.th }],
    });
  }
}

const KEYS = [...new Set([...BY_HANZI.keys(), ...V2_GLOSS.keys(), ...Object.keys(COURSE_GLOSS)])].sort((a, b) => b.length - a.length);

export function lookupIntro(hanzi: string) {
  return BY_HANZI.get(hanzi) ?? null;
}

const LATIN = /[A-Za-z]/;
// Latin letters incl. accents (café, Tuấn), joined by - or an apostrophe (T-shirt, don't). Keep in sync with TOKEN in scripts/course-en/build-en-gloss.py.
const EN_TOKEN = /[A-Za-z\u00C0-\u024F\u1E00-\u1EFF]+(?:[-'’][A-Za-z\u00C0-\u024F\u1E00-\u1EFF]+)*/g;

/** English word -> gloss (IPA, part of speech, meaning, grammar note). */
export function lookupEnglish(word: string): IntroGloss | null {
  const plain = word.replace(/’/g, "'");
  const key = plain.toLowerCase();
  const row = (plain !== key ? EN_GLOSS[plain] : undefined) ?? EN_GLOSS[key];
  if (!row) return null;
  const [lemma, ipa, pos, vi, th, noteVi, noteTh] = row;
  return { hanzi: word, pinyin: ipa, pos, vi, th, inSentence: vi, usage: noteVi, usageTh: noteTh, examples: [], lemma };
}

/** Lesson word first, then the per-character dictionary. */
export function lookupGloss(hanzi: string) {
  if (LATIN.test(hanzi)) return lookupEnglish(hanzi.trim()) ?? V2_GLOSS.get(hanzi.trim().toLowerCase()) ?? null;
  return lookupIntro(hanzi) ?? V2_GLOSS.get(hanzi) ?? fromCourse(hanzi) ?? lookupChar(hanzi);
}

/** English sentence -> words and the text between them; each word carries its gloss and the sentence. */
export function segmentEnglish(sentence: string) {
  const parts: { text: string; gloss: IntroGloss | null }[] = [];
  let last = 0;
  for (const match of sentence.matchAll(EN_TOKEN)) {
    const at = match.index ?? 0;
    if (at > last) parts.push({ text: sentence.slice(last, at), gloss: null });
    const gloss = lookupEnglish(match[0]);
    parts.push({ text: match[0], gloss: gloss ? { ...gloss, sentence } : null });
    last = at + match[0].length;
  }
  if (last < sentence.length) parts.push({ text: sentence.slice(last), gloss: null });
  return parts;
}

/** The Phân tích page. Null when the query is empty or the word is unknown. */
export function resolveAnalysis(hanzi: string | null | undefined) {
  const word = hanzi?.trim();
  if (!word) return null;
  return lookupGloss(word);
}

export function segmentIntro(sentence: string) {
  return segmentWithExtra(sentence, []);
}

/** Lesson words are tried first when they are at least as long as the dictionary hit. */
export function segmentWithExtra(sentence: string, extra: string[]) {
  if (LATIN.test(sentence)) return segmentEnglish(sentence);
  const extras = [...new Set(extra.filter((word) => word.length > 0))].sort((a, b) => b.length - a.length);
  const parts: { text: string; gloss: IntroGloss | null }[] = [];
  let index = 0;
  while (index < sentence.length) {
    const extraHit = extras.find((key) => sentence.startsWith(key, index));
    const dictHit = KEYS.find((key) => sentence.startsWith(key, index));
    const hit = extraHit && (!dictHit || extraHit.length >= dictHit.length) ? extraHit : dictHit;
    if (hit) {
      parts.push({ text: hit, gloss: lookupGloss(hit) });
      index += hit.length;
      continue;
    }
    const char = sentence[index] ?? "";
    parts.push({ text: char, gloss: lookupChar(char) });
    index += 1;
  }
  return parts;
}

const POS_TH: Record<string, string> = {
  "danh từ": "名词␞संज्ञा␞kata benda",
  "động từ": "动词␞क्रिया␞kata kerja",
  "tính từ": "形容词␞विशेषण␞kata sifat",
  "trạng từ": "副词␞क्रियाविशेषण␞kata keterangan",
  "giới từ": "介词␞संबंधसूचक अव्यय␞kata depan",
  "liên từ": "连词␞समुच्चयबोधक␞kata hubung",
  "đại từ": "代词␞सर्वनाम␞kata ganti",
  "từ hạn định": "限定词␞निर्धारक␞kata penentu",
  "số từ": "数词␞संख्यावाचक␞kata bilangan",
  "thán từ": "感叹词␞विस्मयादिबोधक␞kata seru",
  "trợ động từ": "助动词␞सहायक क्रिया␞kata kerja bantu",
  "động từ khuyết thiếu": "情态动词␞रूपात्मक क्रिया␞kata kerja modal",
  "tên riêng": "专有名词␞व्यक्तिवाचक नाम␞nama diri",
  "viết tắt": "缩写␞संक्षिप्त रूप␞bentuk singkat",
  "cụm từ": "短语␞वाक्यांश␞frasa",
};

/** Part of speech (stored in Vietnamese) as a 4-language gloss. */
export function posGloss(pos: string) {
  const key = pos.trim().toLowerCase();
  return { vi: pos, th: POS_TH[key] ?? POS_TH[key.split(/[,(/]/)[0].trim()] ?? pos };
}
