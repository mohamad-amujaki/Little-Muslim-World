## Kamil and Maryam • v0.9.5

A02, A04, A05 and A06 are implemented in the prototype. Preserve all seven face morphs and the reduced motion setting. Review src/kamil-face.ts, src/kamil-motion.ts, src/lighting.ts, src/studio.tsx and art/kamil/index.html. Preserve studio lighting comparison, shortest-arc avatar turn and reduced motion. Start with `art/kamil/README.md` and `art/kamil/concept.png` from the root. Kamil and Maryam each use 37 joints, including two per digit, and seven facial morphs. Noor retains 2 joints. Maryam uses independent facial timing, a sculpted lavender hijab, peach dress and reduced motion compatibility. Retain the zayd ID, save compatibility and both GLB URLs. Use tools/kamil.py for Kamil and tools/maryam.py for Maryam. Read art/maryam/README.md, inspect art/maryam/index.html, and run bun run maryam:render or friends:render for asset review. Legacy tools/generate_assets.py only regenerates Noor. Run bun run assets:verify, bun run test, bun run build, bun run pwa:verify, bun run world:verify, bun run preview:html and bun run art:verify. P23 real-device validation remains open. Earlier instructions for A02 or the 17-joint Kamil rig are historical.

---

# Produksi model setelah persetujuan desain

## Identitas dan file

| Nama layar ID dan EN | ID simpan | Sumber di models | Awalan GLB di public/models | Penanda wajib |
|---|---|---|---|---|
| Kamil | zayd | zayd.blend | zayd | Peci gading bertekstur, rambut ikal, pipi penuh, tunik zamrud bersulam madu |
| Maryam | maryam | maryam.blend | maryam | Hijab lavender menutup rambut dan leher, gaun persik bertepi bunga, buku gambar |
| Noor | noor | noor.blend | noor | Lima ujung bulat, dua mata gelap berkilau, pipi lembut, senyum kecil |
| Desa | — | village.blend | village | Enam patokan visual dan jalur terbuka |

Tambahkan -detail.glb dan -eco.glb pada setiap awalan. Gunakan ACTOR_NAMES dari src/rig.ts untuk tampilan. ID, URL potret dan kunci simpan v1 harus tetap stabil. Kartu pos tidak menyertakan nama. Jangan menaruh gambar produksi di public, dist atau cache PWA.

## Satu sesi pertama untuk Kamil • 150 menit

| Menit | Tindakan | Bukti |
|---|---|---|
| 0–20 | Duplikasikan models/zayd.blend ke folder kerja terpisah. Catat skala dan nama tulang, posisi mata dan letak tumit. | Render dasar empat sudut |
| 20–75 | Bentuk pipi, dagu pendek, telinga dan garis rambut dalam material polos. Sisakan ruang untuk kelopak dan bahu. | Bandingkan wajah dengan 00-master, lalu siluet dengan 01-kamil |
| 75–110 | Perbaiki jatuh tunik dan lipatan celana. Coba pose salam dan bungkuk membaca peta. | Periksa perpotongan siku, peci dan ujung tunik |
| 110–135 | Buat pratinjau depan dan profil pada 64 dan 128 piksel. | Simpan perbandingan model lama dan kandidat dengan kamera dan cahaya sama |
| 135–150 | Catat perbedaan yang tersisa dan risiko rig. | Putuskan bagian yang perlu koreksi sebelum rig atau ekspor |

Mulai dengan bentuk dasar, pertahankan sumber lama dan tunda ekspor produksi. Hindari menimpa pekerjaan manual dengan generator model lama. Setelah bentuk disetujui, buat salinan pengujian proyek untuk integrasi dua LOD dan uji semua aksesori, termasuk tas.

## Kontrak pengujian

- Tiap GLB karakter harus mandiri, di bawah 28.000 segitiga dan 1.200.000 byte. Eco di bawah 80% segitiga Detail dengan ukuran berkas lebih kecil. Tepat dua skinned mesh, maksimal dua primitive, atribut COLOR_0, JOINTS_0 dan WEIGHTS_0. Periksa pembobotan siku dan lutut, transformasi dasar dan titik pijak.
- Pertahankan 17 tulang tiap anak dan dua tulang Noor, termasuk hierarki lama. Periksa Chest untuk pemasangan aksesori anak, HandR untuk salam anak dan Star pada Noor. Klip yang diharapkan tepat Idle, Walk, Wave. Morph Blink, Smile dan Surprise wajib benar-benar mengubah geometri. Uji dua instance bersamaan. Ekspresi tambahan dalam PDF adalah arahan akting untuk pengembangan berikutnya.
- Setiap GLB desa memerlukan COLOR_0, maksimal 10 primitive, di bawah 65.000 segitiga dan 5.000.000 byte. Eco harus di bawah 65% Detail untuk segitiga dan ukuran berkas. Jaga mesh Kitchen, Dash, Mosque, Garden, Cottage dan Fountain dalam batas rintangan dengan toleransi 0,07 unit. Periksa pintu, posisi pemain awal, tujuh titik interaksi dan delapan slot dekorasi.
- Untuk uji visual, bandingkan Eco dengan Detail dari kamera permainan. Coba Studio, Explore, Dash dan mode ilustrasi. Periksa UI dua bahasa, layar tegak dan mendatar, gerak minimal dan kontras senja. Hindari teks suci pada permukaan yang diinjak atau benda koleksi. Noor memberi petunjuk dengan gestur ramah tanpa menyalahkan anak.
- Jalankan validator asli dalam salinan proyek yang memuat kandidat. Jangan melonggarkan batas agar hasil diterima. Catat perangkat, browser, kualitas grafis dan hasil secara terpisah. Bukti uji CPU tidak mengukur frame rate di HP.
