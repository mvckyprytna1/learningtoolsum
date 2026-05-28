// Ganti placeholder Google Drive di bawah ini dengan link file Anda.
// Sistem akan otomatis mengubah link berbentuk:
// https://drive.google.com/file/d/FILE_ID/view?usp=sharing
// menjadi preview gambar, embed video, dan download URL.

function getDriveFileId(url = "") {
  if (!url || url.includes("PASTE_GOOGLE_DRIVE")) return "";
  const patterns = [
    /\/file\/d\/([a-zA-Z0-9_-]+)/,
    /[?&]id=([a-zA-Z0-9_-]+)/,
    /\/d\/([a-zA-Z0-9_-]+)/,
  ];
  for (const pattern of patterns) {
    const match = String(url).match(pattern);
    if (match) return match[1];
  }
  return "";
}

function getDrivePreviewUrl(url = "", size = "w1200") {
  const id = getDriveFileId(url);
  return id ? `https://drive.google.com/thumbnail?id=${id}&sz=${size}` : url;
}

function getDriveEmbedUrl(url = "") {
  const id = getDriveFileId(url);
  return id ? `https://drive.google.com/file/d/${id}/preview` : url;
}

function getDriveDownloadUrl(url = "") {
  const id = getDriveFileId(url);
  return id ? `https://drive.google.com/uc?export=download&id=${id}` : url;
}

const DRIVE_IMAGE_PLACEHOLDER = "PASTE_GOOGLE_DRIVE_IMAGE_URL_HERE";
const DRIVE_DOWNLOAD_PLACEHOLDER = "PASTE_GOOGLE_DRIVE_DOWNLOAD_URL_HERE";
const DRIVE_VIDEO_PLACEHOLDER = "PASTE_GOOGLE_DRIVE_VIDEO_EMBED_URL_HERE";

