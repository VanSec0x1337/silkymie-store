# Silkymie Landing Page

Link deploy : https://silkymie-store.vercel.app/

Landing page responsive untuk brand dessert premium "Silkymie" dengan tema soft pastel elegan.

## Struktur Folder

- `index.html`: halaman utama website.
- `assets/css/style.css`: custom styling tambahan di luar Tailwind.
- `assets/js/script.js`: logika JavaScript untuk navbar, FAQ, sticky header, dan animasi.
- `assets/images/`: folder untuk gambar hero, menu, about, experience, logo, dan pattern.
- `assets/icons/`: icon SVG untuk Instagram, WhatsApp, TikTok, dan menu.
- `favicon.ico`: favicon placeholder untuk deploy.

## Fitur Utama

- Mobile-first responsive design.
- Sticky navbar saat scroll.
- Hamburger menu untuk mobile.
- Smooth scrolling navigation.
- Floating WhatsApp button.
- AOS scroll animation.
- Hover animation modern dan glassmorphism ringan.
- Responsive grid dan image.
- SEO basic meta tags.
- Footer modern.

## Cara Pakai

1. Buka `index.html` di browser.
2. Edit konten, harga, atau nomor WhatsApp di `index.html` dan `assets/js/script.js`.
3. Tambahkan gambar nyata ke folder `assets/images/` dengan nama file yang sama.
4. Deploy ke GitHub Pages atau Vercel langsung dari folder `silkymie`.

## Deploy ke Vercel

1. Pastikan semua file sudah berada di repo, termasuk:
   - `index.html`
   - `assets/css/style.css`
   - `assets/js/script.js`
   - `assets/music/music.mp3`
   - semua aset di `assets/images/` dan `assets/icons/`
2. Login ke Vercel di `https://vercel.com`.
3. Pilih "New Project" dan hubungkan repository GitHub/GitLab/Bitbucket yang berisi folder `silkymie`.
4. Pada `Framework Preset`, pilih `Other` atau `Static Site`.
5. Set `Root Directory` ke `silkymie` jika repository menampung lebih dari satu project.
6. Biarkan `Build Command` kosong dan `Output Directory` kosong, karena ini adalah static HTML/CSS/JS.
7. Klik `Deploy`.
8. Setelah deploy selesai, buka URL Vercel untuk memastikan halaman tampil dan musik `assets/music/music.mp3` ter-load dengan benar.

### Checklist Vercel

- Pastikan file audio di-commit ke repo (`assets/music/music.mp3`).
- Pastikan path audio di `index.html` tetap `assets/music/music.mp3`.
- Pastikan `assets/js/script.js` dan `assets/css/style.css` ter-link dengan benar.
- Pastikan tidak ada routes atau build command karena situs ini hanya static.

## Catatan

- Gambar saat ini menggunakan placeholder; ganti dengan foto dessert real untuk tampilan terbaik.
- Warna dan font sudah disesuaikan agar tetap elegan dan mudah dibaca.
