# Kamil • V0.9.4

Kamil sekarang memakai proporsi sekitar 4,7 kepala dari telapak sepatu sampai peci. Bentuk pipi, hidung dan dagu dibangun pada satu permukaan kepala. Kelopak, iris, garis alis dan senyum memiliki deformasi terpisah. Peci gading bermotif wajik, rambut bergelombang, tunik zamrud, celana cokelat dan sepatu krem mengikuti arah konsep terbaru. Kamil tetap menggunakan aset V0.9.4. Maryam sekarang memiliki desain V0.9.5, lihat ../maryam/README.md. Noor tetap menggunakan aset sebelumnya.

## Cinematic polish

Bentuk mata sedikit lebih lebar, garis kelopak atas lebih tipis, iris lebih penuh dengan variasi radial cokelat dan sorotan kecil. Kepala dan semua morph diturunkan 0,025 unit; jarak sendi leher menjadi 0,110 unit dari 0,135. Rambut Detail memiliki alur kecil pada permukaan poni dan variasi warna mengikuti arah helai; Eco memakai warna vertex berlapis. Tidak ada texture eksternal. Animasi Diam, Jalan, Sapa memperhalus gerak kepala, leher, dada, lengan, pergelangan, dan transisi 0,28 detik. Pemain Kamil di desa berputar melalui sudut terpendek ketika berganti arah; pilihan kurangi gerak langsung menggunakan arah target. Kecepatan, collision dan route tetap sama.

Pencahayaan game menggunakan fill hemisphere dan ambient lebih rendah, key hangat, rim, serta frustum bayangan khusus Studio. Pilihan Studio hangat/Cahaya siang membandingkan dua karakter cahaya pada model yang sama. Eco tidak mengaktifkan shadow map. Di luar Studio, pencahayaan scene bersama tetap menggunakan satu lampu bayangan. Tidak ada postprocessing atau dependensi baru.

## Wajah, rambut dan tunik

Buka [galeri interaktif](index.html) setelah mengekstrak seluruh proyek. Gunakan tiga tombol untuk membandingkan versi 0.9.3 dan 0.9.4. [Video 14,8 detik](Kamil-v0.9.4.mp4) memakai rig, model Detail dan pengendali ekspresi Three.js yang sama dengan game. Pencahayaan video dihitung secara terpisah di CPU.

Pipi terangkat dan rahang bergerak saat Kamil tertawa. Gradasi warna kulit memberi rona di pipi, telinga, dan bawah mata. Poni dibuat berlapis dengan ujung meruncing. Lengan dan badan tunik berbagi titik di bahu agar bergerak bersama. Lipatan siku, pinggang dan kelim mengikuti tulang karakter tanpa simulasi kain.

## Cara menilai model

1. Buka **Kenali semua sahabat → Kamil** di halaman awal. Gunakan mode grafis Detail atau Eco di browser dengan WebGL2.
2. Pilih **Wajah → Auto** dengan gerak aktif. Tunggu 11 detik untuk mengamati lirikan ke dua arah, alis terangkat, kedip ganda dan tawa. Coba juga Penasaran, Lirik ←, Lirik → dan Tertawa secara manual. Saat gerak dikurangi, Auto mempertahankan senyum diam.
3. Pilih **Lihat salam dari dekat** untuk menahan pose pada frame 31. Geser **Putar model** untuk memeriksa telapak dan profil. Coba Netral, Senyum, Kedip dan Terkejut. Pose ini tetap dapat dipilih saat gerak dikurangi.
4. Pilih **Seluruh tubuh**, lalu coba Diam, Jalan dan Sapa bila animasi aktif. Dalam mode ilustrasi dan saat WebGL2 tidak tersedia, Studio menampilkan potret diam.
5. Pilih **Studio hangat** atau **Cahaya siang** untuk membandingkan pencahayaan. Bandingkan tangan dan wajah. Coba badge, tas dan kantong. Periksa tepi manset, siku, kaki dan tunik sepanjang gerakan. Saat menguji perangkat fisik, catat versi browser, jenis perangkat, preset, orientasi dan gejala yang terlihat.

## Galeri lokal

