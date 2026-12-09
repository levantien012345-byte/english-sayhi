# Topic L1-1: Greetings & introductions. Hand-written; translations vi / zh (Simplified) / hi / id.
def g(vi, zh, hi, id): return {"vi": vi, "zh": zh, "hi": hi, "id": id}

VOICES = {"Minh": "en-US-BrianNeural", "Emma": "en-GB-MaisieNeural", "Lan": "en-US-EmmaNeural"}
TITLE = g("Chào hỏi và làm quen", "打招呼和认识新朋友", "अभिवादन और परिचय", "Menyapa dan berkenalan")
ICON = "👋"
SCENE = {"place": "school courtyard, early morning", "characters": ["Minh (Vietnamese boy, 16)", "Emma (British girl, 16, new exchange student)"]}

# word, ipa, pos(vi), emoji(twemoji code is computed), meaning, [(example, ipa-less translation)]
WORDS = [
 ("I", "/aɪ/", "đại từ", "🙋", g("tôi", "我", "मैं", "saya, aku"), [
   ("I am Minh.", g("Tôi là Minh.", "我是明。", "मैं मिन्ह हूँ।", "Saya Minh.")),
   ("I am a student.", g("Tôi là học sinh.", "我是学生。", "मैं एक छात्र हूँ।", "Saya seorang pelajar."))]),
 ("you", "/juː/", "đại từ", "🫵", g("bạn", "你", "तुम, आप", "kamu, Anda"), [
   ("Are you Emma?", g("Bạn là Emma phải không?", "你是艾玛吗？", "क्या तुम एम्मा हो?", "Apakah kamu Emma?")),
   ("You are my friend.", g("Bạn là bạn của tôi.", "你是我的朋友。", "तुम मेरे दोस्त हो।", "Kamu temanku."))]),
 ("he", "/hiː/", "đại từ", "👨", g("anh ấy, cậu ấy", "他", "वह (पुरुष)", "dia (laki-laki)"), [
   ("He is my brother.", g("Cậu ấy là anh trai tôi.", "他是我哥哥。", "वह मेरा भाई है।", "Dia saudara laki-lakiku.")),
   ("He is a teacher.", g("Anh ấy là giáo viên.", "他是老师。", "वह एक शिक्षक है।", "Dia seorang guru."))]),
 ("she", "/ʃiː/", "đại từ", "👩", g("cô ấy, chị ấy", "她", "वह (स्त्री)", "dia (perempuan)"), [
   ("She is from London.", g("Cô ấy đến từ London.", "她来自伦敦。", "वह लंदन से है।", "Dia berasal dari London.")),
   ("She is very nice.", g("Cô ấy rất dễ thương.", "她人很好。", "वह बहुत अच्छी है।", "Dia sangat baik."))]),
 ("name", "/neɪm/", "danh từ", "📛", g("tên", "名字", "नाम", "nama"), [
   ("What is your name?", g("Bạn tên là gì?", "你叫什么名字？", "तुम्हारा नाम क्या है?", "Siapa namamu?")),
   ("My name is Minh.", g("Tên tôi là Minh.", "我的名字叫明。", "मेरा नाम मिन्ह है।", "Nama saya Minh."))]),
 ("meet", "/miːt/", "động từ", "🤝", g("gặp, làm quen", "见面；认识", "मिलना", "bertemu"), [
   ("Nice to meet you.", g("Rất vui được gặp bạn.", "很高兴认识你。", "आपसे मिलकर खुशी हुई।", "Senang bertemu denganmu.")),
   ("I meet my friend at school.", g("Tôi gặp bạn tôi ở trường.", "我在学校见到我的朋友。", "मैं स्कूल में अपने दोस्त से मिलता हूँ।", "Aku bertemu temanku di sekolah."))]),
 ("friend", "/frend/", "danh từ", "🧑‍🤝‍🧑", g("bạn, bạn bè", "朋友", "दोस्त", "teman"), [
   ("This is my friend Emma.", g("Đây là bạn tôi, Emma.", "这是我的朋友艾玛。", "यह मेरी दोस्त एम्मा है।", "Ini temanku, Emma.")),
   ("He is a good friend.", g("Cậu ấy là một người bạn tốt.", "他是一个好朋友。", "वह एक अच्छा दोस्त है।", "Dia teman yang baik."))]),
 ("nice", "/naɪs/", "tính từ", "😊", g("tốt, dễ chịu, dễ thương", "好的；令人愉快的", "अच्छा, प्यारा", "baik, menyenangkan"), [
   ("It is a nice day.", g("Hôm nay là một ngày đẹp trời.", "今天天气真好。", "आज अच्छा दिन है।", "Hari ini menyenangkan.")),
   ("You are very nice.", g("Bạn thật tốt bụng.", "你人真好。", "तुम बहुत अच्छे हो।", "Kamu baik sekali."))]),
 ("please", "/pliːz/", "trạng từ", "💁", g("làm ơn, vui lòng", "请", "कृपया", "tolong, silakan"), [
   ("Please sit down.", g("Mời bạn ngồi.", "请坐。", "कृपया बैठिए।", "Silakan duduk.")),
   ("Say your name, please.", g("Bạn nói tên mình nhé.", "请说你的名字。", "कृपया अपना नाम बताइए।", "Tolong sebutkan namamu."))]),
 ("thank", "/θæŋk/", "động từ", "🙏", g("cảm ơn", "感谢；谢谢", "धन्यवाद देना", "berterima kasih"), [
   ("Thank you very much.", g("Cảm ơn bạn rất nhiều.", "非常感谢你。", "आपका बहुत-बहुत धन्यवाद।", "Terima kasih banyak.")),
   ("Thank you, Emma.", g("Cảm ơn nhé, Emma.", "谢谢你，艾玛。", "धन्यवाद, एम्मा।", "Terima kasih, Emma."))]),
 ("good", "/ɡʊd/", "tính từ", "👍", g("tốt, hay, giỏi", "好的", "अच्छा", "baik, bagus"), [
   ("Good morning!", g("Chào buổi sáng!", "早上好！", "सुप्रभात!", "Selamat pagi!")),
   ("This is a good school.", g("Đây là một ngôi trường tốt.", "这是一所好学校。", "यह एक अच्छा स्कूल है।", "Ini sekolah yang bagus."))]),
 ("morning", "/ˈmɔːrnɪŋ/", "danh từ", "🌅", g("buổi sáng", "早上；上午", "सुबह", "pagi"), [
   ("I go to school in the morning.", g("Tôi đi học vào buổi sáng.", "我早上去上学。", "मैं सुबह स्कूल जाता हूँ।", "Aku pergi ke sekolah pada pagi hari.")),
   ("See you tomorrow morning.", g("Hẹn gặp bạn sáng mai.", "明天早上见。", "कल सुबह मिलते हैं।", "Sampai jumpa besok pagi."))]),
]

