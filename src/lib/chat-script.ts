/** Scripted chat partners, topics, and word-guess cards. No live users. */

/** English SayHi: `hanzi` holds the English line, `pinyin` stays empty, `th` packs zh␞hi␞id translations. */
export type ChatLine = { hanzi: string; pinyin: string; vi: string; th: string };

export type ChatTopic = {
  id: string;
  hanzi: string;
  pinyin: string;
  vi: string;
  th: string;
  lines: ChatLine[];
  hints: ChatLine[];
};

export type FaceId = "dragon" | "fox" | "panda" | "rabbit" | "cat" | "owl" | "bear";

export type ChatPartner = { id: string; name: string; face: FaceId };

export type GuessWord = ChatLine & { clue: ChatLine; options: string[] };

export const PARTNERS: ChatPartner[] = [
  { id: "ho", name: "Hồ", face: "fox" },
  { id: "gau", name: "Gấu", face: "panda" },
  { id: "tho", name: "Thỏ", face: "rabbit" },
  { id: "meo", name: "Mèo", face: "cat" },
  { id: "cu", name: "Cú", face: "owl" },
  { id: "mat", name: "Mật", face: "bear" },
];

const line = (hanzi: string, vi: string, th: string): ChatLine => ({ hanzi, pinyin: "", vi, th });

