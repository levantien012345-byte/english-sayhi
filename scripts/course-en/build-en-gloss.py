"""Build src/lib/en-gloss.ts: every English word that appears in the course (words, examples, sentences,
grammar, reading, dialogues) -> lemma, IPA, part of speech, meaning (vi + zh␞hi␞id) and a short grammar note
in 4 languages. Sources: lesson words, data/en-gloss-base.tsv (common words), data/en-gloss-extra.tsv (hand).
Unknown words are listed in tools/en-gloss-missing.txt (the build still succeeds)."""
import json, os, re, glob, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DATA = os.path.join(ROOT, "scripts/course-en/data")
SEP = "\u241e"
POSV = {"n": "danh từ", "v": "động từ", "adj": "tính từ", "adv": "trạng từ", "prep": "giới từ", "conj": "liên từ",
        "pron": "đại từ", "det": "từ hạn định", "num": "số từ", "int": "thán từ", "aux": "trợ động từ", "name": "tên riêng", "modal": "động từ khuyết thiếu"}
# Words: Latin letters incl. accents (café, Tuấn), joined by - or ' (T-shirt, don't). Keep in sync with EN_TOKEN in src/lib/intro-lexicon.ts.
TOKEN = r"[A-Za-z\u00C0-\u024F\u1E00-\u1EFF]+(?:[-'][A-Za-z\u00C0-\u024F\u1E00-\u1EFF]+)*"
lex = {}   # lemma -> dict(pos, vi, th, ipa)
def put(lemma, pos, vi, zh, hi, idn, ipa="", force=False):
    lemma = lemma.lower()
    if lemma in lex and not force: return
    lex[lemma] = {"pos": POSV.get(pos, pos), "vi": vi, "th": SEP.join([zh, hi, idn]), "ipa": ipa}
for name in ("en-gloss-extra.tsv", "en-gloss-base.tsv"):
    p = os.path.join(DATA, name)
    if not os.path.exists(p): continue
    for line in open(p, encoding="utf-8"):
        f = line.rstrip("\n").split("|")
        if len(f) >= 8 and not line.startswith("#"):
            put(f[0], f[1], f[4], f[5], f[6], f[7])
lessons = []
for p in sorted(glob.glob(os.path.join(ROOT, "public/course/level-*.json"))):
    lessons += json.load(open(p))["lessons"]
texts = []
for l in lessons:
    for part in l["parts"]:
        for w in part["words"]:
            m = w["meaning"]; zh, hi, idn = m["th"].split(SEP)
            put(w["hanzi"], w["pos"], m["vi"], zh, hi, idn, w["pinyin"], force=True)
            texts.append(w["hanzi"]); texts += [e["hanzi"] for e in w.get("examples", [])]
        texts += [s["hanzi"] for s in part["sentences"]]
    texts += [e["hanzi"] for e in l["grammar"]["examples"]]
    texts.append(l["reading"]["hanzi"])
pack = open(os.path.join(ROOT, "src/lib/studio-pack-en.ts"), encoding="utf-8").read()
for sp, line in re.findall(r'line\("((?:[^"\\]|\\.)+)", "((?:[^"\\]|\\.)+)"', pack):
    texts.append(json.loads('"' + line + '"'))
names = set()
for p in glob.glob(os.path.join(ROOT, "scripts/course-en/l1-*.py")):
    m = re.search(r"^VOICES = (\{.*\})$", open(p).read(), re.M)
    if m:
        for k in __import__("ast").literal_eval(m.group(1)): names.update(re.findall(r"[A-Z\u00C0-\u00DE][a-z\u00DF-\u024F\u1E00-\u1EFF]+", k))
# IPA
IPA = {}
# The IPA dictionary only lives on the build box (/workspace/english-sayhi-data). On CI runners it is absent:
# keep the committed src/lib/en-gloss.ts instead of failing the build.
IPA_FILE = os.environ.get("IPA_EN_US", "/workspace/english-sayhi-data/ipa_en_US.txt")
GLOSS_OUT = os.path.join(ROOT, "src/lib/en-gloss.ts")
if not os.path.exists(IPA_FILE) and os.path.exists(GLOSS_OUT):
    print("build-en-gloss: IPA dictionary not found, keeping committed src/lib/en-gloss.ts")
    sys.exit(0)
