# Topic L1-1: Greetings & introductions. Hand-written; translations vi / zh (Simplified) / hi / id.
def g(vi, zh, hi, id): return {"vi": vi, "zh": zh, "hi": hi, "id": id}

VOICES = {"Linh": "en-US-AvaNeural", "Oliver": "en-GB-ThomasNeural", "Ayo": "en-US-AndrewNeural"}
TITLE = g("Chào hỏi và làm quen", "打招呼和认识新朋友", "अभिवादन और परिचय", "Menyapa dan berkenalan")
ICON = "👋"
SCENE = {"place": "sunny school courtyard with trees and benches, early morning", "characters": ["Linh (Vietnamese girl, 16)", "Oliver (British boy, 16, new student)", "Ayo (Nigerian boy, 16, class monitor)"]}
# v2 lesson (SayHi upgrade v2 + update 10/11): own cast, 8 lines, 6-7 words that all appear in the dialogue, talking MP4 clips.
V2 = True
CAST = [
 {"id": "linh", "name": "Linh", "voice": "en-US-AvaNeural", "look": "Vietnamese girl ~16, long straight black hair in a low side ponytail with a small white flower clip, round friendly face, light lavender cardigan over a white blouse, navy pleated skirt, brown satchel"},
 {"id": "oliver", "name": "Oliver", "voice": "en-GB-ThomasNeural", "look": "British boy ~16, wavy light-brown hair with a side fringe, freckles, green eyes, dark-green school blazer over a white shirt, grey trousers, black rucksack on one shoulder"},
 {"id": "ayo", "name": "Ayo", "voice": "en-US-AndrewNeural", "look": "Nigerian boy ~16, short black twists, warm brown skin, big smile, bright orange hoodie, dark jeans, white sneakers"},
]

# word, ipa, pos(vi), emoji(twemoji code is computed), meaning, [(example, ipa-less translation)]
WORDS = [
 ("morning", "/ˈmɔːrnɪŋ/", "danh từ", "🌅", g("buổi sáng", "早上；上午", "सुबह", "pagi"), [
   ("I go to school in the morning.", g("Tôi đi học vào buổi sáng.", "我早上去上学。", "मैं सुबह स्कूल जाता हूँ।", "Aku pergi ke sekolah pada pagi hari.")),
   ("See you tomorrow morning.", g("Hẹn gặp bạn sáng mai.", "明天早上见。", "कल सुबह मिलते हैं।", "Sampai jumpa besok pagi."))]),
 ("name", "/neɪm/", "danh từ", "📛", g("tên", "名字", "नाम", "nama"), [
   ("What is your name?", g("Bạn tên là gì?", "你叫什么名字？", "तुम्हारा नाम क्या है?", "Siapa namamu?")),
   ("My name is Linh.", g("Tên tôi là Linh.", "我叫玲。", "मेरा नाम लिन्ह है।", "Nama saya Linh."))]),
 ("hello", "/həˈloʊ/", "thán từ", "👋", g("xin chào", "你好", "नमस्ते", "halo"), [
   ("Hello! How are you?", g("Xin chào! Bạn khỏe không?", "你好！你好吗？", "नमस्ते! आप कैसे हैं?", "Halo! Apa kabar?")),
   ("Say hello to your teacher.", g("Hãy chào thầy cô của bạn.", "跟你的老师打个招呼。", "अपने शिक्षक को नमस्ते कहो।", "Sapa gurumu."))]),
 ("welcome", "/ˈwelkəm/", "thán từ", "🤗", g("chào mừng", "欢迎", "स्वागत है", "selamat datang"), [
   ("Welcome to our school!", g("Chào mừng bạn đến trường của chúng mình!", "欢迎来到我们学校！", "हमारे स्कूल में आपका स्वागत है!", "Selamat datang di sekolah kami!")),
   ("Welcome home, Dad.", g("Bố về rồi ạ.", "爸爸，欢迎回家。", "घर पर स्वागत है, पापा।", "Selamat datang di rumah, Ayah."))]),
 ("meet", "/miːt/", "động từ", "🤝", g("gặp, làm quen", "见面；认识", "मिलना", "bertemu"), [
   ("Nice to meet you.", g("Rất vui được gặp bạn.", "很高兴认识你。", "आपसे मिलकर खुशी हुई।", "Senang bertemu denganmu.")),
   ("I meet my friend at school.", g("Tôi gặp bạn tôi ở trường.", "我在学校见到我的朋友。", "मैं स्कूल में अपने दोस्त से मिलता हूँ।", "Aku bertemu temanku di sekolah."))]),
 ("friend", "/frend/", "danh từ", "🧑‍🤝‍🧑", g("bạn, bạn bè", "朋友", "दोस्त", "teman"), [
   ("This is my friend Oliver.", g("Đây là bạn tôi, Oliver.", "这是我的朋友奥利弗。", "यह मेरा दोस्त ओलिवर है।", "Ini temanku Oliver.")),
   ("He is a good friend.", g("Cậu ấy là một người bạn tốt.", "他是一个好朋友。", "वह एक अच्छा दोस्त है।", "Dia teman yang baik."))]),
 ("classmate", "/ˈklæsmeɪt/", "danh từ", "🎒", g("bạn cùng lớp", "同班同学", "सहपाठी", "teman sekelas"), [
   ("She is my classmate.", g("Bạn ấy là bạn cùng lớp của tôi.", "她是我的同班同学。", "वह मेरी सहपाठी है।", "Dia teman sekelasku.")),
   ("We are classmates now.", g("Giờ chúng mình là bạn cùng lớp rồi.", "我们现在是同班同学了。", "अब हम सहपाठी हैं।", "Sekarang kita teman sekelas."))]),
]

