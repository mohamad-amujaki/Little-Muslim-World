[Maryam v0.9.5 • model terbaru, rig, video, galeri dan panduan](maryam/README.md) melanjutkan desain Kamil v0.9.4.

[Kamil v0.9.4 • model terbaru, rig, render dan panduan](kamil/README.md) menggantikan acuan Kamil versi sebelumnya. Materi 0.9.1 dipertahankan sebagai arsip.

# Little Muslim World • Studio visual v0.9.1

Buka [Art Bible, 19 halaman](Little-Muslim-World-Art-Bible-v0.9.1.pdf). Klik nomor bab di halaman 2 untuk langsung ke topik. Jika hanya ingin melihat perubahan nama, buka demo di folder preview dan pilih Studio. Untuk menguji dialog Kamil, jelajahi desa sebagai Maryam dan temui Sahabat kecil.

## Urutan acuan

1. [Gambar utama](plates/00-master.png) menentukan wajah, proporsi, pakaian dan kehangatan interaksi. Nama yang dipakai di kedua bahasa ialah **Kamil, Maryam dan Noor**.
2. Gunakan lembar empat sudut untuk membahas volume. Ilustrasi konsep memiliki sedikit perbedaan antarsudut. Selaraskan puncak kepala, garis mata, bahu, lutut dan telapak pada satu model sebelum membuat rig. Cek ulang jumlah jari dan lipatan kain saat membuat tangan.
3. Untuk warna dasar dalam cahaya netral, gunakan [palet](production/palette.json). Bila cahaya senja membuat ungu terlihat merah muda, pertahankan lavender pada hijab Maryam. Pertahankan mata oval gelap Noor saat berpikir. Peta Kamil cukup memakai penanda gambar.
4. [Brief teknis](production/BRIEF.md) menghubungkan desain ke model lama. [Prompt produksi](production/PROMPTS.md) untuk Codex dan Claude Code. [Prompt ilustrasi](production/IMAGE_PROMPTS.md) untuk eksplorasi lanjutan.

## Papan Blender

Ekstrak seluruh ZIP. Pertahankan posisi folder blender dan plates. Buka [LMW-Reference-v0.9.1.blend](blender/LMW-Reference-v0.9.1.blend) di Blender 4.3.2. Pilih View → Cameras → Active Camera bila perlu. Nyalakan Overlays dan Extras. Ganti frame di Timeline untuk berpindah kamera. Gambar hanya terlihat di viewport. Tekan F12 untuk merender model di berkas kerja terpisah, karena papan ini hanya menyimpan referensi dan 16 bahan contoh.

| Frame | Acuan | Keputusan yang diperiksa |
|---|---|---|
| 1 | Gambar utama | Ekspresi ramah dan hubungan ketiganya |
| 2, 3, 4 | Kamil, Maryam, Noor | Siluet depan, tiga perempat, samping dan belakang |
| 5, 6 | Wajah dan aksi | Respons saat menemukan sesuatu, berpikir, menyapa dan mencoba lagi |
| 7 | Properti | Skala terhadap genggaman, keterbacaan ikon dan permukaan |
| 8 | Enam lokasi | Pintu masuk dan ciri tiap bangunan |
| 9, 10 | Siang dan senja | Arah cahaya dan kontras jalur desa |

Frame 1 berasal dari konsep pilihan founder. Frame 9 memakai ilustrasi desa yang sudah tersedia di game. Delapan lembar lain merupakan pengembangan konsep dengan bantuan AI. Untuk posisi dan collision, ikuti src/village-layout.json. Gambar desa memberi arahan suasana. Model yang dimainkan masih memakai geometri v0.9.

## Pemeriksaan dari root proyek

```sh
bun run art:verify
blender -b art/blender/LMW-Reference-v0.9.1.blend --python-exit-code 1 -P art/blender/check_reference.py
```

Jika perlu membangun ulang papan, pindahkan salinan .blend lama ke luar folder ini lalu jalankan `blender -b --python-exit-code 1 -P art/blender/make_reference.py`. Perubahan manual pada papan tidak disimpan dalam skrip. Palet untuk Krita atau GIMP ada di [palette.gpl](production/palette.gpl). Lihat [manifest](production/manifest.json) untuk dimensi, urutan dan checksum tiap gambar.