export const CHAT_TOPICS: ChatTopic[] = [
  {
    id: "du-lich",
    hanzi: "Do you have any travel plans?",
    pinyin: "",
    vi: "Bạn có kế hoạch du lịch nào gần đây không?",
    th: "你最近有旅行计划吗？␞क्या आपकी कोई यात्रा की योजना है?␞Apakah kamu punya rencana liburan?",
    lines: [
      line("Hi! Where do you want to go soon?", "Xin chào! Gần đây bạn muốn đi đâu?", "你好！你最近想去哪儿？␞नमस्ते! आप जल्द ही कहाँ जाना चाहते हैं?␞Halo! Kamu ingin pergi ke mana dalam waktu dekat?"),
      line("Do you want to go by plane or by train?", "Bạn muốn đi máy bay hay đi tàu?", "你想坐飞机还是坐火车？␞आप हवाई जहाज़ से जाना चाहते हैं या ट्रेन से?␞Kamu mau naik pesawat atau kereta?"),
      line("How many days will you go for?", "Bạn định đi mấy ngày?", "你打算去几天？␞आप कितने दिन के लिए जाएँगे?␞Kamu akan pergi berapa hari?"),
      line("Who do you want to go with?", "Bạn muốn đi với ai?", "你想和谁一起去？␞आप किसके साथ जाना चाहते हैं?␞Kamu ingin pergi dengan siapa?"),
      line("What is the weather like there?", "Thời tiết bên đó thế nào?", "那边的天气怎么样？␞वहाँ मौसम कैसा है?␞Bagaimana cuacanya di sana?"),
      line("That sounds nice. I want to go too.", "Nghe hay đấy, tôi cũng muốn đi.", "听起来不错，我也想去。␞अच्छा लगता है। मैं भी जाना चाहता हूँ।␞Kedengarannya bagus. Aku juga ingin pergi."),
    ],
    hints: [
      line("I want to go to the beach by plane, for about three days.", "Tôi muốn ra biển, đi máy bay, khoảng ba ngày.", "我想去海边，坐飞机，大概三天。␞मैं हवाई जहाज़ से समुद्र तट जाना चाहता हूँ, लगभग तीन दिन के लिए।␞Aku ingin ke pantai naik pesawat, sekitar tiga hari."),
      line("I want to go with my friends.", "Tôi muốn đi cùng bạn bè.", "我想和朋友一起去。␞मैं अपने दोस्तों के साथ जाना चाहता हूँ।␞Aku ingin pergi bersama teman-temanku."),
      line("I don't have a plan yet. I want to hear from everyone first.", "Tôi chưa có kế hoạch, muốn nghe mọi người trước.", "我还没有计划，想先听听大家的。␞मेरी अभी कोई योजना नहीं है। मैं पहले सबकी सुनना चाहता हूँ।␞Aku belum punya rencana. Aku ingin mendengar pendapat semua orang dulu."),
    ],
  },
  {
    id: "tien",
    hanzi: "How important is money to us?",
    pinyin: "",
    vi: "Tiền quan trọng như thế nào đối với chúng ta?",
    th: "钱对我们有多重要？␞पैसा हमारे लिए कितना ज़रूरी है?␞Seberapa penting uang bagi kita?",
    lines: [
      line("Do you think money is important?", "Bạn thấy tiền có quan trọng không?", "你觉得钱重要吗？␞क्या आपको लगता है कि पैसा ज़रूरी है?␞Menurutmu uang itu penting?"),
      line("How do you use your money every month?", "Mỗi tháng bạn dùng tiền thế nào?", "你每个月怎么用钱？␞आप हर महीने अपना पैसा कैसे खर्च करते हैं?␞Bagaimana kamu menggunakan uangmu setiap bulan?"),
      line("Do you save money?", "Bạn có để dành tiền không?", "你会存钱吗？␞क्या आप पैसे बचाते हैं?␞Apakah kamu menabung?"),
      line("What do you think about when you spend money?", "Khi tiêu tiền bạn nghĩ gì?", "花钱的时候你想什么？␞पैसे खर्च करते समय आप क्या सोचते हैं?␞Apa yang kamu pikirkan saat membelanjakan uang?"),
      line("Can you be happy without money?", "Không có tiền vẫn vui được không?", "没有钱也可以开心吗？␞क्या आप बिना पैसे के भी खुश रह सकते हैं?␞Bisakah kamu bahagia tanpa uang?"),
    ],
    hints: [
      line("Money is important, but friends are more important.", "Tiền quan trọng, nhưng bạn bè quan trọng hơn.", "钱很重要，但是朋友更重要。␞पैसा ज़रूरी है, लेकिन दोस्त ज़्यादा ज़रूरी हैं।␞Uang itu penting, tetapi teman lebih penting."),
      line("Every month I save a little first, then I spend.", "Mỗi tháng tôi để dành một ít rồi mới tiêu.", "我每个月先存一点，再花钱。␞हर महीने मैं पहले थोड़ा बचाता हूँ, फिर खर्च करता हूँ।␞Setiap bulan aku menabung sedikit dulu, baru membelanjakan."),
      line("I'm not good at saving money.", "Tôi không giỏi để dành tiền.", "我不太会存钱。␞मुझे पैसे बचाना ज़्यादा नहीं आता।␞Aku tidak pandai menabung."),
    ],
  },
  {
    id: "giao-thong",
    hanzi: "Tell me about public transport where you live.",
    pinyin: "",
    vi: "Hãy giới thiệu giao thông công cộng ở chỗ bạn.",
    th: "介绍一下你那儿的公共交通。␞अपने यहाँ की सार्वजनिक परिवहन के बारे में बताइए।␞Ceritakan tentang transportasi umum di tempatmu.",
    lines: [
      line("How do you get to school or work every day?", "Mỗi ngày bạn đi trường hay công ty bằng gì?", "你每天怎么去学校或者公司？␞आप रोज़ स्कूल या काम पर कैसे जाते हैं?␞Bagaimana kamu pergi ke sekolah atau kantor setiap hari?"),
      line("Is there a subway there?", "Ở đó có tàu điện ngầm không?", "那儿有地铁吗？␞क्या वहाँ मेट्रो है?␞Apakah di sana ada kereta bawah tanah?"),
      line("Is the bus convenient?", "Xe buýt có tiện không?", "公交车方便吗？␞क्या बस सुविधाजनक है?␞Apakah bus nyaman dan mudah?"),
      line("Is there a lot of traffic on the road?", "Trên đường hay kẹt xe không?", "路上经常堵车吗？␞क्या सड़क पर अक्सर जाम लगता है?␞Apakah jalanan sering macet?"),
      line("Which way do you think is best?", "Bạn thấy cách nào tốt nhất?", "你觉得哪种方式最好？␞आपको कौन-सा तरीका सबसे अच्छा लगता है?␞Menurutmu cara mana yang terbaik?"),
    ],
    hints: [
      line("I take the subway to work. It's pretty fast.", "Tôi đi tàu điện đến công ty, khá nhanh.", "我坐地铁去公司，挺快的。␞मैं मेट्रो से काम पर जाता हूँ। यह काफ़ी तेज़ है।␞Aku naik kereta bawah tanah ke kantor. Lumayan cepat."),
      line("The bus is very convenient, but sometimes it's slow.", "Xe buýt rất tiện, nhưng đôi khi rất chậm.", "公交车很方便，但是有时候很慢。␞बस बहुत सुविधाजनक है, लेकिन कभी-कभी धीमी होती है।␞Bus sangat praktis, tetapi kadang lambat."),
      line("I often ride a bike.", "Tôi hay đi xe đạp.", "我常常骑自行车。␞मैं अक्सर साइकिल चलाता हूँ।␞Aku sering naik sepeda."),
    ],
  },
  {
    id: "loc-dep",
    hanzi: "Do you use beauty filters?",
    pinyin: "",
    vi: "Có dùng bộ lọc làm đẹp không?",
    th: "你用美颜滤镜吗？␞क्या आप ब्यूटी फ़िल्टर इस्तेमाल करते हैं?␞Apakah kamu memakai filter kecantikan?",
    lines: [
      line("Do you use a filter when you take photos?", "Khi chụp ảnh bạn có dùng bộ lọc không?", "拍照的时候你用滤镜吗？␞तस्वीर लेते समय क्या आप फ़िल्टर लगाते हैं?␞Apakah kamu memakai filter saat memotret?"),
      line("Do you like photos to look natural or a little prettier?", "Bạn thích tự nhiên hơn hay đẹp hơn một chút?", "你喜欢自然一点，还是好看一点？␞आपको तस्वीर प्राकृतिक पसंद है या थोड़ी सुंदर?␞Kamu lebih suka foto yang natural atau sedikit lebih cantik?"),
      line("Can your friends tell when you use a filter?", "Bạn bè nhìn ra bộ lọc không?", "朋友看得出你用了滤镜吗？␞क्या आपके दोस्त पहचान लेते हैं कि आपने फ़िल्टर लगाया है?␞Apakah temanmu bisa tahu kamu memakai filter?"),
      line("Do you think filters are necessary?", "Bạn thấy bộ lọc có cần không?", "你觉得滤镜有必要吗？␞क्या आपको लगता है कि फ़िल्टर ज़रूरी हैं?␞Menurutmu apakah filter itu perlu?"),
    ],
    hints: [
      line("I use one sometimes, and sometimes I don't.", "Tôi đôi khi dùng, đôi khi không.", "我有时候用，有时候不用。␞मैं कभी-कभी लगाता हूँ, कभी नहीं लगाता।␞Kadang aku pakai, kadang tidak."),
      line("I prefer photos that look natural.", "Tôi thích ảnh trông tự nhiên hơn.", "我更喜欢自然的照片。␞मुझे प्राकृतिक दिखने वाली तस्वीरें ज़्यादा पसंद हैं।␞Aku lebih suka foto yang terlihat natural."),
      line("I don't think they're very necessary.", "Tôi thấy không cần lắm.", "我觉得不太需要。␞मुझे नहीं लगता कि वे बहुत ज़रूरी हैं।␞Menurutku tidak terlalu perlu."),
    ],
  },
  {
    id: "cuoi-tuan",
    hanzi: "What do you usually do on weekends?",
    pinyin: "",
    vi: "Cuối tuần bạn thường làm gì?",
    th: "你周末通常做什么？␞आप सप्ताहांत में आमतौर पर क्या करते हैं?␞Apa yang biasanya kamu lakukan di akhir pekan?",
    lines: [
      line("Are you free this weekend?", "Cuối tuần này bạn rảnh không?", "这个周末你有空吗？␞क्या आप इस सप्ताहांत खाली हैं?␞Apakah kamu senggang akhir pekan ini?"),
      line("Do you like staying home or going out?", "Bạn thích ở nhà hay ra ngoài?", "你喜欢在家还是出去玩？␞आपको घर पर रहना पसंद है या बाहर जाना?␞Kamu lebih suka di rumah atau pergi keluar?"),
      line("Do you often play sports?", "Bạn hay tập thể thao không?", "你常常运动吗？␞क्या आप अक्सर खेलकूद करते हैं?␞Apakah kamu sering berolahraga?"),
      line("What time do you usually go to bed?", "Tối bạn thường ngủ lúc mấy giờ?", "你晚上一般几点睡觉？␞आप रात को आमतौर पर कितने बजे सोते हैं?␞Jam berapa biasanya kamu tidur malam?"),
      line("We could have coffee together this weekend.", "Cuối tuần chúng ta có thể uống cà phê cùng nhau.", "周末我们可以一起喝咖啡。␞इस सप्ताहांत हम साथ में कॉफ़ी पी सकते हैं।␞Akhir pekan ini kita bisa minum kopi bersama."),
    ],
    hints: [
      line("On weekends I like to stay home and read.", "Cuối tuần tôi thích ở nhà đọc sách.", "周末我喜欢在家看书。␞सप्ताहांत में मुझे घर पर किताब पढ़ना पसंद है।␞Di akhir pekan aku suka di rumah membaca buku."),
      line("I often go out to meet my friends.", "Tôi hay ra ngoài gặp bạn.", "我常常出去见朋友。␞मैं अक्सर अपने दोस्तों से मिलने बाहर जाता हूँ।␞Aku sering keluar untuk bertemu teman."),
      line("I'm free this weekend.", "Cuối tuần này tôi rảnh.", "这个周末我有空。␞मैं इस सप्ताहांत खाली हूँ।␞Aku senggang akhir pekan ini."),
    ],
  },
  {
    id: "cong-viec",
    hanzi: "What kind of job do you like?",
    pinyin: "",
    vi: "Bạn thích công việc như thế nào?",
    th: "你喜欢什么样的工作？␞आपको किस तरह की नौकरी पसंद है?␞Kamu suka pekerjaan seperti apa?",
    lines: [
      line("What do you do now?", "Bây giờ bạn làm việc gì?", "你现在做什么工作？␞आप अभी क्या काम करते हैं?␞Sekarang kamu bekerja sebagai apa?"),
      line("Is your job busy?", "Công việc của bạn có bận không?", "你的工作忙吗？␞क्या आपका काम व्यस्त रहता है?␞Apakah pekerjaanmu sibuk?"),
      line("Do you like talking to other people?", "Bạn có thích nói chuyện với người khác không?", "你喜欢和别人聊天吗？␞क्या आपको दूसरों से बात करना पसंद है?␞Apakah kamu suka berbicara dengan orang lain?"),
      line("Do you want to change jobs in the future?", "Sau này bạn muốn đổi việc không?", "以后你想换工作吗？␞क्या आप आगे चलकर नौकरी बदलना चाहते हैं?␞Apakah kamu ingin ganti pekerjaan nanti?"),
    ],
    hints: [
      line("My job is a little busy, but I like it.", "Việc của tôi hơi bận, nhưng tôi thích.", "我的工作有点忙，但是我喜欢。␞मेरा काम थोड़ा व्यस्त है, लेकिन मुझे पसंद है।␞Pekerjaanku agak sibuk, tetapi aku menyukainya."),
      line("I like a quiet job.", "Tôi thích công việc yên tĩnh.", "我喜欢安静的工作。␞मुझे शांत काम पसंद है।␞Aku suka pekerjaan yang tenang."),
      line("I don't want to change right now.", "Bây giờ tôi chưa muốn đổi.", "我现在还不想换。␞मैं अभी बदलना नहीं चाहता।␞Aku belum ingin ganti sekarang."),
    ],
  },
  {
    id: "phim",
    hanzi: "What movies have you watched lately?",
    pinyin: "",
    vi: "Gần đây bạn xem phim gì?",
    th: "你最近看了什么电影？␞आपने हाल ही में कौन-सी फ़िल्में देखीं?␞Film apa yang kamu tonton belakangan ini?",
    lines: [
      line("Do you like watching movies?", "Bạn có thích xem phim không?", "你喜欢看电影吗？␞क्या आपको फ़िल्में देखना पसंद है?␞Apakah kamu suka menonton film?"),
      line("What kind of movies do you like?", "Bạn thích thể loại gì?", "你喜欢什么类型的电影？␞आपको किस तरह की फ़िल्में पसंद हैं?␞Kamu suka film jenis apa?"),
      line("Do you watch at home or at the cinema?", "Bạn xem ở nhà hay ra rạp?", "你在家看还是去电影院看？␞आप घर पर देखते हैं या सिनेमा में?␞Kamu menonton di rumah atau di bioskop?"),
      line("Are there any good movies out lately?", "Gần đây có phim hay không?", "最近有什么好电影吗？␞क्या हाल ही में कोई अच्छी फ़िल्म आई है?␞Apakah ada film bagus belakangan ini?"),
      line("We can go and watch one together.", "Chúng ta có thể đi xem cùng nhau.", "我们可以一起去看。␞हम साथ में देखने जा सकते हैं।␞Kita bisa pergi menonton bersama."),
    ],
    hints: [
      line("I like comedies, and I watch them at home.", "Tôi thích phim hài, xem ở nhà.", "我喜欢喜剧片，在家看。␞मुझे कॉमेडी फ़िल्में पसंद हैं, मैं घर पर देखता हूँ।␞Aku suka film komedi dan menontonnya di rumah."),
      line("I haven't watched a movie lately.", "Gần đây tôi chưa xem phim.", "最近我没有看电影。␞मैंने हाल ही में कोई फ़िल्म नहीं देखी।␞Belakangan ini aku belum menonton film."),
      line("I'd like to go to the cinema.", "Tôi muốn đi rạp.", "我想去电影院。␞मैं सिनेमा जाना चाहता हूँ।␞Aku ingin pergi ke bioskop."),
    ],
  },
  {
    id: "hoc",
    hanzi: "How do you study English?",
    pinyin: "",
    vi: "Bạn học tiếng Anh bằng cách nào?",
    th: "你是怎么学英语的？␞आप अंग्रेज़ी कैसे सीखते हैं?␞Bagaimana kamu belajar bahasa Inggris?",
    lines: [
      line("How long have you been studying English?", "Bạn học tiếng Anh bao lâu rồi?", "你学英语多久了？␞आप कितने समय से अंग्रेज़ी सीख रहे हैं?␞Sudah berapa lama kamu belajar bahasa Inggris?"),
      line("How long do you study every day?", "Mỗi ngày bạn học bao lâu?", "你每天学多久？␞आप रोज़ कितनी देर पढ़ते हैं?␞Berapa lama kamu belajar setiap hari?"),
      line("What do you find the hardest?", "Bạn thấy cái gì khó nhất?", "你觉得什么最难？␞आपको सबसे मुश्किल क्या लगता है?␞Menurutmu apa yang paling sulit?"),
      line("Do you like listening or speaking?", "Bạn thích nghe hay nói?", "你喜欢听还是说？␞आपको सुनना पसंद है या बोलना?␞Kamu lebih suka mendengarkan atau berbicara?"),
      line("Let's practice together.", "Chúng ta luyện cùng nhau nhé.", "我们一起练习吧。␞चलिए साथ में अभ्यास करते हैं।␞Ayo kita berlatih bersama."),
    ],
    hints: [
      line("I've studied for a few months, thirty minutes every day.", "Tôi học mấy tháng, mỗi ngày nửa tiếng.", "我学了几个月，每天半小时。␞मैंने कुछ महीने पढ़ा है, रोज़ आधा घंटा।␞Aku sudah belajar beberapa bulan, tiga puluh menit setiap hari."),
      line("I think pronunciation is the hardest.", "Tôi thấy phát âm khó nhất.", "我觉得发音最难。␞मुझे उच्चारण सबसे मुश्किल लगता है।␞Menurutku pengucapan yang paling sulit."),
      line("I like speaking, but I don't like writing very much.", "Tôi thích nói, không thích viết lắm.", "我喜欢说，不太喜欢写。␞मुझे बोलना पसंद है, लिखना ज़्यादा नहीं।␞Aku suka berbicara, tetapi tidak terlalu suka menulis."),
    ],
  },
  {
    id: "an-uong",
    hanzi: "What is your favorite food?",
    pinyin: "",
    vi: "Bạn thích ăn gì nhất?",
    th: "你最喜欢吃什么？␞आपका पसंदीदा खाना क्या है?␞Apa makanan favoritmu?",
    lines: [
      line("Do you like Vietnamese food or Western food?", "Bạn thích đồ Việt hay đồ Tây?", "你喜欢越南菜还是西餐？␞आपको वियतनामी खाना पसंद है या पश्चिमी खाना?␞Kamu suka makanan Vietnam atau makanan Barat?"),
      line("Can you eat spicy food?", "Bạn ăn cay được không?", "你能吃辣吗？␞क्या आप तीखा खा सकते हैं?␞Apakah kamu bisa makan pedas?"),
      line("What do you eat for breakfast?", "Bữa sáng bạn ăn gì?", "你早餐吃什么？␞आप नाश्ते में क्या खाते हैं?␞Apa yang kamu makan untuk sarapan?"),
      line("Would you like to recommend a dish?", "Bạn muốn giới thiệu một món không?", "你想推荐一道菜吗？␞क्या आप कोई व्यंजन सुझाना चाहेंगे?␞Maukah kamu merekomendasikan satu hidangan?"),
    ],
    hints: [
      line("I like rice and vegetables the most.", "Tôi thích ăn cơm và rau nhất.", "我最喜欢吃米饭和蔬菜。␞मुझे चावल और सब्ज़ियाँ सबसे ज़्यादा पसंद हैं।␞Aku paling suka nasi dan sayuran."),
      line("I can eat a little spicy food.", "Tôi ăn cay một chút được.", "我能吃一点辣。␞मैं थोड़ा तीखा खा सकता हूँ।␞Aku bisa makan sedikit pedas."),
      line("For breakfast I drink milk.", "Bữa sáng tôi uống sữa.", "早餐我喝牛奶。␞नाश्ते में मैं दूध पीता हूँ।␞Untuk sarapan aku minum susu."),
    ],
  },
  {
    id: "thoi-tiet",
    hanzi: "What's the weather like where you are?",
    pinyin: "",
    vi: "Thời tiết chỗ bạn thế nào?",
    th: "你那儿的天气怎么样？␞आपके यहाँ मौसम कैसा है?␞Bagaimana cuaca di tempatmu?",
    lines: [
      line("Is it hot or cold today?", "Hôm nay nóng hay lạnh?", "今天热还是冷？␞आज गर्मी है या ठंड?␞Hari ini panas atau dingin?"),
      line("Do you like rainy days?", "Bạn thích ngày mưa không?", "你喜欢下雨天吗？␞क्या आपको बारिश के दिन पसंद हैं?␞Apakah kamu suka hari hujan?"),
      line("Does your place have four seasons?", "Chỗ bạn có bốn mùa không?", "你那儿有四个季节吗？␞क्या आपके यहाँ चार मौसम होते हैं?␞Apakah di tempatmu ada empat musim?"),
      line("Are you going out tomorrow?", "Ngày mai bạn có ra ngoài không?", "明天你出门吗？␞क्या आप कल बाहर जा रहे हैं?␞Apakah kamu keluar rumah besok?"),
    ],
    hints: [
      line("It's a little hot today.", "Hôm nay hơi nóng.", "今天有点热。␞आज थोड़ी गर्मी है।␞Hari ini agak panas."),
      line("I don't like rain because it's hard to go out.", "Tôi không thích mưa vì khó ra ngoài.", "我不喜欢下雨，因为不方便出门。␞मुझे बारिश पसंद नहीं क्योंकि बाहर जाना मुश्किल होता है।␞Aku tidak suka hujan karena sulit keluar rumah."),
      line("Here we only have a rainy season and a dry season.", "Ở đây chỉ có mùa mưa và mùa khô.", "这里只有雨季和旱季。␞यहाँ सिर्फ़ बरसात का मौसम और सूखा मौसम होता है।␞Di sini hanya ada musim hujan dan musim kemarau."),
    ],
  },
  {
    id: "gia-dinh",
    hanzi: "How many people are in your family?",
    pinyin: "",
    vi: "Nhà bạn có mấy người?",
    th: "你家有几口人？␞आपके परिवार में कितने लोग हैं?␞Ada berapa orang di keluargamu?",
    lines: [
      line("Do you live with your family?", "Bạn có ở cùng gia đình không?", "你和家人住在一起吗？␞क्या आप अपने परिवार के साथ रहते हैं?␞Apakah kamu tinggal bersama keluargamu?"),
      line("Do you have any brothers or sisters?", "Bạn có anh chị em không?", "你有兄弟姐妹吗？␞क्या आपके भाई-बहन हैं?␞Apakah kamu punya saudara?"),
      line("What do your parents do?", "Bố mẹ bạn làm gì?", "你的父母做什么工作？␞आपके माता-पिता क्या काम करते हैं?␞Apa pekerjaan orang tuamu?"),
      line("Do you often call home?", "Bạn hay gọi điện về nhà không?", "你常常给家里打电话吗？␞क्या आप अक्सर घर फ़ोन करते हैं?␞Apakah kamu sering menelepon ke rumah?"),
    ],
    hints: [
      line("There are four people in my family.", "Nhà tôi có bốn người.", "我家有四口人。␞मेरे परिवार में चार लोग हैं।␞Ada empat orang di keluargaku."),
      line("I live with my parents.", "Tôi ở cùng bố mẹ.", "我和父母住在一起。␞मैं अपने माता-पिता के साथ रहता हूँ।␞Aku tinggal bersama orang tuaku."),
      line("I call home once a week.", "Mỗi tuần tôi gọi một lần.", "我每周打一次电话。␞मैं हफ़्ते में एक बार फ़ोन करता हूँ।␞Aku menelepon rumah seminggu sekali."),
    ],
  },
  {
    id: "suc-khoe",
    hanzi: "How do you keep your body healthy?",
    pinyin: "",
    vi: "Bạn rèn luyện cơ thể thế nào?",
    th: "你怎么锻炼身体？␞आप अपने शरीर को स्वस्थ कैसे रखते हैं?␞Bagaimana kamu menjaga tubuhmu tetap sehat?",
    lines: [
      line("Do you exercise often?", "Bạn hay vận động không?", "你常常运动吗？␞क्या आप अक्सर व्यायाम करते हैं?␞Apakah kamu sering berolahraga?"),
      line("Do you like running or walking?", "Bạn thích chạy hay đi bộ?", "你喜欢跑步还是散步？␞आपको दौड़ना पसंद है या पैदल चलना?␞Kamu suka berlari atau berjalan kaki?"),
      line("Do you sleep well?", "Bạn ngủ có ngon không?", "你睡得好吗？␞क्या आप अच्छी नींद लेते हैं?␞Apakah tidurmu nyenyak?"),
      line("What do you do when you are sick?", "Lúc ốm bạn làm thế nào?", "生病的时候你怎么办？␞बीमार होने पर आप क्या करते हैं?␞Apa yang kamu lakukan saat sakit?"),
      line("Exercising a lot is good for your body.", "Vận động nhiều tốt cho cơ thể.", "多运动对身体好。␞ज़्यादा व्यायाम करना शरीर के लिए अच्छा है।␞Banyak berolahraga baik untuk tubuh."),
    ],
    hints: [
      line("I run twice a week.", "Mỗi tuần tôi chạy hai lần.", "我每周跑两次步。␞मैं हफ़्ते में दो बार दौड़ता हूँ।␞Aku berlari dua kali seminggu."),
      line("I sleep okay.", "Tôi ngủ cũng tạm được.", "我睡得还可以。␞मैं ठीक-ठाक सो लेता हूँ।␞Tidurku lumayan."),
      line("When I'm sick, I go to the hospital.", "Ốm thì tôi đi bệnh viện.", "生病的话我就去医院。␞बीमार होने पर मैं अस्पताल जाता हूँ।␞Kalau sakit, aku pergi ke rumah sakit."),
    ],
  },
  {
    id: "mua-sam",
    hanzi: "Do you like going shopping?",
    pinyin: "",
    vi: "Bạn có thích đi dạo cửa hàng không?",
    th: "你喜欢逛街吗？␞क्या आपको खरीदारी करना पसंद है?␞Apakah kamu suka berbelanja?",
    lines: [
      line("Do you often buy clothes?", "Bạn hay mua quần áo không?", "你常常买衣服吗？␞क्या आप अक्सर कपड़े खरीदते हैं?␞Apakah kamu sering membeli pakaian?"),
      line("Do you prefer shopping online or in a store?", "Bạn thích mua trên mạng hay đến cửa hàng?", "你喜欢网上买还是去商店买？␞आपको ऑनलाइन खरीदना पसंद है या दुकान जाकर?␞Kamu lebih suka belanja online atau datang ke toko?"),
      line("Do you check the price first?", "Bạn có xem giá không?", "你会先看价格吗？␞क्या आप पहले कीमत देखते हैं?␞Apakah kamu melihat harganya dulu?"),
      line("What did you buy recently?", "Gần đây bạn mua gì?", "你最近买了什么？␞आपने हाल ही में क्या खरीदा?␞Apa yang kamu beli belakangan ini?"),
    ],
    hints: [
      line("I like going to stores to look around.", "Tôi thích đến cửa hàng xem.", "我喜欢去商店看看。␞मुझे दुकानों में घूमकर देखना पसंद है।␞Aku suka pergi ke toko untuk melihat-lihat."),
      line("I don't buy things that are too expensive.", "Đồ quá đắt tôi không mua.", "太贵的我不买。␞बहुत महँगी चीज़ें मैं नहीं खरीदता।␞Aku tidak membeli barang yang terlalu mahal."),
      line("I bought a book recently.", "Gần đây tôi mua một cuốn sách.", "最近我买了一本书。␞मैंने हाल ही में एक किताब खरीदी।␞Belakangan ini aku membeli sebuah buku."),
    ],
  },
];