SENTENCES = [
 ("Hello! My name is Linh.", g("Xin chào! Tên tôi là Linh.", "你好！我叫玲。", "नमस्ते! मेरा नाम लिन्ह है।", "Halo! Nama saya Linh.")),
 ("What is your name?", g("Bạn tên là gì?", "你叫什么名字？", "तुम्हारा नाम क्या है?", "Siapa namamu?")),
 ("Nice to meet you.", g("Rất vui được gặp bạn.", "很高兴认识你。", "आपसे मिलकर खुशी हुई।", "Senang bertemu denganmu.")),
 ("She is my friend.", g("Cô ấy là bạn tôi.", "她是我的朋友。", "वह मेरी दोस्त है।", "Dia temanku.")),
]

GRAMMAR = {
 "title": g("Động từ “to be”: am / is / are", "动词 “to be”：am / is / are", "क्रिया “to be”: am / is / are", "Kata kerja “to be”: am / is / are"),
 "pattern": "I am · You are · He / She is",
 "explain": g(
   "Đi với I dùng am, với you dùng are, với he / she dùng is. Nói nhanh: I'm, you're, he's, she's.",
   "I 后面用 am，you 后面用 are，he / she 后面用 is。口语缩写：I'm、you're、he's、she's。",
   "I के साथ am, you के साथ are, और he / she के साथ is आता है। बोलचाल में: I'm, you're, he's, she's।",
   "I memakai am, you memakai are, he / she memakai is. Bentuk singkat: I'm, you're, he's, she's."),
 "examples": [
   ("I am Linh. You are Oliver.", g("Tôi là Linh. Bạn là Oliver.", "我是玲。你是奥利弗。", "मैं लिन्ह हूँ। तुम ओलिवर हो।", "Saya Linh. Kamu Oliver.")),
   ("She is my friend.", g("Cô ấy là bạn tôi.", "她是我的朋友。", "वह मेरी दोस्त है।", "Dia temanku.")),
 ],
}

READING = {
 "title": g("Bạn mới ở trường", "学校里的新朋友", "स्कूल में नया दोस्त", "Teman baru di sekolah"),
 "text": "Good morning! My name is Linh. I am a student. This is Oliver. He is from London. He is my new friend. Oliver is very nice. Nice to meet you, Oliver!",
 "meaning": g("Chào buổi sáng! Tên tôi là Linh. Tôi là học sinh. Đây là Oliver. Bạn ấy đến từ London. Bạn ấy là bạn mới của tôi. Oliver rất dễ thương. Rất vui được gặp bạn, Oliver!", "早上好！我叫玲。我是学生。这是奥利弗。他来自伦敦。他是我的新朋友。奥利弗人很好。很高兴认识你，奥利弗！", "सुप्रभात! मेरा नाम लिन्ह है। मैं एक छात्रा हूँ। यह ओलिवर है। वह लंदन से है। वह मेरा नया दोस्त है। ओलिवर बहुत अच्छा है। तुमसे मिलकर खुशी हुई, ओलिवर!", "Selamat pagi! Nama saya Linh. Saya seorang pelajar. Ini Oliver. Dia berasal dari London. Dia teman baruku. Oliver sangat baik. Senang bertemu denganmu, Oliver!"),
}