const materialSeeds = [
  {
    id: "penjumlahan",
    title: "Penjumlahan",
    category: "Aritmatika Dasar",
    level: "Pemula",
    minutes: 18,
    summary: "Penjumlahan menggabungkan dua atau lebih bilangan untuk mendapatkan total. Fokus materi ini adalah nilai tempat, strategi pecah angka, dan estimasi cepat.",
    concepts: ["Nilai tempat", "Penjumlahan bertahap", "Menyimpan satuan", "Estimasi hasil"],
    quizFocus: "Latih penjumlahan dua hingga tiga digit dengan strategi pecah puluhan dan satuan.",
  },
  {
    id: "pengurangan",
    title: "Pengurangan",
    category: "Aritmatika Dasar",
    level: "Pemula",
    minutes: 20,
    summary: "Pengurangan membantu menemukan selisih. Materi ini membahas pinjam bilangan, garis bilangan, dan pengecekan dengan penjumlahan balik.",
    concepts: ["Selisih", "Meminjam", "Garis bilangan", "Cek balik"],
    quizFocus: "Latih selisih, operasi dengan pinjam, dan soal cerita sederhana.",
  },
  {
    id: "perkalian",
    title: "Perkalian",
    category: "Aritmatika Dasar",
    level: "Dasar",
    minutes: 24,
    summary: "Perkalian adalah penjumlahan berulang yang dipakai untuk menghitung kelompok sama besar secara efisien.",
    concepts: ["Kelompok sama besar", "Tabel perkalian", "Sifat komutatif", "Perkalian bersusun"],
    quizFocus: "Latih tabel perkalian, pola, dan perkalian dua digit.",
  },
  {
    id: "pembagian",
    title: "Pembagian",
    category: "Aritmatika Dasar",
    level: "Dasar",
    minutes: 24,
    summary: "Pembagian membagi jumlah menjadi kelompok yang sama. Fokusnya adalah hubungan pembagian dengan perkalian dan sisa pembagian.",
    concepts: ["Membagi rata", "Faktor", "Sisa", "Cek dengan perkalian"],
    quizFocus: "Latih pembagian tepat, pembagian bersisa, dan interpretasi soal cerita.",
  },
  {
    id: "urutan-operasi",
    title: "Urutan Operasi",
    category: "Strategi Hitung",
    level: "Menengah",
    minutes: 28,
    summary: "Urutan operasi menjaga hasil hitung tetap konsisten: kurung, perkalian atau pembagian, lalu penjumlahan atau pengurangan.",
    concepts: ["Kurung", "Perkalian dulu", "Pembagian dulu", "Evaluasi kiri ke kanan"],
    quizFocus: "Latih ekspresi campuran dan jebakan urutan operasi.",
  },
  {
    id: "bilangan-negatif",
    title: "Bilangan Negatif",
    category: "Strategi Hitung",
    level: "Menengah",
    minutes: 26,
    summary: "Bilangan negatif dipakai untuk nilai di bawah nol. Materi ini memakai garis bilangan dan aturan tanda.",
    concepts: ["Garis bilangan", "Lawan bilangan", "Aturan tanda", "Selisih suhu"],
    quizFocus: "Latih operasi negatif dan interpretasi posisi di garis bilangan.",
  },
  {
    id: "pecahan",
    title: "Pecahan",
    category: "Bilangan Rasional",
    level: "Menengah",
    minutes: 32,
    summary: "Pecahan menyatakan bagian dari keseluruhan. Materi ini membahas pembilang, penyebut, pecahan senilai, dan operasi dasar.",
    concepts: ["Pembilang", "Penyebut", "Pecahan senilai", "Penyederhanaan"],
    quizFocus: "Latih menyederhanakan pecahan dan operasi dengan penyebut sama atau berbeda.",
  },
  {
    id: "desimal",
    title: "Desimal",
    category: "Bilangan Rasional",
    level: "Menengah",
    minutes: 30,
    summary: "Desimal adalah cara menulis pecahan berbasis persepuluhan. Fokusnya nilai tempat, pembulatan, dan konversi.",
    concepts: ["Persepuluhan", "Perseratusan", "Pembulatan", "Konversi pecahan"],
    quizFocus: "Latih operasi desimal, pembulatan, dan perbandingan nilai.",
  },
  {
    id: "persen",
    title: "Persen",
    category: "Penerapan",
    level: "Menengah",
    minutes: 28,
    summary: "Persen berarti per seratus. Materi ini menghubungkan persen, pecahan, desimal, diskon, dan kenaikan nilai.",
    concepts: ["Per seratus", "Diskon", "Kenaikan", "Konversi persen"],
    quizFocus: "Latih diskon, kenaikan harga, dan konversi persen ke desimal atau pecahan.",
  },
  {
    id: "campuran",
    title: "Campuran",
    category: "Penerapan",
    level: "Lanjutan",
    minutes: 36,
    summary: "Materi campuran menggabungkan semua konsep aritmatika ke dalam soal multi-langkah dan skenario sehari-hari.",
    concepts: ["Soal multi-langkah", "Pemilihan strategi", "Estimasi", "Pemeriksaan jawaban"],
    quizFocus: "Latih soal gabungan, skenario, dan pemilihan operasi yang tepat.",
  },
];

const materials = materialSeeds.map((item, index) => ({
  ...item,
  description: item.description || `Belajar ${item.title.toLowerCase()} melalui infografis, video, ringkasan, dan kuis adaptif.`,
  createdAt: `2026-05-${String(18 + index).padStart(2, "0")}`,
  thumbnail: item.thumbnail || DRIVE_IMAGE_PLACEHOLDER,
  infographics: item.infographics || [
    {
      title: `Konsep ${item.title}`,
      imageUrl: DRIVE_IMAGE_PLACEHOLDER,
      downloadUrl: DRIVE_DOWNLOAD_PLACEHOLDER,
    },
    {
      title: `Trik Cepat ${item.title}`,
      imageUrl: DRIVE_IMAGE_PLACEHOLDER,
      downloadUrl: DRIVE_DOWNLOAD_PLACEHOLDER,
    },
  ],
  videos: item.videos || [
    {
      title: `Video Penjelasan ${item.title}`,
      videoUrl: DRIVE_VIDEO_PLACEHOLDER,
    },
    {
      title: `Latihan Terarah ${item.title}`,
      videoUrl: DRIVE_VIDEO_PLACEHOLDER,
    },
  ],
}));

