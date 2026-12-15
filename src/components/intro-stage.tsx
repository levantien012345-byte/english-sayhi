"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Mic, Pause, Play, ScanText, Volume2 } from "lucide-react";
import { useLocale, useText } from "@/i18n/locale";
import { createStoryPause, videoTimeFor } from "@/lib/story-pause";
import { onSheet } from "@/lib/sheet-bus";
import { translatePairLabel } from "@/lib/target-language";
import { isV2Lesson, v2Lesson } from "@/lib/v2-lessons";
import { openSentenceSheet } from "./sheets";
import { lookupGloss, lookupIntro, segmentIntro } from "@/lib/intro-lexicon";
import { splitPinyin } from "@/lib/pinyin-score";
import type { CourseWord } from "@/lib/level-store";
import { addPractice, removePractice } from "@/lib/intro-practice";
import { CLIP_READY } from "@/lib/clip-ready";
import { clipOrigin } from "@/lib/clip-id";
import { isMotionUrl, loadClipPack } from "@/lib/clip-pack";
import { firstStillUrl } from "@/lib/clip-first";
import { studioPack } from "@/lib/studio-pack";
import { playCue, primeAudio, speakLine, stopSpeaking, takeLessonAudio, unlockLessonAudio } from "@/lib/speech";
import { scoreLevel1Reading } from "@/lib/l1-mic";
import { bindMicWarmup, scoreV2Enabled } from "@/lib/mic-v2";
import { HeardLine } from "./heard-line";
import { initialClip, playVocabModel, playWordAudio, preloadPicture, preloadVocabClips, resolveClip, waitForPictures, speakClip } from "@/lib/vocab-clip";
import { dictPress, dictTone, DictInline, PointHint, SoundToggle, Twemoji, usePointHint } from "./lesson-flow";
import { fillLines } from "@/lib/fill-line";
import { ScoreHud, ScoreSummary, useLessonScore } from "./lesson-score";
import { ScreenHeader, useLearning } from "./providers";

type Speaker = string;

type DialogueLine = {
  speaker: Speaker;
  hanzi: string;
  pinyin: string;
  vi: string;
  th: string;
};

const DIALOGUE: DialogueLine[] = [
  { speaker: "child", hanzi: "Mom, breakfast is ready.", pinyin: "", vi: "Mẹ ơi, bữa sáng xong rồi.", th: "妈妈，早饭好了。␞माँ, नाश्ता तैयार है।␞Bu, sarapan sudah siap." },
  { speaker: "mom", hanzi: "Thank you. I'm coming.", pinyin: "", vi: "Cảm ơn con. Mẹ tới đây.", th: "谢谢。我来了。␞धन्यवाद। मैं आ रही हूँ।␞Terima kasih. Ibu datang." },
  { speaker: "child", hanzi: "Do you want some tea?", pinyin: "", vi: "Mẹ uống trà không?", th: "你想喝茶吗？␞क्या आप चाय लेंगी?␞Ibu mau teh?" },
  { speaker: "mom", hanzi: "Yes, please.", pinyin: "", vi: "Có, cảm ơn con.", th: "好的，谢谢。␞हाँ, कृपया।␞Ya, tolong." },
];

const SELF_LINES: DialogueLine[] = [
  { speaker: "Lan", hanzi: "Hello! My name is Lan.", pinyin: "", vi: "Xin chào! Tôi tên là Lan.", th: "你好！我叫兰。␞नमस्ते! मेरा नाम लान है।␞Halo! Nama saya Lan." },
  { speaker: "An", hanzi: "What is your name?", pinyin: "", vi: "Bạn tên là gì?", th: "你叫什么名字？␞आपका नाम क्या है?␞Siapa namamu?" },
  { speaker: "Lan", hanzi: "My name is Lan. And you?", pinyin: "", vi: "Tôi tên là Lan. Còn bạn?", th: "我叫兰。你呢？␞मेरा नाम लान है। और आपका?␞Nama saya Lan. Kalau kamu?" },
  { speaker: "An", hanzi: "I am An. Nice to meet you.", pinyin: "", vi: "Tôi là An. Rất vui được làm quen.", th: "我是安。很高兴认识你。␞मैं अन हूँ। आपसे मिलकर खुशी हुई।␞Saya An. Senang bertemu denganmu." },
];

function scriptFor(lessonId: string): DialogueLine[] {
  const v2 = v2Lesson(lessonId);
  if (v2) return v2.lines.map(({ speaker, hanzi, pinyin, vi, th }) => ({ speaker, hanzi, pinyin, vi, th }));
  return studioPack(lessonId)?.lines ?? DIALOGUE;
}

function speakerLabel(speaker: string) {
  if (speaker === "mom") return "Mom";
  if (speaker === "child") return "Kid";
  return speaker;
}

const RATES = [0.75, 1, 1.25];

// Bài khóa art for every lesson: public/bai-khoa/<lessonId>/line-01.mp4 … line-08.mp4
// (muted looping H.264, 480x270, ~65 KB; made by scripts/course-en/compact-baikhoa.py) and line-01-still.webp … (first frame).
// On enter, fetch every file into a blob URL and decode it. Idle shows the still.
// Playback remounts <img src={blob}> so the loop restarts at frame 1 without a
// cache-busting query. l1-00 keeps its files at public/bai-khoa/.
function recordedReading(lessonId: string) {
  return lessonId.startsWith("l1-") || lessonId.startsWith("l2-") || lessonId.startsWith("l3-") || lessonId.startsWith("l4-");
}

function clipDir(lessonId: string) {
  const path = lessonId === "l1-00" ? "/bai-khoa" : `/bai-khoa/${lessonId}`;
  return `${clipOrigin(lessonId)}${path}`;
}

function clipFile(lessonId: string, index: number) {
  return `${clipDir(lessonId)}/line-${String(index + 1).padStart(2, "0")}`;
}

function clipStill(lessonId: string, index: number) {
  return `${clipFile(lessonId, index)}-still.webp`;
}

function clipMotion(lessonId: string, index: number) {
  return `${clipFile(lessonId, index)}.mp4`;
}

/** English: reveal word by word. */
function hanCount(value: string) {
  return value.split(/\s+/).filter(Boolean).length;
}

function revealClock(value: string, rate: number, onReveal: (count: number) => void, offsetMs = 0) {
  const total = hanCount(value);
  const per = Math.max(170, Math.round(280 / rate));
  let revealed = 0;
  const started = performance.now() - offsetMs;
  let frameId = 0;
  const frame = (now: number) => {
    const count = Math.min(total, Math.floor((now - started) / per));
    if (count !== revealed) {
      revealed = count;
      onReveal(count);
    }
    if (revealed < total) frameId = requestAnimationFrame(frame);
  };
  frameId = requestAnimationFrame(frame);
  const cap = window.setTimeout(() => onReveal(total), Math.max(0, per * total + 900 - offsetMs));
  const stop = () => {
    cancelAnimationFrame(frameId);
    window.clearTimeout(cap);
  };
  /** Milliseconds of karaoke already shown, so a held line can continue from the same word. */
  stop.elapsed = () => performance.now() - started;
  return stop;
}

function toneOf(hanzi: string) {
  const entry = lookupIntro(hanzi);
  if (!entry) return 0;
  return splitPinyin(entry.pinyin)[0]?.tone ?? 0;
}

const TONE_COLOR: Record<number, string> = {
  1: "#E23D2B",
  2: "#C98412",
  3: "#0F8F72",
  4: "#7C5CBF",
};

