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
  star,
  sparklesOutline,
  languageOutline,
  checkmarkCircle,
  refreshOutline
} from 'ionicons/icons';
import { motion, AnimatePresence } from 'framer-motion';
import { ref, onValue } from 'firebase/database';
import { db } from '../firebase';
import KidNavbar from '../components/KidNavbar';
import SoundToggle from '../components/SoundToggle';
import {
  playPop,
  playBoing,
  playSuccess,
  playWinFanfare,
  speakBilingual,
  speakText
} from '../utils/soundEffects';
import { awardStars, recordMissionProgress } from '../utils/dailyMissions';
import './ColorsShapes.css';

interface ColorItem {
  id: string;
  idName: string;
  enName: string;
  hex: string;
  cardBg: string;
  exampleEmoji: string;
  exampleId: string;
  exampleEn: string;
}

const COLORS_DATA: ColorItem[] = [
  { id: 'red', idName: 'Merah', enName: 'Red', hex: '#EF5350', cardBg: '#FFEBEE', exampleEmoji: '🍎', exampleId: 'Apel', exampleEn: 'Apple' },
  { id: 'blue', idName: 'Biru', enName: 'Blue', hex: '#42A5F5', cardBg: '#E3F2FD', exampleEmoji: '🐳', exampleId: 'Paus', exampleEn: 'Whale' },
  { id: 'yellow', idName: 'Kuning', enName: 'Yellow', hex: '#FFCA28', cardBg: '#FFFDE7', exampleEmoji: '🌻', exampleId: 'Bunga Matahari', exampleEn: 'Sunflower' },
  { id: 'green', idName: 'Hijau', enName: 'Green', hex: '#66BB6A', cardBg: '#E8F5E9', exampleEmoji: '🐸', exampleId: 'Katak', exampleEn: 'Frog' },
  { id: 'orange', idName: 'Oranye', enName: 'Orange', hex: '#FFA726', cardBg: '#FFF3E0', exampleEmoji: '🍊', exampleId: 'Jeruk', exampleEn: 'Orange' },
  { id: 'purple', idName: 'Ungu', enName: 'Purple', hex: '#AB47BC', cardBg: '#F3E5F5', exampleEmoji: '🍇', exampleId: 'Anggur', exampleEn: 'Grapes' },
  { id: 'pink', idName: 'Merah Muda', enName: 'Pink', hex: '#EC407A', cardBg: '#FCE4EC', exampleEmoji: '🌸', exampleId: 'Bunga Sakura', exampleEn: 'Blossom' },
  { id: 'brown', idName: 'Cokelat', enName: 'Brown', hex: '#8D6E63', cardBg: '#EFEBE9', exampleEmoji: '🐻', exampleId: 'Beruang', exampleEn: 'Bear' }
];

interface ShapeItem {
  id: string;
  idName: string;
  enName: string;
  fill: string;
  cardBg: string;
  exampleEmoji: string;
  exampleId: string;
}

const SHAPES_DATA: ShapeItem[] = [
  { id: 'circle', idName: 'Lingkaran', enName: 'Circle', fill: '#FF8A80', cardBg: '#FFEBEE', exampleEmoji: '⚽', exampleId: 'Bola' },
  { id: 'square', idName: 'Persegi', enName: 'Square', fill: '#64B5F6', cardBg: '#E3F2FD', exampleEmoji: '🎁', exampleId: 'Kado' },
  { id: 'triangle', idName: 'Segitiga', enName: 'Triangle', fill: '#FFD54F', cardBg: '#FFFDE7', exampleEmoji: '🍕', exampleId: 'Pizza' },
  { id: 'star', idName: 'Bintang', enName: 'Star', fill: '#69F0AE', cardBg: '#E8F5E9', exampleEmoji: '⭐', exampleId: 'Bintang' },
  { id: 'heart', idName: 'Hati', enName: 'Heart', fill: '#F48FB1', cardBg: '#FCE4EC', exampleEmoji: '❤️', exampleId: 'Hati' },
  { id: 'rect', idName: 'Persegi Panjang', enName: 'Rectangle', fill: '#CE93D8', cardBg: '#F3E5F5', exampleEmoji: '🚌', exampleId: 'Bus' }
];

