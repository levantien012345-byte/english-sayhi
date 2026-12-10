"""Compact bài khóa art: public/bai-khoa/l1-NN/line-LL.mp4 (muted H.264 loop, 480x270, CRF 30) + line-LL-still.webp (q72).
Sources: generated videos listed in /workspace/english-sayhi-data/l1build/vids.tsv (topic, line, mp4 path).
Lessons without a source video (L1-1) are rebuilt from the original animated WebP backup.
Originals stay untouched: the old animated WebP files are moved to /workspace/english-sayhi-data/bai-khoa-webp-orig/.
Usage: python3 scripts/course-en/compact-baikhoa.py [--force] [NN ...]"""
import os, shutil, subprocess, sys, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PUB = os.path.join(ROOT, "public/bai-khoa")
ORIG = "/workspace/english-sayhi-data/bai-khoa-webp-orig"
VIDS = "/workspace/english-sayhi-data/l1build/vids.tsv"
VIDS_BY_LEVEL = {"l1": VIDS, "l2": "/workspace/english-sayhi-data/l1build/vids-l2.tsv", "l3": "/workspace/english-sayhi-data/l1build/vids-l3.tsv"}   # same format; topic column = NN within the level
FORCE = "--force" in sys.argv
only = {a for a in sys.argv[1:] if a != "--force"}
X264 = ["-an", "-c:v", "libx264", "-profile:v", "main", "-pix_fmt", "yuv420p", "-crf", "30", "-preset", "veryslow", "-movflags", "+faststart"]
SCALE = "scale=480:270:flags=lanczos"

def run(*a): subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", *a], check=True)

src = {}
for lv, path in VIDS_BY_LEVEL.items():
    if not os.path.exists(path): continue
    for line in open(path):
        if not line.strip(): continue
        t, l, v = line.rstrip("\n").split("\t")
        src[(t, l) if lv == "l1" else (lv + "-" + t, l)] = v

def backup(folder):
    d = os.path.join(PUB, folder); o = os.path.join(ORIG, folder); os.makedirs(o, exist_ok=True)
    for f in os.listdir(d):
        if f.endswith(".webp") and not os.path.exists(os.path.join(o, f)):
            shutil.copy2(os.path.join(d, f), os.path.join(o, f))

def from_webp(webp, out_mp4):
    from PIL import Image
    im = Image.open(webp); tmp = tempfile.mkdtemp()
    durs = []
    for i in range(getattr(im, "n_frames", 1)):
        im.seek(i); im.convert("RGB").save(f"{tmp}/{i:04d}.png"); durs.append(im.info.get("duration", 83))
    fps = round(1000 / (sum(durs) / len(durs)))
    run("-framerate", str(fps), "-i", f"{tmp}/%04d.png", "-vf", SCALE, *X264, out_mp4)
    shutil.rmtree(tmp)

for folder in sorted(os.listdir(PUB)):
    lv = folder[:2]
    if lv not in ("l1", "l2", "l3") or not folder[2:3] == "-": continue
    if lv == "l1" and only and folder[3:] not in only: continue       # L1: pass NN (unchanged)
    if lv in ("l2", "l3") and (not only or folder not in only): continue       # L2/L3: pass l2-NN / l3-NN explicitly
    backup(folder)
    d = os.path.join(PUB, folder); t = folder[3:] if lv == "l1" else folder
    for n in range(1, 9):
        l = f"{n:02d}"; mp4 = os.path.join(d, f"line-{l}.mp4"); still = os.path.join(d, f"line-{l}-still.webp")
        if os.path.exists(mp4) and not FORCE: continue
        v = src.get((t, l))
        if v and os.path.exists(v):
            run("-i", v, "-vf", f"fps=24,{SCALE}", *X264, mp4)
            run("-i", v, "-vf", SCALE, "-frames:v", "1", "-c:v", "libwebp", "-quality", "72", still)
        else:
            from_webp(os.path.join(ORIG, folder, f"line-{l}.webp"), mp4)
            run("-i", os.path.join(ORIG, folder, f"line-{l}-still.webp"), "-c:v", "libwebp", "-quality", "72", still)
        anim = os.path.join(d, f"line-{l}.webp")
        if os.path.exists(anim): os.remove(anim)
    size = sum(os.path.getsize(os.path.join(d, f)) for f in os.listdir(d))
    print(folder, f"{size/1024:.0f} KB")