export const GUESS_WORDS: GuessWord[] = [
  { hanzi: "coffee", pinyin: "", vi: "cà phê", th: "咖啡␞कॉफ़ी␞kopi", clue: line("This is a hot drink. Many people drink it in the morning.", "Đây là một đồ uống nóng, nhiều người uống vào buổi sáng.", "这是一种热饮，很多人早上喝。␞यह एक गर्म पेय है। बहुत से लोग इसे सुबह पीते हैं।␞Ini minuman panas. Banyak orang meminumnya di pagi hari."), options: ["coffee", "tea", "milk", "water"] },
  { hanzi: "apple", pinyin: "", vi: "táo", th: "苹果␞सेब␞apel", clue: line("This is a fruit. It is red or green and very sweet.", "Đây là một loại quả, màu đỏ hoặc xanh, rất ngọt.", "这是一种水果，红色或绿色，很甜。␞यह एक फल है। यह लाल या हरा होता है और बहुत मीठा होता है।␞Ini buah. Warnanya merah atau hijau dan sangat manis."), options: ["apple", "bread", "rice", "egg"] },
  { hanzi: "subway", pinyin: "", vi: "tàu điện ngầm", th: "地铁␞मेट्रो␞kereta bawah tanah", clue: line("People ride this under the ground to go to work. It is fast and easy.", "Người ta đi phương tiện này dưới lòng đất để đi làm, vừa nhanh vừa tiện.", "人们在地下坐它去上班，又快又方便。␞लोग इसे ज़मीन के नीचे काम पर जाने के लिए लेते हैं। यह तेज़ और आसान है।␞Orang naik ini di bawah tanah untuk pergi bekerja. Cepat dan mudah."), options: ["subway", "airplane", "bicycle", "taxi"] },
  { hanzi: "passport", pinyin: "", vi: "hộ chiếu", th: "护照␞पासपोर्ट␞paspor", clue: line("You must bring this when you travel to another country.", "Khi ra nước ngoài phải mang cái này.", "出国的时候必须带这个。␞दूसरे देश जाते समय यह साथ ले जाना ज़रूरी है।␞Kamu harus membawa ini saat bepergian ke negara lain."), options: ["passport", "ticket", "suitcase", "map"] },
  { hanzi: "teacher", pinyin: "", vi: "giáo viên", th: "老师␞शिक्षक␞guru", clue: line("This person teaches us English at school.", "Người dạy tiếng Anh cho chúng ta ở trường.", "在学校教我们英语的人。␞यह व्यक्ति स्कूल में हमें अंग्रेज़ी पढ़ाता है।␞Orang ini mengajar kita bahasa Inggris di sekolah."), options: ["teacher", "doctor", "driver", "farmer"] },
  { hanzi: "weather", pinyin: "", vi: "thời tiết", th: "天气␞मौसम␞cuaca", clue: line("We talk about this when we say hot or cold, rain or sun.", "Khi nói nóng hay lạnh, mưa hay nắng là nói về cái này.", "说热不热、下不下雨，说的就是这个。␞जब हम गर्मी-सर्दी, बारिश या धूप की बात करते हैं, तो यही होता है।␞Kita membicarakan ini saat berkata panas atau dingin, hujan atau cerah."), options: ["weather", "season", "holiday", "morning"] },
  { hanzi: "hospital", pinyin: "", vi: "bệnh viện", th: "医院␞अस्पताल␞rumah sakit", clue: line("When you are sick, you go to this place to see a doctor.", "Khi ốm thì đến chỗ này gặp bác sĩ.", "生病了就去这个地方看医生。␞जब आप बीमार होते हैं, तो डॉक्टर को दिखाने इस जगह जाते हैं।␞Saat sakit, kamu pergi ke tempat ini untuk menemui dokter."), options: ["hospital", "school", "market", "library"] },
  { hanzi: "phone", pinyin: "", vi: "điện thoại", th: "手机␞फ़ोन␞ponsel", clue: line("This small thing can make calls and take photos.", "Đồ nhỏ dùng để gọi điện và chụp ảnh.", "这个小东西可以打电话，也可以拍照。␞इस छोटी चीज़ से फ़ोन किया जा सकता है और तस्वीरें ली जा सकती हैं।␞Benda kecil ini bisa untuk menelepon dan mengambil foto."), options: ["phone", "clock", "camera", "radio"] },
  { hanzi: "weekend", pinyin: "", vi: "cuối tuần", th: "周末␞सप्ताहांत␞akhir pekan", clue: line("Saturday and Sunday. Many people do not work.", "Thứ bảy và chủ nhật, nhiều người không đi làm.", "星期六和星期天，很多人不上班。␞शनिवार और रविवार। बहुत से लोग काम नहीं करते।␞Sabtu dan Minggu. Banyak orang tidak bekerja."), options: ["weekend", "Monday", "yesterday", "evening"] },
  { hanzi: "thank you", pinyin: "", vi: "cảm ơn", th: "谢谢␞धन्यवाद␞terima kasih", clue: line("When someone helps you, you say these two words.", "Người khác giúp bạn, bạn nói hai từ này.", "别人帮了你，你说这两个字。␞जब कोई आपकी मदद करता है, तो आप ये दो शब्द कहते हैं।␞Saat seseorang membantumu, kamu mengucapkan dua kata ini."), options: ["thank you", "sorry", "goodbye", "welcome"] },
];

