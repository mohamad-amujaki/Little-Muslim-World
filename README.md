# Little Muslim World — v0.10.2 Bun Edition

## V0.10.3 — Creator Studio Cloud Edition
Source implementation from merged V0.10.2; separate private Cloudflare Worker + D1 + Access JWT verification. No live cloud resource, automatic tracking or production configuration change. See the [implementation and activation runbook](docs/04-ENGINEERING/CREATOR_STUDIO_CLOUD_V0103.md). Run `bun run creator:cloud:verify` after the regular build; fictional HTML preview via `bun run creator:cloud:preview`. Local Studio Pro remains supported. Production game manual deployment requires authenticated Cloudflare account.

**V0.10.2 — Premium Visual Fidelity & Cinematic Ramadan Dash**

Adaptive retina renderer dengan batas piksel, karakter berlari, gestur tangkap dan selebrasi, kamera dekat/jalur, streetscape modular dan lentera GLB original. [Panduan V0.10.2](docs/04-ENGINEERING/PREMIUM_DASH_RETINA_V0102.md) · [Blueprint Creator Studio Cloud](docs/04-ENGINEERING/CREATOR_STUDIO_CLOUD_BLUEPRINT_V0102.md) (belum dideploy).

**V0.10.1 — Cross-Device Excellence & Performance Optimization**

3D lazy-loading per area, fallback ilustrasi interaktif, Eco otomatis untuk HP/tablet, optimasi responsif Creator Studio. JavaScript awal turun sekitar 69% berdasarkan build (bukan pengukuran waktu muat perangkat). `bun run performance:verify` memeriksa graph, budget dan integritas cache. [Panduan V0.10.1](docs/04-ENGINEERING/CROSS_DEVICE_PERFORMANCE_V0101.md).

**Creator Studio Pro — Creator Intelligence & Learning Insights**

**Baru V0.10.0:** 25 metrik turunan dari 42 counter lama; visual A/B, cakupan data, Learning Insights, antrian P0/P1, feedback/performa, CSV agregat dengan review. Tidak ada tracking baru, cloud, data anak, AI atau perubahan save. Founder mengonfirmasi login 6/6 pada V0.9.9; regresi browser versi ini masih diperlukan. [Panduan V0.10.0](docs/04-ENGINEERING/CREATOR_INTELLIGENCE_V0100.md).

**V0.9.9:** Dashboard founder localhost dalam repo yang sama, kode akses per-run, dua putaran laporan agregat, insight berbasis aturan, feedback dewasa, paket kurasi cerita/Arabic Adventure dan 10 checklist private beta. Jalankan bun run creator:admin lalu buka http://127.0.0.1:4174/studio/ dan gunakan kode akses dari terminal. Jangan expose admin ke LAN/internet/Cloudflare. Game tetap tanpa tracking otomatis dan tidak terhubung ke admin. Lihat [Creator Studio Pro](docs/04-ENGINEERING/CREATOR_STUDIO_PRO_V099.md) dan [Plan private beta](docs/06-OPERATIONS/PRIVATE_BETA_V099.md). Basis GitHub main adedcaca04dd4ece384252cbbaac3cbc6a73e2dd.

