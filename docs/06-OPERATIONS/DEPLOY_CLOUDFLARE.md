# Deploy ke Cloudflare — game-edukatif-anak.my.id

Founder meminta deploy ke domain ini pada 28 Desember 2026. Izin itu berlaku untuk hosting situs ini saja; larangan tracking, layanan berbayar dan monetisasi di `AGENTS.md` tetap berlaku. Review konten, privasi dan uji perangkat fisik (P23, P24) masih terbuka.

## Bentuk hosting
Workers Static Assets tanpa kode server, database atau binding. Cloudflare hanya menyajikan isi `dist/`; progres anak tetap di `localStorage` browser.

| File | Fungsi |
|---|---|
| `wrangler.jsonc` | Nama Worker `little-muslim-world`, domain, folder aset. URL `workers.dev` dan preview dimatikan. |
| `public/_headers` | Header keamanan yang sama dengan `serve.mjs`. `no-transform` mencegah Cloudflare mengubah HTML, karena perubahan apa pun merusak hash integritas PWA. |
| `public/_redirects` | Menyajikan `/index.html` untuk `/`. |

`html_handling` harus tetap `none`. Mode default mengalihkan `/index.html` ke `/`, padahal service worker menyimpan `/index.html`. `scripts/build-pwa.mjs` mengecualikan `_headers` dan `_redirects` dari cache offline karena keduanya tidak pernah disajikan; jika ikut, persiapan offline gagal.

## Deploy manual
```sh
bun install --frozen-lockfile
bun run test && bun run build && bun run pwa:verify
bunx wrangler login
bunx wrangler deploy
```
Jika domain sudah punya DNS record atau Worker lain, periksa dulu isinya sebelum menyetujui penggantian.

## Deploy otomatis dari GitHub (opsional)
Cloudflare dashboard → Workers & Pages → Create application → GitHub → pilih repo. Nama Worker `little-muslim-world`, build command `bun run build`, deploy command `npx wrangler deploy`, build variable `BUN_VERSION=1.5.0`.

## Cek setelah deploy
1. `/` dan `/index.html` menjawab 200 tanpa redirect; `/_headers` menjawab 404.
2. Header `Content-Security-Policy` dan `Cache-Control: no-cache, no-transform` ada.
3. Dashboard orang tua → Instal & offline → Siapkan file offline berhasil, lalu game terbuka tanpa jaringan.

## Rollback
`bunx wrangler rollback` mengembalikan versi sebelumnya. Untuk menutup situs, lepas custom domain di Worker → Settings → Domains & Routes. Perangkat yang sudah menyiapkan mode offline tetap menyimpan salinannya.

## V0.9.9 separation
Cloudflare continues to serve only dist/. Do not deploy admin/, .creator-local, secrets, reports or previews. Creator Studio Pro only trusted localhost. No deployment performed.