interface FindQuestion {
  targetColor: ColorItem;
  options: ColorItem[];
}

function generateFindRounds(count = 5): FindQuestion[] {
  const pool = [...COLORS_DATA].sort(() => Math.random() - 0.5).slice(0, count);
  return pool.map((target) => {
    const distractors = COLORS_DATA.filter((c) => c.id !== target.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    const options = [target, ...distractors].sort(() => Math.random() - 0.5);
    return { targetColor: target, options };
  });
}

const ShapeBadgeSvg: React.FC<{ id: string; fill: string }> = ({ id, fill }) => (
  <svg viewBox="0 0 100 100" className="cs-shape-svg" aria-hidden="true">
    {id === 'circle' && <circle cx="50" cy="50" r="36" fill={fill} stroke="#1c1c1c" strokeWidth="4.5" />}
    {id === 'square' && <rect x="16" y="16" width="68" height="68" rx="12" fill={fill} stroke="#1c1c1c" strokeWidth="4.5" />}
    {id === 'triangle' && <polygon points="50,12 88,84 12,84" strokeLinejoin="round" fill={fill} stroke="#1c1c1c" strokeWidth="4.5" />}
    {id === 'star' && (
      <polygon
        points="50,10 62,36 90,39 69,58 75,86 50,72 25,86 31,58 10,39 38,36"
        strokeLinejoin="round"
        fill={fill}
        stroke="#1c1c1c"
        strokeWidth="4.5"
      />
    )}
    {id === 'heart' && (
      <path
        d="M50 84 C20 64 12 46 12 33 C12 20 22 12 34 12 C42 12 47 17 50 23 C53 17 58 12 66 12 C78 12 88 20 88 33 C88 46 80 64 50 84 Z"
        strokeLinejoin="round"
        fill={fill}
        stroke="#1c1c1c"
        strokeWidth="4.5"
      />
    )}
    {id === 'rect' && <rect x="10" y="26" width="80" height="48" rx="12" fill={fill} stroke="#1c1c1c" strokeWidth="4.5" />}
  </svg>
);

const ColorsShapes: React.FC = () => {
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

  const [activeTab, setActiveTab] = useState<'colors' | 'shapes' | 'quiz'>('colors');
  const [bilingual, setBilingual] = useState<boolean>(true);
  const [activeCardId, setActiveCardId] = useState<string | null>(null);

  // Mini-game state
  const [rounds, setRounds] = useState<FindQuestion[]>(() => generateFindRounds(5));
  const [roundIdx, setRoundIdx] = useState<number>(0);
  const [feedbackId, setFeedbackId] = useState<string | null>(null);
  const [isCorrectPick, setIsCorrectPick] = useState<boolean | null>(null);
  const [quizWon, setQuizWon] = useState<boolean>(false);

  useEffect(() => {
    if (!currentUserId) return;
    const userRef = ref(db, 'students/' + currentUserId);
    const unsub = onValue(userRef, (snap) => {
      if (snap.exists()) {
        setStars(snap.val().stars || 0);
      }
    });
    return () => unsub();
  }, [currentUserId]);

  const handleColorTap = (item: ColorItem) => {
    setActiveCardId(item.id);
    playPop();
    recordMissionProgress(currentUserId, 'explore', 1);
    if (bilingual) {
      speakBilingual(`Warna ${item.idName}`, item.enName);
    } else {
      speakText(`Warna ${item.idName}, seperti ${item.exampleId}`);
    }
    window.setTimeout(() => setActiveCardId((c) => (c === item.id ? null : c)), 800);
  };

  const handleShapeTap = (item: ShapeItem) => {
    setActiveCardId(item.id);
    playPop();
    recordMissionProgress(currentUserId, 'explore', 1);
    if (bilingual) {
      speakBilingual(`Bentuk ${item.idName}`, item.enName);
    } else {
      speakText(`Bentuk ${item.idName}, seperti ${item.exampleId}`);
    }
    window.setTimeout(() => setActiveCardId((c) => (c === item.id ? null : c)), 800);
  };

  const resetQuiz = () => {
    playPop();
    setRounds(generateFindRounds(5));
    setRoundIdx(0);
    setFeedbackId(null);
    setIsCorrectPick(null);
    setQuizWon(false);
  };

  const currentRound = rounds[roundIdx];

  const handlePickOption = async (opt: ColorItem) => {
    if (isCorrectPick === true || quizWon) return;

    setFeedbackId(opt.id);
    if (opt.id === currentRound.targetColor.id) {
      setIsCorrectPick(true);
      playSuccess();
      if (bilingual) {
        speakBilingual(`Benar! ${opt.idName}!`, opt.enName);
      } else {
        speakText(`Benar! Ini warna ${opt.idName}!`);
      }

      window.setTimeout(async () => {
        if (roundIdx + 1 >= rounds.length) {
          setQuizWon(true);
          playWinFanfare();
          recordMissionProgress(currentUserId, 'explore', 1);
          const updated = await awardStars(currentUserId, stars, 5);
          setStars(updated);
        } else {
          setRoundIdx((r) => r + 1);
          setFeedbackId(null);
          setIsCorrectPick(null);
        }
      }, 950);
    } else {
      setIsCorrectPick(false);
      playBoing();
      speakText('Yuk coba cari yang lain!');
      window.setTimeout(() => {
        setFeedbackId(null);
        setIsCorrectPick(null);
      }, 650);
    }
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
                  playPop();
                  router.push('/home', 'root', 'replace');
                }}
                aria-label="Kembali ke Beranda"
              >
                <IonIcon icon={arrowBackOutline} />
              </motion.button>
              <div className="brand-info-v2">
                <h1 className="cs-header-title">Pulau Warna & Bentuk</h1>
                <div className="stars-pill-v2">
                  <IonIcon icon={star} />
                  <span>{stars} Bintang</span>
                </div>
              </div>
            </div>

            <div className="header-right cs-header-right">
              <motion.button
                type="button"
                className={`bilingual-toggle-btn ${bilingual ? 'is-bilingual' : ''}`}
                whileTap={{ scale: 0.92 }}
                onClick={() => {
                  playPop();
                  setBilingual((prev) => !prev);
                }}
                aria-label="Ubah Mode Bahasa"
              >
                <IonIcon icon={languageOutline} />
                <span>{bilingual ? 'ID + EN' : 'ID'}</span>
              </motion.button>
              <SoundToggle showBgm={false} />
            </div>
          </div>
        </IonToolbar>
      </IonHeader>

      <IonContent className="cs-content">
        <div className="cs-page-wrapper">
          {/* Tabs */}
          <div className="cs-mode-tabs">
            <button
              type="button"
              className={`cs-tab-btn ${activeTab === 'colors' ? 'active' : ''}`}
              onClick={() => {
                playPop();
                setActiveTab('colors');
              }}
            >
              🌈 Warna
            </button>
            <button
              type="button"
              className={`cs-tab-btn ${activeTab === 'shapes' ? 'active' : ''}`}
              onClick={() => {
                playPop();
                setActiveTab('shapes');
              }}
            >
              🔷 Bentuk
            </button>
            <button
              type="button"
              className={`cs-tab-btn ${activeTab === 'quiz' ? 'active' : ''}`}
              onClick={() => {
                playPop();
                setActiveTab('quiz');
              }}
            >
              🎯 Cari Warna
            </button>
          </div>

          {activeTab === 'colors' && (
            <div className="cs-cards-grid">
              {COLORS_DATA.map((item) => (
                <motion.button
                  key={item.id}
                  type="button"
                  className={`cs-item-card ${activeCardId === item.id ? 'is-active' : ''}`}
                  style={{ backgroundColor: item.cardBg }}
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => handleColorTap(item)}
                >
                  <div className="cs-color-swatch" style={{ backgroundColor: item.hex }}>
                    <span className="cs-swatch-emoji">{item.exampleEmoji}</span>
                  </div>
                  <h2 className="cs-item-title">{item.idName}</h2>
                  {bilingual && <span className="cs-item-en">{item.enName}</span>}
                  <div className="cs-item-foot">
                    <span className="cs-example-pill">
                      {item.exampleId}
                      {bilingual ? ` / ${item.exampleEn}` : ''}
                    </span>
                    <IonIcon icon={volumeHighOutline} className="cs-speaker-icon" />
                  </div>
                </motion.button>
              ))}
            </div>
          )}

          {activeTab === 'shapes' && (
            <div className="cs-cards-grid">
              {SHAPES_DATA.map((item) => (
                <motion.button
                  key={item.id}
                  type="button"
                  className={`cs-item-card ${activeCardId === item.id ? 'is-active' : ''}`}
                  style={{ backgroundColor: item.cardBg }}
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => handleShapeTap(item)}
                >
                  <div className="cs-shape-wrap">
                    <ShapeBadgeSvg id={item.id} fill={item.fill} />
                  </div>
                  <h2 className="cs-item-title">{item.idName}</h2>
                  {bilingual && <span className="cs-item-en">{item.enName}</span>}
                  <div className="cs-item-foot">
                    <span className="cs-example-pill">
                      {item.exampleEmoji} {item.exampleId}
                    </span>
                    <IonIcon icon={volumeHighOutline} className="cs-speaker-icon" />
                  </div>
                </motion.button>
              ))}
            </div>
          )}

          {activeTab === 'quiz' && (
            <div className="cs-quiz-section">
              {!quizWon && currentRound ? (
                <>
                  <div className="cs-quiz-prompt-card">
                    <div className="cs-quiz-step-row">
                      <span className="cs-round-pill">
                        <IonIcon icon={sparklesOutline} /> Soal {roundIdx + 1} / {rounds.length}
                      </span>
                      <button
                        type="button"
                        className="cs-listen-btn"
                        onClick={() => {
                          if (bilingual) {
                            speakBilingual(
                              `Ayo cari benda berwarna ${currentRound.targetColor.idName}`,
                              `Find ${currentRound.targetColor.enName}`
                            );
                          } else {
                            speakText(`Ayo cari benda berwarna ${currentRound.targetColor.idName}`);
                          }
                        }}
                      >
                        <IonIcon icon={volumeHighOutline} /> Dengar Soal
                      </button>
                    </div>

                    <h2 className="cs-quiz-question">
                      Ayo cari benda berwarna{' '}
                      <span
                        className="cs-highlight-color"
                        style={{ backgroundColor: currentRound.targetColor.cardBg }}
                      >
                        {currentRound.targetColor.idName}
                        {bilingual ? ` (${currentRound.targetColor.enName})` : ''}
                      </span>
                      !
                    </h2>
                  </div>

                  <div className="cs-quiz-options-grid">
                    {currentRound.options.map((opt) => {
                      const picked = feedbackId === opt.id;
                      const correct = picked && isCorrectPick === true;
                      const wrong = picked && isCorrectPick === false;
                      return (
                        <motion.button
                          key={opt.id}
                          type="button"
                          className={`cs-option-card ${correct ? 'opt-correct' : ''} ${wrong ? 'opt-wrong' : ''}`}
                          style={{ backgroundColor: opt.cardBg }}
                          animate={wrong ? { x: [-6, 6, -4, 4, 0] } : {}}
                          whileTap={{ scale: 0.93 }}
                          onClick={() => handlePickOption(opt)}
                        >
                          <div className="cs-opt-dot" style={{ backgroundColor: opt.hex }} />
                          <span className="cs-opt-emoji">{opt.exampleEmoji}</span>
                          <span className="cs-opt-name">{opt.exampleId}</span>
                          {correct && (
                            <span className="cs-opt-check">
                              <IonIcon icon={checkmarkCircle} /> Benar!
                            </span>
                          )}
                        </motion.button>
                      );
                    })}
                  </div>
                </>
              ) : (
                <AnimatePresence>
                  <motion.div
                    className="cs-win-card"
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                  >
                    <div className="cs-win-emoji">🌈🏆</div>
                    <h2>Hebat! Mata Jeli Penjelajah Warna!</h2>
                    <p>Kamu berhasil menjawab semua tantangan warna! (+5 Bintang ⭐)</p>
                    <motion.button
                      type="button"
                      className="cs-replay-btn"
                      whileTap={{ scale: 0.92 }}
                      onClick={resetQuiz}
                    >
                      <IonIcon icon={refreshOutline} /> Main Lagi
                    </motion.button>
                  </motion.div>
                </AnimatePresence>
              )}
            </div>
          )}
        </div>
      </IonContent>

      <KidNavbar activeTab="home" />
    </IonPage>
  );
};

export default ColorsShapes;
