import React, { useState, useEffect } from 'react';
import {
  IonContent,
  IonPage,
  IonHeader,
  IonToolbar,
  IonIcon,
  useIonRouter
} from '@ionic/react';
import {
  volumeHighOutline,
  bulbOutline,
  star,
  checkmarkCircle,
  closeCircle,
  sparklesOutline,
  refreshOutline,
  gameControllerOutline,
  trophyOutline
} from 'ionicons/icons';
import { ref, onValue, update } from "firebase/database";
import { db } from "../firebase";
import { motion, AnimatePresence } from 'framer-motion';
import KidNavbar from '../components/KidNavbar';
import { playPop, playSuccess, playBoing, playWinFanfare } from '../utils/soundEffects';
import { recordMissionProgress } from '../utils/dailyMissions';
import './Games.css';

// Audio Helper
function speakText(text: string, lang = 'id-ID'): Promise<void> {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) { resolve(); return; }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    utter.rate = 0.85;
    utter.onend = () => resolve();
    utter.onerror = () => resolve();
    window.speechSynthesis.speak(utter);
  });
}

// Memory Match Items
interface MemoryItem {
  id: string;
  emoji: string;
  name: string;
  bg: string;
}

const memoryCatalog: MemoryItem[] = [
  { id: 'apple', emoji: '🍎', name: 'Apel', bg: '#FFEBEE' },
  { id: 'banana', emoji: '🍌', name: 'Pisang', bg: '#FFFDE7' },
  { id: 'lion', emoji: '🦁', name: 'Singa', bg: '#FFF3E0' },
  { id: 'cat', emoji: '🐱', name: 'Kucing', bg: '#E3F2FD' },
  { id: 'car', emoji: '🚗', name: 'Mobil', bg: '#FFEBEE' },
  { id: 'star', emoji: '⭐', name: 'Bintang', bg: '#FFF9C4' },
  { id: 'flower', emoji: '🌸', name: 'Bunga', bg: '#FCE4EC' },
  { id: 'icecream', emoji: '🍦', name: 'Es Krim', bg: '#EDE7F6' }
];

interface CardState {
  uniqueId: string;
  iconId: string;
  emoji: string;
  name: string;
  bg: string;
  isFlipped: boolean;
  isMatched: boolean;
}

// Quiz Questions Catalog
interface GameQuestion {
  id: number;
  question: string;
  options: string[];
  correct: string;
  hint: string;
  audio: string;
}

const letterQuestions: GameQuestion[] = [
  { id: 1, question: 'Mana huruf B?', options: ['A', 'B', 'C', 'D'], correct: 'B', hint: 'Punya dua perut yang gendut di depan!', audio: 'B' },
  { id: 2, question: 'Mana huruf G?', options: ['G', 'F', 'H', 'J'], correct: 'G', hint: 'Seperti kepala kucing yang melingkar!', audio: 'G' },
  { id: 3, question: 'Mana huruf A?', options: ['V', 'M', 'A', 'N'], correct: 'A', hint: 'Seperti atap rumah yang runcing!', audio: 'A' },
  { id: 4, question: 'Mana huruf D?', options: ['B', 'D', 'P', 'Q'], correct: 'D', hint: 'Punya satu perut besar di belakang!', audio: 'D' },
  { id: 5, question: 'Mana huruf M?', options: ['W', 'V', 'M', 'N'], correct: 'M', hint: 'Seperti dua gunung yang berjajar!', audio: 'M' }
];

const numberQuestions: GameQuestion[] = [
  { id: 1, question: 'Mana angka 5?', options: ['3', '5', '2', '8'], correct: '5', hint: 'Punya perut buncit dan pakai topi!', audio: '5' },
  { id: 2, question: 'Mana angka 1?', options: ['1', '4', '7', '0'], correct: '1', hint: 'Tegak lurus seperti tiang lampu!', audio: '1' },
  { id: 3, question: 'Mana angka 3?', options: ['2', '3', '8', '6'], correct: '3', hint: 'Seperti sayap burung yang sedang terbang!', audio: '3' },
  { id: 4, question: 'Mana angka 8?', options: ['0', '9', '8', '6'], correct: '8', hint: 'Seperti kacamata yang ditumpuk!', audio: '8' }
];