export const MOMENT_POSTS: { id: string; partner: string; hanzi: string; pinyin: string; vi: string; th: string; likes: number }[] = [
  { id: "kafei", partner: "ho", hanzi: "The coffee was a little bitter today, but I finished it.", pinyin: "", vi: "Cà phê hôm nay hơi đắng, tôi vẫn uống hết.", th: "今天的咖啡有点苦，我还是喝完了。␞आज की कॉफ़ी थोड़ी कड़वी थी, फिर भी मैंने पूरी पी ली।␞Kopi hari ini agak pahit, tetapi aku tetap menghabiskannya.", likes: 3 },
  { id: "gongyuan", partner: "tho", hanzi: "After work I want to take a walk in the park.", pinyin: "", vi: "Tan làm tôi muốn ra công viên đi dạo.", th: "下班以后我想去公园走走。␞काम के बाद मैं पार्क में टहलना चाहता हूँ।␞Setelah pulang kerja aku ingin jalan-jalan di taman.", likes: 8 },
  { id: "xiexie", partner: "gau", hanzi: "The first English sentence I want to say is “thank you”.", pinyin: "", vi: "Câu tiếng Anh đầu tiên tôi muốn nói là “thank you”.", th: "学英语的第一句，我想说“thank you”。␞पहला अंग्रेज़ी वाक्य जो मैं कहना चाहता हूँ, वह है “thank you”।␞Kalimat bahasa Inggris pertama yang ingin kuucapkan adalah “thank you”.", likes: 12 },
  { id: "tianqi", partner: "meo", hanzi: "It's raining today, so I brought an umbrella.", pinyin: "", vi: "Hôm nay mưa, tôi mang ô.", th: "今天下雨，我带了伞。␞आज बारिश हो रही है, इसलिए मैं छाता लाया।␞Hari ini hujan, jadi aku membawa payung.", likes: 5 },
];

