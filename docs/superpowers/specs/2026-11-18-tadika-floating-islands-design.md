# 🏝️ Design Document: Tadika Floating World Islands & New Playful Features

- **Date:** 2026-11-18
- **Status:** Proposed
- **Author:** Antigravity & User
- **Domain:** Early Childhood Interactive Education (PAUD / TK)

---

## 1. Context & Background

**Tadika** is an educational web & mobile application designed for Indonesian preschoolers (PAUD / TK) to learn letters, numbers, and basic concepts through play.
Built with **React 19**, **Ionic React 8**, **Vite**, **Framer Motion**, and **Firebase Realtime Database**, Tadika features a warm, bubbly aesthetic defined by:
- Background: **Vanilla Cream** (`#fdfcf0`)
- Accent Colors: Soft Blue (`#64B5F6`), Mint Green (`#69F0AE`), Bright Yellow (`#FFD54F`), Coral Red (`#FF5252`), Dark Choco (`#1c1c1c`)
- Tactile sensations: Chunky border radius (16px–32px), solid outlines with drop shadows (`0 6px 0 #1c1c1c`), responsive tap feedback (`scale: 0.95`), and friendly animal mascots (🦁 Singa, 🐼 Panda, 🐰 Kelinci, 🐱 Kucing).

The user requested a full UI/UX polish that preserves this bubbly theme, elevates the home navigation into an adventure hub, and adds 3 high-impact features for kids.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
1. **Peta Kepulauan Melayang (Floating World Islands Hub)** on `/home`:
   Replace the standard list cards with a vibrant, floating fantasy archipelago where islands float with smooth CSS/Framer Motion hovering animations, puffy clouds, and mascot greetings.
2. **Lembah Mewarnai (Magic Coloring & Drawing Pad)** on `/coloring`:
   An intuitive canvas with:
   - Line-art templates for coloring (fruits, animals, letters) + blank canvas for free drawing.
   - Large, vibrant color palette (child-friendly chunky buttons).
   - Brush size switcher, eraser, and fun stamps (⭐, 🍎, 🌸, 🦁).
   - "Hapus Semua" with confirmation, and "Simpan Karya" (download PNG / save).
3. **Karnaval Kartu Pasangan (Memory Match Mini Game)** on `/games`:
   - Interactive 3D flip card game to find matching pairs (e.g. 🍎-🍎, 🦁-🦁, 🚗-🚗).
   - 3 difficulty modes: Santai (4 kartu / 2 pasang), Seru (6 kartu / 3 pasang), Pintar (8 kartu / 4 pasang).
   - Confetti celebration + celebratory sound effect + reward stars added to child's profile in Firebase.
4. **Kastil Bintang & Album Stiker (Star Chest & Sticker Album)** on `/stickers` & `/profile`:
   - Kids can spend their earned stars (e.g., 20 stars per surprise gift) to pop open a mystery egg/gift box with popping animations and confetti.
   - Unlocks cute collectible stickers that kids can drag, drop, and decorate onto their personal Sticker Album.
   - Saves unlocked stickers and sticker placements to Firebase Realtime Database.
5. **Comprehensive UI/UX Polish**:
   - Uniform touch targets (minimum 48px x 48px).
   - Consistent typography with bold kid-friendly weights.
   - Sound and haptic micro-interactions on button clicks.
   - Bottom navigation bar updated to smoothly connect the entire adventure.

### Non-Goals
- Changing the underlying Firebase Realtime Database architecture.
- Altering the existing A-Z letter tracing or 1-20 number learning logic (only visual wrapping and sound polish).
- Implementing complex user authentication (we retain the lightweight, toddler-friendly profile switcher).

### Anti-Goals
- Bland corporate flat design or low-contrast muted tones.
- Tiny text links or fiddly controls unsuitable for young children's motor skills.
- Punitive mechanics (no game overs, no negative stars, no timer stress).

---

## 3. Approaches Considered & Selection

### Approach A: Integrated Modular (Standard Tabbed Enhancements)
- Keep standard vertical list on Home; add separate tabs and modals for new features.
- *Pros*: Faster to implement, minimal page changes.
- *Cons*: Feels like a standard utility app rather than a magical world for children.

### Approach B: Peta Kepulauan Melayang Bebas (Floating World Islands Hub) — **[SELECTED BY USER]**
- Reimagines `/home` as a lively floating archipelago with floating islands (Pulau Huruf, Taman Angka, Lembah Mewarnai, Karnaval Kartu, Kastil Bintang).
- Floating islands have ambient bobbing animations, playful 3D perspective cards, and particle/cloud decorations.
- *Pros*: Immensely engaging and magical for toddlers; invites open-ended exploration; gives equal prestige to learning, creativity, and play.
- *Trade-offs*: Requires custom SVG/CSS floating island card containers, balanced layout across both mobile and tablet viewports.

