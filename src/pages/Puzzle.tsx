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
  extensionPuzzleOutline,
  shapesOutline,
  refreshOutline,
  star,
  eyeOutline,
  checkmarkCircle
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
  speakText
} from '../utils/soundEffects';
import { awardStars, recordMissionProgress } from '../utils/dailyMissions';
import './Puzzle.css';

interface ShapeDef {
  id: string;
  name: string;
  color: string;
}

const SHAPE_LIST: ShapeDef[] = [
  { id: 'circle', name: 'Lingkaran', color: '#FF8A80' },
  { id: 'square', name: 'Persegi', color: '#80D8FF' },
  { id: 'triangle', name: 'Segitiga', color: '#FFD54F' },
  { id: 'star', name: 'Bintang', color: '#B9F6CA' },
  { id: 'heart', name: 'Hati', color: '#FF80AB' },
  { id: 'moon', name: 'Bulan', color: '#CE93D8' }
];

const ShapeSvg: React.FC<{ id: string; fill: string; dashed?: boolean }> = ({
  id,
  fill,
  dashed = false
}) => {
  const strokeProps = dashed
    ? { stroke: '#1c1c1c', strokeWidth: 4, strokeDasharray: '6 5' }
    : { stroke: '#1c1c1c', strokeWidth: 4 };

  return (
    <svg viewBox="0 0 100 100" className="shape-svg" aria-hidden="true">
      {id === 'circle' && <circle cx="50" cy="50" r="38" fill={fill} {...strokeProps} />}
      {id === 'square' && (
        <rect x="16" y="16" width="68" height="68" rx="14" fill={fill} {...strokeProps} />
      )}
      {id === 'triangle' && (
        <polygon points="50,12 88,84 12,84" strokeLinejoin="round" fill={fill} {...strokeProps} />
      )}
      {id === 'star' && (
        <polygon
          points="50,10 62,36 90,39 69,58 75,86 50,72 25,86 31,58 10,39 38,36"
          strokeLinejoin="round"
          fill={fill}
          {...strokeProps}
        />
      )}
      {id === 'heart' && (
        <path
          d="M50 84 C20 64 12 46 12 33 C12 20 22 12 34 12 C42 12 47 17 50 23 C53 17 58 12 66 12 C78 12 88 20 88 33 C88 46 80 64 50 84 Z"
          strokeLinejoin="round"
          fill={fill}
          {...strokeProps}
        />
      )}
      {id === 'moon' && (
        <path
          d="M66 16 A34 34 0 1 0 82 72 A26 26 0 1 1 66 16 Z"
          strokeLinejoin="round"
          fill={fill}
          {...strokeProps}
        />
      )}
    </svg>
  );
};

// Picture Jigsaw SVG artwork (200x200 coordinate space split into 2x2 or 3x2)
interface JigsawScene {
  id: string;
  title: string;
  emoji: string;
  cols: number;
  rows: number;
  bg: string;
}

const JIGSAW_SCENES: JigsawScene[] = [
  { id: 'lion', title: 'Singa Ceria (4 Keping)', emoji: '🦁', cols: 2, rows: 2, bg: '#FFF3E0' },
  { id: 'rocket', title: 'Roket Angkasa (4 Keping)', emoji: '🚀', cols: 2, rows: 2, bg: '#E8EAF6' },
  { id: 'garden', title: 'Taman Pelangi (6 Keping)', emoji: '🌈', cols: 3, rows: 2, bg: '#E0F7FA' }
];

