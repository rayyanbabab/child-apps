import React, { useEffect, useState } from 'react';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonContent,
  IonIcon,
  useIonRouter
} from '@ionic/react';
import {
  arrowBackOutline,
  volumeHighOutline,
  stopCircleOutline,
  chevronBackOutline,
  chevronForwardOutline,
  star,
  checkmarkCircle,
  bookOutline
} from 'ionicons/icons';
import { motion, AnimatePresence } from 'framer-motion';
import { ref, onValue } from 'firebase/database';
import { db } from '../firebase';
import KidNavbar from '../components/KidNavbar';
import SoundToggle from '../components/SoundToggle';
import {
  playPop,
  playWinFanfare,
  speakText,
  stopSpeaking
} from '../utils/soundEffects';
import { awardStars, recordMissionProgress } from '../utils/dailyMissions';
import './Stories.css';

interface StoryPage {
  sceneBg: string;
  heroEmoji: string;
  propEmojis: string[];
  text: string;
}

interface StoryBook {
  id: string;
  title: string;
  mascot: string;
  tag: string;
  coverBg: string;
  moral: string;
  pages: StoryPage[];
}

const STORY_LIBRARY: StoryBook[] = [
  {
    id: 'lion-brave',
    title: 'Singa Pemberani di Pulau Huruf',
    mascot: '🦁',
    tag: 'Keberanian',
    coverBg: '#FFF3E0',
    moral: 'Jangan takut belajar hal baru, sedikit demi sedikit pasti bisa!',
    pages: [
      {
        sceneBg: 'linear-gradient(180deg, #B3E5FC 0%, #FFF9C4 70%, #A5D6A7 100%)',
        heroEmoji: '🦁',
        propEmojis: ['🏝️', '☀️', '☁️'],
        text: 'Suatu pagi yang cerah, Leo si Singa kecil berlayar menuju Pulau Huruf Ajaib.'
      },
      {
        sceneBg: 'linear-gradient(180deg, #FFF9C4 0%, #FFE082 70%, #81C784 100%)',
        heroEmoji: '🦁',
        propEmojis: ['🅰️', '🅱️', '✨'],
        text: 'Di sana, Leo menemukan batu-batu huruf yang bersinar. Awalnya Leo ragu, tapi ia mencoba mengejanya satu per satu.'
      },
      {
        sceneBg: 'linear-gradient(180deg, #E1F5FE 0%, #C8E6C9 75%, #66BB6A 100%)',
        heroEmoji: '🦁',
        propEmojis: ['🐰', '🐼', '📚'],
        text: 'Teman-teman Kelinci dan Panda datang menyemangati! Bersama mereka, membaca jadi sangat seru dan mudah.'
      },
      {
        sceneBg: 'linear-gradient(180deg, #FFE0B2 0%, #FFF9C4 65%, #81C784 100%)',
        heroEmoji: '🦁',
        propEmojis: ['🏆', '⭐', '🎉'],
        text: 'Akhirnya Leo bisa membaca papan nama pulau dengan lancar. Hore! Leo pulang membawa banyak bintang emas!'
      }
    ]
  },
  {
    id: 'panda-cake',
    title: 'Panda & Kue Bintang',
    mascot: '🐼',
    tag: 'Berbagi',
    coverBg: '#E8F5E9',
    moral: 'Berbagi dengan teman membuat hati terasa jauh lebih bahagia!',
    pages: [
      {
        sceneBg: 'linear-gradient(180deg, #E8F5E9 0%, #FFF9C4 70%, #C8E6C9 100%)',
        heroEmoji: '🐼',
        propEmojis: ['🧁', '⭐', '🥣'],
        text: 'Pipo si Panda baru saja memanggang 4 kue bintang yang harum dan manis di dapur.'
      },
      {
        sceneBg: 'linear-gradient(180deg, #FCE4EC 0%, #FFF3E0 75%, #FFCC80 100%)',
        heroEmoji: '🐼',
        propEmojis: ['🐱', '🐰', '🦁'],
        text: 'Tiba-tiba datang Kucing, Kelinci, dan Singa berkunjung. Aroma kue bintang membuat mereka tersenyum ceria.'
      },
      {
        sceneBg: 'linear-gradient(180deg, #E3F2FD 0%, #FFF9C4 75%, #A5D6A7 100%)',
        heroEmoji: '🐼',
        propEmojis: ['1️⃣', '2️⃣', '3️⃣'],
        text: 'Pipo menghitung dengan teliti: satu untuk Kucing, satu untuk Kelinci, satu untuk Singa, dan satu untuk Pipo!'
      },
      {
        sceneBg: 'linear-gradient(180deg, #FFF9C4 0%, #F8BBD0 70%, #81C784 100%)',
        heroEmoji: '🐼',
        propEmojis: ['❤️', '🧁', '✨'],
        text: 'Kue bintang terasa sepuluh kali lebih lezat karena dimakan bersama sahabat. Pipo senang sekali!'
      }
    ]
  },
  {
    id: 'rabbit-garden',
    title: 'Kelinci Kecil Suka Buah',
    mascot: '🐰',
    tag: 'Hidup Sehat',
    coverBg: '#FFF9C4',
    moral: 'Makan buah dan sayur segar membuat tubuh kuat dan penuh energi!',
    pages: [
      {
        sceneBg: 'linear-gradient(180deg, #81D4FA 0%, #E8F5E9 65%, #66BB6A 100%)',
        heroEmoji: '🐰',
        propEmojis: ['🥕', '🍎', '🌳'],
        text: 'Kiki si Kelinci sangat suka membantu menyiram kebun buah dan wortel setiap pagi.'
      },
      {
        sceneBg: 'linear-gradient(180deg, #FFFDE7 0%, #FFECB3 70%, #81C784 100%)',
        heroEmoji: '🐰',
        propEmojis: ['🍎', '🍌', '🍇'],
        text: 'Hari ini kebun panen raya! Ada apel merah renyah, pisang kuning manis, dan anggur ungu segar.'
      },
      {
        sceneBg: 'linear-gradient(180deg, #E0F7FA 0%, #C8E6C9 75%, #66BB6A 100%)',
        heroEmoji: '🐰',
        propEmojis: ['💧', '🫧', '🍎'],
        text: 'Sebelum makan, Kiki tidak lupa mencuci tangan dan mencuci buah hingga bersih berkilau.'
      },
      {
        sceneBg: 'linear-gradient(180deg, #FFF9C4 0%, #B9F6CA 75%, #66BB6A 100%)',
        heroEmoji: '🐰',
        propEmojis: ['💪', '🌟', '🏃'],
        text: 'Nyam nyam! Setelah makan buah sehat, Kiki bisa melompat sangat tinggi dan bermain seharian!'
      }
    ]
  },
  {
    id: 'cat-rainbow',
    title: 'Kucing Penjelajah Pelangi',
    mascot: '🐱',
    tag: 'Rasa Ingin Tahu',
    coverBg: '#E3F2FD',
    moral: 'Dunia penuh warna indah jika kita suka bertanya dan menjelajah!',
    pages: [
      {
        sceneBg: 'linear-gradient(180deg, #90CAF9 0%, #E1F5FE 75%, #A5D6A7 100%)',
        heroEmoji: '🐱',
        propEmojis: ['🌧️', '☀️', '🌈'],
        text: 'Setelah hujan reda, Mimi si Kucing melihat lengkungan pelangi indah muncul di atas langit.'
      },
      {
        sceneBg: 'linear-gradient(180deg, #FFEBEE 0%, #FFF9C4 50%, #E8F5E9 100%)',
        heroEmoji: '🐱',
        propEmojis: ['🔴', '🟡', '🟢'],
        text: 'Mimi menghitung warnanya: ada merah seperti stroberi, kuning seperti matahari, dan hijau seperti daun!'
      },
      {
        sceneBg: 'linear-gradient(180deg, #E3F2FD 0%, #F3E5F5 70%, #CE93D8 100%)',
        heroEmoji: '🐱',
        propEmojis: ['🎨', '🖌️', '✨'],
        text: 'Mimi segera mengambil kuas dan kertas. Ia melukis pelangi ajaib lengkap dengan awan lembut.'
      },
      {
        sceneBg: 'linear-gradient(180deg, #E1F5FE 0%, #FFF9C4 70%, #F8BBD0 100%)',
        heroEmoji: '🐱',
        propEmojis: ['🖼️', '🌈', '⭐'],
        text: 'Lukisan Mimi dipajang di Kastil Bintang. Semua teman bertepuk tangan melihat karya indahnya!'
      }
    ]
  }
];

