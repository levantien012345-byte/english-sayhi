/** English SayHi shows no pinyin line under usage sentences. Kept as a plain pass-through for the callers. */
export function usagePinyinEnabled(lessonId?: string) {
  void lessonId;
  return false;
}

export type PinyinPiece = { text: string; highlight: boolean; tight?: boolean };

export function usagePinyinPieces(sentence: string, focus = ""): PinyinPiece[] {
  void focus;
  return sentence ? [{ text: sentence, highlight: false }] : [];
}

export function usagePinyinText(sentence: string, focus = "") {
  return usagePinyinPieces(sentence, focus).map((piece) => piece.text).join("");
}
