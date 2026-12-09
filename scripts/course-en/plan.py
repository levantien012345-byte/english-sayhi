# Overall plan: 2000 NGSL words (ranks 1-2000) -> 3 levels, grouped by topic inside each level.
# Level 1 = ranks 1-600 (40 topics, ~15 words), Level 2 = 601-1300 (35 topics, ~20), Level 3 = 1301-2000 (28 topics, ~25).
LEVELS = [
 {"level": 1, "ranks": (1, 600), "title": {"vi": "Làm quen", "zh": "入门", "hi": "शुरुआत", "id": "Perkenalan"}},
 {"level": 2, "ranks": (601, 1300), "title": {"vi": "Giao tiếp hằng ngày", "zh": "日常交流", "hi": "रोज़मर्रा की बातचीत", "id": "Percakapan sehari-hari"}},
 {"level": 3, "ranks": (1301, 2000), "title": {"vi": "Tự tin sử dụng", "zh": "自信运用", "hi": "आत्मविश्वास से प्रयोग", "id": "Mahir berbahasa"}},
]
L1 = """👋|Chào hỏi và làm quen|打招呼和认识新朋友|अभिवादन और परिचय|Menyapa dan berkenalan
👨‍👩‍👧|Gia đình|家庭|परिवार|Keluarga
🔢|Con số và đếm|数字和数数|संख्याएँ और गिनती|Angka dan berhitung
⏰|Thời gian trong ngày|一天中的时间|दिन का समय|Waktu dalam sehari
📅|Ngày, tuần, tháng, năm|日、周、月、年|दिन, सप्ताह, महीना, साल|Hari, minggu, bulan, tahun
🏫|Ở trường|在学校|स्कूल में|Di sekolah
🧸|Đồ vật quanh ta|身边的东西|हमारे आस-पास की चीज़ें|Benda di sekitar kita
🏠|Trong nhà|在家里|घर में|Di rumah
🍜|Ăn uống|吃喝|खाना-पीना|Makan dan minum
🛒|Mua sắm và tiền|购物和钱|ख़रीदारी और पैसा|Belanja dan uang
💼|Công việc|工作|काम|Pekerjaan
🚌|Đi lại|出行|आना-जाना|Bepergian
🏙️|Thành phố và nơi chốn|城市和地点|शहर और जगहें|Kota dan tempat
✋|Cơ thể|身体|शरीर|Tubuh
🩺|Sức khỏe|健康|स्वास्थ्य|Kesehatan
😊|Cảm xúc|情感|भावनाएँ|Perasaan
💡|Suy nghĩ và ý kiến|想法和意见|विचार और राय|Pikiran dan pendapat
💬|Nói và hỏi|说和问|बोलना और पूछना|Berbicara dan bertanya
🔨|Việc làm hằng ngày|日常活动|रोज़ के काम|Kegiatan sehari-hari
🏃|Di chuyển|移动|चलना-फिरना|Bergerak
🎨|Màu sắc và hình dáng|颜色和形状|रंग और आकार|Warna dan bentuk
🧑|Miêu tả người|描述人|लोगों का वर्णन|Menggambarkan orang
📏|Kích thước và số lượng|大小和数量|आकार और मात्रा|Ukuran dan jumlah
🧑‍🤝‍🧑|Bạn bè và mọi người|朋友和大家|दोस्त और लोग|Teman dan orang-orang
⚽|Vui chơi và thể thao|娱乐和运动|खेल और मनोरंजन|Bermain dan olahraga
🎵|Âm nhạc và phim ảnh|音乐和电影|संगीत और फ़िल्में|Musik dan film
📱|Điện thoại và máy tính|手机和电脑|फ़ोन और कंप्यूटर|Ponsel dan komputer
🌳|Thiên nhiên|大自然|प्रकृति|Alam
🌍|Thế giới và quốc gia|世界和国家|दुनिया और देश|Dunia dan negara
📰|Tin tức và câu chuyện|新闻和故事|समाचार और कहानियाँ|Berita dan cerita
🏛️|Xã hội|社会|समाज|Masyarakat
📍|Vị trí và phương hướng|位置和方向|स्थान और दिशा|Posisi dan arah
❓|Từ để hỏi|疑问词|प्रश्नवाचक शब्द|Kata tanya
👉|Đại từ và từ chỉ định|代词和指示词|सर्वनाम और संकेतक शब्द|Kata ganti dan penunjuk
🔗|Từ nối câu|连接词|योजक शब्द|Kata sambung
💪|Can, will, must…|情态动词 can, will, must…|सहायक क्रियाएँ can, will, must…|Kata kerja bantu can, will, must…
🔁|Bao lâu một lần|频率|कितनी बार|Seberapa sering
🗒️|Kế hoạch và quyết định|计划和决定|योजना और निर्णय|Rencana dan keputusan
🏁|Bắt đầu và kết thúc|开始和结束|शुरू और ख़त्म|Mulai dan selesai
🌞|Một ngày của tôi|我的一天|मेरा एक दिन|Hariku"""
L2 = ["Gia đình và họ hàng","Nhà cửa và đồ dùng","Nấu ăn và món ăn","Nhà hàng và quán cà phê","Đi chợ và siêu thị","Quần áo và thời trang","Sức khỏe và bệnh viện","Thể thao","Du lịch và khách sạn","Sân bay và phương tiện","Thời tiết và mùa","Động vật","Cây cối và thiên nhiên","Trường học và môn học","Công việc và văn phòng","Nghề nghiệp","Tiền và ngân hàng","Mua bán và kinh doanh","Công nghệ","Mạng xã hội và tin tức","Giải trí và nghệ thuật","Tình bạn và tình yêu","Tính cách","Cảm xúc và tâm trạng","Thói quen hằng ngày","Thành phố và giao thông","Nhà nước và luật lệ","Môi trường","Lễ hội và sự kiện","Liên lạc và thư từ","So sánh và mô tả","Thay đổi và phát triển","Vấn đề và giải pháp","Ý kiến và tranh luận","Kể chuyện quá khứ"]
L3 = ["Học tập và nghiên cứu","Khoa học","Y tế","Kinh tế","Kinh doanh và quản lý","Thị trường và sản phẩm","Pháp luật và công lý","Chính trị và xã hội","Văn hóa và lịch sử","Nghệ thuật và truyền thông","Công nghệ và phát minh","Môi trường và năng lượng","Nông nghiệp và thực phẩm","Thành phố và kiến trúc","Giáo dục và nghề nghiệp","Tâm lý và cảm xúc","Quan hệ con người","Tranh luận và thuyết phục","Báo cáo và số liệu","Nguyên nhân và kết quả","Thời gian và tiến trình","Khả năng và giới hạn","Rủi ro và an toàn","Thể thao và sức bền","Du lịch và khám phá","Sáng tạo và thiết kế","Thế giới hiện đại","Ôn tổng hợp và tự tin nói"]

# Narrator voice rotation: one voice per topic, cycling through 3 voices by the topic's overall
# index across all 103 planned topics (L1 = 1-40, L2 = 41-75, L3 = 76-103).
# topic 1 (L1-1) Jenny, topic 2 (L1-2) Aria, topic 3 (L1-3) Guy, topic 4 (L1-4) Jenny, ...
NARRATOR_VOICES = ["en-US-JennyNeural", "en-US-AriaNeural", "en-US-GuyNeural"]
LEVEL_TOPIC_COUNTS = {1: len(L1.strip().split("\n")), 2: len(L2), 3: len(L3)}

def topic_number(level, index):
    """Overall 1-based topic number across all levels."""
    return sum(LEVEL_TOPIC_COUNTS[l] for l in range(1, level)) + index

def narrator_voice(level, index):
    return NARRATOR_VOICES[(topic_number(level, index) - 1) % len(NARRATOR_VOICES)]
