# 🏝️ Tadika — Aplikasi Petualangan Edukatif Anak (PAUD & TK)

[![Live Demo](https://img.shields.io/badge/Demo-Live%20on%20Vercel-success?style=for-the-badge&logo=vercel)](https://apps-3d-huruf-angka-ten.vercel.app)
[![React 19](https://img.shields.io/badge/React-19.0.0-61DAFB?style=for-the-badge&logo=react)](https://react.dev/)
[![Ionic 8](https://img.shields.io/badge/Ionic-8.5.0-3880FF?style=for-the-badge&logo=ionic)](https://ionicframework.com/)
[![Vite](https://img.shields.io/badge/Vite-5.4.21-646CFF?style=for-the-badge&logo=vite)](https://vitejs.dev/)
[![Firebase](https://img.shields.io/badge/Firebase-Realtime%20DB-FFCA28?style=for-the-badge&logo=firebase)](https://firebase.google.com/)

> **Tadika** adalah aplikasi web dan mobile edukatif interaktif yang dirancang khusus untuk anak usia dini (PAUD & TK). Anak diajak menjelajahi kepulauan fantasi melayang untuk belajar membaca huruf, berhitung angka, mewarnai gambar dengan krayon ajaib, melatih daya ingat lewat kartu memori 3D, dan mengumpulkan stiker lucu!

---

## 🌟 Fitur Utama: 7 Pulau Petualangan Fantasi Melayang

Halaman utama dirancang sebagai **Kepulauan Melayang Bebas (*Floating World Islands*)** yang dapat dijelajahi anak:

1. **🅰️ Pulau Huruf A - Z (`/learning/letters`)**
   - Pengenalan huruf alfabet A sampai Z dengan animasi ceria.
   - Kanvas tracing coret huruf interaktif untuk melatih motorik halus anak.

2. **🔢 Taman Angka Ceria (`/learning/numbers`)**
   - Belajar berhitung dari angka 1 hingga 20.
   - Ilustrasi benda dan buah sesuai jumlah hitungan.

3. **🍎 Kebun Buah Segar (`/learning/fruits`)**
   - Mengenal aneka buah-buahan lezat, sehat, dan penuh warna.
   - *Terkunci sampai anak mengumpulkan 50 ⭐ Bintang.*

4. **🦁 Hutan Hewan Ceria (`/learning/animals`)**
   - Mengenal sahabat satwa lucu di alam bebas.
   - *Terkunci sampai anak mengumpulkan 100 ⭐ Bintang.*

5. **🎨 Lembah Mewarnai Ajaib (`/coloring`) — *Fitur Baru!***
   - **Teknologi Dual-Canvas**: Lapisan goresan krayon berada di bawah dan garis template gambar berada di atas, sehingga warna anak tidak akan menutupi garis pola.
   - **Palet Warna Ceria**: 8 warna pastel, pengatur ketebalan kuas, dan penghapus.
   - **Stempel Lucu**: ⭐ Bintang, 🍎 Apel, 🌸 Bunga, 🐾 Jejak Kaki, dan 👑 Mahkota.
   - **7 Sketsa Gambar**: Apel, Pisang, Kucing, Singa, Bintang, Mobil, dan Kertas Kosong.
   - **Tombol Simpan**: Unduh karya anak langsung dalam format gambar PNG!

6. **🎪 Karnaval Kartu Pasangan 3D (`/games`) — *Fitur Baru!***
   - Permainan asah daya ingat (*Memory Match*) dengan efek kartu membal flip 3D.
   - 3 Tingkat kesulitan: **Santai (4 kartu)**, **Sedang (6 kartu)**, dan **Jagoan (8 kartu)**.
   - Dilengkapi kuis cerdas interaktif dan selebrasi ledakan konfeti saat menang (+5 Bintang).

7. **🏰 Kastil Bintang & Album Stiker (`/stickers`) — *Fitur Baru!***
   - **Telur Kejutan Misterius (Gacha Ramah Anak)**: Buka telur misteri seharga 20 ⭐ Bintang tanpa risiko dapat stiker duplikat.
   - **Papan Tempel Pemandangan**: Hias 3 latar alam bebas (🌳 Taman Bermain, 🚀 Luar Angkasa, 🏖️ Pantai Tropis).
   - Posisi stiker otomatis tersimpan di Firebase Realtime Database.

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
- **Database**: [Firebase Realtime Database](https://firebase.google.com/)
- **Deployment**: [Vercel](https://vercel.com/)
- **Mobile Hybrid Ready**: [Capacitor 8](https://capacitorjs.com/)

---

## 🚀 Menjalankan Proyek Secara Lokal

### Prasyarat
- [Node.js](https://nodejs.org/) (versi 18+)
- npm atau yarn

### Langkah Instalasi

1. **Clone repository ini:**
   ```bash
   git clone https://github.com/rayyanbabab/chlidren-apss.git
   cd chlidren-apss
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
- **Source Code**: [https://github.com/rayyanbabab/chlidren-apss](https://github.com/rayyanbabab/chlidren-apss)

---

Dibuat dengan ❤️ untuk mencerdaskan dan menceriakan anak-anak Indonesia.