const JigsawArtwork: React.FC<{ sceneId: string }> = ({ sceneId }) => {
  if (sceneId === 'lion') {
    return (
      <>
        <rect x="0" y="0" width="200" height="200" fill="#FFF9C4" />
        <circle cx="35" cy="35" r="22" fill="#FFD54F" stroke="#1c1c1c" strokeWidth="3" />
        <rect x="0" y="150" width="200" height="50" fill="#A5D6A7" />
        {/* Mane */}
        <circle cx="100" cy="104" r="58" fill="#FF8A65" stroke="#1c1c1c" strokeWidth="4" />
        {/* Ears */}
        <circle cx="66" cy="64" r="14" fill="#FFD54F" stroke="#1c1c1c" strokeWidth="4" />
        <circle cx="134" cy="64" r="14" fill="#FFD54F" stroke="#1c1c1c" strokeWidth="4" />
        {/* Face */}
        <circle cx="100" cy="105" r="42" fill="#FFE082" stroke="#1c1c1c" strokeWidth="4" />
        {/* Eyes */}
        <circle cx="84" cy="96" r="6" fill="#1c1c1c" />
        <circle cx="116" cy="96" r="6" fill="#1c1c1c" />
        <circle cx="86" cy="94" r="2" fill="#ffffff" />
        <circle cx="118" cy="94" r="2" fill="#ffffff" />
        {/* Cheeks */}
        <circle cx="72" cy="110" r="7" fill="#FF8A80" opacity="0.65" />
        <circle cx="128" cy="110" r="7" fill="#FF8A80" opacity="0.65" />
        {/* Nose & Smile */}
        <polygon points="100,104 92,114 108,114" fill="#5D4037" stroke="#1c1c1c" strokeWidth="2" />
        <path d="M88 122 Q100 134 112 122" fill="none" stroke="#1c1c1c" strokeWidth="4" strokeLinecap="round" />
      </>
    );
  }

  if (sceneId === 'rocket') {
    return (
      <>
        <rect x="0" y="0" width="200" height="200" fill="#283593" />
        <circle cx="34" cy="36" r="14" fill="#FFD54F" stroke="#1c1c1c" strokeWidth="3" />
        <circle cx="164" cy="44" r="6" fill="#FFF9C4" />
        <circle cx="154" cy="150" r="8" fill="#80DEEA" />
        <circle cx="40" cy="148" r="5" fill="#FF80AB" />
        {/* Flame */}
        <polygon points="84,148 116,148 100,188" fill="#FF7043" stroke="#1c1c1c" strokeWidth="3" />
        <polygon points="91,148 109,148 100,174" fill="#FFD54F" />
        {/* Fins */}
        <polygon points="68,118 44,152 72,148" fill="#FF5252" stroke="#1c1c1c" strokeWidth="4" />
        <polygon points="132,118 156,152 128,148" fill="#FF5252" stroke="#1c1c1c" strokeWidth="4" />
        {/* Rocket Body */}
        <path
          d="M100 22 C126 48 132 88 132 148 L68 148 C68 88 74 48 100 22 Z"
          fill="#FFFFFF"
          stroke="#1c1c1c"
          strokeWidth="4"
        />
        {/* Nose Cone */}
        <path d="M100 22 C114 36 121 50 124 62 L76 62 C79 50 86 36 100 22 Z" fill="#FF5252" stroke="#1c1c1c" strokeWidth="3" />
        {/* Window */}
        <circle cx="100" cy="96" r="18" fill="#81D4FA" stroke="#1c1c1c" strokeWidth="4" />
        <circle cx="94" cy="90" r="5" fill="#FFFFFF" opacity="0.8" />
      </>
    );
  }

  // Rainbow garden (300 x 200 space)
  return (
    <>
      <rect x="0" y="0" width="300" height="200" fill="#B3E5FC" />
      {/* Rainbow arcs */}
      <path d="M35 160 A115 115 0 0 1 265 160" fill="none" stroke="#FF5252" strokeWidth="14" />
      <path d="M49 160 A101 101 0 0 1 251 160" fill="none" stroke="#FFB74D" strokeWidth="14" />
      <path d="M63 160 A87 87 0 0 1 237 160" fill="none" stroke="#FFF176" strokeWidth="14" />
      <path d="M77 160 A73 73 0 0 1 223 160" fill="none" stroke="#81C784" strokeWidth="14" />
      <path d="M91 160 A59 59 0 0 1 209 160" fill="none" stroke="#64B5F6" strokeWidth="14" />
      {/* Sun */}
      <circle cx="48" cy="40" r="20" fill="#FFD54F" stroke="#1c1c1c" strokeWidth="3" />
      {/* Ground */}
      <rect x="0" y="148" width="300" height="52" fill="#81C784" stroke="#1c1c1c" strokeWidth="3" />
      {/* Cute House */}
      <rect x="195" y="106" width="58" height="48" fill="#FFF9C4" stroke="#1c1c1c" strokeWidth="3.5" />
      <polygon points="186,108 224,76 262,108" fill="#FF8A80" stroke="#1c1c1c" strokeWidth="3.5" />
      <rect x="215" y="128" width="18" height="26" fill="#8D6E63" stroke="#1c1c1c" strokeWidth="3" />
      {/* Tree */}
      <rect x="66" y="116" width="16" height="38" fill="#8D6E63" stroke="#1c1c1c" strokeWidth="3" />
      <circle cx="74" cy="100" r="24" fill="#66BB6A" stroke="#1c1c1c" strokeWidth="3.5" />
      {/* Flowers */}
      <circle cx="140" cy="168" r="9" fill="#FF80AB" stroke="#1c1c1c" strokeWidth="2.5" />
      <circle cx="140" cy="168" r="3" fill="#FFD54F" />
      <circle cx="166" cy="174" r="9" fill="#CE93D8" stroke="#1c1c1c" strokeWidth="2.5" />
      <circle cx="166" cy="174" r="3" fill="#FFD54F" />
    </>
  );
};

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const Puzzle: React.FC = () => {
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

  const [mode, setMode] = useState<'shapes' | 'jigsaw'>('shapes');

  // ================= SHAPE MATCH STATE =================
  const [shapeLevelCount, setShapeLevelCount] = useState<number>(4);
  const [activeShapes, setActiveShapes] = useState<ShapeDef[]>([]);
  const [trayShapes, setTrayShapes] = useState<ShapeDef[]>([]);
  const [matchedShapeIds, setMatchedShapeIds] = useState<string[]>([]);
  const [selectedPieceId, setSelectedPieceId] = useState<string | null>(null);
  const [wrongSlotId, setWrongSlotId] = useState<string | null>(null);
  const [shapeWon, setShapeWon] = useState<boolean>(false);

  const initShapeGame = (count: number) => {
    const picked = SHAPE_LIST.slice(0, count);
    setActiveShapes(picked);
    setTrayShapes(shuffleArray(picked));
    setMatchedShapeIds([]);
    setSelectedPieceId(picked[0]?.id || null);
    setWrongSlotId(null);
    setShapeWon(false);
  };

  useEffect(() => {
    initShapeGame(shapeLevelCount);
  }, [shapeLevelCount]);

  // ================= JIGSAW STATE =================
  const [selectedScene, setSelectedScene] = useState<JigsawScene>(JIGSAW_SCENES[0]);
  const [tiles, setTiles] = useState<number[]>([]);
  const [selectedTilePos, setSelectedTilePos] = useState<number | null>(null);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [jigsawWon, setJigsawWon] = useState<boolean>(false);

  const initJigsaw = (scene: JigsawScene) => {
    const total = scene.cols * scene.rows;
    const ordered = Array.from({ length: total }, (_, i) => i);
    let shuffled = shuffleArray(ordered);
    // Guarantee at least one swap so it isn't already solved
    if (shuffled.every((val, idx) => val === idx) && total >= 2) {
      [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
    }
    setTiles(shuffled);
    setSelectedTilePos(null);
    setJigsawWon(false);
  };

  useEffect(() => {
    initJigsaw(selectedScene);
  }, [selectedScene]);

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

  const handleRewardWin = async (spokenText: string) => {
    playWinFanfare();
    speakText(spokenText);
    recordMissionProgress(currentUserId, 'play', 1);
    const updated = await awardStars(currentUserId, stars, 5);
    setStars(updated);
  };

  // Shape Matching logic
  const handleSelectShapePiece = (shape: ShapeDef) => {
    if (matchedShapeIds.includes(shape.id)) return;
    playPop();
    setSelectedPieceId(shape.id);
    speakText(shape.name);
  };

  const handleDropOnSlot = (slotShape: ShapeDef) => {
    if (matchedShapeIds.includes(slotShape.id)) return;
    if (!selectedPieceId) return;

    if (selectedPieceId === slotShape.id) {
      playSuccess();
      const nextMatched = [...matchedShapeIds, slotShape.id];
      setMatchedShapeIds(nextMatched);

      // Auto-select next remaining piece for kid convenience
      const remaining = trayShapes.find((s) => !nextMatched.includes(s.id));
      setSelectedPieceId(remaining ? remaining.id : null);

      if (nextMatched.length === activeShapes.length) {
        setShapeWon(true);
        handleRewardWin('Hore! Semua bentuk berhasil dicocokkan! Hebat!');
      }
    } else {
      playBoing();
      setWrongSlotId(slotShape.id);
      window.setTimeout(() => setWrongSlotId(null), 500);
    }
  };

  // Jigsaw Tile Swap logic
  const handleTileTap = (posIndex: number) => {
    if (jigsawWon) return;
    playPop();

    if (selectedTilePos === null) {
      setSelectedTilePos(posIndex);
      return;
    }

    if (selectedTilePos === posIndex) {
      setSelectedTilePos(null);
      return;
    }

    const updated = [...tiles];
    [updated[selectedTilePos], updated[posIndex]] = [updated[posIndex], updated[selectedTilePos]];
    setTiles(updated);
    setSelectedTilePos(null);

    const solved = updated.every((val, idx) => val === idx);
    if (solved) {
      setJigsawWon(true);
      handleRewardWin(`Hore! Puzzle ${selectedScene.title.split('(')[0]} selesai!`);
    } else if (updated[posIndex] === posIndex || updated[selectedTilePos] === selectedTilePos) {
      playSuccess();
    }
  };

  const svgWidth = selectedScene.cols * 100;
  const svgHeight = selectedScene.rows * 100;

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
                <h1 className="puzzle-header-title">Pulau Puzzle & Bentuk</h1>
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

      <IonContent className="puzzle-content">
        <div className="puzzle-page-wrapper">
          {/* Mode Tabs */}
          <div className="puzzle-mode-tabs">
            <button
              type="button"
              className={`puzzle-tab-btn ${mode === 'shapes' ? 'active' : ''}`}
              onClick={() => {
                playPop();
                setMode('shapes');
              }}
            >
              <IonIcon icon={shapesOutline} />
              <span>🔷 Cocokkan Bentuk</span>
            </button>
            <button
              type="button"
              className={`puzzle-tab-btn ${mode === 'jigsaw' ? 'active' : ''}`}
              onClick={() => {
                playPop();
                setMode('jigsaw');
              }}
            >
              <IonIcon icon={extensionPuzzleOutline} />
              <span>🧩 Puzzle Gambar</span>
            </button>
          </div>

          {mode === 'shapes' ? (
            <div className="shape-match-section">
              <div className="puzzle-control-card">
                <div className="puzzle-control-top">
                  <span className="puzzle-instruction">
                    Pilih bentuk di bawah, lalu ketuk bayangan yang cocok!
                  </span>
                  <div className="puzzle-level-pills">
                    <button
                      type="button"
                      className={`level-mini-btn ${shapeLevelCount === 4 ? 'active' : ''}`}
                      onClick={() => {
                        playPop();
                        setShapeLevelCount(4);
                      }}
                    >
                      4 Bentuk
                    </button>
                    <button
                      type="button"
                      className={`level-mini-btn ${shapeLevelCount === 6 ? 'active' : ''}`}
                      onClick={() => {
                        playPop();
                        setShapeLevelCount(6);
                      }}
                    >
                      6 Bentuk
                    </button>
                  </div>
                </div>
              </div>

              {/* Silhouette Slots Board */}
              <div className={`silhouette-board cols-${shapeLevelCount === 4 ? 2 : 3}`}>
                {activeShapes.map((shape) => {
                  const isMatched = matchedShapeIds.includes(shape.id);
                  const isWrong = wrongSlotId === shape.id;
                  return (
                    <motion.button
                      key={shape.id}
                      type="button"
                      className={`silhouette-slot ${isMatched ? 'is-matched' : ''} ${isWrong ? 'is-wrong' : ''}`}
                      animate={isWrong ? { x: [-6, 6, -5, 5, 0] } : {}}
                      transition={{ duration: 0.35 }}
                      whileTap={!isMatched ? { scale: 0.95 } : {}}
                      onClick={() => handleDropOnSlot(shape)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        const dragged = e.dataTransfer.getData('text/plain');
                        if (dragged) {
                          if (dragged === shape.id) {
                            setSelectedPieceId(dragged);
                            // match immediately
                            playSuccess();
                            const nextMatched = matchedShapeIds.includes(shape.id)
                              ? matchedShapeIds
                              : [...matchedShapeIds, shape.id];
                            setMatchedShapeIds(nextMatched);
                            const remaining = trayShapes.find((s) => !nextMatched.includes(s.id));
                            setSelectedPieceId(remaining ? remaining.id : null);
                            if (nextMatched.length === activeShapes.length) {
                              setShapeWon(true);
                              handleRewardWin('Hore! Semua bentuk berhasil dicocokkan! Hebat!');
                            }
                          } else {
                            playBoing();
                            setWrongSlotId(shape.id);
                            window.setTimeout(() => setWrongSlotId(null), 500);
                          }
                        }
                      }}
                      aria-label={`Slot ${shape.name}`}
                    >
                      <ShapeSvg
                        id={shape.id}
                        fill={isMatched ? shape.color : 'rgba(28, 28, 28, 0.08)'}
                        dashed={!isMatched}
                      />
                      <span className="slot-name">
                        {isMatched ? (
                          <>
                            <IonIcon icon={checkmarkCircle} className="slot-check-icon" /> {shape.name}
                          </>
                        ) : (
                          '?'
                        )}
                      </span>
                    </motion.button>
                  );
                })}
              </div>

              {/* Shape Pieces Tray */}
              <div className="pieces-tray-card">
                <div className="pieces-tray-header">
                  <span>✨ Potongan Bentuk (Ketuk atau Seret):</span>
                  <button
                    type="button"
                    className="puzzle-reset-mini"
                    onClick={() => {
                      playPop();
                      initShapeGame(shapeLevelCount);
                    }}
                  >
                    <IonIcon icon={refreshOutline} /> Acak
                  </button>
                </div>
                <div className="pieces-tray-grid">
                  {trayShapes.map((shape) => {
                    const isUsed = matchedShapeIds.includes(shape.id);
                    const isSelected = selectedPieceId === shape.id && !isUsed;
                    return (
                      <motion.button
                        key={shape.id}
                        type="button"
                        draggable={!isUsed}
                        onDragStart={(e: any) => {
                          setSelectedPieceId(shape.id);
                          e.dataTransfer?.setData('text/plain', shape.id);
                        }}
                        className={`shape-piece-btn ${isSelected ? 'is-selected' : ''} ${isUsed ? 'is-used' : ''}`}
                        whileTap={!isUsed ? { scale: 0.92 } : {}}
                        onClick={() => handleSelectShapePiece(shape)}
                        disabled={isUsed}
                        aria-label={`Bentuk ${shape.name}`}
                      >
                        <ShapeSvg id={shape.id} fill={shape.color} />
                        <span className="piece-label">{shape.name}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <AnimatePresence>
                {shapeWon && (
                  <motion.div
                    className="puzzle-win-card"
                    initial={{ scale: 0.85, opacity: 0, y: 12 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                  >
                    <span className="puzzle-win-emoji">🎉🔷</span>
                    <div className="puzzle-win-info">
                      <h3>Juara Bentuk!</h3>
                      <p>Semua siluet cocok sempurna! Kamu mendapat +5 Bintang ⭐</p>
                    </div>
                    <motion.button
                      type="button"
                      className="puzzle-win-btn"
                      whileTap={{ scale: 0.92 }}
                      onClick={() => initShapeGame(shapeLevelCount)}
                    >
                      Main Lagi
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="jigsaw-section">
              <div className="puzzle-control-card">
                <div className="scene-chips-row">
                  {JIGSAW_SCENES.map((scene) => (
                    <button
                      key={scene.id}
                      type="button"
                      className={`scene-chip ${selectedScene.id === scene.id ? 'active' : ''}`}
                      onClick={() => {
                        playPop();
                        setSelectedScene(scene);
                      }}
                    >
                      {scene.emoji} {scene.title}
                    </button>
                  ))}
                </div>
                <div className="jigsaw-helper-bar">
                  <span className="jigsaw-tip">
                    Ketuk 2 potongan gambar untuk menukar posisinya!
                  </span>
                  <div className="jigsaw-actions">
                    <button
                      type="button"
                      className={`hint-toggle-btn ${showHint ? 'active' : ''}`}
                      onClick={() => {
                        playPop();
                        setShowHint((prev) => !prev);
                      }}
                    >
                      <IonIcon icon={eyeOutline} /> Contoh
                    </button>
                    <button
                      type="button"
                      className="puzzle-reset-mini"
                      onClick={() => {
                        playPop();
                        initJigsaw(selectedScene);
                      }}
                    >
                      <IonIcon icon={refreshOutline} /> Acak
                    </button>
                  </div>
                </div>
              </div>

              <AnimatePresence>
                {showHint && (
                  <motion.div
                    className="jigsaw-hint-preview"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <span>Gambar Lengkap:</span>
                    <svg
                      viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                      className="jigsaw-hint-svg"
                    >
                      <JigsawArtwork sceneId={selectedScene.id} />
                    </svg>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Interactive Jigsaw Grid */}
              <div
                className="jigsaw-board"
                style={{
                  gridTemplateColumns: `repeat(${selectedScene.cols}, 1fr)`,
                  backgroundColor: selectedScene.bg
                }}
              >
                {tiles.map((pieceIndex, posIndex) => {
                  const pieceCol = pieceIndex % selectedScene.cols;
                  const pieceRow = Math.floor(pieceIndex / selectedScene.cols);
                  const isSelected = selectedTilePos === posIndex;
                  const isCorrectSpot = pieceIndex === posIndex;

                  return (
                    <motion.button
                      key={`${selectedScene.id}-pos-${posIndex}`}
                      type="button"
                      layout
                      className={`jigsaw-tile ${isSelected ? 'is-selected' : ''} ${isCorrectSpot ? 'is-correct' : ''}`}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => handleTileTap(posIndex)}
                      aria-label={`Potongan puzzle ${posIndex + 1}`}
                    >
                      <svg
                        viewBox={`${pieceCol * 100} ${pieceRow * 100} 100 100`}
                        className="jigsaw-tile-svg"
                      >
                        <JigsawArtwork sceneId={selectedScene.id} />
                      </svg>
                      <span className="tile-number-badge">{pieceIndex + 1}</span>
                    </motion.button>
                  );
                })}
              </div>

              <AnimatePresence>
                {jigsawWon && (
                  <motion.div
                    className="puzzle-win-card"
                    initial={{ scale: 0.85, opacity: 0, y: 12 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                  >
                    <span className="puzzle-win-emoji">🏆🧩</span>
                    <div className="puzzle-win-info">
                      <h3>Puzzle Selesai!</h3>
                      <p>Gambarnya utuh sempurna! Kamu mendapat +5 Bintang ⭐</p>
                    </div>
                    <motion.button
                      type="button"
                      className="puzzle-win-btn"
                      whileTap={{ scale: 0.92 }}
                      onClick={() => initJigsaw(selectedScene)}
                    >
                      Main Lagi
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </IonContent>

      <KidNavbar activeTab="games" />
    </IonPage>
  );
};

export default Puzzle;
