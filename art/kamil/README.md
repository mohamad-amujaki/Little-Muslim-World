# Kamil • V0.9.2

Kamil sekarang memakai proporsi sekitar 4,7 kepala dari telapak sepatu sampai peci. Bentuk pipi, hidung dan dagu dibangun pada satu permukaan kepala. Kelopak, iris, garis alis dan senyum memiliki deformasi terpisah. Peci gading bermotif wajik, rambut bergelombang, tunik zamrud, celana cokelat dan sepatu krem mengikuti arah konsep terbaru. Maryam dan Noor tetap menggunakan aset sebelumnya.

## Cara menilai model

1. Buka **Kenali semua sahabat → Kamil** di halaman awal. Gunakan mode grafis Detail atau Eco di browser dengan WebGL2.
2. Pilih **Lihat salam dari dekat** untuk menahan pose pada frame 31. Geser **Putar model** untuk memeriksa telapak dan profil. Coba Netral, Senyum, Kedip dan Terkejut. Pose ini tetap dapat dipilih saat gerak dikurangi.
3. Pilih **Lihat seluruh tubuh**, lalu coba Diam, Jalan dan Sapa bila animasi aktif. Dalam mode ilustrasi dan saat WebGL2 tidak tersedia, Studio menampilkan potret diam.
4. Bandingkan tangan dan wajah di bawah cahaya netral. Coba badge, tas dan kantong. Periksa tepi manset, siku, kaki dan tunik sepanjang gerakan. Saat menguji perangkat fisik, catat versi browser, jenis perangkat, preset, orientasi dan gejala yang terlihat.

## Galeri lokal

| Acuan | Tujuan |
|---|---|
| [Konsep terbaru](concept.png) • [Potret versi lama](legacy.webp) | Konsep pilihan founder dan pembanding sebelum revisi |
| [Salam](hero.png) • [Telapak kanan](palm.png) | Siluet lima jari dan arah ibu jari |
| [Wajah ¾](face-three.png) • [Depan](front.png) • [Samping](side.png) • [Belakang](back.png) | Proporsi, pipi, poni dan penutup kepala |
| [Langkah](walk-1.png) • [Salam Eco](eco-wave.png) | Ujung baju, pijakan dan keterbacaan saat detail dikurangi |

Render di atas dibuat dengan mengimpor GLB ke Blender Cycles. Game memakai pencahayaan Three.js yang berbeda. Warna berasal dari vertex untuk menjaga dua primitive per karakter. Serat kain, helai rambut, genggaman benda dan lipatan dinamis belum setara dengan ilustrasi. Ada sambungan geometri di bahu dan pangkal ibu jari yang lebih terlihat pada jarak dekat.

## Rig dan batas ukuran

ID simpan dan nama aset tetap `zayd`. Sumber edit ada di [models/zayd.blend](../../models/zayd.blend). Gunakan Material Preview lalu pilih rig di Outliner. Di Nonlinear Animation Editor, aktifkan satu track saja. Semua track sengaja disenyapkan pada file sumber supaya pose dasar mudah diedit. Pilih Kamil Face di Object Data Properties untuk mengatur shape key. Tiga aksi bernama Idle, Walk, Wave. Tiga ekspresi bernama Blink, Smile, Surprise.

| Model | Segitiga | Byte | Tulang | Primitive |
|---|---:|---:|---:|---:|
| [Detail](../../public/models/zayd-detail.glb) | 26.922 | 1.149.108 | 37 | 2 |
| [Eco](../../public/models/zayd-eco.glb) | 17.542 | 797.376 | 37 | 2 |

Rig Kamil mempertahankan 17 tulang awal dan menambahkan Base serta Tip pada Thumb, Index, Middle, Ring dan Little di kedua tangan. Tangan kiri dan kanan punya geometri terpisah untuk setiap jari. Animasi salam mengangkat lengan kanan dan membuka kelima jari. Saat berjalan, ketinggian Root dihitung dari titik terendah kedua sol. Ini tidak menyimulasikan kontak fisik di tanah miring.

## Membangun ulang dari root

Bun 1.5.0 dan Node digunakan untuk proyek. Blender 4.3.2 hanya diperlukan untuk mengubah atau membuat ulang model. Salin dahulu hasil edit manual di luar folder proyek. Generator menulis ulang sumber Blender dan kedua GLB Kamil. Generator lama hanya menjalankan Maryam dan Noor.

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

Untuk melanjutkan di Codex atau Claude Code, gunakan prompt ini.

> Periksa V0.9.2 pada salinan kerja. Baca AGENTS.md, art/kamil/README.md, scripts/verify-kamil.mjs dan docs/QA_REPORT.md. Gunakan konsep di art/kamil/concept.png sebagai acuan. Tinjau profil bahu, arah ibu jari, kontak manset, tatapan dan kliping aksesori di kedua LOD. Bandingkan hasil dalam kamera game. Jaga ID zayd, animasi, kedua bahasa, simpanan lama dan batas ukuran. Laporkan bukti yang bisa direproduksi. Pisahkan pemeriksaan CPU dari sesi WebGL dan pengukuran perangkat nyata. Jangan deploy.
