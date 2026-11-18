# Tadika Floating World Islands & New Playful Features Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform Tadika's home screen into a 7-island Floating World archipelago and add 3 playful preschool features (Magic Coloring Pad, 3D Memory Card Game, and Mystery Sticker Album & Chest) while strictly preserving the bubbly Vanilla Cream theme.

**Architecture:** A lightweight component-driven architecture using Ionic React 8, React 19, and Framer Motion. Navigation expands to 5 primary tabs (Beranda, Mewarnai, Bermain, Album, Profil). State is managed locally and synced with Firebase Realtime Database for child profiles, lifetime stars, and unlocked/placed stickers.

**Tech Stack:** React 19, TypeScript, Ionic React 8, Vite, Framer Motion, HTML5 Canvas, canvas-confetti, Firebase Realtime Database.

**Spec:** `docs/superpowers/specs/2026-11-18-tadika-floating-islands-design.md`

## Global Constraints

- **Theme Preservation (NON-NEGOTIABLE):** Background MUST remain Vanilla Cream (`#fdfcf0`). Text and borders MUST use Dark Choco (`#1c1c1c`). Accents: Soft Yellow (`#FFF9C4`), Soft Blue (`#E3F2FD`), Mint Green (`#69F0AE`), Soft Pink (`#F8BBD0`), Lavender (`#E1BEE7`), Bright Gold (`#FFD54F`), Coral Red (`#FF5252`).
- **Tactile Styling:** Chunky rounded corners (`border-radius: 16px - 32px`), solid 2px-3px borders with hard drop shadows (`box-shadow: 0 6px 0 #1c1c1c`), responsive tap feedback (`whileTap={{ scale: 0.95 }}`).
- **Touch Target Floor:** Minimum touch target size 48px x 48px for young children.
- **Non-Punitive Progression:** Star spending in the gift chest increments `spentStars` and deducts only from spendable stars; cumulative `stars` NEVER decreases so unlocked islands and level milestones never re-lock.
- **Offline / Fallback Safety:** Fallback to local state and localStorage if Firebase connection is disrupted.

## Review Focus

1. **Touch Drag & Canvas Latency on Mobile:** Freehand drawing or sticker dragging interfering with page scroll. Pin with `touch-action: none` and verify in Task 3 and Task 5.
2. **Star Overdrafting:** Child attempting to open a mystery gift with less than 20 spendable stars. Must show friendly alert, never negative balance. Pin with test in Task 5.
3. **Empty Sticker Tray:** When child has zero unlocked stickers on first visit, Sticker Album must display an encouraging banner directing them to earn stars. Pin with test in Task 5.
4. **Memory Game Desync:** Rapidly tapping multiple cards before flip animation resolves. Must ignore clicks during evaluation. Pin with test in Task 4.
5. **Cross-Device Sticker Coordinates:** Normalization to 0.0–1.0 percentage values so placements persist accurately regardless of phone or tablet screen size. Pin with test in Task 5.

---

### Task 1: Navigation Architecture & Universal Kid Bottom Bar

**Files:**
- Create: `src/components/KidNavbar.tsx`
- Create: `src/components/KidNavbar.css`
- Modify: `src/App.tsx:43-74`
- Test: `src/components/__tests__/KidNavbar.test.tsx`

**Interfaces:**
- Consumes: `useIonRouter`, `useLocation` from `@ionic/react` and `react-router-dom`
- Produces: `<KidNavbar activeTab="home" | "coloring" | "games" | "stickers" | "profile" />`

- [ ] **Step 1: Write the failing test**

```tsx
// src/components/__tests__/KidNavbar.test.tsx
import React from 'react';
import { render, screen } from '@testing-library/react';
import { IonApp } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import KidNavbar from '../KidNavbar';

test('renders 5 primary kid navigation items with correct labels', () => {
  render(
    <IonApp>
      <IonReactRouter>
        <KidNavbar activeTab="home" />
      </IonReactRouter>
    </IonApp>
  );
  expect(screen.getByText('Beranda')).toBeDefined();
  expect(screen.getByText('Mewarnai')).toBeDefined();
  expect(screen.getByText('Bermain')).toBeDefined();
  expect(screen.getByText('Album')).toBeDefined();
  expect(screen.getByText('Profil')).toBeDefined();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/__tests__/KidNavbar.test.tsx`