# Dialogue (bài khóa): 8 lines, each line gets its own picture.
DIALOGUE = [
 ("Linh", "Good morning! Are you new here?", g("Chào buổi sáng! Bạn mới đến đây à?", "早上好！你是新来的吗？", "सुप्रभात! क्या तुम यहाँ नए हो?", "Selamat pagi! Kamu baru di sini?"), "linh-ask"),
 ("Oliver", "Yes, I am. My name is Oliver.", g("Ừ, đúng rồi. Tên mình là Oliver.", "是的。我叫奥利弗。", "हाँ। मेरा नाम ओलिवर है।", "Ya. Namaku Oliver."), "oliver-intro"),
 ("Linh", "Hello, Oliver! I'm Linh. Welcome to our school.", g("Chào Oliver! Mình là Linh. Chào mừng bạn đến trường tụi mình.", "你好，奥利弗！我是玲。欢迎来到我们学校。", "नमस्ते, ओलिवर! मैं लिन्ह हूँ। हमारे स्कूल में तुम्हारा स्वागत है।", "Halo, Oliver! Aku Linh. Selamat datang di sekolah kami."), "linh-welcome"),
 ("Oliver", "Thank you, Linh. Nice to meet you.", g("Cảm ơn Linh. Rất vui được gặp bạn.", "谢谢你，玲。很高兴认识你。", "धन्यवाद, लिन्ह। तुमसे मिलकर खुशी हुई।", "Terima kasih, Linh. Senang bertemu denganmu."), "oliver-thanks"),
 ("Ayo", "Hi, Linh! Who is your friend?", g("Chào Linh! Bạn của cậu là ai thế?", "嗨，玲！你的朋友是谁？", "हाय, लिन्ह! तुम्हारा दोस्त कौन है?", "Hai, Linh! Siapa temanmu?"), "ayo-ask"),
 ("Linh", "Ayo, this is Oliver. He is from London.", g("Ayo, đây là Oliver. Bạn ấy đến từ London.", "阿约，这是奥利弗。他来自伦敦。", "अयो, यह ओलिवर है। वह लंदन से है।", "Ayo, ini Oliver. Dia dari London."), "linh-introduce"),
 ("Ayo", "Nice to meet you, Oliver. We are classmates!", g("Rất vui được gặp bạn, Oliver. Tụi mình là bạn cùng lớp đó!", "很高兴认识你，奥利弗。我们是同班同学！", "तुमसे मिलकर खुशी हुई, ओलिवर। हम सहपाठी हैं!", "Senang bertemu denganmu, Oliver. Kita teman sekelas!"), "ayo-smile"),
 ("Oliver", "Thank you! Now I have two friends.", g("Cảm ơn nhé! Giờ mình có hai người bạn rồi.", "谢谢！现在我有两个朋友了。", "धन्यवाद! अब मेरे दो दोस्त हैं।", "Terima kasih! Sekarang aku punya dua teman."), "oliver-happy"),
]
CHIPS = [("I'm …", g("Tôi là …", "我是……", "मैं … हूँ", "Saya …")), ("My name is …", g("Tên tôi là …", "我叫……", "मेरा नाम … है", "Nama saya …")), ("Nice to meet you", g("Rất vui được gặp bạn", "很高兴认识你", "मिलकर खुशी हुई", "Senang bertemu")), ("This is …", g("Đây là …", "这是……", "यह … है", "Ini …"))]
ARRANGE_MID = ("My name is Oliver.", g("Tên tôi là Oliver.", "我叫奥利弗。", "मेरा नाम ओलिवर है।", "Nama saya Oliver."))
ARRANGE_END = ("She is my friend.", g("Cô ấy là bạn tôi.", "她是我的朋友。", "वह मेरी दोस्त है।", "Dia temanku."))