---

## 4. Detailed Component & Page Design

### 4.1. Beranda: Floating World Islands (`/home`)
- **Header:** Child profile capsule (Mascot avatar with level ring, child name, and glowing star balance).
- **Sky Canvas:** Vanilla cream sky background (`#fdfcf0`) with gentle drifting pastel clouds and floating sparkle particles.
- **Island Nodes (7 Kepulauan Petualangan):**
  1. 🏝️ **Pulau Huruf (Alphabet Island)**: Soft yellow theme (`#FFF9C4`), letter badge "A-Z", shortcut to `/learning/letters`.
  2. 🌲 **Taman Angka (Number Park)**: Soft blue theme (`#E3F2FD`), number badge "1-20", shortcut to `/learning/numbers`.
  3. 🍎 **Pulau Buah Segar (Fruit Island)**: Soft light green theme (`#E8F5E9`), fruit badge, unlocks at 50⭐, shortcut to `/learning/fruits`.
  4. 🦁 **Hutan Hewan Ceria (Animal Safari)**: Soft coral theme (`#FFEBEE`), animal badge, unlocks at 100⭐, shortcut to `/learning/animals`.
  5. 🎨 **Lembah Mewarnai (Coloring Valley)**: Soft pink theme (`#F8BBD0`), palette badge (Aktivitas Bebas), shortcut to `/coloring`.
  6. 🎪 **Karnaval Kartu (Memory Carnival)**: Soft purple theme (`#E1BEE7`), cards badge (Game Memori & Kuis), shortcut to `/games`.
  7. 🏰 **Kastil Bintang (Star Castle)**: Mint green theme (`#C8E6C9`), gift box badge (Toko Kado & Album), shortcut to `/stickers`.
- **Navigation:** Persistent bottom navigation bar with bubble pill indicators:
  - 🏠 Beranda (`/home`)
  - 🎨 Mewarnai (`/coloring`)
  - 🎮 Bermain (`/games`)
  - 🎁 Album (`/stickers`)
  - 👤 Profil (`/profile`)

### 4.2. Lembah Mewarnai (`/coloring`) — [Gaya: Kuas Coret Bebas & Stiker Cap]
- **Canvas Interaction Model:**
  - Dual-layer Canvas: Outline template rendered on an overlay layer; color strokes rendered on the drawing canvas underneath so black template outlines never get painted over.
  - Smooth freehand brush with rounded line joins/caps (`lineCap = 'round'`, `lineJoin = 'round'`) for luscious, organic preschool crayon feel.
- **Line-Art Template Picker:**
  - Pilihan gambar sketsa garis: 🍎 Apel, 🍌 Pisang, 🐱 Kucing, 🦁 Singa, ⭐ Bintang Ceria, 🚗 Mobil, atau 📄 Kertas Kosong untuk gambar bebas.
- **Kid's Palette Bar:**
  - 8 Primary bright colors (Merah, Oranye, Kuning, Hijau, Biru, Ungu, Cokelat, Hitam) + Penghapus.
  - Brush thickness toggle (Kecil, Sedang, Jumbo).
  - Fun Stamp Tool: Tap to stamp cute stickers (⭐ Bintang, 🍎 Apel, 🌸 Bunga, 🐾 Jejak Kaki, 👑 Mahkota).
- **Action Buttons:**
  - ↩️ Undo
  - 🗑️ Bersihkan Kanvas (dengan konfirmasi modal lucu)
  - 💾 Simpan Gambar (Unduh otomatis gambar PNG berkualitas tinggi)

### 4.3. Karnaval Kartu Pasangan (`/games`)
- **Mode Selector:**
  - Tab 1: **Kartu Memori (Memory Match)** (New)
  - Tab 2: **Kuis Cerdas (Quiz)** (Existing, polished)
- **Memory Game Mechanics:**
  - Grid of cards (2x2 for beginners, 2x3 for normal, 2x4 for smart).
  - 3D CSS Card Flip animation (`transform: rotateY(180deg)`).
  - Sound effects: Card flip click, success chime on match, gentle wobble on mismatch.
  - Win modal: Fireworks/confetti effect using canvas-confetti, star reward celebration (+5 Bintang), and "Main Lagi" button.

### 4.4. Kastil Bintang & Album Stiker (`/stickers`)
- **Bagian 1: Kotak Hadiah Bintang (Mystery Gift Box):**
  - Displays child's current stars.
  - "Buka Kado Kejutan (20 ⭐)" button.
  - Tapping plays a mystery egg wiggle animation, cracking open with a blast of confetti and sound, revealing a collectible sticker!