for line in open(IPA_FILE, encoding="utf-8"):
    if "\t" in line:
        w, i = line.rstrip("\n").split("\t", 1)
        i = i.split(",")[0].strip()
        i = re.sub(r"i(?![ːəɪeæʊoʌɑɔ]|$|/)", "iː", i); i = re.sub(r"u(?![ːəɪ])", "uː", i)
        i = i.replace("ˈə", "ˈʌ").replace("ˌə", "ˌʌ")
        i = i.replace("ɫ", "l").replace("ɹ", "r").replace("ɝ", "ɜr").replace("ɚ", "ər")
        if len(re.findall(r"[aeiouæɑɔəɛɪʊʌɜ]+", i)) <= 1: i = i.replace("ˈ", "").replace("ˌ", "")   # one syllable: no stress mark
        i = re.sub(r"ˈ([^aeiouæɑɔəɛɪʊʌɜ]*)ə", r"ˈ\1ʌ", i)   # stressed schwa -> ʌ
        i = re.sub(r"^hw", "w", i).replace("ˈhw", "ˈw")
        IPA.setdefault(w.lower(), i)
IRREG = {"is": ("be", "be3"), "am": ("be", "be1"), "are": ("be", "bepl"), "was": ("be", "past"), "were": ("be", "past"),
         "been": ("be", "pp"), "being": ("be", "ing"), "has": ("have", "3s"), "had": ("have", "past"), "does": ("do", "3s"),
         "did": ("do", "past"), "done": ("do", "pp"), "went": ("go", "past"), "gone": ("go", "pp"), "goes": ("go", "3s"),
         "ate": ("eat", "past"), "eaten": ("eat", "pp"), "saw": ("see", "past"), "seen": ("see", "pp"), "met": ("meet", "past"),
         "got": ("get", "past"), "left": ("leave", "past"), "came": ("come", "past"), "made": ("make", "past"), "took": ("take", "past"),
         "gave": ("give", "past"), "said": ("say", "past"), "told": ("tell", "past"), "thought": ("think", "past"), "knew": ("know", "past"),
         "bought": ("buy", "past"), "sold": ("sell", "past"), "paid": ("pay", "past"), "spent": ("spend", "past"), "found": ("find", "past"),
         "felt": ("feel", "past"), "kept": ("keep", "past"), "brought": ("bring", "past"), "read": ("read", ""), "won": ("win", "past"),
         "lost": ("lose", "past"), "ran": ("run", "past"), "sat": ("sit", "past"), "stood": ("stand", "past"), "wrote": ("write", "past"),
         "written": ("write", "pp"), "children": ("child", "pl"), "people": ("person", "pl"), "men": ("man", "pl"), "women": ("woman", "pl"),
         "feet": ("foot", "pl"), "teeth": ("tooth", "pl"), "better": ("good", "comp"), "best": ("good", "sup"), "worse": ("bad", "comp"),
         "worst": ("bad", "sup"), "me": ("me", ""), "him": ("him", ""), "her": ("her", ""), "us": ("us", ""), "them": ("them", ""),
         "began": ("begin", "past"), "drove": ("drive", "past"), "fell": ("fall", "past"), "grew": ("grow", "past"), "heard": ("hear", "past"),
         "held": ("hold", "past"), "slept": ("sleep", "past"), "swam": ("swim", "past"), "taught": ("teach", "past"), "understood": ("understand", "past"),
         "wore": ("wear", "past"), "chose": ("choose", "past"), "broke": ("break", "past"), "put": ("put", ""), "cut": ("cut", ""), "let": ("let", ""),
         "set": ("set", ""), "hit": ("hit", ""), "cost": ("cost", ""), "shut": ("shut", ""), "lay": ("lie", "past"), "rose": ("rise", "past"),
         "became": ("become", "past"), "forgot": ("forget", "past"), "flew": ("fly", "past"), "drank": ("drink", "past"), "sang": ("sing", "past"),
         "spoke": ("speak", "past"), "woke": ("wake", "past"), "led": ("lead", "past"), "dealt": ("deal", "past"), "meant": ("mean", "past"),
         "built": ("build", "past"), "sent": ("send", "past"), "showed": ("show", "past"), "lives": ("live", "3s"), "leaves": ("leave", "3s")}
