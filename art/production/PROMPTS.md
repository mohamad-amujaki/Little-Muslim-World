## Kamil and Maryam • v0.9.5

A02, A04, A05 and A06 are implemented in the prototype. Preserve all seven face morphs and the reduced motion setting. Review src/kamil-face.ts, src/kamil-motion.ts, src/lighting.ts, src/studio.tsx and art/kamil/index.html. Preserve studio lighting comparison, shortest-arc avatar turn and reduced motion. Start with `art/kamil/README.md` and `art/kamil/concept.png` from the root. Kamil and Maryam each use 37 joints, including two per digit, and seven facial morphs. Noor retains 2 joints. Maryam uses independent facial timing, a sculpted lavender hijab, peach dress and reduced motion compatibility. Retain the zayd ID, save compatibility and both GLB URLs. Use tools/kamil.py for Kamil and tools/maryam.py for Maryam. Read art/maryam/README.md, inspect art/maryam/index.html, and run bun run maryam:render or friends:render for asset review. Legacy tools/generate_assets.py only regenerates Noor. Run bun run assets:verify, bun run test, bun run build, bun run pwa:verify, bun run world:verify, bun run preview:html and bun run art:verify. P23 real-device validation remains open. Earlier instructions for A02 or the 17-joint Kamil rig are historical.

---

# Arsip sesi A02 • Kamil v0.9.2

Gunakan satu prompt di root proyek sesudah memilih tugas A02. P23 tetap terbuka untuk kesiapan rilis.

## Pembuat • Codex atau Claude Code

```text
Bekerjalah pada Little Muslim World Bun Edition yang ada. Baca AGENTS.md, CLAUDE.md, dokumen wajib dan art/README.md beserta art/production/BRIEF.md. Lihat 00-master.png dan 01-kamil.png serta PDF halaman 3–4, 7–9 dan 17–19. Tujuan sesi A02 adalah studi volume Kamil untuk disetujui founder. Pertahankan nama publik Kamil, ID teknis zayd, progres, jalur aset dan seluruh animasi lama.
Periksa Blender dan model asli sebelum membuat salinan kerja baru di work/kamil. Simpan model awal tanpa perubahan. Kerjakan siluet, pipi, mata, dagu, peci, rambut dan tunik pada salinan. Periksa dari empat sudut dengan kamera ortografis konsisten dan satu cahaya netral. Hasilkan perbandingan awal dan kandidat yang bisa saya buka, termasuk tampilan 64 dan 128 px. Laporkan kekurangan, perbedaan proporsi, risiko rig dan keputusan yang masih memerlukan penilaian visual. Jika Blender tidak bisa dibuka, laporkan hambatan dan siapkan skrip reproduksi tanpa mengaku sudah merender.
Jangan mengubah aset produksi, aplikasi, dependensi, generator lama, Maryam atau Noor. Jangan deploy. Jalankan bun run art:verify. Pisahkan hasil pemeriksaan model lama dari kandidat. Beri ringkasan singkat dalam bahasa Indonesia beserta lokasi file.
```

## Peninjau independen • Codex atau Claude Code

```text
Tinjau hasil A02 di work/kamil tanpa mengubahnya. Baca aturan proyek dan art/production/BRIEF.md. Cocokkan tiap sudut, bentuk mata, proporsi wajah anak, siluet 64 px dan garis peci dengan art/plates/00-master.png dan 01-kamil.png. Cek apakah tangan, pakaian dan tas berpotensi saling menembus. Berikan temuan berurutan menurut dampak, bukti file dan sudut kamera, koreksi yang dapat diuji dan keputusan lanjut atau perbaiki. Nyatakan yang belum diuji.
Jika tersedia kandidat GLB, gunakan salinan pengujian yang terisolasi. Konfirmasikan file yang diuji benar-benar kandidat. Jalankan bun install --frozen-lockfile, bun run test, bun run build, bun run assets:verify, bun run world:verify, bun run pwa:verify, bun run preview:html dan bun run art:verify. Periksa save lama Kamil dengan tas dan peran Kamil ketika pemain memilih Maryam. Jangan mengeklaim performa perangkat fisik tanpa pengukuran langsung. Jangan mengunggah data anak atau memublikasikan proyek.
```