const badges = [
  { id: "mulai-belajar", title: "Mulai Belajar", description: "Membuka materi pertama.", icon: "sparkles", tone: "blue" },
  { id: "materi-pertama", title: "Materi Pertama Selesai", description: "Menyelesaikan satu materi.", icon: "badge-check", tone: "green" },
  { id: "kuis-pertama", title: "Kuis Pertama", description: "Menyelesaikan kuis pertama.", icon: "clipboard-check", tone: "yellow" },
  { id: "nilai-100", title: "Nilai 100", description: "Mendapat skor sempurna.", icon: "trophy", tone: "yellow" },
  { id: "konsisten-3", title: "Konsisten 3 Hari", description: "Belajar 3 hari beruntun.", icon: "flame", tone: "coral" },
  { id: "konsisten-7", title: "Konsisten 7 Hari", description: "Belajar 7 hari beruntun.", icon: "calendar-check", tone: "blue" },
  { id: "master-penjumlahan", title: "Master Penjumlahan", description: "Skor tinggi di Penjumlahan.", icon: "plus", tone: "green" },
  { id: "master-pecahan", title: "Master Pecahan", description: "Skor tinggi di Pecahan.", icon: "pie-chart", tone: "blue" },
  { id: "master-desimal", title: "Master Desimal", description: "Skor tinggi di Desimal.", icon: "sigma", tone: "green" },
  { id: "anti-jebakan", title: "Anti Jebakan", description: "Menjawab soal level 5 dengan benar.", icon: "shield-check", tone: "coral" },
  { id: "pelajar-aktif", title: "Pelajar Aktif", description: "Mencatat banyak aktivitas belajar.", icon: "activity", tone: "blue" },
];

const quickTips = [
  "Pecah angka besar menjadi puluhan dan satuan agar perhitungan lebih ringan.",
  "Cek hasil pengurangan dengan penjumlahan balik.",
  "Saat operasi campuran, kerjakan bagian dalam kurung terlebih dahulu.",
  "Untuk persen, ingat bahwa 25% sama dengan seperempat.",
];

