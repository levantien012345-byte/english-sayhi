"""Record English clips with Edge TTS, same layout as Chinese SayHi:
public/audio/<sha256(text)[:16]>.mp3 (normal) and public/audio/slow/<id>.mp3 (-35%).
Dialogue lines use one voice per character (VOICES). Everything else uses the topic's narrator voice,
which rotates per topic (see plan.narrator_voice):
  topic 1 en-US-JennyNeural, topic 2 en-US-AriaNeural, topic 3 en-US-GuyNeural, topic 4 Jenny, ...
A narrator text shared by several topics keeps the voice of the earliest topic.
Usage: python3 scripts/course-en/record-audio.py [--force] [extra texts...]
  --force  re-record every clip even if the mp3 already exists (use after changing voices).
  --texts-file F.json  add every string in the JSON list.
  extra texts are recorded with the narrator voice of topic 1."""
import asyncio, hashlib, json, os, re, subprocess, sys, glob
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
from plan import narrator_voice, topic_number
EDGE_TTS = os.environ.get("EDGE_TTS", "edge-tts")
VOICES = {"Minh": "en-US-BrianNeural", "Emma": "en-GB-MaisieNeural", "Lan": "en-US-EmmaNeural"}
FILTER = "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0,areverse,adelay=100:all=1,apad=pad_dur=0.1"

def cid(text): return hashlib.sha256(text.encode()).hexdigest()[:16]

FORCE = "--force" in sys.argv[1:]
args = [a for a in sys.argv[1:] if a != "--force"]
extra_texts = []
while args:
    a = args.pop(0)
    if a == "--texts-file": extra_texts += json.load(open(args.pop(0)))
    else: extra_texts.append(a)

texts = {}   # text -> (priority, topic_number, voice); lower priority wins
def add(text, voice, topic, priority=1):
    text = (text or "").strip()
    if text and re.search(r"[A-Za-z]", text):
        if text not in texts or (priority, topic) < texts[text][:2]:
            texts[text] = (priority, topic, voice)

lessons = []
for path in glob.glob(os.path.join(ROOT, "public/course/level-*.json")):
    lessons += json.load(open(path))["lessons"]
lessons.sort(key=lambda l: topic_number(l["level"], l["index"]))
topic_of = {}
for lesson in lessons:
    NARRATOR = narrator_voice(lesson["level"], lesson["index"])
    TOPIC = topic_number(lesson["level"], lesson["index"])
    topic_of[lesson["id"]] = (TOPIC, NARRATOR)
    words = []
    for part in lesson["parts"]:
        for w in part["words"]:
            words.append(w["hanzi"]); add(w["hanzi"], NARRATOR, TOPIC); add(w["hanzi"] + ".", NARRATOR, TOPIC)
            for e in w.get("examples", []): add(e["hanzi"], NARRATOR, TOPIC)
        for s in part["sentences"]: add(s["hanzi"], NARRATOR, TOPIC)
    for e in lesson["grammar"]["examples"]: add(e["hanzi"], NARRATOR, TOPIC)
    add(lesson["reading"]["hanzi"], NARRATOR, TOPIC)
    for n in range(len(words)):
        add(", ".join(words[n:n + 4]), NARRATOR, TOPIC)

# Dialogue packs (bài khóa), keyed by lesson id "l<level>-<nn>".
pack = open(os.path.join(ROOT, "src/lib/studio-pack-en.ts")).read()
marks = [(m.start(), m.group(1)) for m in re.finditer(r'^  "(l\d+-\d+)": \{', pack, re.M)]
for i, (start, lid) in enumerate(marks):
    end = marks[i + 1][0] if i + 1 < len(marks) else len(pack)
    block = pack[start:end]
    level, index = (int(x) for x in lid[1:].split("-"))
    TOPIC, NARRATOR = topic_of.get(lid, (topic_number(level, index), narrator_voice(level, index)))
    lv = dict(VOICES)
    mod = os.path.join(ROOT, "scripts/course-en", lid + ".py")
    if os.path.exists(mod):
        mv = re.search(r"^VOICES = (\{.*\})$", open(mod).read(), re.M)
        if mv: lv = __import__("ast").literal_eval(mv.group(1))
    for speaker, line in re.findall(r'line\("((?:[^"\\]|\\.)+)", "((?:[^"\\]|\\.)+)"', block):
        line = json.loads('"' + line + '"'); speaker = json.loads('"' + speaker + '"')
        if speaker in lv:
            add(line, lv[speaker], TOPIC, priority=0)   # character voice always wins
        else:
            add(line, NARRATOR, TOPIC)
    for answer in re.findall(r'answer: "([^"]+)"', block):
        add(answer + ".", NARRATOR, TOPIC); add(answer, NARRATOR, TOPIC)
    for m in re.findall(r'hanzi: "([^"]+)", vi:', block): add(m, NARRATOR, TOPIC)
for extra in extra_texts: add(extra, narrator_voice(1, 1), topic_number(1, 1))

out = os.path.join(ROOT, "public/audio"); os.makedirs(os.path.join(out, "slow"), exist_ok=True)
jobs = []
for text, (_, _, voice) in texts.items():
    for rate, dest in (("+0%", os.path.join(out, cid(text) + ".mp3")), ("-35%", os.path.join(out, "slow", cid(text) + ".mp3"))):
        if FORCE or not os.path.exists(dest): jobs.append((text, voice, rate, dest))
print(f"{len(texts)} texts, {len(jobs)} clips to record")

async def record(sem, text, voice, rate, dest):
    async with sem:
        raw = dest + ".edge.mp3"
        for attempt in range(5):
            p = await asyncio.create_subprocess_exec(EDGE_TTS, "--voice", voice, f"--rate={rate}", "--text", text, "--write-media", raw)
            if await p.wait() == 0 and os.path.exists(raw) and os.path.getsize(raw) > 0: break
            await asyncio.sleep(1 + attempt)
        else:
            print("FAILED", voice, repr(text)); return
        tmp = dest + ".tmp.mp3"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", FILTER, "-ac", "1", "-ar", "24000", "-c:a", "libmp3lame", "-b:a", "80k", tmp], check=True)
        os.replace(tmp, dest)
        os.remove(raw)

async def main():
    sem = asyncio.Semaphore(8)
    await asyncio.gather(*(record(sem, *job) for job in jobs))
asyncio.run(main())
json.dump({cid(t): {"text": t, "voice": v, "topic": n} for t, (_, n, v) in texts.items()}, open(os.path.join(ROOT, "tools/en-audio-manifest.json"), "w"), ensure_ascii=False, indent=0)
print("done")
