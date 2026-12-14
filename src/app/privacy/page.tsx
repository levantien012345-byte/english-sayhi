"use client";

import { useState } from "react";
import Link from "next/link";
import { useLocale } from "@/i18n/locale";

type Lang = "vi" | "en" | "zh" | "hi" | "id";
const NAMES: Record<Lang, string> = { vi: "Tiếng Việt", en: "English", zh: "中文", hi: "हिन्दी", id: "Indonesia" };

const COPY: Record<Lang, { title: string; updated: string; body: string[] }> = {
  vi: {
    title: "Chính sách quyền riêng tư",
    updated: "Cập nhật: 14 tháng 12 năm 2026",
    body: [
      "English SayHi là ứng dụng học từ vựng tiếng Anh của Lê Văn Tiên, có nghĩa bằng tiếng Việt, tiếng Trung, tiếng Hindi và tiếng Indonesia.",
      "Micro. Khi bạn luyện nói, máy nhận giọng bằng Web Speech API của trình duyệt hoặc hệ điều hành. English SayHi không tải âm thanh lên máy chủ của ứng dụng và không lưu bản ghi âm.",
      "Dữ liệu trên máy. Tên hiển thị, quốc gia, ngôn ngữ, tiến độ học và điểm chỉ lưu trên thiết bị của bạn. Không có tài khoản. Chúng tôi không bán hay chia sẻ dữ liệu cá nhân và không dùng quảng cáo theo dõi.",
      "Thanh toán. Gói học (1 tháng, 12 tháng, trọn đời; gói 1 tháng và 12 tháng không tự gia hạn) được bán qua mua trong ứng dụng của App Store. Apple xử lý thanh toán; ứng dụng chỉ nhận mã giao dịch để mở bài học và lưu hạn gói trên máy. Chúng tôi không thấy thông tin thẻ của bạn.",
      "Ảnh đại diện. Nếu bạn chọn ảnh từ thư viện, ảnh được cắt vuông, thu nhỏ và chỉ lưu trên máy của bạn.",
      "Liên hệ: Lê Văn Tiên, qua thông tin nhà phát triển trên trang cửa hàng hoặc https://github.com/levantien012345-byte/english-sayhi/issues.",
      "Bản quyền © 2026 Lê Văn Tiên.",
    ],
  },
  en: {
    title: "Privacy policy",
    updated: "Updated: 14 December 2026",
    body: [
      "English SayHi is an English vocabulary app by Lê Văn Tiên, with meanings in Vietnamese, Chinese, Hindi and Indonesian.",
      "Microphone. When you practice speaking, the app uses the speech recognizer built into your browser or operating system. English SayHi does not upload audio to an app server and does not store recordings.",
      "On-device data. Your display name, country, language, progress and scores stay on your device. There is no account. We do not sell or share personal data and do not use tracking ads.",
      "Payments. Learning packs (1 month, 12 months, lifetime; the 1- and 12-month packs do not auto-renew) are sold through App Store in-app purchase. Apple handles payment; the app only receives the transaction to unlock lessons and keeps the pack end date on your device. We never see your card details.",
      "Profile photo. If you pick a photo from your library, it is cropped, shrunk and stored only on your device.",
      "Contact: Lê Văn Tiên, through the developer contact on the store page or https://github.com/levantien012345-byte/english-sayhi/issues.",
      "Copyright © 2026 Lê Văn Tiên.",
    ],
  },
  zh: {
    title: "隐私政策",
    updated: "更新日期：2026年12月14日",
    body: [
      "English SayHi 是 Lê Văn Tiên 开发的英语词汇学习应用，提供越南语、中文、印地语和印尼语释义。",
      "麦克风：练习口语时，应用使用浏览器或操作系统自带的语音识别。English SayHi 不会把音频上传到应用服务器，也不保存录音。",
      "设备上的数据：昵称、国家、语言、学习进度和分数只保存在你的设备上。没有账号。我们不出售或分享个人数据，也不使用追踪广告。",
      "付款：学习套餐（1个月、12个月、终身；1个月和12个月套餐不会自动续订）通过 App Store 应用内购买出售。付款由 Apple 处理，应用只接收交易记录以解锁课程，并在设备上保存套餐到期日。我们看不到你的银行卡信息。",
      "头像：如果你从相册选择照片，照片会被裁剪、缩小，并且只保存在你的设备上。",
      "联系方式：Lê Văn Tiên，可通过商店页面上的开发者信息联系。",
      "版权所有 © 2026 Lê Văn Tiên。",
    ],
  },
  hi: {
    title: "गोपनीयता नीति",
    updated: "अद्यतन: 14 दिसंबर 2026",
    body: [
      "English SayHi, Lê Văn Tiên का अंग्रेज़ी शब्दावली ऐप है, जिसमें वियतनामी, चीनी, हिंदी और इंडोनेशियाई में अर्थ दिए गए हैं।",
      "माइक्रोफ़ोन: बोलने का अभ्यास करते समय ऐप आपके ब्राउज़र या ऑपरेटिंग सिस्टम की आवाज़ पहचान का उपयोग करता है। English SayHi ऑडियो को ऐप सर्वर पर अपलोड नहीं करता और रिकॉर्डिंग सेव नहीं करता।",
      "डिवाइस पर डेटा: आपका नाम, देश, भाषा, प्रगति और अंक केवल आपके डिवाइस पर रहते हैं। कोई खाता नहीं है। हम निजी डेटा बेचते या साझा नहीं करते और ट्रैकिंग विज्ञापन नहीं दिखाते।",
      "भुगतान: लर्निंग पैक (1 महीना, 12 महीने, आजीवन; 1 और 12 महीने के पैक अपने-आप नवीनीकृत नहीं होते) App Store इन-ऐप खरीदारी से बेचे जाते हैं। भुगतान Apple संभालता है; ऐप केवल पाठ खोलने के लिए लेन-देन प्राप्त करता है और पैक की समाप्ति तिथि आपके डिवाइस पर रखता है। हम आपके कार्ड की जानकारी नहीं देखते।",
      "प्रोफ़ाइल फ़ोटो: यदि आप लाइब्रेरी से फ़ोटो चुनते हैं, तो वह काटी और छोटी की जाती है और केवल आपके डिवाइस पर रहती है।",
      "संपर्क: Lê Văn Tiên, स्टोर पेज पर दी गई डेवलपर जानकारी के माध्यम से।",
      "कॉपीराइट © 2026 Lê Văn Tiên।",
    ],
  },
  id: {
    title: "Kebijakan privasi",
    updated: "Diperbarui: 14 Desember 2026",
    body: [
      "English SayHi adalah aplikasi kosakata bahasa Inggris buatan Lê Văn Tiên, dengan arti dalam bahasa Vietnam, Mandarin, Hindi, dan Indonesia.",
      "Mikrofon. Saat berlatih berbicara, aplikasi memakai pengenal suara bawaan browser atau sistem operasi. English SayHi tidak mengunggah audio ke server aplikasi dan tidak menyimpan rekaman.",
      "Data di perangkat. Nama, negara, bahasa, kemajuan belajar, dan skor hanya tersimpan di perangkat Anda. Tidak ada akun. Kami tidak menjual atau membagikan data pribadi dan tidak memakai iklan pelacak.",
      "Pembayaran. Paket belajar (1 bulan, 12 bulan, seumur hidup; paket 1 dan 12 bulan tidak diperpanjang otomatis) dijual melalui pembelian dalam aplikasi App Store. Pembayaran ditangani Apple; aplikasi hanya menerima transaksi untuk membuka pelajaran dan menyimpan tanggal berakhir paket di perangkat Anda. Kami tidak melihat data kartu Anda.",
      "Foto profil. Jika Anda memilih foto dari galeri, foto dipotong, diperkecil, dan hanya disimpan di perangkat Anda.",
      "Kontak: Lê Văn Tiên, melalui info pengembang di halaman toko.",
      "Hak cipta © 2026 Lê Văn Tiên.",
    ],
  },
};