const quizBank = {
  penjumlahan: [
    { type: "multiple-choice", level: 1, question: "Berapa hasil dari 38 + 47?", options: ["75", "85", "95", "78"], answer: "85", explanation: "38 + 47 bisa dipecah menjadi 38 + 40 + 7 = 85." },
    { type: "fill-blank", level: 2, question: "Lengkapi: 126 + ___ = 200", answer: "74", explanation: "200 - 126 = 74." },
    { type: "true-false", level: 2, question: "59 + 41 sama dengan 100.", answer: "Benar", explanation: "59 + 41 = 100 tepat." },
    { type: "scenario", level: 3, question: "Rina punya 125 stiker dan membeli 68 lagi. Berapa total stikernya?", answer: "193", explanation: "125 + 68 = 193." },
    { type: "drag-drop", level: 4, question: "Urutkan pecahan strategi untuk 246 + 178.", options: ["246 + 100", "+ 70", "+ 8", "= 424"], answer: ["246 + 100", "+ 70", "+ 8", "= 424"], explanation: "Tambahkan ratusan, puluhan, lalu satuan." },
    { type: "multiple-choice", level: 5, question: "Hasil dari 999 + 998 + 997 adalah?", options: ["2994", "2995", "2996", "3004"], answer: "2994", explanation: "1000 + 1000 + 1000 - 1 - 2 - 3 = 2994." },
  ],
  pengurangan: [
    { type: "multiple-choice", level: 1, question: "Berapa hasil dari 90 - 35?", options: ["45", "55", "65", "75"], answer: "55", explanation: "90 - 30 - 5 = 55." },
    { type: "fill-blank", level: 2, question: "150 - ___ = 87", answer: "63", explanation: "150 - 87 = 63." },
    { type: "true-false", level: 2, question: "120 - 45 = 85.", answer: "Salah", explanation: "120 - 45 = 75." },
    { type: "scenario", level: 3, question: "Ada 240 tiket, terjual 156. Berapa tiket tersisa?", answer: "84", explanation: "240 - 156 = 84." },
    { type: "drag-drop", level: 4, question: "Urutkan cara menghitung 402 - 178.", options: ["402 - 100", "- 70", "- 8", "= 224"], answer: ["402 - 100", "- 70", "- 8", "= 224"], explanation: "Kurangi ratusan, puluhan, lalu satuan." },
    { type: "multiple-choice", level: 5, question: "1000 - 397 - 103 = ?", options: ["400", "500", "600", "700"], answer: "500", explanation: "397 + 103 = 500, jadi 1000 - 500 = 500." },
  ],
  perkalian: [
    { type: "multiple-choice", level: 1, question: "7 x 8 = ?", options: ["54", "56", "58", "64"], answer: "56", explanation: "7 kelompok berisi 8 sama dengan 56." },
    { type: "fill-blank", level: 2, question: "12 x ___ = 96", answer: "8", explanation: "96 dibagi 12 adalah 8." },
    { type: "true-false", level: 2, question: "9 x 6 sama dengan 6 x 9.", answer: "Benar", explanation: "Perkalian bersifat komutatif." },
    { type: "scenario", level: 3, question: "5 kotak berisi 24 pensil. Total pensil?", answer: "120", explanation: "5 x 24 = 120." },
    { type: "drag-drop", level: 4, question: "Urutkan strategi 16 x 25.", options: ["4 x 25", "= 100", "16 x 25", "= 400"], answer: ["4 x 25", "= 100", "16 x 25", "= 400"], explanation: "16 x 25 = 4 x 4 x 25 = 4 x 100." },
    { type: "multiple-choice", level: 5, question: "25 x 48 = ?", options: ["1000", "1100", "1200", "1250"], answer: "1200", explanation: "25 x 48 = 100 x 12 = 1200." },
  ],
  pembagian: [
    { type: "multiple-choice", level: 1, question: "72 : 8 = ?", options: ["7", "8", "9", "10"], answer: "9", explanation: "8 x 9 = 72." },
    { type: "fill-blank", level: 2, question: "___ : 6 = 14", answer: "84", explanation: "14 x 6 = 84." },
    { type: "true-false", level: 2, question: "81 : 9 = 8.", answer: "Salah", explanation: "81 : 9 = 9." },
    { type: "scenario", level: 3, question: "96 kue dibagi ke 12 kotak. Tiap kotak berisi?", answer: "8", explanation: "96 : 12 = 8." },
    { type: "drag-drop", level: 4, question: "Urutkan strategi 144 : 12.", options: ["144 : 3", "= 48", "48 : 4", "= 12"], answer: ["144 : 3", "= 48", "48 : 4", "= 12"], explanation: "Karena 12 = 3 x 4, bagi bertahap." },
    { type: "multiple-choice", level: 5, question: "1001 : 7 = ?", options: ["133", "143", "153", "163"], answer: "143", explanation: "7 x 143 = 1001." },
  ],
  "urutan-operasi": [
    { type: "multiple-choice", level: 1, question: "3 + 4 x 2 = ?", options: ["10", "11", "14", "16"], answer: "11", explanation: "Perkalian dikerjakan dulu: 4 x 2 = 8, lalu 3 + 8 = 11." },
    { type: "fill-blank", level: 2, question: "(18 - 6) : ___ = 4", answer: "3", explanation: "18 - 6 = 12, 12 : 3 = 4." },
    { type: "true-false", level: 2, question: "10 - 2 x 3 = 24.", answer: "Salah", explanation: "2 x 3 = 6, jadi 10 - 6 = 4." },
    { type: "scenario", level: 3, question: "Harga 3 buku @12 ribu ditambah pensil 5 ribu. Total ribuan?", answer: "41", explanation: "3 x 12 + 5 = 41." },
    { type: "drag-drop", level: 4, question: "Urutkan pengerjaan 8 + (12 : 3) x 5.", options: ["12 : 3 = 4", "4 x 5 = 20", "8 + 20", "= 28"], answer: ["12 : 3 = 4", "4 x 5 = 20", "8 + 20", "= 28"], explanation: "Kurung, perkalian, lalu penjumlahan." },
    { type: "multiple-choice", level: 5, question: "50 - 5 x (6 + 2) : 4 = ?", options: ["35", "40", "45", "60"], answer: "40", explanation: "6 + 2 = 8, 5 x 8 = 40, 40 : 4 = 10, 50 - 10 = 40." },
  ],
  "bilangan-negatif": [
    { type: "multiple-choice", level: 1, question: "-3 + 8 = ?", options: ["-11", "-5", "5", "11"], answer: "5", explanation: "Dari -3 maju 8 langkah menjadi 5." },
    { type: "fill-blank", level: 2, question: "-12 + ___ = 0", answer: "12", explanation: "Lawan dari -12 adalah 12." },
    { type: "true-false", level: 2, question: "-5 lebih besar dari -9.", answer: "Benar", explanation: "Di garis bilangan, -5 berada di kanan -9." },
    { type: "scenario", level: 3, question: "Suhu -4 naik 11 derajat. Suhu akhir?", answer: "7", explanation: "-4 + 11 = 7." },
    { type: "drag-drop", level: 4, question: "Urutkan dari terkecil ke terbesar.", options: ["-12", "-7", "0", "5"], answer: ["-12", "-7", "0", "5"], explanation: "Semakin kiri di garis bilangan, semakin kecil nilainya." },
    { type: "multiple-choice", level: 5, question: "-6 x (-7) - 20 = ?", options: ["-62", "22", "42", "62"], answer: "22", explanation: "-6 x -7 = 42, lalu 42 - 20 = 22." },
  ],
  pecahan: [
    { type: "multiple-choice", level: 1, question: "1/2 sama dengan berapa perempat?", options: ["1/4", "2/4", "3/4", "4/4"], answer: "2/4", explanation: "1/2 dikali 2/2 menjadi 2/4." },
    { type: "fill-blank", level: 2, question: "2/6 disederhanakan menjadi ___/3", answer: "1", explanation: "2/6 = 1/3." },
    { type: "true-false", level: 2, question: "3/5 lebih besar dari 1/2.", answer: "Benar", explanation: "3/5 = 0,6 dan 1/2 = 0,5." },
    { type: "scenario", level: 3, question: "Ani makan 1/4 pizza dan Budi 2/4. Total dimakan berapa perempat?", answer: "3/4", explanation: "1/4 + 2/4 = 3/4." },
    { type: "drag-drop", level: 4, question: "Urutkan pecahan dari kecil ke besar.", options: ["1/4", "1/3", "1/2", "3/4"], answer: ["1/4", "1/3", "1/2", "3/4"], explanation: "Bandingkan nilainya dalam desimal." },
    { type: "multiple-choice", level: 5, question: "2/3 + 3/4 = ?", options: ["5/7", "17/12", "13/12", "1"], answer: "17/12", explanation: "Samakan penyebut: 8/12 + 9/12 = 17/12." },
  ],
  desimal: [
    { type: "multiple-choice", level: 1, question: "0,5 sama dengan pecahan?", options: ["1/5", "1/2", "5/1", "2/5"], answer: "1/2", explanation: "0,5 adalah lima per sepuluh, disederhanakan jadi 1/2." },
    { type: "fill-blank", level: 2, question: "1,25 + 0,75 = ___", answer: "2", explanation: "1,25 + 0,75 = 2,00." },
    { type: "true-false", level: 2, question: "0,09 lebih besar dari 0,1.", answer: "Salah", explanation: "0,09 lebih kecil dari 0,10." },
    { type: "scenario", level: 3, question: "Panjang tali 2,5 m dipotong 0,8 m. Sisa?", answer: "1,7", explanation: "2,5 - 0,8 = 1,7." },
    { type: "drag-drop", level: 4, question: "Urutkan desimal dari kecil ke besar.", options: ["0,08", "0,3", "0,75", "1,2"], answer: ["0,08", "0,3", "0,75", "1,2"], explanation: "Samakan nilai tempat sebelum membandingkan." },
    { type: "multiple-choice", level: 5, question: "0,125 x 80 = ?", options: ["1", "10", "12,5", "100"], answer: "10", explanation: "0,125 = 1/8, jadi 80 : 8 = 10." },
  ],
  persen: [
    { type: "multiple-choice", level: 1, question: "50% sama dengan?", options: ["1/4", "1/2", "2/3", "3/4"], answer: "1/2", explanation: "50% berarti 50 dari 100 atau 1/2." },
    { type: "fill-blank", level: 2, question: "25% dari 200 adalah ___", answer: "50", explanation: "25% = 1/4, 1/4 dari 200 = 50." },
    { type: "true-false", level: 2, question: "10% dari 90 adalah 9.", answer: "Benar", explanation: "10% berarti sepersepuluh." },
    { type: "scenario", level: 3, question: "Harga 100 ribu diskon 20%. Harga akhir ribuan?", answer: "80", explanation: "Diskon 20 ribu, harga akhir 80 ribu." },
    { type: "drag-drop", level: 4, question: "Urutkan konversi 35% ke desimal.", options: ["35%", "35/100", "0,35"], answer: ["35%", "35/100", "0,35"], explanation: "Persen diubah menjadi per seratus, lalu desimal." },
    { type: "multiple-choice", level: 5, question: "Setelah naik 20%, nilai menjadi 180. Nilai awal?", options: ["120", "140", "150", "160"], answer: "150", explanation: "180 adalah 120% dari nilai awal, 180 : 1,2 = 150." },
  ],
  campuran: [
    { type: "multiple-choice", level: 1, question: "12 + 6 : 3 = ?", options: ["6", "14", "18", "24"], answer: "14", explanation: "Pembagian dulu: 6 : 3 = 2, lalu 12 + 2 = 14." },
    { type: "fill-blank", level: 2, question: "30% dari 50 ditambah 5 = ___", answer: "20", explanation: "30% dari 50 = 15, lalu tambah 5 = 20." },
    { type: "true-false", level: 2, question: "1/2 + 0,5 = 1.", answer: "Benar", explanation: "1/2 sama dengan 0,5." },
    { type: "scenario", level: 3, question: "Beli 3 barang @25 ribu, diskon 10 ribu. Total ribuan?", answer: "65", explanation: "3 x 25 - 10 = 65." },
    { type: "drag-drop", level: 4, question: "Urutkan operasi untuk (15 + 5) x 2 - 10.", options: ["15 + 5 = 20", "20 x 2 = 40", "40 - 10", "= 30"], answer: ["15 + 5 = 20", "20 x 2 = 40", "40 - 10", "= 30"], explanation: "Kerjakan kurung, perkalian, lalu pengurangan." },
    { type: "multiple-choice", level: 5, question: "0,25 dari 80 ditambah 2/5 dari 50 = ?", options: ["30", "35", "40", "45"], answer: "40", explanation: "0,25 x 80 = 20 dan 2/5 x 50 = 20, total 40." },
  ],
};