SENTENCES = [
 ("Hello! My name is Minh.", g("Xin chào! Tên tôi là Minh.", "你好！我叫明。", "नमस्ते! मेरा नाम मिन्ह है।", "Halo! Nama saya Minh.")),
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
   ("I am Minh. You are Emma.", g("Tôi là Minh. Bạn là Emma.", "我是明。你是艾玛。", "मैं मिन्ह हूँ। तुम एम्मा हो।", "Saya Minh. Kamu Emma.")),
   ("She is my friend.", g("Cô ấy là bạn tôi.", "她是我的朋友。", "वह मेरी दोस्त है।", "Dia temanku.")),
 ],
}

READING = {
 "title": g("Bạn mới ở trường", "学校里的新朋友", "स्कूल में नई दोस्त", "Teman baru di sekolah"),
 "text": "Good morning! My name is Minh. I am a student. This is Emma. She is from London. She is my new friend. Emma is very nice. Nice to meet you, Emma!",
 "meaning": g(
   "Chào buổi sáng! Tên tôi là Minh. Tôi là học sinh. Đây là Emma. Cô ấy đến từ London. Cô ấy là bạn mới của tôi. Emma rất dễ thương. Rất vui được gặp bạn, Emma!",
   "早上好！我叫明。我是学生。这是艾玛。她来自伦敦。她是我的新朋友。艾玛人很好。很高兴认识你，艾玛！",
   "सुप्रभात! मेरा नाम मिन्ह है। मैं एक छात्र हूँ। यह एम्मा है। वह लंदन से है। वह मेरी नई दोस्त है। एम्मा बहुत अच्छी है। तुमसे मिलकर खुशी हुई, एम्मा!",
   "Selamat pagi! Nama saya Minh. Saya seorang pelajar. Ini Emma. Dia berasal dari London. Dia teman baruku. Emma sangat baik. Senang bertemu denganmu, Emma!"),
}

