import assert from "node:assert/strict";
import test from "node:test";
import { scoreReading, splitPinyin } from "./pinyin-score";
import { segmentIntro } from "./intro-lexicon";

const SENTENCES = ["妈，早饭好了。", "妈在楼下等我。", "妈不吃太麻的菜。", "妈说手麻，休息一下。", "妈带小孩去看马。", "这匹马的腿麻了。", "妈很少骂我。", "他骂了那匹马。", "汉语有四个声调。", "第一声高而平。", "写汉字要看笔画。"];

test("splits toned compounds into one syllable per character", () => {
  assert.deepEqual(splitPinyin("zǎofàn").map((item) => `${item.bare}${item.tone}`), ["zao3", "fan4"]);
  assert.deepEqual(splitPinyin("yíxià").map((item) => `${item.bare}${item.tone}`), ["yi2", "xia4"]);
  assert.deepEqual(splitPinyin("mā"), [{ bare: "ma", tone: 1 }]);
});

test("an exact reading scores 100 and does not change when repeated", () => {
  const first = scoreReading("妈，早饭好了。", ["妈早饭好了"]);
  const second = scoreReading("妈，早饭好了。", ["妈早饭好了"]);
  assert.equal(first.score, 100);
  assert.deepEqual(second, first);
  assert.ok(first.marks.every((mark) => mark === "good"));
});