export const DM_OPENERS: Record<string, ChatLine[]> = Object.fromEntries(
  PARTNERS.map((partner) => [partner.id, [
    line("Hi, I'm here to practice English.", "Xin chào, tôi đến để luyện tiếng Anh.", "你好，我是来练习英语的。␞नमस्ते, मैं अंग्रेज़ी का अभ्यास करने आया हूँ।␞Halo, aku datang untuk berlatih bahasa Inggris."),
    line("Are you free to chat today?", "Hôm nay bạn rảnh nói chuyện không?", "你今天有空聊天吗？␞क्या आप आज बात करने के लिए खाली हैं?␞Apakah kamu senggang untuk mengobrol hari ini?"),
  ]]),
);

export const DM_REPLIES: ChatLine[] = [
  line("Sure, let's go slowly.", "Được, chúng ta nói từ từ.", "好啊，我们慢慢说。␞ज़रूर, चलिए धीरे-धीरे बात करते हैं।␞Tentu, mari kita bicara pelan-pelan."),
  line("That's a good way to say it. I'll write it down.", "Cách nói này hay, tôi ghi lại rồi.", "这个说法很好，我记下了。␞यह कहने का अच्छा तरीका है। मैं इसे लिख लेता हूँ।␞Itu cara yang bagus untuk mengatakannya. Aku akan menulisnya."),
  line("Can you say it one more time?", "Bạn nói lại một lần được không?", "你可以再说一遍吗？␞क्या आप इसे एक बार और कह सकते हैं?␞Bisakah kamu mengatakannya sekali lagi?"),
  line("I think so too.", "Tôi cũng nghĩ vậy.", "我也是这么想的。␞मैं भी ऐसा ही सोचता हूँ।␞Aku juga berpikir begitu."),
];