# Dialogue (bài khóa): 8 lines, each line gets its own picture.
DIALOGUE = [
 ("Minh", "Good morning! I'm Minh.", g("Chào buổi sáng! Mình là Minh.", "早上好！我是明。", "सुप्रभात! मैं मिन्ह हूँ।", "Selamat pagi! Aku Minh."), "minh-wave"),
 ("Emma", "Hi, Minh! My name is Emma.", g("Chào Minh! Tên mình là Emma.", "你好，明！我叫艾玛。", "हाय, मिन्ह! मेरा नाम एम्मा है।", "Hai, Minh! Namaku Emma."), "emma-smile"),
 ("Minh", "Nice to meet you, Emma.", g("Rất vui được gặp bạn, Emma.", "很高兴认识你，艾玛。", "तुमसे मिलकर खुशी हुई, एम्मा।", "Senang bertemu denganmu, Emma."), "handshake"),
 ("Emma", "Nice to meet you too.", g("Mình cũng rất vui được gặp bạn.", "我也很高兴认识你。", "मुझे भी तुमसे मिलकर खुशी हुई।", "Senang bertemu denganmu juga."), "emma-smile"),
 ("Minh", "Are you a new student?", g("Bạn là học sinh mới à?", "你是新同学吗？", "क्या तुम नई छात्रा हो?", "Apakah kamu murid baru?"), "minh-ask"),
 ("Emma", "Yes, I am. I'm from London.", g("Ừ, đúng rồi. Mình đến từ London.", "是的。我来自伦敦。", "हाँ। मैं लंदन से हूँ।", "Ya. Aku dari London."), "emma-talk"),
 ("Minh", "This is my friend Lan. She is very nice.", g("Đây là bạn mình, Lan. Bạn ấy dễ thương lắm.", "这是我的朋友兰。她人很好。", "यह मेरी दोस्त लान है। वह बहुत अच्छी है।", "Ini temanku Lan. Dia baik sekali."), "three"),
 ("Emma", "Hello, Lan! Thank you, Minh.", g("Chào Lan! Cảm ơn Minh nhé.", "你好，兰！谢谢你，明。", "नमस्ते, लान! धन्यवाद, मिन्ह।", "Halo, Lan! Terima kasih, Minh."), "three-wave"),
]
CHIPS = [("I'm …", g("Tôi là …", "我是……", "मैं … हूँ", "Saya …")), ("My name is …", g("Tên tôi là …", "我叫……", "मेरा नाम … है", "Nama saya …")), ("Nice to meet you", g("Rất vui được gặp bạn", "很高兴认识你", "मिलकर खुशी हुई", "Senang bertemu")), ("This is …", g("Đây là …", "这是……", "यह … है", "Ini …"))]
ARRANGE_MID = ("My name is Minh.", g("Tên tôi là Minh.", "我叫明。", "मेरा नाम मिन्ह है।", "Nama saya Minh."))
ARRANGE_END = ("She is my friend.", g("Cô ấy là bạn tôi.", "她是我的朋友。", "वह मेरी दोस्त है।", "Dia temanku."))