const fruitQuestions: GameQuestion[] = [
  { id: 1, question: 'Buah apa yang berwarna merah dan manis?', options: ['🍎 Apel', '🍌 Pisang', '🍇 Anggur', '🍋 Lemon'], correct: '🍎 Apel', hint: 'Huruf depannya A!', audio: 'Apel' },
  { id: 2, question: 'Buah apa yang disukai monyet?', options: ['🍉 Semangka', '🍌 Pisang', '🍓 Stroberi', '🍎 Apel'], correct: '🍌 Pisang', hint: 'Warnanya kuning melengkung!', audio: 'Pisang' }
];

const animalQuestions: GameQuestion[] = [
  { id: 1, question: 'Hewan mana yang mengaum keras di hutan?', options: ['🐱 Kucing', '🦁 Singa', '🐰 Kelinci', '🐼 Panda'], correct: '🦁 Singa', hint: 'Raja hutan berambut tebal!', audio: 'Singa' },
  { id: 2, question: 'Hewan mana yang suka melompat dan makan wortel?', options: ['🐰 Kelinci', '🐶 Anjing', '🐯 Harimau', '🐵 Monyet'], correct: '🐰 Kelinci', hint: 'Punya telinga panjang!', audio: 'Kelinci' }
];

const Games: React.FC = () => {
  const router = useIonRouter();
  const currentUserId = localStorage.getItem('Tadika_currentUser');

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
      stars: 0
    };
  });

  // Main Mode: Memory vs Quiz
  const [mainTab, setMainTab] = useState<'memory' | 'quiz'>('memory');

  // ================= MEMORY MATCH STATE =================
  const [pairCount, setPairCount] = useState<number>(3); // 2, 3, or 4 pairs (4, 6, 8 cards)
  const [cards, setCards] = useState<CardState[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [memoryWon, setMemoryWon] = useState(false);

  // Initialize Memory Game
  const initMemoryGame = (pairs: number) => {
    const chosen = memoryCatalog.slice(0, pairs);
    const deck: CardState[] = [];
    chosen.forEach((item, index) => {
      deck.push({
        uniqueId: `${item.id}-1`,
        iconId: item.id,
        emoji: item.emoji,
        name: item.name,
        bg: item.bg,
        isFlipped: false,
        isMatched: false
      });
      deck.push({
        uniqueId: `${item.id}-2`,
        iconId: item.id,
        emoji: item.emoji,
        name: item.name,
        bg: item.bg,
        isFlipped: false,
        isMatched: false
      });
    });

    // Shuffle
    const shuffled = deck.sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setFlippedIndices([]);
    setIsProcessing(false);
    setMemoryWon(false);
  };

  useEffect(() => {
    initMemoryGame(pairCount);
  }, [pairCount]);

  // Card Flip Handler
  const handleCardClick = (index: number) => {
    if (isProcessing) return;
    const clickedCard = cards[index];
    if (clickedCard.isFlipped || clickedCard.isMatched) return;
    if (flippedIndices.length >= 2) return;

    // Flip this card
    playPop();
    const updatedCards = [...cards];
    updatedCards[index].isFlipped = true;
    setCards(updatedCards);
    speakText(clickedCard.name);

    const newFlipped = [...flippedIndices, index];
    setFlippedIndices(newFlipped);

    if (newFlipped.length === 2) {
      setIsProcessing(true);
      const firstCard = updatedCards[newFlipped[0]];
      const secondCard = updatedCards[newFlipped[1]];

      if (firstCard.iconId === secondCard.iconId) {
        // MATCH!
        playSuccess();
        setTimeout(() => {
          updatedCards[newFlipped[0]].isMatched = true;
          updatedCards[newFlipped[1]].isMatched = true;
          setCards([...updatedCards]);
          setFlippedIndices([]);
          setIsProcessing(false);

          // Check Win Condition
          const allMatched = updatedCards.every((c) => c.isMatched);
          if (allMatched) {
            handleMemoryWin();
          }
        }, 500);
      } else {
        // MISMATCH!
        playBoing();
        setTimeout(() => {
          updatedCards[newFlipped[0]].isFlipped = false;
          updatedCards[newFlipped[1]].isFlipped = false;
          setCards([...updatedCards]);
          setFlippedIndices([]);
          setIsProcessing(false);
        }, 850);
      }
    }
  };

  const handleMemoryWin = async () => {
    setMemoryWon(true);
    playWinFanfare();
    recordMissionProgress(currentUserId, 'play', 1);
    speakText('Hore! Kamu hebat sekali!');

    // Award +5 stars to Firebase
    if (currentUserId) {
      try {
        const newStars = (user.stars || 0) + 5;
        const userRef = ref(db, "students/" + currentUserId);
        await update(userRef, { stars: newStars });
        setUser((prev: any) => ({ ...prev, stars: newStars }));
      } catch (err) {
        console.error("Failed to update stars:", err);
      }
    }
  };

  // ================= QUIZ GAME STATE =================
  const [selectedQuizCategory, setSelectedQuizCategory] = useState<string | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState<boolean | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  useEffect(() => {
    if (!currentUserId) return;
    const userRef = ref(db, "students/" + currentUserId);
    const unsub = onValue(userRef, (snapshot) => {
      if (snapshot.exists()) {
        setUser({ id: snapshot.key, ...snapshot.val() });
      }
    });
    return () => unsub();
  }, [currentUserId]);

  const getActiveQuizQuestions = (): GameQuestion[] => {
    if (selectedQuizCategory === 'letters') return letterQuestions;
    if (selectedQuizCategory === 'numbers') return numberQuestions;
    if (selectedQuizCategory === 'fruits') return fruitQuestions;
    if (selectedQuizCategory === 'animals') return animalQuestions;
    return letterQuestions;
  };

  const activeQuestions = getActiveQuizQuestions();
  const currentQ = activeQuestions[currentQuestionIndex];

  const handleQuizAnswer = (option: string) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(option);
    const correct = option === currentQ.correct;
    setIsAnswerCorrect(correct);

    if (correct) {
      setQuizScore((prev) => prev + 1);
      playSuccess();
      speakText('Benar! Hebat!');
    } else {
      playBoing();
      speakText('Ayo coba lagi!');
    }

    setTimeout(() => {
      if (currentQuestionIndex + 1 < activeQuestions.length) {
        setCurrentQuestionIndex((prev) => prev + 1);
        setSelectedAnswer(null);
        setIsAnswerCorrect(null);
        setShowHint(false);
      } else {
        setQuizFinished(true);
      }
    }, 1200);
  };

  return (
    <IonPage>
      <IonHeader className="ion-no-border app-header-v2">
        <IonToolbar className="app-toolbar-v2">
          <div className="header-container-v2">
            <div className="header-left">
              <motion.div
                className="logo-circle-v2"
                style={{ backgroundColor: user.avatarColor || '#64B5F6' }}
                whileTap={{ scale: 0.95 }}
                onClick={() => router.push('/profile')}
              >
                <span className="logo-emoji">{user.avatarEmoji}</span>
              </motion.div>
              <div className="brand-info-v2">
                <h1 className="brand-name-v2">Karnaval Bermain</h1>
                <div className="status-pills-row">
                  <div className="stars-pill-v2">
                    <IonIcon icon={star} />
                    <span>{user.stars} Bintang</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </IonToolbar>
      </IonHeader>

      <IonContent className="games-content">
        <div className="games-page-wrapper">
          {/* Top Mode Segment Switcher */}
          <div className="games-mode-tabs">
            <button
              type="button"
              className={`mode-tab-btn ${mainTab === 'memory' ? 'active' : ''}`}
              onClick={() => setMainTab('memory')}
            >
              🃏 <span>Kartu Pasangan</span>
            </button>
            <button
              type="button"
              className={`mode-tab-btn ${mainTab === 'quiz' ? 'active' : ''}`}
              onClick={() => {
                setMainTab('quiz');
                setSelectedQuizCategory(null);
                setQuizFinished(false);
              }}
            >
              💡 <span>Kuis Cerdas</span>
            </button>
          </div>

          {/* ================= MODE 1: MEMORY MATCH CARDS ================= */}
          {mainTab === 'memory' && (
            <div className="memory-game-section">
              {/* Difficulty selector */}
              <div className="memory-level-bar">
                <span className="level-label">PILIH JUMLAH KARTU:</span>
                <div className="level-chips-row">
                  {[
                    { label: '🐥 4 Kartu', count: 2 },
                    { label: '🦁 6 Kartu', count: 3 },
                    { label: '🚀 8 Kartu', count: 4 }
                  ].map((lvl) => (
                    <motion.button
                      key={lvl.count}
                      type="button"
                      className={`level-chip-btn ${pairCount === lvl.count ? 'active' : ''}`}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setPairCount(lvl.count)}
                    >
                      {lvl.label}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Cards Grid */}
              <div className={`memory-grid-container grid-${pairCount * 2}`}>
                {cards.map((card, idx) => (
                  <motion.div
                    key={card.uniqueId}
                    className={`memory-card-wrap ${card.isFlipped || card.isMatched ? 'flipped' : ''}`}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => handleCardClick(idx)}
                  >
                    <div className="memory-card-inner">
                      {/* Face Down */}
                      <div className="card-face card-back">
                        <span className="card-mystery-icon">❓</span>
                        <div className="card-back-pattern">⭐</div>
                      </div>

                      {/* Face Up */}
                      <div
                        className="card-face card-front"
                        style={{ backgroundColor: card.bg }}
                      >
                        <span className="card-emoji-visual">{card.emoji}</span>
                        <span className="card-name-label">{card.name}</span>
                        {card.isMatched && <span className="card-match-badge">✓</span>}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Reset Button */}
              <div className="memory-footer-action">
                <motion.button
                  type="button"
                  className="reset-game-btn"
                  whileTap={{ scale: 0.92 }}
                  onClick={() => initMemoryGame(pairCount)}
                >
                  <IonIcon icon={refreshOutline} />
                  <span>Acak Kartu Baru</span>
                </motion.button>
              </div>

              {/* Victory Celebration Modal */}
              <AnimatePresence>
                {memoryWon && (
                  <motion.div
                    className="victory-backdrop"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <motion.div
                      className="victory-box"
                      initial={{ scale: 0.6, y: 40 }}
                      animate={{ scale: 1, y: 0 }}
                      exit={{ scale: 0.6, y: 40 }}
                    >
                      <div className="victory-confetti-emoji">🎉 👑 🎉</div>
                      <h2 className="victory-heading">Hore, Pasangan Cocok!</h2>
                      <p className="victory-subtext">Ingatanmu tajam sekali!</p>

                      <div className="victory-star-reward">
                        ⭐ <span>+5 Bintang Didapat!</span>
                      </div>

                      <motion.button
                        type="button"
                        className="play-again-bubbly-btn"
                        whileTap={{ scale: 0.94 }}
                        onClick={() => initMemoryGame(pairCount)}
                      >
                        <IonIcon icon={gameControllerOutline} />
                        <span>Main Lagi</span>
                      </motion.button>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* ================= MODE 2: QUIZ CERDAS ================= */}
          {mainTab === 'quiz' && (
            <div className="quiz-game-section">
              {!selectedQuizCategory ? (
                /* Category Picker */
                <div className="quiz-category-grid">
                  <h2 className="quiz-choose-title">Pilih Kuis Cerdas:</h2>
                  {[
                    { id: 'letters', title: 'Huruf Seru', desc: 'Tebak huruf A - Z', emoji: '🔤', bg: '#FFF9C4' },
                    { id: 'numbers', title: 'Angka Ceria', desc: 'Tebak angka 1 - 20', emoji: '🔢', bg: '#E3F2FD' },
                    { id: 'fruits', title: 'Tebak Buah', desc: 'Cari buah manis', emoji: '🍎', bg: '#E8F5E9' },
                    { id: 'animals', title: 'Suara Hewan', desc: 'Tebak teman satwa', emoji: '🦁', bg: '#FFF3E0' }
                  ].map((cat) => (
                    <motion.div
                      key={cat.id}
                      className="quiz-cat-card"
                      style={{ backgroundColor: cat.bg }}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        setSelectedQuizCategory(cat.id);
                        setCurrentQuestionIndex(0);
                        setQuizScore(0);
                        setQuizFinished(false);
                      }}
                    >
                      <div className="quiz-cat-emoji">{cat.emoji}</div>
                      <div>
                        <h3 className="quiz-cat-title">{cat.title}</h3>
                        <p className="quiz-cat-desc">{cat.desc}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : !quizFinished ? (
                /* Quiz Question View */
                <div className="quiz-active-view">
                  <div className="quiz-top-info">
                    <span className="quiz-progress-text">
                      Soal {currentQuestionIndex + 1} dari {activeQuestions.length}
                    </span>
                    <motion.button
                      type="button"
                      className="quiz-hint-btn"
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setShowHint(!showHint)}
                    >
                      <IonIcon icon={bulbOutline} />
                      <span>Petunjuk</span>
                    </motion.button>
                  </div>

                  {showHint && (
                    <div className="quiz-hint-box">
                      💡 {currentQ.hint}
                    </div>
                  )}

                  <div className="quiz-question-card">
                    <button
                      type="button"
                      className="quiz-speak-btn"
                      onClick={() => speakText(currentQ.question)}
                    >
                      <IonIcon icon={volumeHighOutline} />
                    </button>
                    <h2 className="quiz-q-text">{currentQ.question}</h2>
                  </div>

                  <div className="quiz-options-grid">
                    {currentQ.options.map((opt) => {
                      const isChosen = selectedAnswer === opt;
                      const isCorrect = isChosen && isAnswerCorrect;
                      const isWrong = isChosen && !isAnswerCorrect;

                      return (
                        <motion.button
                          key={opt}
                          type="button"
                          className={`quiz-option-btn ${isCorrect ? 'correct' : ''} ${isWrong ? 'wrong' : ''}`}
                          whileTap={{ scale: 0.94 }}
                          onClick={() => handleQuizAnswer(opt)}
                          disabled={selectedAnswer !== null}
                        >
                          <span>{opt}</span>
                          {isCorrect && <IonIcon icon={checkmarkCircle} className="opt-check" />}
                          {isWrong && <IonIcon icon={closeCircle} className="opt-cross" />}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                /* Quiz Finished Card */
                <div className="quiz-finished-card">
                  <div className="finish-emoji">🏆</div>
                  <h2 className="finish-title">Kuis Selesai!</h2>
                  <p className="finish-sub">Skor kamu: {quizScore} dari {activeQuestions.length}</p>
                  <motion.button
                    type="button"
                    className="play-again-bubbly-btn"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => setSelectedQuizCategory(null)}
                  >
                    <span>Pilih Kuis Lain</span>
                  </motion.button>
                </div>
              )}
            </div>
          )}
        </div>
      </IonContent>

      <KidNavbar activeTab="games" />
    </IonPage>
  );
};

export default Games;
