/* ==========================================================================
   KONFIGURASI UNDANGAN
   Semua isi undangan diatur dari file ini — tidak perlu mengubah HTML/JS lain.
   Teks undangan memakai bahasa Inggris (komentar petunjuk tetap bahasa Indonesia).

   - Teks      : ganti langsung di antara tanda kutip "...".
   - Tanggal   : format "TAHUN-BULAN-TANGGALTJAM:MENIT:00+07:00"
                 (+07:00 = WIB, +08:00 = WITA, +09:00 = WIT).
   - Foto      : simpan di folder assets/img lalu sesuaikan nama filenya di sini.
                 Ekstensi bebas: .jpg, .jpeg, .JPG, .png, atau .webp (dicari otomatis).
                 Selama foto belum ada, halaman menampilkan placeholder.
   ========================================================================== */
window.UNDANGAN = {
  /* Zona waktu untuk menampilkan jam acara */
  timeZone: "Asia/Jakarta", // "Asia/Makassar" untuk WITA, "Asia/Jayapura" untuk WIT
  timeZoneLabel: "WIB",

  /* Sapaan di sampul bila link dibuka tanpa ?to=Nama */
  defaultGuest: "Our Honoured Guest",

  /* true = nama mempelai wanita ditulis lebih dulu */
  brideFirst: true,

  groom: {
    nickname: "Alfazri",
    fullName: "Alfazri Haryana", // nama lengkap + gelar, mis. "Alfazri Haryana, S.T."
    parents: "First son of Mr. Syamsul Azis & Mrs. Diana",
    instagram: "", // tanpa @ — kosongkan bila tidak ingin ditampilkan
    photo: "assets/img/pria.jpg"
  },

  bride: {
    nickname: "Citra",
    fullName: "Citra Aulia", // nama lengkap + gelar, mis. "Citra Aulia, S.Psi."
    parents: "Fourth daughter of Mr. Hardi Syahbana & Mrs. Upik Pratini",
    instagram: "",
    photo: "assets/img/wanita.jpg"
  },

  /* Gambar preview WhatsApp = assets/img/preview.jpg (diatur di <head> index.html) */
  photos: {
    hero: "assets/img/hero.jpg",  // polaroid kiri di beranda (di bawah nama)
    hero2: "assets/img/pria.jpg"  // polaroid kanan di beranda (kosongkan "" = foto galeri pertama)
  },

  /* Salam & kutipan pembuka — ganti sesuai keyakinan/selera (boleh dikosongkan) */
  opening: {
    greeting: "Assalamu'alaikum Warahmatullahi Wabarakatuh",
    text: "By the grace and blessing of Allah SWT, we joyfully announce the marriage of our beloved children:",
    quote: "And of His signs is that He created for you from yourselves mates that you may find tranquillity in them; and He placed between you affection and mercy. Indeed in that are signs for a people who give thought.",
    quoteSource: "Surah Ar-Rum: 21"
  },

  /* Acara pertama dipakai untuk hitung mundur.
     timeText (opsional): tulisan pengganti jam, mis. bila jam belum pasti.
     Hapus timeText dan isi start/end bila jamnya sudah pasti. */
  events: [
    {
      title: "Marriage Ceremony",
      start: "2026-12-18T09:00:00+07:00", // jam belum pasti — perbarui bila sudah final
      end: "2026-12-18T11:00:00+07:00",   // isi "" untuk menampilkan "... onwards"
      venue: "KUA Pondok Aren",
      address: "Jl. Graha Raya Bintaro No.1, Parigi Baru, Kec. Pondok Aren, Kota Tangerang Selatan, Banten 15228",
      mapsUrl: "",   // link dari Google Maps (Bagikan → Salin link). Kosong = dicari dari nama & alamat
      showMap: false // true = tampilkan peta di dalam kartu
    },
    {
      title: "Wedding Reception",
      start: "2026-12-19T00:00:00+07:00", // tanggal saja; jam menyusul
      end: "",
      timeText: "Time to be announced",   // hapus baris ini setelah jam resepsi pasti
      venue: "Kampung Kari 88",
      address: "Jl. DR. Setiabudi (Jl. Kp. Bulak) No. 88, RT. 004/RW. 003, Pondok Kacang Timur, Kecamatan Pondok Aren, Kota Tangerang Selatan, Banten 15226",
      mapsUrl: "",
      showMap: true
    }
  ],

  /* Kosongkan colors: [] untuk menyembunyikan bagian Dress Code */
  dressCode: {
    note: "We would be delighted if you could wear the following colours on our special day.",
    colors: [
      { name: "Cream", hex: "#EFE4CC" },
      { name: "Maroon", hex: "#7A1F2B" },
      { name: "Black", hex: "#1C1C1C" }
    ]
  },

  /* Kosongkan story: [] untuk menyembunyikan bagian Our Journey.
     year (opsional): tulisan kecil di atas judul, mis. "2019"; kosongkan "" bila tidak dipakai.
     \n di dalam text = pindah baris. */
  story: [
    {
      year: "",
      title: "First Phase",
      text: "Between Jakarta and Bali,\nfate always has its way of bringing two people together.\nThrough someone dear to us, and a brief conversation that turned into “So, what's the story today?” for all the days that followed."
    },
    {
      year: "",
      title: "Second Phase",
      text: "Falling in love this time made us feel whole, and helped us grow.\n“No matter how far apart we were, the distance was the very thing that brought us closer.”"
    },
    {
      year: "",
      title: "The Proposal",
      text: "Then, everything we went through led us to the same decision.\nWith hearts full of gratitude,\nwe chose to make a home in each other, in a bond blessed by Him."
    },
    {
      year: "",
      title: "Final",
      text: "It was not because we met that we were meant to be;\nit was because we were meant to be that we were brought together, in His most beautiful way.\n“What is meant for you will always find its way to you.”"
    }
  ],

  /* Urutan galeri: foto 1 polaroid besar (tegak) · foto 2 instax mendatar · foto 3 instax tegak ·
     foto 4–5 strip foto · foto 6 lebar (mendatar) · sisanya polaroid kecil berpasangan.
     10 foto pertama juga tampil di komidi putar 3D. */
  gallery: [
    "assets/img/galeri-1.jpg",
    "assets/img/galeri-2.jpg",
    "assets/img/galeri-3.jpg",
    "assets/img/galeri-4.jpg",
    "assets/img/galeri-5.jpg",
    "assets/img/galeri-6.jpg",
    "assets/img/galeri-7.jpg",
    "assets/img/galeri-8.jpg",
    "assets/img/galeri-9.jpg",
    "assets/img/galeri-10.jpg",
    "assets/img/galeri-11.jpg",
    "assets/img/galeri-12.jpg",
    "assets/img/galeri-13.jpg",
    "assets/img/galeri-14.jpg",
    "assets/img/galeri-15.jpg",
    "assets/img/galeri-16.jpg"
  ],

  /* Foto untuk tumpukan stop-motion di akhir galeri, maksimal 5.
     Bentuk bingkai berurutan: mendatar, mendatar, persegi, mendatar, tegak.
     Kosong [] = memakai 5 foto pertama galeri. */
  photoStack: [
    "assets/img/galeri-2.jpg",
    "assets/img/galeri-16.jpg",
    "assets/img/wanita.jpg",
    "assets/img/galeri-6.jpg",
    "assets/img/galeri-1.jpg"
  ],

  /* Kutipan di samping strip foto. Kosongkan "" bila tidak dipakai. */
  galleryQuote: "Ordinary days have felt warmer ever since you came along.",

  rsvp: {
    /* URL Web App Google Apps Script (lihat README di folder undangan-catatan).
       Kosong = mode demo: ucapan hanya tersimpan di browser masing-masing tamu. */
    endpoint: "https://script.google.com/macros/s/AKfycbw5Gzp1-VwLvow9dyp35MmKjauCrQ_P8H-R83aCpT381sr-dhsRlE4GUs9g88vHwyU/exec",
    pageSize: 8
  },

  gift: {
    text: "Your prayers and blessings mean the world to us. However, if you wish to give a token of love, you may do so through:",
    accounts: [
      { bank: "BCA", number: "3450565198", holder: "Alfazri Haryana" },
      { bank: "BCA", number: "5315136242", holder: "Citra Aulia" },
      { bank: "GoPay", number: "081539812101", holder: "Citra Aulia" }
    ],
    /* Hapus blok address (atau isi null) bila tidak menerima kiriman kado */
    address: {
      recipient: "Citra Aulia",
      phone: "0815-3981-2101",
      text: "Kavling Pondok Kacang Permai, Jalan Dr Setia Budi, RT.4/RW.2, Kel Pd. Kacang Tim, Pondok Kacang Barat"
    }
  },

  closing: {
    text: "It would be an honour and a joy for us if you could attend and give us your blessings. Thank you for your presence and your prayers.",
    greeting: "Wassalamu'alaikum Warahmatullahi Wabarakatuh",
    families: "The families of Mr. Hardi Syahbana & Mr. Syamsul Azis"
  },

  /* Musik latar — mulai saat tamu menekan "Open Invitation".
     Taruh file MP3 di assets/music. Pastikan Anda berhak memakai lagunya.
     Kosongkan src: "" untuk undangan tanpa musik. */
  music: {
    src: "assets/music/lagu.mp3"
  }
};
