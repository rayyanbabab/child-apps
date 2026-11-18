import React, { useState, useEffect, useRef } from 'react';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonContent,
  IonIcon,
  IonAlert,
  useIonRouter
} from '@ionic/react';
import {
  arrowBackOutline,
  star,
  giftOutline,
  sparklesOutline,
  trashOutline,
  refreshOutline,
  checkmarkCircle
} from 'ionicons/icons';
import { motion, AnimatePresence } from 'framer-motion';
import { ref, onValue, update } from "firebase/database";
import { db } from "../firebase";
import KidNavbar from '../components/KidNavbar';
import './Stickers.css';

interface StickerItem {
  id: string;
  name: string;
  emoji: string;
  category: 'hewan' | 'buah' | 'benda';
  rarity: 'Biasa' | 'Langka' | 'Legendaris';
  bg: string;
}

const stickerCatalog: StickerItem[] = [
  { id: 'stk_lion', name: 'Singa Berani', emoji: '🦁', category: 'hewan', rarity: 'Biasa', bg: '#FFF3E0' },
  { id: 'stk_panda', name: 'Panda Santai', emoji: '🐼', category: 'hewan', rarity: 'Biasa', bg: '#E8F5E9' },
  { id: 'stk_rabbit', name: 'Kelinci Ceria', emoji: '🐰', category: 'hewan', rarity: 'Biasa', bg: '#FFF9C4' },
  { id: 'stk_cat', name: 'Kucing Imut', emoji: '🐱', category: 'hewan', rarity: 'Biasa', bg: '#E3F2FD' },
  { id: 'stk_apple', name: 'Apel Manis', emoji: '🍎', category: 'buah', rarity: 'Biasa', bg: '#FFEBEE' },
  { id: 'stk_banana', name: 'Pisang Segar', emoji: '🍌', category: 'buah', rarity: 'Biasa', bg: '#FFFDE7' },
  { id: 'stk_strawberry', name: 'Stroberi Merah', emoji: '🍓', category: 'buah', rarity: 'Langka', bg: '#FFEBEE' },
  { id: 'stk_car', name: 'Mobil Cepat', emoji: '🚗', category: 'benda', rarity: 'Biasa', bg: '#FFEBEE' },
  { id: 'stk_rocket', name: 'Roket Angkasa', emoji: '🚀', category: 'benda', rarity: 'Langka', bg: '#EDE7F6' },
  { id: 'stk_rainbow', name: 'Pelangi Ajaib', emoji: '🌈', category: 'benda', rarity: 'Langka', bg: '#E0F7FA' },
  { id: 'stk_crown', name: 'Mahkota Emas', emoji: '👑', category: 'benda', rarity: 'Legendaris', bg: '#FFF8E1' },
  { id: 'stk_dragon', name: 'Naga Bintang', emoji: '🐲', category: 'hewan', rarity: 'Legendaris', bg: '#E8F5E9' }
];

interface SceneryOption {
  id: string;
  name: string;
  bg: string;
  emoji: string;
}

const sceneries: SceneryOption[] = [
  { id: 'park', name: 'Taman Bermain', bg: 'linear-gradient(180deg, #81D4FA 0%, #C8E6C9 65%, #81C784 100%)', emoji: '🌳' },
  { id: 'space', name: 'Luar Angkasa', bg: 'linear-gradient(180deg, #1A237E 0%, #283593 60%, #4A148C 100%)', emoji: '🚀' },
  { id: 'beach', name: 'Pantai Ceria', bg: 'linear-gradient(180deg, #80D8FF 0%, #FFE082 70%, #FFD54F 100%)', emoji: '🏖️' }
];

interface PlacedSticker {
  id: string;
  stickerId: string;
  sceneId: string;
  x: number; // 0.0 - 1.0 normalized
  y: number; // 0.0 - 1.0 normalized
}

