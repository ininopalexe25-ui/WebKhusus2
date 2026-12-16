/* ==========================================================================
   KONFIGURASI KONTEN — A Little Note for Nanda

   Edit bagian di bawah ini untuk menyesuaikan nama pengirim (opsional),
   lagu latar (opsional pakai MP3 sendiri), kartu kepribadian, kemampuan
   (talents & skills), superpower, dan kutipan sesuai dengan Nanda.

   Daftar ikon yang tersedia di assets/js/icons.js:
   heart, compass, sun, sprout, feather, message-circle, puzzle, book-open,
   waves, shuffle, graduation-cap, mountain, footprints, shield, trending-up
   ========================================================================== */
window.NOTE_CONFIG = {
  /* Pengaturan Musik Latar:
     Secara default, website sudah dilengkapi 2 lagu instrumental Felt Piano
     & Strings hangat bawaan (jalan offline/online tanpa file tambahan).
     Jika ingin memakai file MP3 sendiri, letakkan file di folder assets/audio/
     lalu isi customTrackUrl, misalnya: 'assets/audio/lagu.mp3'. */
  music: {
    autoplayOnOpen: true,
    customTrackUrl: '',
    customTrackTitle: 'Special Song for Nanda'
  },

  /* 02 — Kartu Ucapan Terima Kasih Interaktif (klik tumpukan kartu untuk ganti) */
  gratitudeCards: [
    {
      script: 'Terima kasih',
      sub: 'for brightening my days',
      note: 'Sudah membuat hari-hariku jauh lebih berwarna dan menyenangkan, Nanda'
    },
    {
      script: 'Terima kasih',
      sub: 'for all the good things',
      note: 'Untuk semua perhatian & kebaikanmu selama ini, Nanda'
    },
    {
      script: 'Selalu senang',
      sub: 'for the simple joy',
      note: 'Cerita dan tawa kecil darimu sering bikin hari yang berat jadi ringan'
    },
    {
      script: 'Terima kasih',
      sub: 'for your patience',
      note: 'Sudah sering mau bersabar, bahkan saat keadaan lagi nggak enak'
    },
    {
      script: 'Selalu berarti',
      sub: 'even the smallest moments',
      note: 'Hal-hal sederhana darimu selalu layak diingat dan dihargai'
    }
  ],

  /* 03 — Personality */
  personality: [
    {
      num: '01',
      title: 'Kindness',
      description: 'Kebaikan yang Nanda miliki, bahkan lewat hal-hal kecil sehari-hari.',
      icon: 'heart'
    },
    {
      num: '02',
      title: 'Character',
      description: 'Karakter dan kepribadian unik yang membuat Nanda jadi diri sendiri.',
      icon: 'compass'
    },
    {
      num: '03',
      title: 'Attitude',
      description: 'Sikap dalam menghadapi hari-hari dan berbagai situasi kehidupan.',
      icon: 'sun'
    },
    {
      num: '04',
      title: 'Growth',
      description: 'Kemauan untuk terus belajar, memperbaiki diri, dan berkembang.',
      icon: 'sprout'
    }
  ],

  /* 04 — Talents & Skills
     Silakan ubah judul, deskripsi, atau ikon di sini agar sesuai dengan
     kemampuan nyata Nanda. Bisa menambah atau mengurangi item kapan saja. */
  talents: [
    {
      title: 'Creativity',
      description:
        'Cara melihat sesuatu dari sudut yang berbeda dan menghadirkan ide-ide segar.',
      icon: 'feather'
    },
    {
      title: 'Communication',
      description:
        'Kemampuan menyampaikan pikiran sekaligus mendengarkan orang lain dengan baik.',
      icon: 'message-circle'
    },
    {
      title: 'Problem Solving',
      description:
        'Ketenangan untuk mencari jalan keluar ketika menghadapi berbagai persoalan.',
      icon: 'puzzle'
    },
    {
      title: 'Learning Ability',
      description:
        'Rasa ingin tahu dan kemauan untuk terus memahami hal-hal baru.',
      icon: 'book-open'
    },
    {
      title: 'Adaptability',
      description:
        'Kesiapan untuk menyesuaikan diri dengan situasi dan tantangan yang terus berubah.',
      icon: 'waves'
    },
    {
      title: 'Academic Potential',
      description:
        'Bekal ilmu dan potensi yang terus diasah untuk meraih masa depan yang baik.',
      icon: 'graduation-cap'
    }
  ],

  /* 05 — Superpower */
  superpowers: [
    {
      num: '01',
      title: 'Determination',
      description:
        'Kemauan untuk terus berusaha meskipun sedang menghadapi tantangan.',
      icon: 'mountain'
    },
    {
      num: '02',
      title: 'Consistency',
      description:
        'Kemampuan untuk terus melangkah dan belajar dari setiap proses.',
      icon: 'footprints'
    },
    {
      num: '03',
      title: 'Courage',
      description:
        'Keberanian untuk mencoba hal baru dan menghadapi tantangan ke depan.',
      icon: 'shield'
    },
    {
      num: '04',
      title: 'Growth Mindset',
      description:
        'Selalu memiliki keinginan untuk berkembang menjadi pribadi yang lebih baik.',
      icon: 'trending-up'
    }
  ],

  /* 06 — Inspirational Quotes */
  quotes: [
    'Keep growing, keep learning.',
    'Pelan-pelan, tetapi tetap melangkah.',
    'Progress is better than perfection.',
    'Your future is built by what you do today.'
  ],

  /* 06B — Kata-Kata Penyemangat Interaktif untuk Nanda
     Bisa diklik Nanda kapan saja saat lagi capek, banyak tugas, atau butuh penyemangat.
     Silakan tambah atau ubah kalimat di bawah ini sesuka hati. */
  encouragements: [
    {
      tag: 'Saat Lagi Capek',
      text: 'Kalau hari ini lagi capek banget, istirahat dulu ya, Nanda. Nggak semua hal harus selesai detik ini juga.'
    },
    {
      tag: 'Pelan Tapi Pasti',
      text: 'Nggak apa-apa kok kalau kadang ngerasa lambat. Yang penting Nanda tetap jalan, pelan-pelan tapi pasti.'
    },
    {
      tag: 'Buat Urusan Kuliah',
      text: 'Tugas, ujian, atau hari yang berat itu cuma lewat sebentar — tapi versi dirimu yang lebih kuat bakal tinggal jauh lebih lama.'
    },
    {
      tag: 'Saat Mood Turun',
      text: 'Kalau mood lagi turun atau lagi penat, nggak usah dipaksa langsung ceria. Tarik napas dulu, minum air, kasih ruang buat dirimu sendiri.'
    },
    {
      tag: 'Pengingat Kecil',
      text: "You've survived 100% of your hardest days so far, Nanda. Kamu jauh lebih tangguh dari yang kadang kamu kira."
    },
    {
      tag: 'Jangan Terlalu Keras',
      text: 'Jangan terlalu keras sama diri sendiri ya, Nanda. Ngerjain semampunya hari ini aja udah cukup keren.'
    },
    {
      tag: 'Tentang Proses',
      text: 'Proses yang kelihatan sepi sekarang justru lagi nyiapin hasil yang bikin Nanda bangga nanti.'
    },
    {
      tag: 'Tetap Jadi Diri Sendiri',
      text: 'Kamu nggak harus selalu sempurna buat jadi berharga. Cukup jadi Nanda yang terus mau belajar dan berkembang.'
    },
    {
      tag: 'Langkah Kecil',
      text: 'Satu langkah kecil hari ini tetap jauh lebih berarti daripada diam di tempat. Semangat terus, Nanda!'
    },
    {
      tag: 'Saat Banyak Pikiran',
      text: 'Kalau lagi banyak pikiran, coba pecah satu per satu. Nggak semuanya harus dipikirin dan diselesaiin malam ini.'
    },
    {
      tag: 'Hari Baru',
      text: 'Hari yang kurang oke bukan berarti besok juga bakal gitu. Selalu ada kesempatan buat mulai lagi dengan suasana yang lebih lega.'
    },
    {
      tag: 'Harapan Sederhana',
      text: 'Semoga selalu ada hal-hal kecil yang bikin Nanda senyum lagi setiap harinya.'
    },
    {
      tag: 'Buat Hari yang Ramai',
      text: 'Kalau kepala lagi penuh banget, tutup mata sebentar dan dengarkan lagu ini. Nggak ada yang buru-buru kok, Nanda.'
    },
    {
      tag: 'Apresiasi Diri',
      text: 'Coba lihat seberapa jauh kamu udah melangkah dari tahun lalu, Nanda. Itu semua bukan kebetulan — itu hasil usahamu sendiri.'
    },
    {
      tag: 'Tenang Aja',
      text: 'Nggak perlu membandingkan bab 3 hidupmu dengan bab 10 orang lain. Waktumu sedang berjalan di jalur yang tepat.'
    },
    {
      tag: 'Tetap Semangat',
      text: 'Sekecil apa pun progress hari ini, tetap pantas dirayakan. Kamu udah melakukan yang terbaik, Nanda.'
    },
    {
      tag: 'Warna Baik',
      text: 'Terima kasih ya sudah jadi orang yang sering bikin suasana sekitar ikut hangat dan berwarna, Nanda. Semoga hari-harimu sendiri juga selalu penuh hal menyenangkan.'
    },
    {
      tag: 'Hal Sederhana',
      text: 'Jangan pernah ngerasa kehadiranmu biasa aja ya, Nanda. Buat orang lain, tawa dan cerita kecilmu bisa bikin satu hari penuh jadi jauh lebih senang.'
    },
    {
      tag: 'Saat Lagi Ragu',
      text: 'Kalau suatu hari kamu lagi ragu sama kemampuanmu sendiri, ingat lagi semua hal sulit yang ternyata berhasil kamu lewati sampai titik ini, Nanda.'
    },
    {
      tag: 'Buntu Sama Tugas',
      text: 'Kalau tugas atau revisi lagi bikin buntu, nggak apa-apa menjauh dari layar 15 menit dulu. Minum air, jalan sebentar, nanti idenya pelan-pelan muncul lagi.'
    },
    {
      tag: 'Jaga Kesehatan',
      text: 'Seberapa pun sibuknya kuliah atau kegiatanmu, jangan sampai lupa makan dan tidur cukup ya, Nanda. Badanmu juga butuh dirawat baik-baik.'
    },
    {
      tag: 'Berhak Bahagia',
      text: 'Kamu pantas banget dapat hari-hari yang tenang, teman-teman yang suportif, dan rasa bahagia yang nggak perlu kamu ragukan.'
    },
    {
      tag: 'Hari yang Mendung',
      text: 'Langit nggak selalu cerah tiap hari, dan manusia juga nggak harus selalu kuat tiap jam. Boleh pelan, boleh rehat, lalu jalan lagi saat sudah siap.'
    },
    {
      tag: 'Tentang Salah & Belajar',
      text: 'Kalau sesekali ada hasil yang belum sesuai harapan, itu bukan akhir apa-apa — cuma bahan belajar biar langkah Nanda berikutnya makin mantap.'
    },
    {
      tag: 'Percaya Proses',
      text: 'Hal-hal baik sering butuh waktu lebih lama buat tumbuh. Jangan buru-buru menyerah sebelum melihat seindah apa hasil kerja kerasmu sendiri nanti.'
    },
    {
      tag: 'Kamu Hebat, Nanda',
      text: 'Tetap jalan dengan ritmemu sendiri ya, Nanda. Nggak usah ikut terburu-buru sama dunia — kamu sudah berada di jalur yang baik dan pantas diapresiasi.'
    }
  ],

  /* Open When — 6 Amplop "Buka Saat..." untuk Nanda
     Silakan ubah judul, isi paragraf, atau penutup surat di bawah ini kapan saja. */
  openWhen: [
    {
      title: 'lagi capek sama kuliah',
      heading: 'Untuk Nanda yang lagi capek',
      body: [
        'Hai, Nanda. Kalau kamu buka surat ini, berarti tugas, revisi, atau jadwal kuliah lagi numpuk banget ya.',
        'Nggak apa-apa kok kalau hari ini rasanya berat. Capek itu tanda kamu udah berusaha, bukan tanda kamu lemah.',
        'Coba berhenti sebentar: minum air, regangkan badan, terus kerjakan satu hal kecil dulu. Satu per satu aja, nggak usah semuanya sekaligus.',
        'Kamu udah sejauh ini. Pelan-pelan juga tetap sampai.'
      ],
      sign: 'Semangat, Nanda.'
    },
    {
      title: 'masih sakit hati sama aku',
      heading: 'Kalau perkataan atau sikapku pernah menyakitimu',
      body: [
        'Kalau kamu buka amplop ini, mungkin masih ada perkataan atau perlakuanku yang membekas dan bikin hati Nanda sakit. Aku minta maaf ya, Nanda.',
        'Aku sadar kadang caraku ngomong atau bersikap kurang peka, dan tanpa sadar malah melukai perasaanmu. Aku menyesal pernah bikin kamu ngerasa kayak gitu.',
        'Aku juga ngerti kok kalau karena itu kamu memilih buat menjauh pelan-pelan atau jaga jarak dulu. Kamu sama sekali nggak salah — wajar banget kalau kamu butuh ruang buat nenangin hati.',
        'Ambil waktu sebanyak yang kamu butuhin, Nanda. Nggak ada paksaan apa-apa, aku cuma pengen kamu tahu kalau permintaan maafku ini jujur.'
      ],
      sign: 'Maaf kalau pernah menyakitimu, Nanda.'
    },
    {
      title: 'lagi sedih atau gamood',
      heading: 'Untuk hari yang kurang baik',
      body: [
        'Nanda, ada hari-hari yang memang terasa abu-abu tanpa alasan yang jelas. Itu wajar.',
        'Kamu nggak harus selalu kelihatan baik-baik aja. Boleh sedih, boleh diam sebentar, boleh istirahat dari semuanya.',
        'Coba lakukan satu hal kecil yang kamu suka: dengerin lagu favorit, makan yang enak, atau tidur lebih awal.',
        'Besok bisa jadi hari yang lebih ringan. Dan kalau belum, nggak apa-apa juga.'
      ],
      sign: 'Pelan-pelan aja, Nanda.'
    },
    {
      title: 'mau ujian atau presentasi',
      heading: 'Sebelum kamu mulai',
      body: [
        'Tarik napas dulu, Nanda. Kamu udah belajar dan udah siap lebih dari yang kamu kira.',
        'Deg-degan itu normal. Artinya kamu peduli sama hasilnya.',
        'Kerjakan yang kamu tahu dulu, jangan terpaku di satu soal, dan percaya sama apa yang udah kamu pelajari.',
        'Apa pun hasilnya nanti, usahamu tetap berarti.'
      ],
      sign: 'Kamu pasti bisa.'
    },
    {
      title: 'lagi senang banget',
      heading: 'Ikut senang, Nanda!',
      body: [
        'Kalau kamu buka surat ini karena lagi senang, aku ikut senang dengarnya.',
        'Nikmati momennya baik-baik. Kamu pantas dapat hari yang menyenangkan kayak gini.',
        'Jangan lupa bilang terima kasih ke diri sendiri, karena banyak hal baik datang dari usahamu juga.',
        'Semoga hari-hari bahagia kayak gini makin sering datang.'
      ],
      sign: 'Selamat, Nanda!'
    },
    {
      title: 'susah tidur atau overthinking',
      heading: 'Untuk malam yang terlalu ramai',
      body: [
        'Udah malam, Nanda, tapi pikiranmu masih ramai ya?',
        'Nggak semua hal harus diselesaikan malam ini. Yang belum beres masih bisa dipikirin besok dengan kepala yang lebih segar.',
        'Coba taruh HP sebentar, tarik napas panjang beberapa kali, dan biarkan badanmu istirahat.',
        'Kamu udah cukup berusaha hari ini.'
      ],
      sign: 'Selamat istirahat, Nanda.'
    }
  ],

  /* Kartu Gosok Foil Emas — Pesan Rahasia Kecil untuk Nanda */
  scratchSecret: {
    kicker: 'Pesan Rahasia Terbuka',
    title: 'Terima kasih sudah tetap jadi Nanda yang hangat.',
    body: 'Di hari apa pun yang lagi kamu jalani — entah lagi semangat, lagi capek, atau lagi diam-diam mikirin banyak hal — ingat selalu kalau kehadiranmu berarti banget dan selalu ada doa baik buat kamu.'
  },

  /* Langit Bintang Harapan — 10 Doa Kecil saat Nanda Menyalakan Bintang */
  constellationWishes: [
    'Semoga setiap pagi Nanda selalu dimulai dengan hati yang tenang dan ringan.',
    'Semoga urusan kuliah, tugas, dan revisi Nanda selalu dimudahkan jalannya.',
    'Semoga selalu dipertemukan dengan teman-teman dan lingkungan yang suportif.',
    'Semoga saat lagi lelah, Nanda selalu punya ruang aman untuk rehat sebentar.',
    'Semoga kesehatan dan waktu istirahat Nanda selalu terjaga baik-baik.',
    'Semoga hal-hal kecil yang bikin kamu senyum semakin sering datang tanpa diduga.',
    'Semoga setiap usaha yang sedang Nanda perjuangkan berbuah hasil yang membanggakan.',
    'Semoga rasa ragu pelan-pelan berubah jadi rasa percaya diri yang kuat.',
    'Semoga semua kenangan baik yang pernah ada tetap jadi pengingat hangat di hati.',
    'Sepuluh bintang menyala — semoga seluruh doa baik ini selalu menyertai langkahmu, Nanda.'
  ],

  /* Finale Penutup — Animasi Kaligrafi "I Love You" & Ungkapan Hati di Bagian Akhir
     Pesan pertama selalu tampil sebagai pembuka utama saat sampai di akhir halaman. */
  finaleNotes: [
    {
      kicker: 'Dari Hati',
      script: 'I love you, Nanda.',
      sub: 'Selalu ada doa dan rasa sayang yang baik buat kamu, hari ini dan seterusnya.'
    },
    {
      kicker: 'Arti Hadirmu',
      script: 'You mean so much.',
      sub: 'Terima kasih sudah pernah hadir, main bareng, dan jadi bagian berharga di hari-hariku.'
    },
    {
      kicker: 'Kebanggaan',
      script: 'Always proud of you.',
      sub: 'Bangga sama setiap proses dan langkah kecil yang terus Nanda perjuangkan.'
    },
    {
      kicker: 'Doa Baik',
      script: 'Be happy always, Nanda.',
      sub: 'Jaga diri baik-baik ya. Semoga bahagiamu selalu penuh dan langkahmu selalu ringan.'
    },
    {
      kicker: 'Terima Kasih',
      script: 'Thank you for everything.',
      sub: 'Untuk tawa, waktu, kesabaran, dan semua warna indah yang pernah Nanda bawa.'
    }
  ],

  /* Surat Balasan — Pengaturan Kirim WhatsApp
     Isi whatsappNumber dengan format internasional tanpa tanda + (contoh: '6281234567890')
     agar balasan Nanda langsung mengarah ke nomor tersebut. Jika kosong, WhatsApp akan meminta pilih kontak. */
  reply: {
    whatsappNumber: '',
    intro: 'Balasan untuk "A Little Note":'
  },

  /* Backend Neon Postgres + Vercel Serverless API
     enabled: 'auto' otomatis aktif saat tayang di HTTPS (Vercel) atau vercel dev (port 3000),
     dan otomatis fallback ke localStorage + WhatsApp saat dibuka lokal statis. */
  backend: {
    enabled: 'auto',
    apiBase: ''
  }
};