export function IntroDialogue({ onDone, lessonId = "l1-00" }: { onDone: () => void; lessonId?: string }) {
  const text = useText();
  const { progress } = useLearning();
  const script = scriptFor(lessonId);
  const speakers = [...new Set(script.map((item) => item.speaker))];
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [showPinyin, setShowPinyin] = useState(false);
  const [showVi, setShowVi] = useState(true);
  const [rateIndex, setRateIndex] = useState(1);
  const [role, setRole] = useState<Speaker | null>(null);
  const [listening, setListening] = useState(false);
  const [tries, setTries] = useState(0);
  const [score, setScore] = useState<number | null>(null);
  const [praise, setPraise] = useState("");
  const [heardLine, setHeardLine] = useState<{ transcript: string; marks: Array<"good" | "bad"> } | null>(null);
  const points = useLessonScore();
  const pointHint = usePointHint();
  const [highlight, setHighlight] = useState(0);
  const [talking, setTalking] = useState<Speaker | null>(null);
  const stop = useRef<(() => void) | null>(null);
  const [clipRun, setClipRun] = useState<number | null>(null);
  const [cueing, setCueing] = useState(false);
  const clipToken = useRef(0);
  const stickyRef = useRef<HTMLDivElement>(null);
  const token = useRef(0);
  const pausedRef = useRef(false);
  const locale = useLocale();
  const v2 = isV2Lesson(lessonId);
  // v2 section 1: where the story is, so a sheet can freeze it and continue from the same spot.
  const phaseRef = useRef<"idle" | "cue" | "line" | "gap">("idle");
  const holdRef = useRef(false);
  const [holding, setHolding] = useState(false);
  const lineCtl = useRef<{ hold: () => void; release: () => void } | null>(null);
  const pendingNext = useRef<number | null>(null);
  useEffect(() => bindMicWarmup(lessonId), [lessonId]);
  const roleRef = useRef<Speaker | null>(null);
  const rateRef = useRef(RATES[1]);
  const mutedRef = useRef(progress.muted);
  useEffect(() => {
    mutedRef.current = progress.muted;
  }, [progress.muted]);
  const [art, setArt] = useState<Map<string, string> | null>(null);
  useEffect(() => {
    // v2 lessons stream their MP4 clips line by line (VideoScene); no lesson bundle.
    if (!CLIP_READY.has(lessonId) || isV2Lesson(lessonId)) return;
    let live = true;
    loadClipPack(clipDir(lessonId)).then((map) => { if (live) setArt(map); });
    return () => { live = false; };
  }, [lessonId]);
  const line = script[index];
  const mine = role != null && line.speaker === role && !paused;

  function stopAudio() {
    phaseRef.current = "idle";
    lineCtl.current = null;
    pendingNext.current = null;
    stop.current?.();
    stop.current = null;
    stopSpeaking();
    setClipRun(null);
    setTalking(null);
    setHighlight(0);
  }

  function playLine(next: number, advance: boolean, fromTap = false) {
    if (next !== index && scoreV2Enabled(lessonId)) {
      const current = script[index];
      if (current && roleRef.current && current.speaker === roleRef.current) points.leaveUnscored(`role:${lessonId}:${index}`);
    }
    const run = ++token.current;
    const spoken = script[next];
    pendingNext.current = null;
    lineCtl.current = null;
    if (!spoken) {
      stopAudio();
      onDone();
      return;
    }
    setIndex(next);
    setHighlight(0);
    setTries(0);
    setScore(null);
    setPraise("");
    stop.current?.();
    stop.current = null;
    stopSpeaking();
    phaseRef.current = "idle";
    if (roleRef.current && spoken.speaker === roleRef.current && advance) {
      setCueing(false);
      setClipRun(null);
      setTalking(null);
      return;
    }
    if (pausedRef.current && advance) {
      setCueing(false);
      setClipRun(null);
      setTalking(null);
      return;
    }
    const finish = () => {
      if (token.current !== run) return;
      lineCtl.current = null;
      setCueing(false);
      setClipRun(null);
      setHighlight(0);
      setTalking(null);
      if (!advance || pausedRef.current || next + 1 >= script.length) {
        phaseRef.current = "idle";
        return;
      }
      phaseRef.current = "gap";
      window.setTimeout(() => {
        if (token.current !== run || pausedRef.current) return;
        // A sheet is open: the next line starts when the last sheet closes.
        if (holdRef.current) {
          pendingNext.current = next + 1;
          return;
        }
        playLine(next + 1, true);
      }, LINE_GAP_MS);
    };
    if (!recordedReading(lessonId) || mutedRef.current) {
      setCueing(false);
      clipToken.current += 1;
      setClipRun(CLIP_READY.has(lessonId) ? clipToken.current : null);
      setTalking(spoken.speaker);
      phaseRef.current = "line";
      stop.current = speakLine(spoken.hanzi, {
        muted: mutedRef.current,
        notice: !advance,
        rate: rateRef.current,
        onReveal: setHighlight,
        onEnd: finish,
      });
      // Device speech cannot pause reliably on iPhone: a held line is said again from its start.
      lineCtl.current = {
        hold: () => {
          stop.current?.();
          stop.current = null;
        },
        release: () => {
          if (token.current === run) playLine(next, advance);
        },
      };
      return;
    }
    // Unlock inside the tap, then hold the real play() until the picture is ready.
    if (fromTap) unlockLessonAudio();
    preloadVocabClips([spoken.hanzi, script[next + 1]?.hanzi ?? ""].filter(Boolean));
    // v2: stills of this line and the next only; the MP4 of this line and the next load in VideoScene.
    if (v2) for (const ahead of [next, next + 1]) if (ahead < script.length) void preloadPicture(clipStill(lessonId, ahead));
    phaseRef.current = "cue";
    setCueing(true);
    setClipRun(null);
    setTalking(null);
    const still = CLIP_READY.has(lessonId) ? clipStill(lessonId, next) : "";
    const motion = CLIP_READY.has(lessonId) ? clipMotion(lessonId, next) : "";
    let clock: ReturnType<typeof revealClock> | null = null;
    let inner: (() => void) | null = null;
    let started = false;
    let speechMode = false;
    let heldAt = 0;
    let restart = false;
    // Held while the pictures load: start this line again on release.
    lineCtl.current = {
      hold: () => {
        stop.current?.();
        stop.current = null;
      },
      release: () => {
        if (token.current === run) playLine(next, advance);
      },
    };
    const begin = () => {
      if (started || token.current !== run) return;
      started = true;
      phaseRef.current = "line";
      setCueing(false);
      clipToken.current += 1;
      setClipRun(CLIP_READY.has(lessonId) ? clipToken.current : null);
      setTalking(spoken.speaker);
      clock = revealClock(spoken.hanzi, rateRef.current, setHighlight);
      inner = playVocabModel(spoken.hanzi, {
        rate: rateRef.current * 0.86,
        onEnd: () => {
          clock?.();
          finish();
        },
        onBlocked: () => {
          clock?.();
          clock = null;
          if (token.current !== run) return;
          speechMode = true;
          inner = speakLine(spoken.hanzi, { rate: rateRef.current, onReveal: setHighlight, onEnd: finish });
        },
      });
      lineCtl.current = {
        hold: () => {
          const audio = takeLessonAudio();
          if (!speechMode && audio && !audio.paused && !audio.ended) {
            // Recorded line: freeze the audio element where it is; video and karaoke follow it on release.
            audio.pause();
            heldAt = clock?.elapsed() ?? 0;
            restart = false;
          } else {
            restart = true;
            inner?.();
            inner = null;
          }
          clock?.();
          clock = null;
        },
        release: () => {
          if (token.current !== run) return;
          if (restart) {
            playLine(next, advance);
            return;
          }
          clock = revealClock(spoken.hanzi, rateRef.current, setHighlight, heldAt);
          const audio = takeLessonAudio();
          const pending = audio?.play();
          if (pending) pending.catch(() => {
            clock?.();
            if (token.current === run) playLine(next, advance);
          });
        },
      };
    };
    // Pictures come from the lesson's media bundle (one file per lesson); fall back to the plain URLs.
    let cancelInner: (() => void) | null = null;
    let cancelled = false;
    const cancelPictures = () => {
      cancelled = true;
      cancelInner?.();
    };
    if (v2) {
      cancelInner = waitForPictures([still], 3000, begin);
    } else if (CLIP_READY.has(lessonId)) {
      loadClipPack(clipDir(lessonId)).then((map) => {
        if (cancelled) return;
        setArt(map);
        cancelInner = waitForPictures([map.get(still) ?? still, map.get(motion) ?? motion], 3000, begin);
      });
    } else {
      cancelInner = waitForPictures([still, motion], 3000, begin);
    }
    stop.current = () => {
      cancelPictures();
      clock?.();
      inner?.();
      setCueing(false);
    };
  }

  // v2 section 1: the tapped word speaks on its own player; the word sheet that opens pauses the story
  // (and it continues from the same spot when the sheet closes), so the story position never moves.
  function playTappedWord(hanzi: string) {
    if (!recordedReading(lessonId) || mutedRef.current) return;
    playWordAudio(hanzi);
  }

  function holdStory() {
    holdRef.current = true;
    setHolding(true);
    lineCtl.current?.hold();
  }

  function releaseStory() {
    holdRef.current = false;
    setHolding(false);
    const waiting = pendingNext.current;
    pendingNext.current = null;
    if (waiting != null) {
      playLine(waiting, true);
      return;
    }
    lineCtl.current?.release();
  }

  function abandonStory() {
    holdRef.current = false;
    setHolding(false);
    pausedRef.current = true;
    setPaused(true);
    stopAudio();
  }

  const storyApi = useRef({ hold: holdStory, release: releaseStory, abandon: abandonStory });
  useLayoutEffect(() => {
    storyApi.current = { hold: holdStory, release: releaseStory, abandon: abandonStory };
  });
  const [storyPause] = useState(() => createStoryPause({
    isPlaying: () => !pausedRef.current && phaseRef.current !== "idle",
    hold: () => storyApi.current.hold(),
    release: () => storyApi.current.release(),
    abandon: () => storyApi.current.abandon(),
  }));
  useEffect(() => {
    const off = onSheet((open) => (open ? storyPause.sheetOpened() : storyPause.sheetClosed()));
    const onHidden = () => {
      if (document.visibilityState === "hidden") storyPause.backgrounded();
    };
    const onPageHide = () => storyPause.backgrounded();
    document.addEventListener("visibilitychange", onHidden);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      off();
      document.removeEventListener("visibilitychange", onHidden);
      window.removeEventListener("pagehide", onPageHide);
      storyPause.reset();
    };
  }, [storyPause]);


  function playAt(next: number, fromTap = false) {
    playLine(next, true, fromTap);
  }

  const [lessonSeen, setLessonSeen] = useState(lessonId);
  if (lessonSeen !== lessonId) {
    setLessonSeen(lessonId);
    setPaused(false);
  }
  useEffect(() => {
    pausedRef.current = false;
    playAt(0);
    return () => {
      stop.current?.();
      stopSpeaking();
    };
    // The first line tries to start on entry. A tap on play retries inside the gesture.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId]);

  useEffect(() => {
    if (paused && talking == null) return;
    const lineNode = document.getElementById(`dialogue-${index}`);
    const sticky = stickyRef.current;
    if (!lineNode || !sticky) return;
    const top = sticky.getBoundingClientRect().bottom + 8;
    const y = lineNode.getBoundingClientRect().top + window.scrollY - top;
    window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
  }, [index, paused, talking]);

  function resume() {
    primeAudio();
    storyPause.userPaused();
    holdRef.current = false;
    setHolding(false);
    pausedRef.current = false;
    setPaused(false);
    playAt(index, true);
  }

  function pause() {
    storyPause.userPaused();
    holdRef.current = false;
    setHolding(false);
    pausedRef.current = true;
    setPaused(true);
    stopAudio();
  }

  async function gradeRole() {
    if (listening || !mine) return;
    primeAudio();
    stopAudio();
    setListening(true);
    try {
      const heard = await scoreLevel1Reading(line.hanzi, lessonId);
      if (!heard.ok) {
        setHeardLine(null);
        setPraise(heard.reason === "denied" ? "Bật micro trong Cài đặt rồi thử lại." : "Chưa nghe rõ. Bạn nói lại nhé.");
        return;
      }
      const nextTries = tries + 1;
      const roleItem = { id: `role:${lessonId}:${index}`, hanzi: line.hanzi, pinyin: line.pinyin, vi: line.vi };
      if (heard.score >= 40) removePractice(roleItem.id);
      else if (nextTries >= 3 && addPractice(roleItem)) pointHint.flash();
      setTries(nextTries);
      setScore(heard.score);
      setHeardLine(heard.transcript ? { transcript: heard.transcript, marks: heard.marks } : null);
      points.markSpoken(`role:${lessonId}:${index}`);
      setPraise(heard.approximate ? "Điểm ước lượng: {score}" : heard.score >= 90 ? "Tuyệt quá!" : heard.score >= 70 ? "Tốt lắm!" : heard.score >= 40 ? "Đạt rồi, cố thêm chút nhé" : "Gần được rồi");
      points.awardReading(heard.score);
      playCue(heard.score >= 90 ? "jingle" : heard.score >= 40 ? "ting" : "soft", progress.muted);
      if ((heard.score >= 40 || nextTries >= 3) && index + 1 < script.length) {
        const run = token.current;
        window.setTimeout(() => {
          if (token.current === run) playAt(index + 1);
        }, 700);
      }
    } finally {
      setListening(false);
    }
  }

  return (
    <div className="min-h-dvh bg-[#fff6ea] pb-28">
      <div ref={stickyRef} className="sticky top-0 z-30 bg-[#fff6ea] pb-2">
      <ScreenHeader title={text("Video bài học")} back={`/bai/hoc/?id=${lessonId}`} sticky={false} />
      <div className="flex flex-wrap items-center justify-end gap-2 px-3">
        <button type="button" aria-label={paused ? text("Học tiếp") : text("Tạm dừng")} className="grid h-10 w-10 place-items-center rounded-full bg-white" onClick={() => (paused ? resume() : pause())}>{paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}</button>
        <button type="button" aria-pressed={showVi} aria-label={showVi ? text("Ẩn nghĩa") : text("Hiện nghĩa")} className={`grid h-10 min-w-10 place-items-center rounded-full px-2 text-xs font-extrabold ${showVi ? "bg-ink text-white" : "bg-white"}`} onClick={() => setShowVi((value) => !value)}>{translatePairLabel(locale)}</button>
        <button type="button" aria-label={text("Tốc độ")} className="grid h-10 min-w-10 place-items-center rounded-full bg-white px-2 text-xs font-extrabold" onClick={() => {
          const next = (rateIndex + 1) % RATES.length;
          setRateIndex(next);
          rateRef.current = RATES[next];
          if (!pausedRef.current) playAt(index, true);
        }}>{RATES[rateIndex]}x</button>
        <button type="button" aria-pressed={role != null} aria-label={text("Đóng vai")} className={`h-10 rounded-full px-3 text-xs font-extrabold ${role ? "bg-cinnabar text-white" : "bg-white"}`} onClick={() => {
          const next = role == null ? speakers[0] : role === speakers[0] ? speakers[1] ?? null : null;
          roleRef.current = next;
          setRole(next);
          if (!pausedRef.current) playAt(index, true);
        }}>{role == null ? text("Đóng vai") : speakerLabel(role)}</button>
        <SoundToggle />
      </div>
      {v2 ? (
        <VideoScene
          still={clipStill(lessonId, index)}
          motion={clipMotion(lessonId, index)}
          nextMotion={index + 1 < script.length ? clipMotion(lessonId, index + 1) : ""}
          run={clipRun}
          holding={holding}
        />
      ) : (
      <Scene still={CLIP_READY.has(lessonId) ? artUrl(art, clipStill(lessonId, index)) || (index === 0 ? firstStillUrl(lessonId) : "") : ""} motion={CLIP_READY.has(lessonId) ? artUrl(art, clipMotion(lessonId, index)) : ""} run={clipRun} cueing={cueing} waiting={Boolean(firstStillUrl(lessonId)) && cueing} />
      )}
      </div>
      <div className="space-y-2 px-4 pt-3">
        {script.map((item, itemIndex) => {
          const current = itemIndex === index && (!paused || talking != null);
          return (
            <article id={`dialogue-${itemIndex}`} key={item.hanzi} className={`rounded-2xl px-3 py-2 ${current ? "bg-white shadow-sm ring-2 ring-[#f5a623]" : ""}`}>
              <div className="flex items-center justify-between">
                <p className="text-xs font-extrabold text-[#c98412]">{speakerLabel(item.speaker)}</p>
                <span className="flex items-center gap-1.5">
                <button type="button" aria-label={text("Phân tích câu")} data-analyze-line={itemIndex} className="grid h-7 w-7 place-items-center rounded-full bg-[#fff1e4]" onClick={() => openSentenceSheet({ hanzi: item.hanzi, pinyin: item.pinyin, vi: item.vi, th: item.th })}>
                  <ScanText className="h-3.5 w-3.5" />
                </button>
                <button type="button" aria-label={text("Nghe")} className="grid h-7 w-7 place-items-center rounded-full bg-[#fff1e4]" onClick={() => { primeAudio(); pausedRef.current = true; setPaused(true); playLine(itemIndex, false, true); }}>
                  <Volume2 className="h-3.5 w-3.5" />
                </button>
                </span>
              </div>
              <LineHanzi text={item.hanzi} active={itemIndex === index ? highlight : 0} onWord={recordedReading(lessonId) ? playTappedWord : undefined} />
              {current && heardLine ? <HeardLine transcript={heardLine.transcript} marks={heardLine.marks} /> : null}
              {showPinyin ? <p className="text-sm font-bold text-jade">{item.pinyin}</p> : null}
              {showVi ? <p className="text-sm text-soft">{text({ vi: item.vi, th: item.th })}</p> : null}
              {current && mine ? (
                <div className="mt-2 text-center">
                  <p className="text-sm font-extrabold text-cinnabar">{text("Đến lượt bạn")}</p>
                  <button type="button" aria-label={text("Mic")} disabled={listening} className={`mx-auto mt-2 grid h-14 w-14 place-items-center rounded-full text-white ${listening ? "animate-pulse bg-cinnabar" : "bg-jade"}`} onClick={() => void gradeRole()}>
                    <Mic className="h-7 w-7" />
                  </button>
                  <button type="button" className="mt-3 h-11 w-full rounded-full bg-white font-extrabold text-ink" onClick={() => {
                    const roleItem = { id: `role:${lessonId}:${index}`, hanzi: line.hanzi, pinyin: line.pinyin, vi: line.vi };
                    if (addPractice(roleItem)) pointHint.flash();
                    if (index + 1 < script.length) playAt(index + 1);
                  }}>{text("Bỏ qua")}</button>
                  {praise ? <p data-mic-note className={`mt-2 text-sm leading-5 ${praise === "Chưa nghe rõ. Bạn nói lại nhé." || praise === "Bật micro trong Cài đặt rồi thử lại." ? "font-medium text-soft" : "font-extrabold"}`}>{score != null ? `${text("{score} điểm", { score })} · ` : ""}{text(praise, praise === "Điểm ước lượng: {score}" && score != null ? { score } : undefined)}</p> : null}
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
      <button type="button" aria-label={text("Tiếp")} className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 grid h-14 w-14 place-items-center rounded-full bg-[#f5a623] text-2xl font-extrabold text-white shadow-md" onClick={() => { pausedRef.current = false; setPaused(false); playAt(index + 1, true); }}>›</button>
      <PointHint show={pointHint.show} />
    </div>
  );
}

function LineHanzi({ text: value, active, onWord }: { text: string; active: number; onWord?: (hanzi: string) => void }) {
  let seen = 0;
  return (
    <p className="hanzi text-2xl leading-snug">
      {segmentIntro(value).map((part, index) => {
        const body = [...part.text].map((char) => {
          const han = /[\u3400-\u9fff]/.test(char);
          if (han) seen += 1;
          const gate = seen;
          return <span key={`${index}-${gate}-${char}`} className={han && gate === active ? "karaoke-on" : ""}>{char}</span>;
        });
        if (!part.gloss) return <span key={index}>{body}</span>;
        const press = dictPress(part.gloss);
        return <button key={index} type="button" className={dictTone(part.text)} {...press} onClick={(event) => { event.stopPropagation(); onWord?.(part.text); press.onClick(event); }}>{body}</button>;
      })}
    </p>
  );
}

function artUrl(art: Map<string, string> | null, url: string) {
  return art?.get(url) ?? (art ? url : "");
}

/** Pause between one bai khoa line ending and the next one starting (Chinese Build 13: 700 ms -> 160 ms). */
const LINE_GAP_MS = 160;

/** Build 13 crossfade: the previous line's still stays underneath while the new frame (video or image) fades in over 170 ms. */
function Scene({ still, motion, run, cueing, waiting = false }: { still: string; motion: string; run: number | null; cueing: boolean; waiting?: boolean }) {
  const [under, setUnder] = useState(still);
  useEffect(() => {
    const timer = window.setTimeout(() => setUnder(still), 220);
    return () => window.clearTimeout(timer);
  }, [still]);
  const sceneKey = `${still}|${motion}`;
  return (
    <div className="relative">
      {under && under !== still ? (
        <div className="pointer-events-none absolute inset-x-0 top-0 mx-4 mt-2 aspect-video overflow-hidden rounded-3xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={under} alt="" className="h-full w-full object-cover" />
        </div>
      ) : null}
      <div key={sceneKey} className="relative animate-[scene-fade_170ms_ease-out]">
        <ClipFrame key={`${sceneKey}|${run ?? "idle"}`} still={still} motion={motion} playing={run != null} cueing={cueing} waiting={waiting} />
      </div>
    </div>
  );
}

function useStillOnly() {
  const [still, setStill] = useState(false);
  useEffect(() => {
    const query = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const update = () => setStill(Boolean(query?.matches) || Boolean(connection?.saveData));
    update();
    query?.addEventListener?.("change", update);
    return () => query?.removeEventListener?.("change", update);
  }, []);
  return still;
}
function VideoScene({ still, motion, nextMotion, run, holding }: { still: string; motion: string; nextMotion: string; run: number | null; holding: boolean }) {
  const stillOnly = useStillOnly();
  const video = useRef<HTMLVideoElement>(null);
  const [showing, setShowing] = useState(false);
  const [shownRun, setShownRun] = useState<number | null>(run);
  if (shownRun !== run) {
    setShownRun(run);
    setShowing(false);
  }
  useEffect(() => {
    const node = video.current;
    if (!node || stillOnly) return;
    if (run == null) {
      node.pause();
      return;
    }
    if (holding) {
      node.pause();
      return;
    }
    const audio = takeLessonAudio();
    const sync = () => {
      const target = videoTimeFor(audio?.currentTime ?? 0, node.duration);
      if (Math.abs(node.currentTime - target) > 0.08) node.currentTime = target;
      const pending = node.play();
      if (pending) pending.catch(() => undefined);
    };
    if (node.readyState >= 1) sync();
    else node.addEventListener("loadedmetadata", sync, { once: true });
    return () => node.removeEventListener("loadedmetadata", sync);
  }, [run, holding, motion, stillOnly]);
  return (
    <div className="relative mx-4 mt-2 aspect-video overflow-hidden rounded-3xl bg-[#d7f3e8]" data-scene="video" data-holding={holding ? "1" : "0"}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={still} alt="" className="absolute inset-0 h-full w-full object-cover" />
      {stillOnly ? null : (
        <video
          key={motion}
          ref={video}
          src={motion}
          poster={still}
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden
          data-line-video
          className="absolute inset-0 h-full w-full object-cover"
          style={{ opacity: run != null && showing ? 1 : 0, transition: "opacity 140ms ease-out" }}
          onPlaying={() => setShowing(true)}
        />
      )}
      {stillOnly || !nextMotion ? null : <video key={`next-${nextMotion}`} src={nextMotion} muted playsInline preload="auto" aria-hidden className="hidden" data-next-video />}
    </div>
  );
}

function ClipSpinner() {
  const text = useText();
  return <span data-clip-wait className="absolute top-3 right-3 h-8 w-8 animate-spin rounded-full border-2 border-white/50 border-t-white" role="status" aria-label={text("Đang tải hình…")} />;
}

/** Trial topics only: a visible "Đang tải" badge while the media bundle is still on its way. */
function ClipWaitBadge() {
  const text = useText();
  return (
    <span data-clip-loading role="status" className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-black/55 px-3 py-1.5 text-xs font-extrabold text-white">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
      {text("Đang tải…")}
    </span>
  );
}

function ClipFrame({ still, motion, playing, cueing, waiting = false }: { still: string; motion: string; playing: boolean; cueing: boolean; waiting?: boolean }) {
  const [view, setView] = useState(() => initialClip(still, motion, playing));
  useEffect(() => {
    const timer = window.setTimeout(() => setView((current) => resolveClip({ still, motion, playing, src: current.src, event: "timeout" })), 2500);
    return () => window.clearTimeout(timer);
  }, [motion, playing, still]);
  const spinner = view.loading || cueing ? <ClipSpinner /> : null;
  const badge = waiting ? <ClipWaitBadge /> : null;
  if (!view.src) return <div className="relative mx-4 mt-2 aspect-video overflow-hidden rounded-3xl bg-[#d7f3e8]">{spinner}{badge}</div>;
  return (
    <div className="relative mx-4 mt-2 aspect-video overflow-hidden rounded-3xl bg-[#d7f3e8]">
      {isMotionUrl(view.src) ? (
        <video key={`run-${view.src}`} src={view.src} poster={still || undefined} autoPlay muted loop playsInline preload="auto" disablePictureInPicture className="h-full w-full object-cover" onLoadedData={() => setView((current) => resolveClip({ still, motion, playing, src: current.src, event: "load" }))} onError={() => setView((current) => resolveClip({ still, motion, playing, src: current.src, event: "error" }))} />
      ) : (
        <img key={`${playing ? "run" : "still"}-${view.src}`} src={view.src} alt="" className="h-full w-full object-cover" onLoad={() => setView((current) => resolveClip({ still, motion, playing, src: current.src, event: "load" }))} onError={() => setView((current) => resolveClip({ still, motion, playing, src: current.src, event: "error" }))} />
      )}
      {spinner}
      {badge}
    </div>
  );
}

const GRAMMAR = [
  { hanzi: "I am a student.", vi: "Tôi là học sinh.", th: "我是学生。␞मैं छात्र हूँ।␞Saya seorang pelajar.", image: "1f393" },
  { hanzi: "You are my friend.", vi: "Bạn là bạn của tôi.", th: "你是我的朋友。␞आप मेरे दोस्त हैं।␞Kamu temanku.", image: "1f4ac" },
];

const TONES = [
  { tone: 1, label: "I am", hint: "tôi là" },
  { tone: 2, label: "you are", hint: "bạn là" },
  { tone: 3, label: "he is / she is", hint: "anh ấy / cô ấy là" },
  { tone: 4, label: "my / your", hint: "của tôi / của bạn" },
];

const SELF_GRAMMAR = [
  { hanzi: "My name is Lan.", vi: "Tên tôi là Lan.", th: "我的名字是兰。␞मेरा नाम लान है।␞Nama saya Lan.", image: "1f4dd" },
  { hanzi: "I am a student.", vi: "Tôi là học sinh.", th: "我是学生。␞मैं छात्र हूँ।␞Saya seorang pelajar.", image: "1f393" },
  { hanzi: "Are you a student?", vi: "Bạn là học sinh phải không?", th: "你是学生吗？␞क्या आप छात्र हैं?␞Apakah kamu pelajar?", image: "1f9d1" },
];

const SELF_CHIPS = [
  { label: "I am", hint: "tôi là", color: "#E23D2B" },
  { label: "my name is", hint: "tên tôi là", color: "#C98412" },
  { label: "are you", hint: "bạn có phải", color: "#0F8F72" },
  { label: "a / an", hint: "một", color: "#7C5CBF" },
];

export function IntroGrammar({ onDone, lessonId = "l1-00" }: { onDone: () => void; lessonId?: string }) {
  const text = useText();
  const { progress } = useLearning();
  const [index, setIndex] = useState(0);
  const pack = studioPack(lessonId);
  const examples = pack?.grammar ?? (lessonId === "l1-01" ? SELF_GRAMMAR : GRAMMAR);
  const example = examples[index];
  return (
    <div className="min-h-dvh bg-[#fff6ea] pb-28">
      <ScreenHeader title={text("Ngữ pháp")} back={`/bai/hoc/?id=${lessonId}`} />
      <div className="px-4">
        <p className="text-sm font-extrabold text-[#c98412]">{text("Cấu trúc")}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {(pack?.chips ?? (lessonId === "l1-01" ? SELF_CHIPS : null)) ? (pack?.chips ?? SELF_CHIPS).map((chip) => (
            <span key={chip.label} className="rounded-full px-3 py-2 text-sm font-extrabold text-white" style={{ background: chip.color }}>
              {chip.label} · {text(chip.hint)}
            </span>
          )) : TONES.map((chip) => (
            <span key={chip.tone} className="rounded-full px-3 py-2 text-sm font-extrabold text-white" style={{ background: TONE_COLOR[chip.tone] }}>
              {text(chip.label)} · {text(chip.hint)}
            </span>
          ))}
        </div>
        <p className="mt-5 text-sm font-extrabold text-[#c98412]">{text("Ví dụ")} · {index + 1}/{examples.length}</p>
        <div className="card mt-2 px-4 py-5 text-center">
          <Twemoji code={example.image} className="mx-auto h-16 w-16" />
          <ColoredSentence hanzi={example.hanzi} />
          <p className="mt-3 text-base">{text({ vi: example.vi, th: example.th })}</p>
          <button type="button" aria-label={text("Nghe")} className="mx-auto mt-3 grid h-12 w-12 place-items-center rounded-full bg-white shadow-sm" onClick={() => speakClip(example.hanzi, progress.muted)}>
            <Volume2 className="h-6 w-6" />
          </button>
        </div>
      </div>
      <button type="button" aria-label={text("Tiếp")} className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 grid h-14 w-14 place-items-center rounded-full bg-[#f5a623] text-2xl font-extrabold text-white shadow-md" onClick={() => {
        if (index + 1 < examples.length) setIndex(index + 1);
        else onDone();
      }}>›</button>
    </div>
  );
}

const TONE_MARK: Record<string, string[]> = {
  a: ["a", "ā", "á", "ǎ", "à"],
  e: ["e", "ē", "é", "ě", "è"],
  i: ["i", "ī", "í", "ǐ", "ì"],
  o: ["o", "ō", "ó", "ǒ", "ò"],
  u: ["u", "ū", "ú", "ǔ", "ù"],
  v: ["ü", "ǖ", "ǘ", "ǚ", "ǜ"],
};

function markedSyllable(bare: string, tone: number) {
  const text = bare.replace(/v/g, "ü");
  if (!tone) return text;
  const chars = [...text];
  const vowels = chars.map((char, index) => ({ char: char === "ü" ? "v" : char, index })).filter((item) => "aeiouv".includes(item.char));
  if (!vowels.length) return text;
  const target = vowels.find((item) => item.char === "a") ?? vowels.find((item) => item.char === "e") ?? (text.includes("ou") ? vowels.find((item) => item.char === "o") : undefined) ?? vowels[vowels.length - 1];
  chars[target.index] = TONE_MARK[target.char]?.[tone] ?? chars[target.index];
  return chars.join("");
}

/** English grammar sentence: the pattern words (am / is / are …) are colored. */
const PATTERN_WORDS = new Set(["am", "is", "are", "i'm", "you're", "he's", "she's", "it's", "we're", "they're", "my", "your", "this", "that"]);
function ColoredSentence({ hanzi }: { hanzi: string }) {
  const words = hanzi.split(/\s+/).filter(Boolean);
  return (
    <p className="hanzi mt-3 text-3xl font-extrabold leading-snug">
      {words.map((word, index) => {
        const bare = word.toLowerCase().replace(/[^a-z']/g, "");
        const hot = PATTERN_WORDS.has(bare);
        return <span key={index} style={{ color: hot ? TONE_COLOR[1] : "#2b2118" }}>{word}{index < words.length - 1 ? " " : ""}</span>;
      })}
    </p>
  );
}

type Miss = { id: string; hanzi: string; vi: string; th: string };

type QuizItem =
  | { id: string; kind: "pairs"; mode: "picture" | "audio"; title: string; pairs: { id: string; hanzi: string; vi: string; th: string; image?: string }[]; speak: string }
  | { id: string; kind: "choose"; title: string; prompt: { vi: string; th: string }; options: string[]; answer: string; image?: string; vi: string; th: string }
  | { id: string; kind: "blank"; title: string; before: string; after: string; blanks: string[]; bank: string[]; image?: string; vi: string; th: string; promptVi: string; promptTh: string; full: string };

function reviewPairs(words: CourseWord[]) {
  const pictured = words.filter((word) => word.image);
  const source = (pictured.length >= 2 ? pictured : words).slice(0, 4);
  const showPictures = pictured.length >= 2;
  return source.map((word) => ({
    id: word.id,
    hanzi: word.hanzi,
    vi: word.meaning.vi,
    th: word.meaning.th,
    ...(showPictures && word.image ? { image: word.image } : {}),
  }));
}

function quizItems(words: CourseWord[], lessonId = "l1-00"): QuizItem[] {
  const pairs = reviewPairs(words);
  const choice = (word: CourseWord, shift: number) => {
    const all = words.map((item) => item.hanzi);
    const start = Math.max(0, all.indexOf(word.hanzi));
    const options = [0, 1, 2, 3].map((step) => all[(start + shift + step) % all.length]);
    return { id: `choose-${word.id}`, kind: "choose" as const, title: "Chọn bản dịch đúng", prompt: { vi: word.meaning.vi, th: word.meaning.th }, options, answer: word.hanzi, image: word.image, vi: word.meaning.vi, th: word.meaning.th };
  };
  const host = words.find((word) => word.examples?.[0]?.hanzi.includes(word.hanzi)) ?? words[0];
  const sample = host?.examples?.[0];
  const at = sample ? sample.hanzi.indexOf(host.hanzi) : -1;
  const bank = words.slice(0, 4).map((word) => word.hanzi);
  const spoken = sample && host ? fillLines(sample.hanzi, host.hanzi, sample.meaning, host.meaning) : null;
  const blank = sample && at >= 0 && host && spoken ? {
    id: "blank",
    kind: "blank" as const,
    title: "Chọn từ điền vào chỗ trống",
    before: sample.hanzi.slice(0, at),
    after: sample.hanzi.slice(at + host.hanzi.length),
    blanks: [host.hanzi],
    bank: bank.includes(host.hanzi) ? bank : [host.hanzi, ...bank].slice(0, 4),
    ...(host.image ? { image: host.image } : {}),
    vi: spoken.full.vi,
    th: spoken.full.th,
    promptVi: spoken.prompt.vi,
    promptTh: spoken.prompt.th,
    full: sample.hanzi,
  } : null;
  return [
    { id: "pic", kind: "pairs", mode: "picture", title: "Chọn cặp tương ứng", pairs, speak: pairs.map((item) => item.hanzi).join(", ") },
    { id: "audio", kind: "pairs", mode: "audio", title: "Chọn cặp tương ứng", pairs, speak: pairs.map((item) => item.hanzi).join(", ") },
    ...(words[0] ? [choice(words[0], 0)] : []),
    ...(words[1] ? [choice(words[1], 1)] : []),
    ...(blank ? [blank] : []),
  ];

}

export function IntroQuiz({ words, onFinish, lessonId = "l1-00" }: { words: CourseWord[]; onFinish: (score: number) => number; lessonId?: string }) {
  const text = useText();
  const { progress, grantXu } = useLearning();
  const points = useLessonScore();
  const items = quizItems(words, lessonId);
  rememberQuizWords(words);
  const [cursor, setCursor] = useState(0);
  const [combo, setCombo] = useState(0);
  const [showCombo, setShowCombo] = useState(0);
  const [solved, setSolved] = useState(false);
  const [barMistakes, setBarMistakes] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrong, setWrong] = useState<Miss[]>([]);
  const [done, setDone] = useState(false);
  const [gained, setGained] = useState(0);
  const paid = useRef(false);
  const item = items[cursor];

  function complete(mistakes: number, review?: Miss) {
    points.award(mistakes === 0);
    const clean = mistakes === 0;
    const nextCombo = clean ? combo + 1 : 0;
    setCombo(nextCombo);
    if (clean) {
      setCorrectCount((count) => count + 1);
      if (nextCombo >= 2) setShowCombo(nextCombo);
      else setShowCombo(0);
    } else {
      if (review) setWrong((list) => list.some((entry) => entry.id === review.id) ? list : [...list, review]);
      setShowCombo(0);
    }
    setBarMistakes(mistakes);
    playCue("ting", progress.muted);
    setSolved(true);
  }

  function next() {
    stopSpeaking();
    if (cursor + 1 >= items.length) {
      const score = Math.round((correctCount / items.length) * 100);
      const xu = correctCount;
      if (!paid.current) {
        paid.current = true;
        onFinish(score);
        if (xu > 0) grantXu(xu);
        setGained(xu);
      }
      setDone(true);
      playCue("celebrate", progress.muted);
      return;
    }
    setCursor((value) => value + 1);
    setSolved(false);
    setBarMistakes(0);
  }

  if (done) {
    const score = Math.round((correctCount / items.length) * 100);
    return (
      <div>
        <ScreenHeader title={text("Bài kiểm tra")} back={`/bai/hoc/?id=${lessonId}`} />
        <div className="px-4 pt-4 text-center">
          <p className="text-5xl font-extrabold text-cinnabar">{score}</p>
          <p className="mt-1 font-extrabold">{text("Nhận {n} xu", { n: gained })}</p>
          <ScoreSummary />
          <h2 className="mt-5 text-left text-lg font-extrabold">{text("Câu sai cần ôn")}</h2>
          {wrong.length === 0 ? <p className="mt-2 text-left text-soft">{text("Không có câu sai.")}</p> : (
            <ul className="mt-2 space-y-2 text-left">
              {wrong.map((item) => (
                <li key={item.id} className="card px-3 py-3">
                  <p className="hanzi text-xl">{item.hanzi}</p>
                  <p className="text-sm text-soft">{text({ vi: item.vi, th: item.th })}</p>
                </li>
              ))}
            </ul>
          )}
          <Link href={`/bai/hoc/?id=${lessonId}`} className="mt-4 inline-flex h-12 items-center rounded-full bg-cinnabar px-5 font-extrabold text-white">{text("Về bài học")}</Link>
        </div>
      </div>
    );
  }

  if (!item) return null;
  const review = item.kind === "pairs"
    ? { id: item.id, hanzi: item.pairs.map((pair) => pair.hanzi).join(" "), vi: item.pairs.map((pair) => pair.vi).join(" · "), th: item.pairs.map((pair) => pair.th).join(" · ") }
    : item.kind === "blank"
      ? { id: item.id, hanzi: item.full, vi: item.vi, th: item.th }
      : { id: item.id, hanzi: item.answer, vi: item.vi, th: item.th };

  return (
    <div className="min-h-dvh bg-[#fff6ea] pb-36">
      <ScreenHeader title={text("Bài kiểm tra")} back={`/bai/hoc/?id=${lessonId}`} />
      <div className="flex justify-end px-4"><ScoreHud /></div>
      <div className="px-4">
        <p className="text-sm font-bold text-soft">{text("Câu {n}/{total}", { n: cursor + 1, total: items.length })}</p>
        {item.kind === "pairs" ? <PairQuestion key={item.id} item={item} locked={solved} onMismatch={() => playCue("soft", progress.muted)} onDone={(mistakes) => complete(mistakes, mistakes ? review : undefined)} /> : null}
        {item.kind === "choose" ? <ChooseQuestion key={item.id} item={item} locked={solved} onMiss={() => playCue("soft", progress.muted)} onCorrect={(mistakes) => complete(mistakes, mistakes ? review : undefined)} /> : null}
        {item.kind === "blank" ? <BlankQuestion key={item.id} item={item} locked={solved} onMiss={() => playCue("soft", progress.muted)} onCorrect={(mistakes) => complete(mistakes, mistakes ? review : undefined)} /> : null}
      </div>
      {showCombo >= 2 ? <p key={showCombo} className="combo-pop pointer-events-none fixed top-24 left-1/2 z-50 rounded-full bg-[#f5a623] px-4 py-2 text-lg font-extrabold text-white">{text("Combo x{n}", { n: showCombo })}</p> : null}
      {solved ? <CorrectBar mistakes={barMistakes} replay={item.kind === "blank" ? item.full : item.kind === "choose" ? item.answer : item.pairs.map((pair) => pair.hanzi).join(", ")} line={item.kind === "blank" ? { hanzi: item.full, vi: item.vi, th: item.th } : item.kind === "choose" ? { hanzi: item.answer, vi: item.vi, th: item.th } : undefined} onNext={next} /> : null}
    </div>
  );
}

function PairQuestion({ item, locked, onMismatch, onDone }: { item: Extract<QuizItem, { kind: "pairs" }>; locked: boolean; onMismatch: () => void; onDone: (mistakes: number) => void }) {
  const text = useText();
  const { progress } = useLearning();
  const [pick, setPick] = useState<{ side: "l" | "r"; id: string } | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [flash, setFlash] = useState<{ side: "l" | "r"; id: string }[]>([]);
  const mistakes = useRef(0);
  const right = [...item.pairs].reverse();
  const done = matched.length === item.pairs.length;
  function tone(side: "l" | "r", id: string) {
    if (matched.includes(id)) return "bg-jade text-white";
    if (flash.some((entry) => entry.side === side && entry.id === id)) return "pair-shake bg-[#ffd5d0]";
    if (pick?.side === side && pick.id === id) return "bg-[#ffd7a8]";
    return "bg-white";
  }
  function choose(side: "l" | "r", id: string) {
    if (locked || matched.includes(id)) return;
    if (!pick || pick.side === side) {
      setPick({ side, id });
      if (side === "l") speakClip(item.pairs.find((pair) => pair.id === id)?.hanzi ?? "", progress.muted);
      return;
    }
    if (pick.id === id) {
      const next = [...matched, id];
      const word = item.pairs.find((pair) => pair.id === id)?.hanzi ?? "";
      setPick(null);
      const show = () => {
        setMatched(next);
        if (next.length === item.pairs.length) onDone(mistakes.current);
      };
      if (progress.muted || !word) show();
      else speakLine(word, { muted: progress.muted, onEnd: show });
      return;
    }
    mistakes.current += 1;
    setFlash([{ side: pick.side, id: pick.id }, { side, id }]);
    setPick(null);
    onMismatch();
    window.setTimeout(() => setFlash([]), 420);
  }
  return (
    <div className="card mt-3 px-3 py-5">
      <p className="text-center text-sm font-extrabold text-[#c98412]">{text(item.title)}</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="grid gap-3">
          {item.pairs.map((pair) => (
            <button key={pair.id} type="button" className={`relative min-h-16 rounded-3xl px-3 py-3 font-extrabold ${tone("l", pair.id)}`} onClick={() => choose("l", pair.id)}>
              {item.mode === "audio" ? <Volume2 className="mx-auto h-7 w-7" /> : <span className="hanzi text-2xl">{pair.hanzi}</span>}
              {done ? <OptionGloss hanzi={pair.hanzi} light={matched.includes(pair.id)} /> : null}
              {matched.includes(pair.id) ? <span className="absolute top-1 right-2 text-sm">✓</span> : null}
            </button>
          ))}
        </div>
        <div className="grid gap-3">
          {right.map((pair) => (
            <button key={pair.id} type="button" className={`relative min-h-16 rounded-3xl px-3 py-3 font-extrabold ${tone("r", pair.id)}`} onClick={() => choose("r", pair.id)}>
              {item.mode === "picture" && pair.image ? <Twemoji code={pair.image} className="mx-auto h-12 w-12" /> : text({ vi: pair.vi, th: pair.th })}
              {matched.includes(pair.id) ? <span className="absolute top-1 right-2 text-sm">✓</span> : null}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function ChooseQuestion({ item, locked, onMiss, onCorrect }: { item: Extract<QuizItem, { kind: "choose" }>; locked: boolean; onMiss: () => void; onCorrect: (mistakes: number) => void }) {
  const text = useText();
  const { progress } = useLearning();
  const [dead, setDead] = useState<string[]>([]);
  const [shake, setShake] = useState<string | null>(null);
  const [won, setWon] = useState<string | null>(null);
  function pick(option: string) {
    if (locked || dead.includes(option) || won) return;
    if (option === item.answer) {
      setWon(option);
      onCorrect(dead.length);
      return;
    }
    setShake(option);
    onMiss();
    window.setTimeout(() => {
      setShake(null);
      setDead((list) => list.includes(option) ? list : [...list, option]);
    }, 420);
  }
  return (
    <div className="card mt-3 px-4 py-6 text-center">
      <div className="flex items-center justify-center gap-2">
        <p className="text-sm font-extrabold text-[#c98412]">{text(item.title)}</p>
        <button type="button" aria-label={text("Nghe")} className="grid h-8 w-8 place-items-center rounded-full bg-white" onClick={() => speakClip(item.options.join(", "), progress.muted)}><Volume2 className="h-4 w-4" /></button>
      </div>
      <p className="mt-3 text-xl font-extrabold">{text(item.prompt)}</p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        {item.options.map((option) => {
          const faded = dead.includes(option) && !won;
          const className = won === option ? "bg-jade text-white" : shake === option ? "pair-shake bg-[#ffd5d0] text-cinnabar" : faded ? "bg-white opacity-30" : "bg-white";
          return (
            <button key={option} type="button" disabled={locked || faded || won != null} className={`rounded-2xl px-2 py-3 font-extrabold ${className}`} onClick={() => pick(option)}>
              <span className="hanzi block text-3xl">{option}</span>
              {won ? <OptionGloss hanzi={option} light={won === option} /> : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function BlankQuestion({ item, locked, onMiss, onCorrect }: { item: Extract<QuizItem, { kind: "blank" }>; locked: boolean; onMiss: () => void; onCorrect: (mistakes: number) => void }) {
  const text = useText();
  const { progress } = useLearning();
  const [filled, setFilled] = useState<string[]>([]);
  const [dead, setDead] = useState<string[]>([]);
  const [shake, setShake] = useState<string | null>(null);
  const done = filled.length === item.blanks.length;
  function place(word: string) {
    if (locked || dead.includes(word) || filled.includes(word) || filled.length >= item.blanks.length) return;
    if (word === item.blanks[filled.length]) {
      const next = [...filled, word];
      setFilled(next);
      if (next.length === item.blanks.length) {
        speakClip(item.full, progress.muted);
        onCorrect(dead.length);
      }
      return;
    }
    setShake(word);
    onMiss();
    window.setTimeout(() => {
      setShake(null);
      setDead((list) => list.includes(word) ? list : [...list, word]);
    }, 420);
  }
  return (
    <div className="card mt-3 px-4 py-6 text-center">
      <p className="text-sm font-extrabold text-[#c98412]">{text(item.title)}</p>
      {item.image ? <Twemoji code={item.image} className="mx-auto mt-3 h-16 w-16" /> : null}
      <div className="mt-3 flex items-center justify-center gap-2">
        <p className="hanzi text-2xl leading-snug">
          <DictInline text={item.before} />
          {item.blanks.map((answer, index) => <span key={answer} className={`mx-1 inline-block min-w-10 rounded-lg px-2 ${filled[index] ? "fly-in bg-[#e7f6f1]" : "bg-white"}`}>{filled[index] ? <DictInline text={filled[index]} /> : "____"}</span>)}
          <DictInline text={item.after} />
        </p>
        <button type="button" aria-label={text("Nghe")} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white" onClick={() => speakClip(`${item.before}${item.after}`, progress.muted)}><Volume2 className="h-5 w-5" /></button>
      </div>
      <p className="mt-2 text-sm leading-snug text-soft">{text(done ? { vi: item.vi, th: item.th } : { vi: item.promptVi, th: item.promptTh })}</p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {item.bank.map((word) => {
          const used = dead.includes(word) || filled.includes(word);
          const className = shake === word ? "pair-shake bg-[#ffd5d0] text-cinnabar" : used && !done ? "bg-white opacity-30" : "bg-white";
          return (
            <button key={word} type="button" disabled={locked || (used && !done)} className={`rounded-full px-4 py-2 font-extrabold ${className}`} onClick={() => place(word)}>
              <span className="hanzi text-2xl">{word}</span>
              {done ? <OptionGloss hanzi={word} /> : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const quizGloss = new Map<string, { py: string; vi: string; th: string }>();

function rememberQuizWords(words: CourseWord[]) {
  quizGloss.clear();
  for (const word of words) {
    quizGloss.set(word.hanzi, {
      py: word.pinyin,
      vi: word.meaning.vi.replace(/\s*\([^)]*\)/g, "").trim(),
      th: word.meaning.th.replace(/\s*\([^)]*\)/g, "").trim(),
    });
  }
}

function OptionGloss({ hanzi, light = false }: { hanzi: string; light?: boolean }) {
  const text = useText();
  const entry = lookupIntro(hanzi);
  const lesson = quizGloss.get(hanzi);
  const py = lesson?.py || entry?.pinyin;
  const vi = lesson?.vi || entry?.vi;
  const th = lesson?.th || entry?.th;
  if (!py || !vi) return null;
  return (
    <span className={`mt-1 block text-xs font-bold leading-tight ${light ? "text-white" : "text-jade"}`}>
      {py}
      <span className={`block font-semibold ${light ? "text-white" : "text-ink"}`}>{text({ vi, th: th || vi })}</span>
    </span>
  );
}

function CorrectBar({ mistakes, replay, line, onNext }: { mistakes: number; replay: string; line?: { hanzi: string; vi: string; th: string }; onNext: () => void }) {
  const text = useText();
  const { progress } = useLearning();
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 bg-jade px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] text-white">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-lg font-extrabold">{text("Chính xác! 🎉")}</p>
          {line ? <p className="hanzi mt-1 text-2xl leading-snug">{line.hanzi}</p> : null}
          {line ? <p className="mt-1 text-sm leading-snug">{text({ vi: line.vi, th: line.th })}</p> : null}
          {mistakes > 0 ? <p className="mt-1 font-bold">{text("Sai {n} lần", { n: mistakes })}</p> : null}
        </div>
        <button type="button" aria-label={text("Nghe")} className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white/20" onClick={() => speakClip(replay, progress.muted)}><Volume2 className="h-6 w-6" /></button>
      </div>
      <button type="button" className="mt-3 h-12 w-full rounded-full bg-white font-extrabold text-ink" onClick={onNext}>{text("Tiếp tục")}</button>
    </div>
  );
}