const Stickers: React.FC = () => {
  const router = useIonRouter();
  const currentUserId = localStorage.getItem('Tadika_currentUser');
  const boardRef = useRef<HTMLDivElement | null>(null);

  const [user, setUser] = useState<any>(() => {
    const cached = localStorage.getItem('Tadika_users');
    if (cached) {
      try {
        const list = JSON.parse(cached);
        const found = list.find((u: any) => u.id === currentUserId);
        if (found) return found;
      } catch {}
    }
    return {
      id: currentUserId || 'guest',
      name: 'Teman Pintar',
      avatarEmoji: '🦁',
      avatarColor: '#64B5F6',
      stars: 50,
      spentStars: 0,
      unlockedStickers: ['stk_lion', 'stk_apple'],
      placedStickers: []
    };
  });

  const [activeScene, setActiveScene] = useState<string>('park');
  const [placedStickers, setPlacedStickers] = useState<PlacedSticker[]>([]);
  const [unlockedList, setUnlockedList] = useState<string[]>(['stk_lion', 'stk_apple']);

  // Mystery Box modal state
  const [isOpeningBox, setIsOpeningBox] = useState(false);
  const [newlyUnlockedSticker, setNewlyUnlockedSticker] = useState<StickerItem | null>(null);
  const [showAlertNoStars, setShowAlertNoStars] = useState(false);

  // Sync with Firebase
  useEffect(() => {
    if (!currentUserId) return;
    const userRef = ref(db, "students/" + currentUserId);
    const unsub = onValue(userRef, (snapshot) => {
      if (snapshot.exists()) {
        const val = snapshot.val();
        setUser({ id: snapshot.key, ...val });
        if (val.unlockedStickers) setUnlockedList(val.unlockedStickers);
        if (val.placedStickers) setPlacedStickers(val.placedStickers);
      }
    });
    return () => unsub();
  }, [currentUserId]);

  const spendableStars = Math.max(0, (user.stars || 0) - (user.spentStars || 0));

  // Mystery Gift Box Opening
  const handleOpenGiftBox = async () => {
    if (spendableStars < 20) {
      setShowAlertNoStars(true);
      return;
    }

    // Filter unowned stickers
    const unowned = stickerCatalog.filter((s) => !unlockedList.includes(s.id));
    if (unowned.length === 0) {
      // All unlocked!
      return;
    }

    setIsOpeningBox(true);

    // Pick random unowned sticker
    const prize = unowned[Math.floor(Math.random() * unowned.length)];

    setTimeout(async () => {
      setNewlyUnlockedSticker(prize);
      const updatedUnlocked = [...unlockedList, prize.id];
      const updatedSpent = (user.spentStars || 0) + 20;

      setUnlockedList(updatedUnlocked);
      setUser((prev: any) => ({
        ...prev,
        spentStars: updatedSpent,
        unlockedStickers: updatedUnlocked
      }));

      if (currentUserId) {
        try {
          const userRef = ref(db, "students/" + currentUserId);
          await update(userRef, {
            spentStars: updatedSpent,
            unlockedStickers: updatedUnlocked
          });
        } catch (err) {
          console.error("Failed to update sticker unlock:", err);
        }
      }
    }, 1200);
  };

  // Sticker Placement on Scenery Board
  const handlePlaceSticker = (stickerId: string) => {
    const newPlaced: PlacedSticker = {
      id: `placed_${Date.now()}_${Math.random()}`,
      stickerId,
      sceneId: activeScene,
      x: 0.2 + Math.random() * 0.6,
      y: 0.3 + Math.random() * 0.4
    };

    const updated = [...placedStickers, newPlaced];
    setPlacedStickers(updated);
    savePlacedToDb(updated);
  };

  const handleRemovePlaced = (placedId: string) => {
    const updated = placedStickers.filter((p) => p.id !== placedId);
    setPlacedStickers(updated);
    savePlacedToDb(updated);
  };

  const handleClearBoard = () => {
    const updated = placedStickers.filter((p) => p.sceneId !== activeScene);
    setPlacedStickers(updated);
    savePlacedToDb(updated);
  };

  const savePlacedToDb = async (list: PlacedSticker[]) => {
    if (!currentUserId) return;
    try {
      const userRef = ref(db, "students/" + currentUserId);
      await update(userRef, { placedStickers: list });
    } catch (err) {
      console.error("Failed to save placed stickers:", err);
    }
  };

  const currentSceneStickers = placedStickers.filter((p) => p.sceneId === activeScene);
  const currentSceneObj = sceneries.find((s) => s.id === activeScene) || sceneries[0];
  const allUnlocked = unlockedList.length >= stickerCatalog.length;

  return (
    <IonPage>
      <IonHeader className="ion-no-border app-header-v2">
        <IonToolbar className="app-toolbar-v2">
          <div className="header-container-v2">
            <div className="header-left">
              <motion.button
                type="button"
                className="back-btn-bubbly"
                whileTap={{ scale: 0.9 }}
                onClick={() => router.push('/home', 'root', 'replace')}
                aria-label="Kembali ke Beranda"
              >
                <IonIcon icon={arrowBackOutline} />
              </motion.button>
              <div className="brand-info-v2">
                <h1 className="stickers-header-title">Kastil Bintang</h1>
                <span className="stickers-header-sub">Buka Kado & Album Stiker</span>
              </div>
            </div>

            <div className="header-right">
              <div className="spendable-pill">
                ⭐ <span>{spendableStars} Siap Belanja</span>
              </div>
            </div>
          </div>
        </IonToolbar>
      </IonHeader>

      <IonContent className="stickers-content">
        <div className="stickers-page-wrapper">
          {/* Mystery Gift Box Section */}
          <div className="mystery-box-card">
            <div className="mystery-box-left">
              <div className="gift-egg-visual">
                <span className="egg-emoji">🥚</span>
                <span className="egg-stars-sparkle">✨</span>
              </div>
              <div className="gift-text-info">
                <h2 className="gift-box-title">Buka Kado Kejutan</h2>
                <p className="gift-box-desc">
                  {allUnlocked
                    ? 'Hebat! Semua koleksi stiker sudah lengkap! 🏆'
                    : 'Tukar 20 ⭐ untuk membuka stiker rahasia baru!'}
                </p>
              </div>
            </div>

            <motion.button
              type="button"
              className={`open-kado-btn ${allUnlocked ? 'completed' : ''}`}
              whileHover={!allUnlocked ? { scale: 1.03 } : {}}
              whileTap={!allUnlocked ? { scale: 0.94 } : {}}
              onClick={handleOpenGiftBox}
              disabled={allUnlocked}
            >
              <IonIcon icon={giftOutline} />
              <span>{allUnlocked ? 'Lengkap! 👑' : 'Buka Kado (20 ⭐)'}</span>
            </motion.button>
          </div>

          {/* Scenery Album Board */}
          <div className="album-board-section">
            <div className="album-board-header">
              <div className="album-title-group">
                <h2 className="album-heading">Album Stiker Pemandangan</h2>
                <span className="album-count-text">
                  Koleksi: {unlockedList.length} dari {stickerCatalog.length}
                </span>
              </div>

              {/* Scenery Selector */}
              <div className="scenery-picker-row">
                {sceneries.map((scn) => (
                  <motion.button
                    key={scn.id}
                    type="button"
                    className={`scenery-chip ${activeScene === scn.id ? 'active' : ''}`}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setActiveScene(scn.id)}
                  >
                    <span>{scn.emoji}</span>
                  </motion.button>
                ))}
                {currentSceneStickers.length > 0 && (
                  <motion.button
                    type="button"
                    className="clear-scene-btn"
                    whileTap={{ scale: 0.9 }}
                    onClick={handleClearBoard}
                    aria-label="Bersihkan stiker di pemandangan"
                  >
                    <IonIcon icon={trashOutline} />
                  </motion.button>
                )}
              </div>
            </div>

            {/* Interactive Scenery Board */}
            <div
              ref={boardRef}
              className="scenery-canvas-box"
              style={{ background: currentSceneObj.bg }}
            >
              {/* Decorative scenery elements */}
              {activeScene === 'park' && (
                <>
                  <div className="decor-tree tree-1">🌳</div>
                  <div className="decor-tree tree-2">🌲</div>
                  <div className="decor-sun">☀️</div>
                </>
              )}
              {activeScene === 'space' && (
                <>
                  <div className="decor-planet">🪐</div>
                  <div className="decor-moon">🌙</div>
                  <div className="decor-constellation">✨ ⭐ ✨</div>
                </>
              )}
              {activeScene === 'beach' && (
                <>
                  <div className="decor-sun">☀️</div>
                  <div className="decor-umbrella">⛱️</div>
                  <div className="decor-wave">🌊 🌊</div>
                </>
              )}

              {/* Placed Stickers on Board */}
              {currentSceneStickers.length === 0 ? (
                <div className="empty-board-hint">
                  <p>Ketuk stiker di bawah untuk menempelkannya di sini! 👇</p>
                </div>
              ) : (
                currentSceneStickers.map((p) => {
                  const stickerData = stickerCatalog.find((s) => s.id === p.stickerId);
                  if (!stickerData) return null;

                  return (
                    <motion.div
                      key={p.id}
                      className="placed-sticker-item"
                      style={{
                        left: `${p.x * 100}%`,
                        top: `${p.y * 100}%`
                      }}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      whileHover={{ scale: 1.15 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleRemovePlaced(p.id)}
                      title="Ketuk untuk melepas stiker"
                    >
                      <span className="placed-sticker-emoji">{stickerData.emoji}</span>
                    </motion.div>
                  );
                })
              )}
            </div>
          </div>

          {/* Sticker Tray (Unlocked stickers ready to stick) */}
          <div className="sticker-tray-section">
            <span className="tray-label">TEMPELKAN STIKERMU:</span>
            <div className="sticker-tray-grid">
              {stickerCatalog.map((stk) => {
                const isUnlocked = unlockedList.includes(stk.id);

                return (
                  <motion.button
                    key={stk.id}
                    type="button"
                    className={`tray-sticker-card ${isUnlocked ? 'unlocked' : 'locked'}`}
                    style={isUnlocked ? { backgroundColor: stk.bg } : {}}
                    whileTap={isUnlocked ? { scale: 0.9 } : {}}
                    onClick={() => isUnlocked && handlePlaceSticker(stk.id)}
                    disabled={!isUnlocked}
                  >
                    <span className="tray-sticker-emoji">
                      {isUnlocked ? stk.emoji : '🔒'}
                    </span>
                    <span className="tray-sticker-name">
                      {isUnlocked ? stk.name : 'Terkunci'}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Mystery Box Cracking Animation Modal */}
          <AnimatePresence>
            {isOpeningBox && (
              <motion.div
                className="opening-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {!newlyUnlockedSticker ? (
                  /* Shaking Egg Stage */
                  <div className="egg-shake-stage">
                    <motion.div
                      className="egg-shaker"
                      animate={{
                        rotate: [-8, 8, -8, 8, -4, 4, 0],
                        scale: [1, 1.15, 1, 1.2, 1.25]
                      }}
                      transition={{ duration: 1.2, repeat: Infinity }}
                    >
                      🥚
                    </motion.div>
                    <p className="egg-shake-text">Telur kejutan sedang bergetar... ✨</p>
                  </div>
                ) : (
                  /* Prize Reveal Stage */
                  <motion.div
                    className="prize-reveal-card"
                    initial={{ scale: 0.4, y: 50 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.4, y: 50 }}
                  >
                    <div className="prize-sparkles-row">✨ 🎉 ✨</div>
                    <div
                      className="prize-emoji-circle"
                      style={{ backgroundColor: newlyUnlockedSticker.bg }}
                    >
                      <span>{newlyUnlockedSticker.emoji}</span>
                    </div>

                    <span className="prize-rarity-badge">{newlyUnlockedSticker.rarity}</span>
                    <h2 className="prize-name">{newlyUnlockedSticker.name}</h2>
                    <p className="prize-sub">Stiker baru berhasil ditambahkan ke albummu!</p>

                    <motion.button
                      type="button"
                      className="prize-collect-btn"
                      whileTap={{ scale: 0.94 }}
                      onClick={() => {
                        setIsOpeningBox(false);
                        setNewlyUnlockedSticker(null);
                      }}
                    >
                      <IonIcon icon={checkmarkCircle} />
                      <span>Koleksi Sekarang!</span>
                    </motion.button>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Not Enough Stars Alert */}
          <IonAlert
            isOpen={showAlertNoStars}
            onDidDismiss={() => setShowAlertNoStars(false)}
            header="Bintang Belum Cukup ⭐"
            message="Kamu butuh minimal 20 Bintang untuk membuka telur kejutan! Ayo kumpulkan lebih banyak bintang di Pulau Huruf atau Bermain Kuis ya!"
            buttons={['Siap, Aku Mengerti!']}
          />
        </div>
      </IonContent>

      <KidNavbar activeTab="stickers" />
    </IonPage>
  );
};

export default Stickers;