Expected: FAIL ("Cannot find module '../KidNavbar'")

- [ ] **Step 3: Implement KidNavbar and update App.tsx routes**

Implement `KidNavbar.tsx` with bubbly styling, bouncing tap feedback (`whileTap={{ scale: 0.9 }}`), and active indicator badge.
In `src/App.tsx`, register routes for `/coloring` and `/stickers` alongside existing routes.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/components/__tests__/KidNavbar.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/components/KidNavbar.tsx src/components/KidNavbar.css src/components/__tests__/KidNavbar.test.tsx src/App.tsx
git commit -m "feat: add universal kid bottom navigation bar and route setup"
```

---

### Task 2: Floating World Islands Hub (`/home`)

**Files:**
- Modify: `src/pages/Home.tsx`
- Modify: `src/pages/Home.css`
- Test: `src/pages/__tests__/HomeIslands.test.tsx`

**Interfaces:**
- Consumes: `KidNavbar`, Firebase `students/{userId}` profile data
- Produces: 7 Floating Islands:
  1. 🔤 Pulau Huruf (`/learning/letters`)
  2. 🔢 Taman Angka (`/learning/numbers`)
  3. 🍎 Pulau Buah Segar (`/learning/fruits` - Unlocks at 50⭐)
  4. 🦁 Hutan Hewan Ceria (`/learning/animals` - Unlocks at 100⭐)
  5. 🎨 Lembah Mewarnai (`/coloring`)
  6. 🃏 Karnaval Kartu (`/games`)
  7. 🏰 Kastil Bintang (`/stickers`)

- [ ] **Step 1: Write the failing test**

```tsx
// src/pages/__tests__/HomeIslands.test.tsx
import React from 'react';
import { render, screen } from '@testing-library/react';
import { IonApp } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import Home from '../Home';