**Verifikasi browser Creator Studio (setelah Login Hotfix 2):** hentikan admin normal, jalankan `bun run creator:admin:browser`, lalu ikuti instruksi terminal di jendela privat. Enam tahap diperiksa terhadap workspace sementara, tanpa memodifikasi statistik asli. Jangan impor data nyata. Lihat [panduan browser](docs/04-ENGINEERING/CREATOR_STUDIO_PRO_V099.md#isolated-browser-verification).

**Sebelumnya V0.9.8:** Tur opsional tiga langkah bersama Noor, pemilihan sahabat, panduan navigasi, transisi kamera lembut, kontrol jelajah dekat peta di mobile, Auto Eco berdasarkan sampel FPS, dan Creator Studio lokal. Akses **Untuk orang tua & guru → Saya orang dewasa · Creator Studio**. Statistik mati secara default. Mulai playtest terawasi, mainkan aktivitas, hentikan pencatatan, tinjau agregat lalu ekspor JSON/CSV atau simpan snapshot IndexedDB secara eksplisit. Tidak ada akun anak, ID, data pribadi, raw event log, backend atau tracking jaringan. Mode contoh terpisah dan tidak dapat diekspor. Lihat [Creator analytics](docs/04-ENGINEERING/CREATOR_ANALYTICS_V098.md) dan [Device playtest](docs/06-OPERATIONS/PLAYTEST_V098.md).

**Sebelumnya V0.9.7:** [Galeri desa](art/village/index.html), model GLB lingkungan Detail/Eco baru, sumber Blender, suasana siang/senja/malam dan siklus opsional, aktivitas air mancur, menyiram bunga dan menyalakan lentera, gerakan sahabat lokal serta audio lingkungan opt-in. Seluruh aktivitas desa tersedia di 3D atau peta 2D, tidak menghasilkan mata uang/reward dan tidak menambah schema save. Mulai di Jelajahi desa → Suasana desa. [Playtest](docs/06-OPERATIONS/VILLAGE_PLAYTEST_V097.md).

Buka [galeri tiga sahabat](art/ecosystem/index.html) untuk model aktual, video, pose, dan review. Di game, pilih Kenali semua sahabat → Semua sahabat bersama; coba sapa, gembira, berbagi atau membaca. Di Jelajahi desa, Noor mengikuti selama mode pendamping aktif. Pemain dapat meminta Noor istirahat, menyapa, mengobrol, atau meminta rekomendasi cerita; di dialog Noor ada akses Arabic Adventure. Semua pilihan tersedia pada peta 2D dan 3D. Tidak ada LLM, percakapan bebas, data baru atau perubahan hadiah.

Kamil dan Maryam mempertahankan anatomi sepuluh jari, 37 joints dan tujuh morph; lima clip baru ditambahkan. Noor dibangun ulang sebagai bintang lembut dengan tujuh joints, tujuh morph dan lima clip. [Art Bible](art/Little-Muslim-World-Art-Bible-v0.9.1.pdf) tetap acuan. Run/Hop dan gestur tambahan dapat ditinjau di Studio; jalur eksplorasi tetap berjalan aman dengan kecepatan dan collision lama. Lihat [panduan ekosistem](art/ecosystem/README.md), [galeri Kamil](art/kamil/index.html), [galeri Maryam](art/maryam/index.html), dan [playtest manual](docs/06-OPERATIONS/COMPANION_PLAYTEST_V096.md).

Little Muslim World dikembangkan untuk anak Muslim usia 5–12 tahun dalam bahasa Indonesia dan Inggris. Data pemain disimpan lokal.

## 1. Mulai di sini

Clone/pull repository sendiri atau ekstrak snapshot, lalu buka folder **Little-Muslim-World** (folder yang mengandung `package.json`, `AGENTS.md`, dan `CLAUDE.md`) sebagai workspace di Codex, Claude Code, atau editor lokal. Jangan membuka folder `src` atau `docs` saja. Tidak perlu menggabungkan file lagi.

### Pilihan A — mainkan demo tanpa setup project

Buka `preview/Little-Muslim-World-Playable-v0.10.2.html` menggunakan browser laptop. Demo v0.10.2 ini bisa dibuka langsung untuk meninjau tampilan. Penyimpanan lokal pada skema file:// dapat dibatasi oleh browser. Untuk pratinjau khusus, buka `preview/Little-Muslim-World-Creator-Studio-Pro-v0.10.2.html` (hanya data fiktif, EN/ID, tanpa ekspor atau playtest).

### Pilihan B — jalankan production build yang sudah tersedia

Prasyarat: Node.js. Dari terminal pada root folder:

```sh
node serve.mjs
```

Buka http://127.0.0.1:4173 di browser. Stop dengan Ctrl+C. Instalasi dependency tidak diperlukan untuk demo ini. Jangan membuka `dist/index.html` langsung melalui File Explorer karena ES module memerlukan HTTP server.

### Pilihan C — mode development (direkomendasikan)

Gunakan Bun 1.5.0 (versi tervalidasi pada kit, lihat packageManager dalam package.json), Node.js LTS yang kompatibel (tooling diuji dengan Node 24), dan Git bila ingin version control. Bun dipakai sebagai package manager dan script runner; Node tetap tersedia bagi Vite/Vitest/TypeScript dan server demo. Cek `bun --version` dan `node --version` sebelum menjalankan perintah. Jika Bun belum terpasang, ikuti https://bun.com/docs/installation.

```sh
bun install --frozen-lockfile
bun run dev
```

Untuk perubahan dependency yang telah disetujui, gunakan `bun add <package>` / `bun remove <package>`, kemudian commit `bun.lock`. Hindari menjalankan package manager lain pada project ini. Gunakan `bun run test` (Vitest), bukan `bun test` (runner bawaan Bun).

Buka URL lokal yang ditampilkan terminal. Mode development default hanya mendengarkan localhost. Jangan membuka layanan ke internet atau melakukan deployment publik tanpa persetujuan founder.
Untuk pengujian HP/tablet pada jaringan Wi-Fi pribadi yang sama, Anda dapat memilih secara eksplisit:

```sh
bun run dev --host 0.0.0.0
```

Gunakan alamat Network yang ditampilkan terminal. Hentikan server setelah pengujian. Jangan aktifkan port forwarding atau akses publik.

## 2. Mulai dengan Codex / Claude Code

- **Codex:** buka root folder sebagai workspace. Baca `AGENTS.md`, lalu ikuti [prompt builder](docs/05-PROMPTS/START_HERE.md).
- **Claude Code:** dari root folder, jalankan `claude` apabila CLI sudah terpasang dan masuk ke akun. Baca `CLAUDE.md` dan `AGENTS.md`, lalu gunakan prompt reviewer atau builder yang sesuai.
- **Dua-model workflow:** satu agent menjadi builder; agent lain melakukan review berbasiskan bukti setelah implementasi. Jangan menjalankan dua agent yang mengedit file sama secara bersamaan.
- Founder memilih dan menyetujui satu tugas kecil saja sebelum perubahan. Mulai dari evaluasi prototype V0.9 di perangkat aktual; bukan membangun 10 mini-game sekaligus.

## 3. Struktur repository

| Path | Fungsi |
|---|---|
| `src/` | Aplikasi React, scene Three.js/R3F, game, state, CSS, unit tests |
| `public/` | Aset lokal (gambar desa fallback) |
| `dist/` | Production build untuk demo lokal |
| `art/` | PDF, 10 lembar acuan, Blender, palet, brief dan prompt |
| `preview/` | Demo mandiri HTML V0.9.5, untuk review tanpa project |
| `docs/01-PRODUCT/` | Vision, PRD, business model |
| `docs/02-GAME-DESIGN/` | Game Design Document dan learning framework |
| `docs/03-CREATIVE/` | Art direction dan karakter |
| `docs/04-ENGINEERING/` | Arsitektur, setup agent, Bun workflow dan dokumentasi teknis |
| `docs/05-PROMPTS/` | Master prompt, prompt implementasi, QA dan prompt pertama |
| `docs/06-OPERATIONS/` | Roadmap, tasks, budget, child safety dan playtest |
| `docs/07-ASSETS/` | Asset pipeline dan lisensi |
| `docs/QA_REPORT.md` | Hasil QA Bun Edition dan keterbatasan |
| `docs/UNIFIED_KIT_VALIDATION.md` | Validasi migrasi dan isi kit |
| `docs/history/` | Bukti historis versi npm; jangan gunakan perintah setup di sana |
| `AGENTS.md`, `CLAUDE.md` | Instruksi canonical bagi coding agents |
| `package.json`, `bun.lock` | Dependency dan lockfile |
| `serve.mjs` | Server HTTP lokal sederhana untuk production build |

Lihat [changelog](CHANGELOG.md), [indeks dokumentasi](docs/README.md) dan [Bun workflow](docs/04-ENGINEERING/BUN_WORKFLOW.md). Dokumentasi npm asli disimpan hanya sebagai referensi historis; root README adalah instruksi setup terkini.

## 4. Verifikasi setiap perubahan

```sh
bun install --frozen-lockfile
bun run build
bun run test
```

Jika menggunakan Git, inisialisasi secara opsional dengan `git init`, periksa `git status`, lalu buat commit baseline. Tidak ada repository remote, token, API key, atau akun berbayar yang dikonfigurasi dalam ZIP ini. Regenerasi demo HTML setelah build: bun run preview:html. File hasil build (`dist/`, `preview/`) disertakan dalam ZIP untuk kenyamanan dan diabaikan oleh Git.

## 5. Status prototype dan batasan

Saat ini: dashboard orang tua dan laporan belajar, aktivitas keluarga, kartu pos lokal, Arabic Adventure (28 huruf Hijaiyah, 7 kelompok, kartu, latihan mencocokkan, progres lokal), Village Builder, Kindness Journey, pencapaian, wardrobe, koleksi hadiah, tujuh cerita interaktif, jurnal misi, Paspor Kebaikan, hadiah hiasan, mode eksplorasi desa V0.4 + village hub prosedural 3D dengan fallback ilustrasi; Ramadan Dash, Little Iftar Chef, Kindness Garden (dekorasi lentera sederhana); Kindness Stars; kelompok usia; dua bahasa; pengaturan motion; pilihan Kamil/Maryam; Auto/Eco/Detail/Ilustrasi; progress lokal. Tidak ada akun anak, iklan, chat, tracking SDK, transaksi, cloud sync, soundtrack, unggahan/berbagi langsung atau seluruh 10 game.

Real-device WebGL2, layar Android/iOS/iPad, performa, aksesibilitas lengkap, buku kurikulum dan review qualified human masih perlu diuji/ditinjau. Prototype belum siap rilis publik. Hosting privat sebelumnya belum berhasil karena kegagalan sinkronisasi sertifikat Git; gunakan demo lokal dahulu. Target revenue/viralitas adalah hipotesis, bukan jaminan.

## 6. Next action

Baca [Panduan playtest V0.9](docs/06-OPERATIONS/DEVICE_PLAYTEST_V09.md), lalu [START_HERE](docs/05-PROMPTS/START_HERE.md), pilih satu tugas P0 dari [TASKS](docs/06-OPERATIONS/TASKS.md), jalankan baseline dan dokumentasikan temuan aktual.


## V0.3 Premium character pipeline
- Buka "Kenali semua sahabat" untuk studio karakter, Idle/Walk/Wave, ekspresi wajah, dan rotasi manual.
- WebGL2: model GLB lokal dimuat hanya saat aktor dibutuhkan, dengan Eco/Detail berdasarkan pilihan grafis. Jika model gagal dimuat, gameplay memakai model prosedural V0.2. Tanpa WebGL2, desa ilustrasi/game 2D dan studio render aktual diam tetap tersedia.
- Buka URL development dengan ?perf=1 (mis. http://localhost:5173/?perf=1) untuk estimasi FPS, draw calls, triangles dan DPR secara lokal. HUD tidak mengirim data.
- Model Blender editable: models/. Generator: tools/generate_assets.py. Paket tidak membutuhkan Blender untuk bermain atau build. Enam GLB tersedia di public/models/.
- Verifikasi tambahan: bun run assets:verify (GLTFLoader dan AnimationMixer CPU, bukan benchmark GPU). Baca docs/07-ASSETS/PREMIUM_ASSETS_V03.md dan docs/QA_REPORT.md.

## V0.4 Interactive World & Exploration
- Dari hub pilih **Explore village / Jelajahi desa**. Jalankan Kamil/Maryam dengan tombol panah, WASD, atau D-pad. Tap/click permukaan peta atau pilih tujuan; A* memilih rute aman. Interaksi aktif jika dekat tujuan, dengan E atau tombol Interaksi.
- Tujuh tempat interaktif, termasuk dua NPC (Noor dan sahabat); tiga aktivitas lama dapat dibuka dari tempatnya. Setelah selesai/kembali, posisi di desa dipertahankan selama sesi. Tombol Pulang mengembalikan ke spawn. Save bintang/dekorasi tetap schema v1.
- GLB lingkungan Detail/Eco dan sumber Blender editable tersedia. Scene 3D memakai kamera follow; jika WebGL2 tidak tersedia atau scene gagal, peta 2D interaktif menggunakan simulation engine yang sama. Eco mengurangi triangles; bukan jaminan FPS.
- Verifikasi: bun run world:verify, bun run assets:verify, bun run build, bun run test, bun run preview:html. Baca [Environment V0.4](docs/07-ASSETS/ENVIRONMENT_V04.md) dan [QA](docs/QA_REPORT.md).

## V0.5 Quest System & Interactive Storytelling
- Dari hub pilih **Petualangan kebaikan / Kindness adventures**. Tujuh cerita, dua adegan per cerita, dua pilihan aman dengan tanggapan kontekstual. Pilih Baca cerita untuk akses langsung atau Kunjungi untuk berjalan ke lokasi, lalu Interaksi.
- Saran cerita mengikuti tanggal lokal dan memprioritaskan cerita belum selesai; semua cerita tetap terbuka. Tidak ada streak, tenggat, pengurangan hadiah, atau skor ibadah.
- Progres per adegan tersimpan lokal. Stempel Paspor Kebaikan dan hiasan terbuka satu kali setelah cerita selesai. Baca ulang tidak mengubah progres/hadiah. Tampilkan/sembunyikan hiasan di Paspor atau Kindness Garden, lalu lihat peta eksplorasi.
- Narasi tertulis bilingual EN/ID, bukan audio. Cerita orisinal, konten/terjemahan masih perlu review manusia kompeten.
- Save schema v1 diperluas dengan field quests; save V0.1–V0.4 tetap dibaca. Jangan buka V0.4 pada origin yang sama setelah menyimpan progres V0.5 karena versi lama tidak mempertahankan field baru.
- Jalankan bun run build, bun run test, bun run assets:verify, bun run world:verify, bun run preview:html. Lihat [Quest design](docs/02-GAME-DESIGN/QUEST_SYSTEM_V05.md) dan [QA](docs/QA_REPORT.md).

## V0.6 Gamification, Progression & Village Personalization
- Empat bab perjalanan, 10 penemuan unik (7 cerita + 3 aktivitas), delapan lencana; progres bukan penilaian kualitas ibadah atau kebaikan.
- Village Builder: 8 slot tetap, 6 dekorasi koleksi unik, gratis pasang/pindah/lepas/ganti; terlihat di mode Explore 3D/2D.
- Wardrobe: aksesori asli 3D mengikuti bone Chest, 3 aksesori + opsi tanpa aksesori, 4 warna aksesori, disimpan terpisah untuk Kamil dan Maryam; ilustrasi overlay sebagai fallback. Tidak mengubah mesh pakaian atau kulit.
- Inventory: 20 reward koleksi (6 dekorasi, 7 item/warna wardrobe, 7 keepsake cerita). Lentera legacy terpisah.
- Local save v1 additive; V0.1–V0.5 migrasi otomatis. Hindari menjalankan build lama pada origin yang sama setelah V0.6.
- [Desain V0.6](docs/02-GAME-DESIGN/PROGRESSION_V06.md) · [Playtest V0.6](docs/06-OPERATIONS/DEVICE_PLAYTEST_V06.md).

## V0.7 Mini-Game Expansion & Learning System
- Buka **Arabic Adventure / Petualangan Huruf Arab** dari hub. Pilih kelompok, kenali kartu, mulai latihan. Usia 5–7: 2 pilihan dan contoh bentuk; usia 8–12: 4 pilihan dan petunjuk opsional. Salah boleh mencoba lagi, tanpa kehilangan hadiah.
- 28 huruf terisolasi, 7 kelompok × 4, progres per huruf. Setelah 4 huruf dalam kelompok selesai, satu paket kartu terbuka; kelompok pertama membuka Pojok Baca dan penemuan keempat mini-game. Kartu dapat ditinjau ulang di Reward Inventory. Semua materi terbuka untuk dipelajari, tidak ada paywall, streak, skor ibadah, timer atau penilaian kemahiran.
- Kindness Journey menampilkan 11 penemuan (7 cerita + 4 game), 11 lencana, 4 bab; 28 koleksi. Ambang bab lama tidak berubah. Pojok Baca dapat dipasang pada salah satu dari 8 slot di Village Builder; terlihat di peta 2D/3D.
- Save v1 additive: learning.practiced. V0.6 tetap dibaca; jangan menjalankan build lama pada origin yang sama setelah V0.7. Tidak menyimpan jawaban salah/identitas.
- Huruf dan nama tertulis EN/ID; belum mengajarkan pengucapan, harakat, bentuk sambung atau bacaan Al-Quran. Review pengajar Bahasa Arab dan konten Islami wajib sebelum rilis. Noto Naskh Arabic lokal, lisensi OFL di public/licenses/.
- [Desain V0.7](docs/02-GAME-DESIGN/ARABIC_ADVENTURE_V07.md) · [QA V0.7](docs/QA_REPORT.md) · [Playtest V0.7](docs/06-OPERATIONS/DEVICE_PLAYTEST_V07.md).

## V0.8 Parent Dashboard & Safe Sharing System
- Pada footer atau Pengaturan, pilih **Untuk orang tua & guru**, lalu konfirmasi sebagai orang dewasa. Ini prompt akses (bukan autentikasi atau persetujuan terverifikasi). Membuka dashboard meninggalkan aktivitas yang berjalan; keluar kembali ke desa.
- Ringkasan dan laporan: progres 28 huruf, 7 kelompok, 4 mini-game, 7 cerita dari save yang sudah ada. Bukan skor, kemahiran atau ibadah.
- Enam undangan aktivitas keluarga opsional dengan refleksi dan penanda pernah dicoba yang dapat dibatalkan. Tidak ada hadiah, target, tenggat atau bukti perilaku; tidak memengaruhi Kindness Journey.
- Kartu pos: tiga bingkai, tiga ucapan tetap (EN/ID), ilustrasi desa asli, avatar fiksi, pilihan warna/aksesori, stiker dekorasi terpasang dan lentera. Buat preview PNG 1200×900, tinjau dan centang konfirmasi dewasa, lalu unduh. Kartu bukan screenshot 3D; kosmetik terpilih bisa secara tidak langsung mencerminkan unlock, tetapi tidak ada angka progres, identitas, tanggal, catatan keluarga, nama/foto/lokasi anak atau input teks bebas. Tidak ada upload, Web Share API atau integrasi media sosial. Di perangkat yang tidak mendukung unduhan, menu simpan gambar browser dapat digunakan oleh orang dewasa.
- Save v1 tambahan family.tried (ID katalog saja); V0.7 tetap dibaca. Reset lokal menghapus catatan keluarga tetapi tidak menghapus PNG yang sudah diunduh. Hindari downgrade di origin sama.
- [Desain V0.8](docs/02-GAME-DESIGN/PARENT_DASHBOARD_V08.md) · [Playtest V0.8](docs/06-OPERATIONS/DEVICE_PLAYTEST_V08.md) · [QA](docs/QA_REPORT.md).

## V0.9 MVP Release Readiness
- Empat aktivitas tetap, 7 cerita, 28 huruf, 11 badge, 28 reward. Dash default santai tanpa timer, timed opsional.
- Production PWA: buka dashboard orang tua → Instal & offline → Siapkan file offline. Setelah status siap, putus jaringan lalu reload sendiri untuk konfirmasi. Instal sesuai menu browser. HTML mandiri tidak menginstal PWA.
- Jalankan `bun run pwa:verify` setelah build. Baca [arsitektur PWA](docs/04-ENGINEERING/PWA_OFFLINE_V09.md), [matriks device QA](docs/06-OPERATIONS/DEVICE_PLAYTEST_V09.md), [rencana private beta](docs/06-OPERATIONS/PRIVATE_BETA_RAMADAN_2027.md). Hasil aktual dan limitasi ada di [QA report](docs/QA_REPORT.md).
- P23: verifikasi perangkat fisik dan review konten/privasi. Tidak ada peluncuran publik, pemasangan layanan eksternal atau monetisasi.
