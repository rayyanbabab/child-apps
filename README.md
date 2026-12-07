# 🏝️ Tadika — Aplikasi Petualangan Edukatif Anak (PAUD & TK)

[![Live Demo](https://img.shields.io/badge/Demo-Live%20on%20Vercel-success?style=for-the-badge&logo=vercel)](https://apps-3d-huruf-angka-ten.vercel.app)
[![React 19](https://img.shields.io/badge/React-19.0.0-61DAFB?style=for-the-badge&logo=react)](https://react.dev/)
[![Ionic 8](https://img.shields.io/badge/Ionic-8.5.0-3880FF?style=for-the-badge&logo=ionic)](https://ionicframework.com/)
[![Vite](https://img.shields.io/badge/Vite-5.4.21-646CFF?style=for-the-badge&logo=vite)](https://vitejs.dev/)
[![Firebase](https://img.shields.io/badge/Firebase-Realtime%20DB-FFCA28?style=for-the-badge&logo=firebase)](https://firebase.google.com/)

> **Tadika** adalah aplikasi web dan mobile edukatif interaktif yang dirancang khusus untuk anak usia dini (PAUD & TK). Anak diajak menjelajahi **11 Pulau Petualangan Melayang** untuk belajar membaca huruf, berhitung angka, mewarnai dengan krayon ajaib, bermain musik & piano, menyusun puzzle, mengenal warna & bentuk dwi-bahasa, mendengarkan dongeng interaktif, hingga mengoleksi stiker lucu!

---

## 🌟 Fitur Utama: 11 Pulau Petualangan Fantasi Melayang

Halaman utama dirancang sebagai **Kepulauan Melayang Bebas (*Floating World Islands*)** dilengkapi **Misi Harian & Stempel Streak** serta **Efek Suara & Musik Latar Global**:

1. **🅰️ Pulau Huruf A - Z (`/learning/letters`)**
   - Pengenalan huruf alfabet A sampai Z dengan animasi ceria.
   - Kanvas tracing coret huruf interaktif untuk melatih motorik halus anak.

2. **🔢 Taman Angka Ceria (`/learning/numbers`)**
   - Belajar berhitung dari angka 1 hingga 20 dengan ilustrasi benda sesuai jumlah hitungan.

3. **🍎 Kebun Buah Segar (`/learning/fruits`)**
   - Mengenal aneka buah-buahan lezat, sehat, dan penuh warna (*terbuka di 50 ⭐ Bintang*).

4. **🦁 Hutan Hewan Ceria (`/learning/animals`)**
   - Mengenal sahabat satwa lucu di alam bebas (*terbuka di 100 ⭐ Bintang*).

5. **🎨 Lembah Mewarnai Ajaib (`/coloring`)**
   - **Teknologi Dual-Canvas**: Lapisan goresan krayon berada di bawah dan garis template berada di atas agar warna tidak menutupi pola.
   - 8 warna pastel, pengatur ketebalan kuas, penghapus, 5 stempel lucu, 7 sketsa gambar, dan tombol unduh PNG.

6. **🎪 Karnaval Kartu Pasangan 3D (`/games`)**
   - Permainan asah daya ingat (*Memory Match*) dengan efek kartu flip 3D (4, 6, dan 8 kartu), kuis cerdas, dan selebrasi konfeti (+5 ⭐).

7. **🏰 Kastil Bintang & Album Stiker (`/stickers`)**
   - **Telur Kejutan Misterius**: Buka telur misteri seharga 20 ⭐ tanpa risiko stiker duplikat.
   - **Papan Tempel Pemandangan**: Hias 3 latar alam bebas (Taman Bermain, Luar Angkasa, Pantai Tropis) yang tersimpan otomatis.

8. **🎹 Pulau Musik & Piano Ceria (`/music`)**
   - Piano/xylophone pelangi 8 tuts (`Do`–`Do'`) berbasis Web Audio API (tanpa file MP3 berat).
   - Mode **Ikuti Lampu** untuk 3 lagu anak (*Bintang Kecil*, *Cicak di Dinding*, *Balonku Ada Lima*) + tombol **Suara Hewan Lucu**.

9. **🧩 Pulau Puzzle & Susun Bentuk (`/puzzle`)**
   - **Cocokkan Bentuk**: Mencocokkan siluet 4 atau 6 bentuk geometri (ketuk maupun drag & drop).
   - **Puzzle Gambar**: 3 ilustrasi ceria (*Singa Ceria*, *Roket Angkasa*, *Taman Pelangi*) dengan tombol intip contoh (+5 ⭐).

10. **🌈 Pulau Warna & Bentuk Dwi-Bahasa (`/colors`)**
    - Belajar 8 warna dan 6 bentuk geometri lengkap dengan pengucapan suara **Indonesia & Inggris (ID + EN)** serta mini-game *Cari Warna*.

11. **📖 Pulau Dongeng Bergambar Interaktif (`/stories`)**
    - 4 cerita pendek edukatif bersama maskot Tadika (🦁 Singa, 🐼 Panda, 🐰 Kelinci, 🐱 Kucing) dengan tombol **🔊 Bacakan Cerita** & pesan moral.

12. **🎯 Misi Harian, Stempel Streak & 🔊 Audio Global**
    - Stempel harian `Sen–Min` (+3 ⭐), 3 misi ringan harian (+5 ⭐), serta tombol toggle efek suara & musik latar di header.

---

## 🎨 Karakteristik Desain (Tadika Visual System)

- **Latar Belakang**: *Vanilla Cream* (`#fdfcf0`) yang lembut dan ramah bagi mata anak.
- **Garis & Teks**: *Dark Choco* (`#1c1c1c`) dengan kontras tinggi dan mudah terbaca.
- **Tombol & Kartu Membal**: Sudut tumpul tebal (`border-radius: 20px–32px`) dengan bayangan 3D nyata (`box-shadow: 0 6px 0 #1c1c1c`) serta efek *press bounce* (`scale: 0.95`).
- **Sahabat Maskot**: 🦁 Singa, 🐼 Panda, 🐰 Kelinci, dan 🐱 Kucing.
- **Tata Letak Responsif**: Grid 2 kolom seimbang di layar laptop/desktop/tablet dan 1 kolom nyaman di smartphone.

---

## 🛠️ Teknologi yang Digunakan

- **Frontend**: [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **UI Framework**: [Ionic Framework React 8](https://ionicframework.com/)
- **Build Tool**: [Vite 5](https://vitejs.dev/)
- **Animasi & Interaksi**: [Framer Motion](https://www.framer.com/motion/)
- **Audio Engine**: Web Audio API & Web Speech API
- **Database**: [Firebase Realtime Database](https://firebase.google.com/)
- **Deployment**: [Vercel](https://vercel.com/)
- **Mobile Hybrid Ready**: [Capacitor 8](https://capacitorjs.com/)

---

## 🚀 Menjalankan Proyek Secara Lokal

1. **Clone repository ini:**
   ```bash
   git clone https://github.com/rayyanbabab/child-apps.git
   cd child-apps
   ```

2. **Instal dependensi:**
   ```bash
   npm install
   ```

3. **Jalankan server pengembangan (Local Dev):**
   ```bash
   npm run dev
   ```
   Aplikasi dapat diakses di browser melalui: `http://localhost:5173/`

4. **Jalankan pengujian unit (Vitest):**
   ```bash
   npx vitest run
   ```

5. **Build untuk produksi:**
   ```bash
   npm run build
   ```

---

## 🌐 Tautan Proyek

- **Live Web App**: [https://apps-3d-huruf-angka-ten.vercel.app](https://apps-3d-huruf-angka-ten.vercel.app)
- **Source Code**: [https://github.com/rayyanbabab/child-apps](https://github.com/rayyanbabab/child-apps)

---

Dibuat dengan ❤️ untuk mencerdaskan dan menceriakan anak-anak Indonesia.