test('renders all 7 floating islands with title and badges', () => {
  localStorage.setItem('Tadika_currentUser', 'mock_user');
  render(
    <IonApp>
      <IonReactRouter>
        <Home />
      </IonReactRouter>
    </IonApp>
  );
  expect(screen.getByText(/Pulau Huruf/i)).toBeDefined();
  expect(screen.getByText(/Taman Angka/i)).toBeDefined();
  expect(screen.getByText(/Pulau Buah/i)).toBeDefined();
  expect(screen.getByText(/Hutan Hewan/i)).toBeDefined();
  expect(screen.getByText(/Lembah Mewarnai/i)).toBeDefined();
  expect(screen.getByText(/Karnaval Kartu/i)).toBeDefined();
  expect(screen.getByText(/Kastil Bintang/i)).toBeDefined();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/pages/__tests__/HomeIslands.test.tsx`
Expected: FAIL (missing new islands)

- [ ] **Step 3: Implement 7 Floating World Islands in Home.tsx & Home.css**

Style the cards with individual pastel palettes, 3D outlines (`border: 3px solid #1c1c1c`, `box-shadow: 0 8px 0 #1c1c1c`), floating animations (`@keyframes float-island`), and decorative clouds in the Vanilla Cream sky. Replace the old footer with `<KidNavbar activeTab="home" />`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/pages/__tests__/HomeIslands.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/pages/Home.tsx src/pages/Home.css src/pages/__tests__/HomeIslands.test.tsx
git commit -m "feat: transform Home into 7-island Floating World Archipelago"
```

---

### Task 3: Lembah Mewarnai (Magic Coloring Pad) (`/coloring`)

**Files:**
- Create: `src/pages/Coloring.tsx`
- Create: `src/pages/Coloring.css`
- Test: `src/pages/__tests__/Coloring.test.tsx`

**Interfaces:**
- Consumes: `<KidNavbar activeTab="coloring" />`
- Produces: Interactive Dual-Canvas Painting component with:
  - 8-color palette: Merah (`#FF5252`), Oranye (`#FFA726`), Kuning (`#FFEB3B`), Hijau (`#69F0AE`), Biru (`#64B5F6`), Ungu (`#BA68C8`), Cokelat (`#8D6E63`), Hitam (`#1c1c1c`) + Penghapus.
  - Line-art templates: Apel, Jeruk, Kucing, Singa, Bintang, Kertas Polos.
  - Brush sizes: Kecil (8px), Sedang (16px), Jumbo (28px).
  - Fun stamps: ⭐, 🍎, 🌸, 🐾, 👑.
  - PNG image download generator.

- [ ] **Step 1: Write the failing test**

```tsx
// src/pages/__tests__/Coloring.test.tsx
import React from 'react';
import { render, screen } from '@testing-library/react';
import { IonApp } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import Coloring from '../Coloring';

test('renders coloring canvas and palette tools', () => {
  render(
    <IonApp>
      <IonReactRouter>
        <Coloring />
      </IonReactRouter>
    </IonApp>
  );
  expect(screen.getByText(/Lembah Mewarnai/i)).toBeDefined();
  expect(screen.getByLabelText(/Warna Merah/i)).toBeDefined();
  expect(screen.getByText(/Hapus/i)).toBeDefined();
  expect(screen.getByText(/Simpan/i)).toBeDefined();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/pages/__tests__/Coloring.test.tsx`
Expected: FAIL ("Cannot find module '../Coloring'")

- [ ] **Step 3: Implement Coloring.tsx and Coloring.css**

Implement dual-layer canvas architecture: bottom stroke canvas + top line-art overlay canvas. Support pointer events with `touch-action: none`. Implement stamp tools and direct client-side PNG download via anchor trigger.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/pages/__tests__/Coloring.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/pages/Coloring.tsx src/pages/Coloring.css src/pages/__tests__/Coloring.test.tsx
git commit -m "feat: add Lembah Mewarnai magic coloring pad with stamp tools and templates"
```

---

### Task 4: Karnaval Kartu Pasangan (Memory Match Game) (`/games`)

**Files:**
- Modify: `src/pages/Games.tsx`
- Modify: `src/pages/Games.css`
- Test: `src/pages/__tests__/GamesMemory.test.tsx`

**Interfaces:**
- Consumes: Firebase `students/{userId}/stars`, `<KidNavbar activeTab="games" />`
- Produces:
  - Game Mode Segment: `Kartu Memori` vs `Kuis Cerdas`
  - 3D Card flip engine (`perspective: 1000px`, `transform: rotateY(180deg)`)
  - Confetti burst & +5 stars reward on completion

- [ ] **Step 1: Write the failing test**

```tsx
// src/pages/__tests__/GamesMemory.test.tsx
import React from 'react';
import { render, screen } from '@testing-library/react';
import { IonApp } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import Games from '../Games';

test('renders mode selector between Kartu Memori and Kuis Cerdas', () => {
  localStorage.setItem('Tadika_currentUser', 'mock_user');
  render(
    <IonApp>
      <IonReactRouter>
        <Games />
      </IonReactRouter>
    </IonApp>
  );
  expect(screen.getByText('Kartu Pasangan')).toBeDefined();
  expect(screen.getByText('Kuis Cerdas')).toBeDefined();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/pages/__tests__/GamesMemory.test.tsx`
Expected: FAIL (missing Kartu Pasangan mode)

- [ ] **Step 3: Implement Memory Match Game in Games.tsx & Games.css**

Implement 4, 6, and 8 card pair grid. Ignore clicks when 2 cards are already flipped and during matching evaluation. Trigger confetti and update Firebase stars when all pairs are matched. Add `<KidNavbar activeTab="games" />`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/pages/__tests__/GamesMemory.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/pages/Games.tsx src/pages/Games.css src/pages/__tests__/GamesMemory.test.tsx
git commit -m "feat: add 3D Memory Match card carnival game with star rewards"
```

---

### Task 5: Kastil Bintang & Album Stiker (`/stickers`)

**Files:**
- Create: `src/pages/Stickers.tsx`
- Create: `src/pages/Stickers.css`
- Test: `src/pages/__tests__/Stickers.test.tsx`

**Interfaces:**
- Consumes: Firebase `students/{userId}` (`stars`, `spentStars`, `unlockedStickers`, `placedStickers`), `<KidNavbar activeTab="stickers" />`
- Produces:
  - Mystery Egg / Gift Box with cracking animation and confetti.
  - Interactive Scenery Board (Taman, Luar Angkasa, Pantai) with draggable stickers placed using normalized percentages (`0.0 - 1.0`).
  - Safe star spending: Available stars = `stars - (spentStars || 0)`.

- [ ] **Step 1: Write the failing test**

```tsx
// src/pages/__tests__/Stickers.test.tsx
import React from 'react';
import { render, screen } from '@testing-library/react';
import { IonApp } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import Stickers from '../Stickers';

test('renders mystery gift box and sticker scenery board', () => {
  localStorage.setItem('Tadika_currentUser', 'mock_user');
  render(
    <IonApp>
      <IonReactRouter>
        <Stickers />
      </IonReactRouter>
    </IonApp>
  );
  expect(screen.getByText(/Kastil Bintang/i)).toBeDefined();
  expect(screen.getByText(/Buka Kado/i)).toBeDefined();
  expect(screen.getByText(/Album Stiker/i)).toBeDefined();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/pages/__tests__/Stickers.test.tsx`
Expected: FAIL ("Cannot find module '../Stickers'")

- [ ] **Step 3: Implement Stickers.tsx and Stickers.css**

Implement egg wiggle + crack modal animation. Draw strictly from unowned stickers. Support dragging stickers onto scenery board and saving coordinates as percentage width/height. Add friendly warning if spendable stars < 20. Add `<KidNavbar activeTab="stickers" />`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/pages/__tests__/Stickers.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/pages/Stickers.tsx src/pages/Stickers.css src/pages/__tests__/Stickers.test.tsx
git commit -m "feat: add Kastil Bintang surprise gift box and interactive sticker album"
```

---

### Task 6: Profile & Theme Cohesion Pass

**Files:**
- Modify: `src/pages/Profile.tsx`
- Modify: `src/pages/Profile.css`
- Test: `src/pages/__tests__/ProfileStickers.test.tsx`

**Interfaces:**
- Consumes: `<KidNavbar activeTab="profile" />`, Firebase `students/{userId}`
- Produces: Profile screen showing unlocked sticker count badge, shortcut to Album, and level calculation based on cumulative lifetime stars.

- [ ] **Step 1: Write the failing test**

```tsx
// src/pages/__tests__/ProfileStickers.test.tsx
import React from 'react';
import { render, screen } from '@testing-library/react';
import { IonApp } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import Profile from '../Profile';

test('renders sticker collection count badge in Profile', () => {
  localStorage.setItem('Tadika_currentUser', 'mock_user');
  render(
    <IonApp>
      <IonReactRouter>
        <Profile />
      </IonReactRouter>
    </IonApp>
  );
  expect(screen.getByText(/Koleksi Stiker/i)).toBeDefined();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/pages/__tests__/ProfileStickers.test.tsx`
Expected: FAIL (missing Koleksi Stiker badge)

- [ ] **Step 3: Update Profile.tsx & Profile.css**

Add the sticker count card and quick-launch button to `/stickers`. Connect `<KidNavbar activeTab="profile" />`. Verify all touch targets exceed 48px and colors adhere to the design system.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/pages/__tests__/ProfileStickers.test.tsx`
Expected: PASS

- [ ] **Step 5: Full verification and build pass**

Run:
```bash
npx vitest run
npx tsc --noEmit
npm run build
```
Expected: All tests pass, zero TypeScript errors, clean production build.

- [ ] **Step 6: Commit**

```bash
git add src/pages/Profile.tsx src/pages/Profile.css src/pages/__tests__/ProfileStickers.test.tsx
git commit -m "feat: integrate sticker achievements into Profile and verify full test suite"
```
