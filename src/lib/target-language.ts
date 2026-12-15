import type { Locale } from "@/i18n";

/** The language this app teaches. Other apps built from this template change only these two lines. */
export const TARGET_LANGUAGE = "en";
export const TARGET_CODE = "EN";

const LEARNER_CODE: Record<Locale, string> = { vi: "VI", zh: "ZH", hi: "HI", id: "ID" };

/** Label of the translate button: [target]/[learner language], e.g. EN/VI, EN/ZH, EN/HI, EN/ID. */
export function translatePairLabel(locale: Locale) {
  return `${TARGET_CODE}/${LEARNER_CODE[locale] ?? locale.toUpperCase()}`;
}