const READ_STORAGE_KEY = 'Tadika_read_stories';

const Stories: React.FC = () => {
  const router = useIonRouter();
  const currentUserId = localStorage.getItem('Tadika_currentUser');

  const [stars, setStars] = useState<number>(() => {
    try {
      const cached = localStorage.getItem('Tadika_users');
      if (cached) {
        const found = JSON.parse(cached).find((u: { id: string }) => u.id === currentUserId);
        if (found) return found.stars || 0;
      }
    } catch {
      // ignore
    }
    return 0;
  });

  const [readIds, setReadIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(READ_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [activeBook, setActiveBook] = useState<StoryBook | null>(null);
  const [pageIdx, setPageIdx] = useState<number>(0);
  const [isReadingAloud, setIsReadingAloud] = useState<boolean>(false);
  const [finishedBanner, setFinishedBanner] = useState<boolean>(false);

  useEffect(() => {
    if (!currentUserId) return;
    const userRef = ref(db, 'students/' + currentUserId);
    const unsub = onValue(userRef, (snap) => {
      if (snap.exists()) {
        setStars(snap.val().stars || 0);
      }
    });
    return () => {
      unsub();
      stopSpeaking();
    };
  }, [currentUserId]);

  const openBook = (book: StoryBook) => {
    stopSpeaking();
    playPop();
    setActiveBook(book);
    setPageIdx(0);
    setIsReadingAloud(false);
    setFinishedBanner(false);
  };

  const closeBook = () => {
    stopSpeaking();
    playPop();
    setActiveBook(null);
    setIsReadingAloud(false);
    setFinishedBanner(false);
  };

  const handleReadAloud = async () => {
    if (!activeBook) return;
    if (isReadingAloud) {
      stopSpeaking();
      setIsReadingAloud(false);
      return;
    }

    const currentPage = activeBook.pages[pageIdx];
    setIsReadingAloud(true);
    await speakText(currentPage.text, 'id-ID', 0.84);
    setIsReadingAloud(false);
  };

  const handleTurnPage = (dir: -1 | 1) => {
    if (!activeBook) return;
    stopSpeaking();
    setIsReadingAloud(false);
    playPop();
    const next = pageIdx + dir;
    if (next >= 0 && next < activeBook.pages.length) {
      setPageIdx(next);
    }
  };

  const handleFinishStory = async () => {
    if (!activeBook) return;
    stopSpeaking();
    setIsReadingAloud(false);
    setFinishedBanner(true);

    const updatedRead = readIds.includes(activeBook.id)
      ? readIds
      : [...readIds, activeBook.id];
    setReadIds(updatedRead);
    try {
      localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(updatedRead));
    } catch {
      // ignore
    }

    playWinFanfare();
    speakText(`Hebat! Kamu selesai membaca cerita ${activeBook.title}!`);
    recordMissionProgress(currentUserId, 'explore', 1);
    const updatedStars = await awardStars(currentUserId, stars, 5);
    setStars(updatedStars);
  };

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
                onClick={() => {
                  if (activeBook) {
                    closeBook();
                  } else {
                    stopSpeaking();
                    playPop();
                    router.push('/home', 'root', 'replace');
                  }
                }}
                aria-label="Kembali"
              >
                <IonIcon icon={arrowBackOutline} />
              </motion.button>
              <div className="brand-info-v2">
                <h1 className="stories-header-title">
                  {activeBook ? activeBook.title : 'Pulau Dongeng'}
                </h1>
                <div className="stars-pill-v2">
                  <IonIcon icon={star} />
                  <span>{stars} Bintang</span>
                </div>
              </div>
            </div>
            <div className="header-right">
              <SoundToggle showBgm={false} />
            </div>
          </div>
        </IonToolbar>
      </IonHeader>

      <IonContent className="stories-content">
        <div className="stories-page-wrapper">
          {!activeBook ? (
            <>
              <div className="stories-intro-card">
                <div className="stories-intro-icon">📖</div>
                <div>
                  <h2>Pilih Buku Dongengmu!</h2>
                  <p>Dengarkan cerita seru bersama sahabat hewan Tadika dan dapatkan +5 ⭐</p>
                </div>
              </div>

              <div className="stories-shelf-grid">
                {STORY_LIBRARY.map((book) => {
                  const isRead = readIds.includes(book.id);
                  return (
                    <motion.button
                      key={book.id}
                      type="button"
                      className="story-book-card"
                      style={{ backgroundColor: book.coverBg }}
                      whileHover={{ y: -5 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => openBook(book)}
                    >
                      <div className="story-book-top">
                        <span className="story-tag-pill">{book.tag}</span>
                        {isRead && (
                          <span className="story-read-badge">
                            <IonIcon icon={checkmarkCircle} /> Dibaca
                          </span>
                        )}
                      </div>
                      <div className="story-cover-emoji">{book.mascot}</div>
                      <h3 className="story-book-title">{book.title}</h3>
                      <div className="story-book-foot">
                        <span className="story-pages-count">
                          <IonIcon icon={bookOutline} /> {book.pages.length} Halaman
                        </span>
                        <span className="story-open-cta">Baca ➔</span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="story-reader-wrap">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activeBook.id}-${pageIdx}`}
                  className="story-page-card"
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.25 }}
                >
                  {/* Animated Illustrated Stage */}
                  <div
                    className="story-stage"
                    style={{ background: activeBook.pages[pageIdx].sceneBg }}
                  >
                    <div className="story-props-row">
                      {activeBook.pages[pageIdx].propEmojis.map((prop, i) => (
                        <motion.span
                          key={i}
                          className="story-prop-emoji"
                          animate={{ y: [0, -8, 0] }}
                          transition={{
                            duration: 2.4 + i * 0.4,
                            repeat: Infinity,
                            ease: 'easeInOut'
                          }}
                        >
                          {prop}
                        </motion.span>
                      ))}
                    </div>
                    <motion.div
                      className="story-hero-emoji"
                      animate={{ scale: [1, 1.08, 1] }}
                      transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      {activeBook.pages[pageIdx].heroEmoji}
                    </motion.div>
                    <span className="story-page-badge">
                      Halaman {pageIdx + 1} / {activeBook.pages.length}
                    </span>
                  </div>

                  {/* Story Text & Narration */}
                  <div className="story-text-box">
                    <p className="story-paragraph">{activeBook.pages[pageIdx].text}</p>

                    {pageIdx === activeBook.pages.length - 1 && (
                      <div className="story-moral-pill">
                        💡 <strong>Pesan Baik:</strong> {activeBook.moral}
                      </div>
                    )}

                    <motion.button
                      type="button"
                      className={`read-aloud-btn ${isReadingAloud ? 'is-speaking' : ''}`}
                      whileTap={{ scale: 0.94 }}
                      onClick={handleReadAloud}
                    >
                      <IonIcon icon={isReadingAloud ? stopCircleOutline : volumeHighOutline} />
                      <span>{isReadingAloud ? 'Berhenti Membaca' : '🔊 Bacakan Cerita'}</span>
                    </motion.button>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Page Dots */}
              <div className="story-dots-row">
                {activeBook.pages.map((_, idx) => (
                  <span
                    key={idx}
                    className={`story-dot ${idx === pageIdx ? 'active' : ''}`}
                  />
                ))}
              </div>

              {/* Navigation Controls */}
              <div className="story-nav-controls">
                <motion.button
                  type="button"
                  className="story-nav-btn prev"
                  whileTap={{ scale: 0.92 }}
                  disabled={pageIdx === 0}
                  onClick={() => handleTurnPage(-1)}
                >
                  <IonIcon icon={chevronBackOutline} /> Sebelumnya
                </motion.button>

                {pageIdx < activeBook.pages.length - 1 ? (
                  <motion.button
                    type="button"
                    className="story-nav-btn next"
                    whileTap={{ scale: 0.92 }}
                    onClick={() => handleTurnPage(1)}
                  >
                    Selanjutnya <IonIcon icon={chevronForwardOutline} />
                  </motion.button>
                ) : (
                  <motion.button
                    type="button"
                    className="story-nav-btn finish"
                    whileTap={{ scale: 0.92 }}
                    onClick={handleFinishStory}
                    disabled={finishedBanner}
                  >
                    🎉 Selesai (+5 ⭐)
                  </motion.button>
                )}
              </div>

              <AnimatePresence>
                {finishedBanner && (
                  <motion.div
                    className="story-win-banner"
                    initial={{ scale: 0.85, opacity: 0, y: 12 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                  >
                    <span className="story-win-emoji">🌟📚</span>
                    <div className="story-win-text">
                      <h3>Hore! Cerita Selesai!</h3>
                      <p>Kamu hebat sudah rajin membaca! (+5 Bintang ⭐)</p>
                    </div>
                    <motion.button
                      type="button"
                      className="story-back-shelf-btn"
                      whileTap={{ scale: 0.92 }}
                      onClick={closeBook}
                    >
                      Pilih Cerita Lain
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </IonContent>

      <KidNavbar activeTab="home" />
    </IonPage>
  );
};

export default Stories;
