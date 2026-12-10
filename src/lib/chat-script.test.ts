import assert from "node:assert/strict";
import test from "node:test";
import { CHAT_TOPICS, GUESS_WORDS, MOMENT_POSTS, PARTNERS, customScript, guessHit, partnersFor, simulatedOnline, topicById } from "./chat-script";

test("chat topics are scripted rooms with lines and hints", () => {
  assert.ok(CHAT_TOPICS.length >= 12);
  const ids = new Set(CHAT_TOPICS.map((topic) => topic.id));
  assert.equal(ids.size, CHAT_TOPICS.length);
  for (const topic of CHAT_TOPICS) {
    assert.ok(topic.lines.length >= 4 && topic.lines.length <= 6, topic.id);
    assert.equal(topic.hints.length, 3, topic.id);
    for (const row of [topic, ...topic.lines, ...topic.hints]) {
      assert.ok(row.hanzi.length > 0 && row.vi.length > 0 && row.th.length > 0);
    }
  }
  assert.ok(topicById("du-lich")?.hanzi.includes("travel"));
  assert.ok(topicById("tien")?.vi.includes("Tiền"));
  assert.ok(topicById("giao-thong")?.hanzi.includes("public transport"));
  assert.ok(topicById("loc-dep")?.hanzi.includes("filter"));
});

test("guess words come from known vocabulary and can be matched from speech", () => {
  assert.ok(GUESS_WORDS.length >= 8);
  const hanzi = new Set(GUESS_WORDS.map((word) => word.hanzi));
  assert.equal(hanzi.size, GUESS_WORDS.length);
  for (const word of GUESS_WORDS) {
    assert.equal(word.options.length, 4);
    assert.ok(word.options.includes(word.hanzi));
    assert.equal(guessHit(`I think it is ${word.hanzi}.`, word), true);
    assert.equal(guessHit("", word), false);
  }
  assert.equal(guessHit("Coffee!", GUESS_WORDS[0]), true);
  assert.equal(guessHit("tea", GUESS_WORDS[0]), false);
  assert.equal(guessHit("thankyou", GUESS_WORDS[9]), true);
});

test("the simulated crowd stays between 400 and 500", () => {
  for (let step = 0; step < 40; step += 1) {
    const count = simulatedOnline(step * 6000);
    assert.ok(count >= 400 && count <= 500);
  }
  assert.notEqual(simulatedOnline(0), simulatedOnline(6 * 6000));
});

test("each room has three distinct simulated partners", () => {
  const seats = partnersFor(2);
  assert.equal(seats.length, 3);
  assert.equal(new Set(seats.map((seat) => seat.id)).size, 3);
  assert.ok(PARTNERS.length >= 4);
  assert.ok(MOMENT_POSTS.every((post) => PARTNERS.some((partner) => partner.id === post.partner)));
  const made = customScript("Cuối tuần");
  assert.equal(made.lines.length, 4);
  assert.equal(made.hints.length, 3);
});

test("no scripted chat text contains Chinese characters or pinyin lines", () => {
  const han = /[\u3400-\u9fff]/;
  const rows = [...CHAT_TOPICS.flatMap((t) => [t, ...t.lines, ...t.hints]), ...GUESS_WORDS.flatMap((w) => [w, w.clue]), ...MOMENT_POSTS];
  for (const row of rows) {
    assert.equal(han.test(row.hanzi), false, row.hanzi);
    assert.equal(row.pinyin, "");
  }
});