CONTR = {"i'm": ("I am", "contr"), "it's": ("it is", "contr"), "that's": ("that is", "contr"), "let's": ("let us", "lets"),
         "don't": ("do not", "neg"), "doesn't": ("does not", "neg"), "didn't": ("did not", "neg"), "isn't": ("is not", "neg"),
         "aren't": ("are not", "neg"), "can't": ("cannot", "neg"), "won't": ("will not", "neg"), "i'll": ("I will", "contr"),
         "you're": ("you are", "contr"), "he's": ("he is", "contr"), "she's": ("she is", "contr"), "we're": ("we are", "contr"),
         "they're": ("they are", "contr"), "what's": ("what is", "contr"), "there's": ("there is", "contr"), "i've": ("I have", "contr"),
         "wasn't": ("was not", "neg"), "weren't": ("were not", "neg"), "you'll": ("you will", "contr"), "we'll": ("we will", "contr"),
         "where's": ("where is", "contr"), "who's": ("who is", "contr"), "o'clock": ("o'clock", "")}
NOTE = {  # vi | zh | hi | id
    "3s": ("Động từ thêm -s/-es vì chủ ngữ là he/she/it (hiện tại đơn).", "主语是 he/she/it，一般现在时动词加 -s/-es。", "कर्ता he/she/it होने पर वर्तमान काल में क्रिया में -s/-es जुड़ता है।", "Kata kerja diberi -s/-es karena subjeknya he/she/it (present simple)."),
    "past": ("Dạng quá khứ của động từ.", "动词的过去式。", "क्रिया का भूतकाल रूप।", "Bentuk lampau kata kerja."),
    "pp": ("Quá khứ phân từ (dùng sau have/has hoặc trong câu bị động).", "过去分词（用在 have/has 后或被动句中）。", "भूतकालिक कृदंत (have/has के बाद या कर्मवाच्य में)।", "Participle lampau (setelah have/has atau dalam kalimat pasif)."),
    "ing": ("Dạng V-ing: hành động đang diễn ra hoặc danh động từ.", "-ing 形式：表示正在进行或作动名词。", "-ing रूप: चल रही क्रिया या क्रियावाचक संज्ञा।", "Bentuk -ing: sedang berlangsung atau kata benda verbal."),
    "pl": ("Danh từ số nhiều.", "名词复数。", "बहुवचन संज्ञा।", "Kata benda jamak."),
    "comp": ("Dạng so sánh hơn.", "比较级。", "तुलनात्मक रूप।", "Bentuk perbandingan (lebih)."),
    "sup": ("Dạng so sánh nhất.", "最高级。", "सर्वोत्तम रूप।", "Bentuk superlatif (paling)."),
    "be1": ("Dạng của be đi với I.", "be 与 I 搭配的形式。", "I के साथ be का रूप।", "Bentuk be untuk I."),
    "be3": ("Dạng của be đi với he/she/it và danh từ số ít.", "be 与 he/she/it 及单数名词搭配的形式。", "he/she/it और एकवचन के साथ be का रूप।", "Bentuk be untuk he/she/it dan kata benda tunggal."),
    "bepl": ("Dạng của be đi với you/we/they và danh từ số nhiều.", "be 与 you/we/they 及复数名词搭配的形式。", "you/we/they और बहुवचन के साथ be का रूप।", "Bentuk be untuk you/we/they dan kata benda jamak."),
    "contr": ("Dạng viết tắt của {full}.", "{full} 的缩写形式。", "{full} का संक्षिप्त रूप।", "Bentuk singkat dari {full}."),
    "neg": ("Dạng phủ định viết tắt của {full}.", "{full} 的否定缩写。", "{full} का नकारात्मक संक्षिप्त रूप।", "Bentuk negatif singkat dari {full}."),
    "lets": ("Let's = let us: rủ cùng làm gì.", "Let's = let us：提议一起做某事。", "Let's = let us: साथ में कुछ करने का सुझाव।", "Let's = let us: mengajak melakukan sesuatu."),
    "name": ("Tên riêng, luôn viết hoa.", "专有名词（人名），首字母大写。", "व्यक्तिवाचक नाम, हमेशा बड़े अक्षर से।", "Nama diri, selalu huruf kapital."),
    "poss": ("'s chỉ sự sở hữu: của {base}.", "'s 表示所属：{base} 的。", "'s स्वामित्व दिखाता है: {base} का।", "'s menunjukkan kepemilikan: milik {base}."),
}
def lemma_of(w):
    lw = w.lower()
    if lw in CONTR: return CONTR[lw][0], CONTR[lw][1]
    if lw in IRREG: return IRREG[lw]
    if lw in lex: return lw, ""
    cands = []
    if lw.endswith("ies"): cands.append((lw[:-3] + "y", "S"))
    if lw.endswith("es"): cands.append((lw[:-2], "S"))
    if lw.endswith("s"): cands.append((lw[:-1], "S"))
    if lw.endswith("ied"): cands.append((lw[:-3] + "y", "past"))
    if lw.endswith("ed"): cands += [(lw[:-2], "past"), (lw[:-1], "past")]
    if len(lw) > 4 and lw.endswith("ed") and lw[-3] == lw[-4]: cands.append((lw[:-3], "past"))
    if lw.endswith("ing"): cands += [(lw[:-3], "ing"), (lw[:-3] + "e", "ing")]
    if len(lw) > 5 and lw.endswith("ing") and lw[-4] == lw[-5]: cands.append((lw[:-4], "ing"))
    for c, kind in cands:
        if c in lex:
            if kind == "S": kind = "3s" if lex[c]["pos"] in ("động từ",) else "pl"
            return c, kind
    return lw, ""
