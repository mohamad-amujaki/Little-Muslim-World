# Maryam • V0.9.5

Maryam mengikuti acuan [turnaround](../plates/02-maryam.png) dan standar Kamil V0.9.4. Model asli game memiliki wajah anak yang lebih bulat, iris cokelat, hijab lavender, gaun peach dengan bordir geometris, manset berwarna, sepatu cokelat dan kaos kaki. Hijab menutupi belakang kepala dan sisi leher, terdiri dari selubung kepala, jahitan bukaan dan lipatan bahu asimetris. Lipatan dibentuk pada mesh dengan gradasi warna vertex dan bobot tulang. Gaun mengikuti pelvis/kaki dan lengan berbagi titik dengan torso. Kain tidak disimulasikan secara fisik.

## Tinjau karakter

Buka [galeri lokal](index.html) setelah ekstraksi. Bandingkan [Kamil dan Maryam dalam satu pencahayaan](friends.png), pose V0.9.4 dengan V0.9.5, [video 14,8 detik](Maryam-v0.9.5.mp4), serta render depan/samping/belakang dan ekspresi.

1. Buka **Kenali semua sahabat → Maryam → Wajah → Auto**. Coba Senyum, Kedip, Terkejut, Tertawa, Penasaran dan kedua lirikan. Timing Auto berbeda dari Kamil sehingga tidak serempak.
2. Pilih Studio hangat/Cahaya siang. Pilih **Seluruh tubuh**, Diam, Jalan atau Sapa, kemudian **Lihat salam dari dekat**. Putar model untuk memeriksa sisi belakang hijab, bahu, jari, gaun dan pemakaian aksesori.
3. Pilih avatar Maryam untuk menjelajahi desa; perubahan arah memakai shortest-arc blend yang sama dengan Kamil. Kecepatan dan collision tidak diubah. Reduced motion tersedia untuk kedua manusia; Noor mempertahankan kontrol lama.
4. Pilih Eco dan Detail. Mode ilustrasi memakai potret diam yang diekspor dari GLB terbaru. UI langsung harus diuji pada perangkat fisik.

## Kontrak model

| Karakter / LOD | Segitiga | Byte GLB | Tulang | Primitive |
|---|---:|---:|---:|---:|
| Maryam Detail | 21.604 | 945.568 | 37 | 2 |
| Maryam Eco | 12.856 | 640.892 | 37 | 2 |
| Kamil Detail | 27.218 | 1.117.816 | 37 | 2 |
| Kamil Eco | 17.606 | 785.660 | 37 | 2 |

Tujuh morph bernama Blink, Smile, Surprise, LookLeft, LookRight, BrowLift dan Laugh. Klip Idle, Walk, Wave pada 24 fps, ID simpan maryam, URL GLB dan file Blender tetap. Setiap jari memiliki dua tulang dengan bobot geometri. Model Eco mengurangi segitiga sekitar 40,5% dari Detail. Pengujian CPU mencakup 48 sampel langkah dan 245 sinar cakupan belakang hijab per LOD dalam tujuh pose (diam, Idle, Wave, Walk). Hasil tidak membuktikan tidak adanya seluruh kemungkinan kliping atau performa GPU.

## Pipeline

Model edit [maryam.blend](../../models/maryam.blend), sumber [maryam.py](../../tools/maryam.py), fungsi anatomi dan rig [kamil.py](../../tools/kamil.py). Jangan menjalankan generator historis untuk manusia; generator lama hanya membangun Noor. Cadangkan file Blender sebelum regenerasi karena generator menulis ulang file model miliknya. Bun 1.5.0.

```sh
bun install --frozen-lockfile
bun run maryam:build
bun run maryam:render
bun run friends:render
bash tools/review/preview.sh maryam
bun run assets:verify
bun run test
bun run build
bun run pwa:verify
bun run world:verify
bun run preview:html
bun run art:verify
```

Blender 4.3.2, Bash, C++17 dan FFmpeg diperlukan hanya untuk reproduksi aset/render video; tidak diperlukan untuk main/build biasa. Render Blender memakai penerangan terpisah, video memakai skinned mesh Three.js dengan CPU lighting. Uji WebGL belum berhasil dilakukan karena Chromium lokal kekurangan executable dan browser cloud menolak koneksi server lokal. Lihat [playtest](../../docs/06-OPERATIONS/MARYAM_PLAYTEST_V095.md). Jangan klaim FPS atau kualitas produksi akhir berdasarkan render diam.