- **Bagian 2: Lembar Album Stiker (Interactive Sticker Board):**
  - A decorative background canvas (Taman bermain / Luar angkasa / Pantai).
  - Sticker tray at bottom showing all unlocked stickers.
  - Kids can drag & drop stickers onto the scenery board to create their own story stickers.
  - Placed stickers persist in Firebase Realtime Database.

### 4.5. Data Model Updates (Firebase Realtime Database)
```typescript
interface StudentRecord {
  id: string;
  name: string;
  avatarId: string;
  avatarEmoji: string;
  avatarColor: string;
  stars: number;         // Cumulative lifetime stars (NEVER decreases; unlocks & levels are permanent)
  spentStars?: number;   // Stars spent in the gift chest. Spendable = stars - (spentStars || 0)
  lastLetter?: string;
  lastNumber?: number;
  unlockedStickers?: string[]; // Unique unlocked sticker IDs (no duplicates in mystery box)
  placedStickers?: Array<{
    id: string;
    stickerId: string;
    sceneId: string;     // 'park' | 'space' | 'beach'
    x: number;           // Normalized percentage (0.0 - 1.0) for cross-device consistency
    y: number;           // Normalized percentage (0.0 - 1.0)
  }>;
}
```

### 4.6. Architectural & Gameplay Decisions (Builder Calls)
1. **Star Economy & Non-punitive Progression:**
   - Earning stars increments `stars`.
   - Spending 20 stars on a gift box increments `spentStars`.
   - Level milestones and category unlocks strictly inspect `stars`. Content *never* re-locks.
2. **Mystery Gift Box Gacha Mechanics:**
   - Guaranteed no duplicates: The chest draws at random strictly from unowned stickers in the catalog.
   - When all stickers are collected, the gift box transitions into a celebratory "Koleksi Lengkap! 🏆" state.
3. **Sticker Board Responsive Positioning:**
   - Sticker positions are calculated as percentages relative to the scenery container's width/height, ensuring identical layout on phones, tablets, and desktops.
   - Placed stickers can be dragged around, resized slightly, or tapped to remove back to the sticker tray.
4. **Canvas Image Export:**
   - The "Simpan Gambar" feature generates a high-resolution PNG data URL from the canvas and triggers an automatic browser download named `Tadika-Karya-[name]-[date].png`.

---

## 5. Implementation Phases

1. **Phase 1: Core Routing, Navigation & Bottom Bar**
   - Add routes in `App.tsx`: `/coloring` and `/stickers`.
   - Update `Home.tsx` and all pages to include the standardized, bouncy 5-item kid navigation bar.
2. **Phase 2: Floating World Islands (`/home`)**
   - Build interactive floating island components with bobbing keyframes, badges, and responsive touch.
   - Refactor `Home.tsx` and `Home.css` to feature the sky & island visual hierarchy.
3. **Phase 3: Lembah Mewarnai (`/coloring`)**
   - Implement `src/pages/Coloring.tsx` and `src/pages/Coloring.css`.
   - Implement touch-responsive canvas with color picker, line-art outlines, stamps, and download tool.
4. **Phase 4: Karnaval Kartu Pasangan (`/games`)**
   - Enhance `Games.tsx` to include both Memory Match and Quiz tabs.
   - Implement card flip logic, matching algorithm, confetti trigger, and Firebase star synchronization.
5. **Phase 5: Album Stiker & Buka Kado (`/stickers`)**
   - Implement `src/pages/Stickers.tsx` and `src/pages/Stickers.css`.
   - Implement egg cracking animation, sticker unlocking logic, and drag-and-drop sticker board with Firebase persistence.
6. **Phase 6: Audio & UI/UX Cohesion Pass**
   - Add synthesized web-audio chimes and cheer sounds.
   - Verify mobile responsive layout, touch targets, and Vitest test suites.

---

## 6. Risks & Mitigations
- **Canvas Touch Latency on Mobile**: Use native pointer events (`pointerdown`, `pointermove`, `pointerup`) with `touch-action: none` to prevent scroll interference during coloring.
- **Firebase Offline Fallback**: Ensure sticker unlocks and star counts gracefully cache to `localStorage` if connection is interrupted.
- **Bundle Size**: Avoid bulky external graphics libraries; utilize crisp emojis, SVGs, and CSS 3D transforms.

---

## 7. Verification Plan
- Unit tests with Vitest covering route rendering and game logic.
- Type check with `tsc --noEmit`.
- Production build test with `npm run build`.
- Manual verification in browser at `http://localhost:5173/`.