export function topicById(id: string) {
  return CHAT_TOPICS.find((topic) => topic.id === id) ?? null;
}

export function partnersFor(index: number) {
  const start = index % PARTNERS.length;
  return [0, 1, 2].map((offset) => PARTNERS[(start + offset) % PARTNERS.length]);
}

export function partnerById(id: string) {
  return PARTNERS.find((partner) => partner.id === id) ?? PARTNERS[0];
}

/** Simulated crowd size. It drifts inside 400–500 and only changes every few seconds. */
export function simulatedOnline(now = Date.now()) {
  const step = Math.floor(now / 6000);
  return 400 + ((step * 17) % 101);
}

export function customScript(topic: string): { lines: ChatLine[]; hints: ChatLine[] } {
  const subject = topic.trim() || "this topic";
  return {
    lines: [
      line("Hi, let's talk about your topic.", `Xin chào, chúng ta nói về: ${subject}`, "你好，我们来聊聊你的话题。␞नमस्ते, चलिए आपके विषय पर बात करते हैं।␞Halo, mari kita bicarakan topikmu."),
      line("Why do you want to talk about this?", "Vì sao bạn muốn nói về chuyện này?", "你为什么想聊这个？␞आप इस बारे में बात क्यों करना चाहते हैं?␞Mengapa kamu ingin membicarakan ini?"),
      line("Can you give an example?", "Bạn cho một ví dụ được không?", "你能举一个例子吗？␞क्या आप एक उदाहरण दे सकते हैं?␞Bisakah kamu memberi contoh?"),
      line("I see. What else do you want to say?", "Tôi hiểu rồi. Bạn còn muốn nói gì?", "我明白了。你还想说什么？␞मैं समझ गया। आप और क्या कहना चाहते हैं?␞Aku mengerti. Apa lagi yang ingin kamu katakan?"),
    ],
    hints: [
      line("I want to talk about this because I'm interested in it.", "Tôi muốn nói chuyện này vì tôi rất có hứng.", "我想聊聊这个，因为我很感兴趣。␞मैं इस बारे में बात करना चाहता हूँ क्योंकि मुझे इसमें दिलचस्पी है।␞Aku ingin membicarakan ini karena aku tertarik."),
      line("For example, I ran into this yesterday.", "Ví dụ, hôm qua tôi vừa gặp chuyện này.", "比如说，我昨天就遇到了。␞उदाहरण के लिए, कल ही मेरे साथ ऐसा हुआ।␞Misalnya, kemarin aku mengalaminya."),
      line("I'd also like to hear your opinion.", "Tôi còn muốn nghe cách nhìn của bạn.", "我还想听听你的看法。␞मैं आपकी राय भी सुनना चाहूँगा।␞Aku juga ingin mendengar pendapatmu."),
    ],
  };
}

const squash = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "");

export function guessHit(transcript: string, word: GuessWord) {
  const heard = squash(transcript);
  if (!heard) return false;
  return heard.includes(squash(word.hanzi));
}