| Acuan | Tujuan |
|---|---|
| [Konsep terbaru](concept.png) • [Potret versi lama](legacy.webp) | Konsep pilihan founder dan pembanding sebelum revisi |
| [Salam](hero.png) • [Telapak kanan](palm.png) | Siluet lima jari dan arah ibu jari |
| [Wajah ¾](face-three.png) • [Depan](front.png) • [Samping](side.png) • [Belakang](back.png) | Proporsi, pipi, poni dan penutup kepala |
| [Langkah](walk-1.png) • [Salam Eco](eco-wave.png) | Ujung baju, pijakan dan keterbacaan saat detail dikurangi |

Render di atas dibuat dengan mengimpor GLB ke Blender Cycles. Game memakai pencahayaan Three.js yang berbeda. Warna berasal dari vertex untuk menjaga dua primitive per karakter. Alur rambut dibuat pada geometri dan warna vertex; helai individual dan lipatan kain dinamis belum disimulasikan. Amati pangkal ibu jari dan pertemuan tas dengan bahu saat lengan terangkat. Pemeriksaan live WebGL dan perangkat fisik masih terbuka; executable Chromium tidak tersedia dalam lingkungan pengujian.

## Rig dan batas ukuran

ID simpan dan nama aset tetap `zayd`. Sumber edit ada di [models/zayd.blend](../../models/zayd.blend). Gunakan Material Preview lalu pilih rig di Outliner. Di Nonlinear Animation Editor, aktifkan satu track saja. Semua track sengaja disenyapkan pada file sumber supaya pose dasar mudah diedit. Pilih Kamil Face di Object Data Properties untuk mengatur shape key. Tiga aksi bernama Idle, Walk, Wave. Tujuh kontrol ekspresi bernama Blink, Smile, Surprise, LookLeft, LookRight, BrowLift dan Laugh. Pengendali ada di src/kamil-face.ts.

| Model | Segitiga | Byte | Tulang | Primitive |
|---|---:|---:|---:|---:|
| [Detail](../../public/models/zayd-detail.glb) | 27.218 | 1.117.816 | 37 | 2 |
| [Eco](../../public/models/zayd-eco.glb) | 17.606 | 785.660 | 37 | 2 |

Rig Kamil mempertahankan 17 tulang awal dan menambahkan Base serta Tip pada Thumb, Index, Middle, Ring dan Little di kedua tangan. Tangan kiri dan kanan punya geometri terpisah untuk setiap jari. Animasi salam mengangkat lengan kanan dan membuka kelima jari. Saat berjalan, ketinggian Root dihitung dari titik terendah kedua sol. Ini tidak menyimulasikan kontak fisik di tanah miring atau foot IK berdasarkan laju navigasi.

## Membangun ulang dari root

Bun 1.5.0 dan Node digunakan untuk proyek. Blender 4.3.2 hanya diperlukan untuk mengubah atau membuat ulang model. Salin dahulu hasil edit manual di luar folder proyek. Generator menulis ulang sumber Blender dan kedua GLB Kamil. Generator lama hanya menjalankan Noor.

```sh
bun install --frozen-lockfile
bun run kamil:build
bun run kamil:render
bun run assets:verify
bun run test
bun run build
bun run pwa:verify
bun run world:verify
bun run preview:html
bun run art:verify
```

Pemeriksaan aset mencakup konektivitas bahu, bobot setiap jari, tujuh ekspresi serta 48 sampel langkah per model. Untuk memeriksa ulang sumber Blender dan merender video lokal secara opsional, gunakan perintah berikut dari root. Pembuatan video memerlukan Bash, g++ dengan C++17 dan FFmpeg dengan libx264.

```sh
blender -b models/zayd.blend --python-exit-code 1 -P tools/verify_kamil.py
bash tools/review/preview.sh
```

Untuk melanjutkan di Codex atau Claude Code, gunakan prompt ini.

> Periksa V0.9.4 pada salinan kerja. Baca AGENTS.md, art/kamil/README.md, src/lighting.ts, src/kamil-motion.ts, scripts/verify-kamil.mjs dan docs/QA_REPORT.md. Gunakan konsep di art/kamil/concept.png sebagai acuan. Tinjau profil bahu, arah ibu jari, kontak manset, tatapan dan kliping aksesori di kedua LOD. Bandingkan hasil dalam kamera game. Jaga ID zayd, animasi, kedua bahasa, simpanan lama dan batas ukuran. Laporkan bukti yang bisa direproduksi. Pisahkan pemeriksaan CPU dari sesi WebGL dan pengukuran perangkat nyata. Jangan deploy.