out, missing = {}, set()
for t in texts:
    for tok in re.findall(TOKEN, t.replace("\u2019", "'")):
        lw = tok.lower()
        if lw in out: continue
        poss = lw.endswith("'s") and lw not in CONTR
        base = lw[:-2] if poss else lw
        if tok[0].isupper() and (tok.rstrip("'s") in names or base.capitalize() in names) and base not in lex:
            nm = tok[:-2] if poss else tok
            n = NOTE["poss" if poss else "name"]
            out[lw] = [nm, IPA.get(base, ""), "tên riêng", nm, SEP.join([nm, nm, nm]), n[0].format(base=nm), SEP.join(x.format(base=nm) for x in n[1:])]
            continue
        lem, kind = lemma_of(base)
        key = lem.lower() if kind not in ("contr", "neg", "lets") else None
        if kind in ("contr", "neg", "lets"):
            parts = lem.split()
            g = [lex.get(IRREG.get(p.lower(), (p.lower(),))[0]) for p in parts]
            if not all(g): missing.add(lw); continue
            vi = " + ".join(x["vi"].split(",")[0] for x in g)
            th = SEP.join(" + ".join(x["th"].split(SEP)[i].split("；")[0].split(",")[0] for x in g) for i in range(3))
            n = NOTE[kind]
            out[lw] = [lem, IPA.get(lw, ""), "viết tắt", vi, th, n[0].format(full=lem), SEP.join(x.format(full=lem) for x in n[1:])]
            continue
        g = lex.get(key)
        if not g: missing.add(lw); continue
        n = NOTE.get(kind) if kind else None
        if poss:
            n = tuple(x.format(base=base) for x in NOTE["poss"])
        ipa = (g["ipa"] if base == lem.lower() and g["ipa"] else "") or IPA.get(base) or g["ipa"]
        if ipa and not ipa.startswith("/"): ipa = "/" + ipa.strip("/") + "/"
        ipa = ipa.replace("/hw", "/w").replace("ˈhw", "ˈw")
        out[lw] = [lem, ipa, g["pos"], g["vi"], g["th"], n[0] if n else "", SEP.join(n[1:]) if n else ""]
# Case-sensitive: capital "May" in the course is always the month, lowercase "may" the modal verb.
if any(re.search(r"(?<=[a-z,] )May\b", t) for t in texts):
    out["May"] = ["May", "/meɪ/", "danh từ", "tháng Năm", SEP.join(["五月", "मई (महीना)", "Mei (bulan)"]), "Tên tháng, luôn viết hoa.", SEP.join(["月份名称，首字母大写。", "महीने का नाम, हमेशा बड़े अक्षर से।", "Nama bulan, selalu huruf kapital."])]
os.makedirs(os.path.join(ROOT, "tools"), exist_ok=True)
open(os.path.join(ROOT, "tools/en-gloss-missing.txt"), "w").write("\n".join(sorted(missing)) + "\n")
body = ",\n".join(f"  {json.dumps(k, ensure_ascii=False)}: {json.dumps(v, ensure_ascii=False)}" for k, v in sorted(out.items()))
open(os.path.join(ROOT, "src/lib/en-gloss.ts"), "w", encoding="utf-8").write(
    "/** English word glosses for tap-to-translate and Phân tích. Generated by scripts/course-en/build-en-gloss.py. */\n"
    "/** surface (lowercase) -> [lemma, IPA, part of speech (vi), meaning vi, meaning zh␞hi␞id, note vi, note zh␞hi␞id] */\n"
    "export const EN_GLOSS: Record<string, [string, string, string, string, string, string, string]> = {\n" + body + "\n};\n")
print(f"en-gloss: {len(out)} forms, {len(missing)} missing")