export default function PrivacyPage() {
  const appLocale = useLocale();
  const [lang, setLang] = useState<Lang>(appLocale);
  const page = COPY[lang];
  return (
    <main className="min-h-dvh bg-[#fff6ea] px-5 pt-[max(1.2rem,env(safe-area-inset-top))] pb-16">
      <p className="text-sm font-extrabold text-cinnabar">English SayHi</p>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {(Object.keys(NAMES) as Lang[]).map((code) => (
          <button key={code} type="button" className={`h-11 rounded-2xl text-sm font-extrabold ${lang === code ? "bg-cinnabar text-white" : "bg-white"}`} aria-pressed={lang === code} onClick={() => setLang(code)}>
            {NAMES[code]}
          </button>
        ))}
      </div>
      <h1 className="mt-4 text-3xl font-extrabold">{page.title}</h1>
      <p className="mt-1 text-sm font-bold text-soft">{page.updated}</p>
      <div className="mt-4 space-y-4 text-base leading-7">
        {page.body.map((paragraph) => <p key={paragraph.slice(0, 24)}>{paragraph}</p>)}
      </div>
      <Link href="/" className="mt-8 inline-flex h-12 items-center rounded-full bg-cinnabar px-5 font-extrabold text-white">English SayHi</Link>
    </main>
  );
}
