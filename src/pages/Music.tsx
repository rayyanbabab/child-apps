import React, { useEffect, useRef, useState } from 'react';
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
  musicalNotesOutline,
  pawOutline,
  playOutline,
  refreshOutline,
  star,
  sparklesOutline
} from 'ionicons/icons';
import { motion, AnimatePresence } from 'framer-motion';
import { ref, onValue } from 'firebase/database';
import { db } from '../firebase';
import KidNavbar from '../components/KidNavbar';
import SoundToggle from '../components/SoundToggle';
import {
  playPianoNote,
  playAnimalTone,
  playPop,
  playBoing,
  playWinFanfare,
  speakText
} from '../utils/soundEffects';
import { awardStars, recordMissionProgress } from '../utils/dailyMissions';
import './Music.css';

interface PianoKey {
  id: number;
  label: string;
  noteName: string;
  freq: number;
  color: string;
  heightPct: number;
}

const PIANO_KEYS: PianoKey[] = [
  { id: 0, label: 'Do', noteName: 'C5', freq: 523.25, color: '#FF8A80', heightPct: 100 },
  { id: 1, label: 'Re', noteName: 'D5', freq: 587.33, color: '#FFD180', heightPct: 95 },
  { id: 2, label: 'Mi', noteName: 'E5', freq: 659.25, color: '#FFFF8D', heightPct: 90 },
  { id: 3, label: 'Fa', noteName: 'F5', freq: 698.46, color: '#B9F6CA', heightPct: 86 },
  { id: 4, label: 'Sol', noteName: 'G5', freq: 783.99, color: '#80D8FF', heightPct: 82 },
  { id: 5, label: 'La', noteName: 'A5', freq: 880.0, color: '#B388FF', heightPct: 78 },
  { id: 6, label: 'Si', noteName: 'B5', freq: 987.77, color: '#FF80AB', heightPct: 74 },
  { id: 7, label: "Do'", noteName: 'C6', freq: 1046.5, color: '#FF9E80', heightPct: 70 }
];

interface GuidedSong {
  id: string;
  title: string;
  emoji: string;
  notes: number[]; // index into PIANO_KEYS
  color: string;
}

const GUIDED_SONGS: GuidedSong[] = [
  {
    id: 'twinkle',
    title: 'Bintang Kecil',
    emoji: '⭐',
    notes: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0],
    color: '#FFF9C4'
  },
  {
    id: 'cicak',
    title: 'Cicak di Dinding',
    emoji: '🦎',
    notes: [4, 2, 4, 2, 3, 4, 2, 3, 1, 3, 1, 2, 3, 1],
    color: '#E8F5E9'
  },
  {
    id: 'balonku',
    title: 'Balonku Ada Lima',
    emoji: '🎈',
    notes: [2, 3, 4, 7, 4, 2, 4, 1, 2, 3, 1, 4, 2, 0],
    color: '#FCE4EC'
  }
];

interface AnimalSound {
  id: string;
  name: string;
  emoji: string;
  soundText: string;
  speech: string;
  bg: string;
}

const ANIMAL_SOUNDS: AnimalSound[] = [
  { id: 'lion', name: 'Singa', emoji: '🦁', soundText: 'Aummm!', speech: 'Singa! Aummm!', bg: '#FFF3E0' },
  { id: 'cat', name: 'Kucing', emoji: '🐱', soundText: 'Meong~', speech: 'Kucing! Meong meong!', bg: '#E3F2FD' },
  { id: 'cow', name: 'Sapi', emoji: '🐮', soundText: 'Moooo!', speech: 'Sapi! Moooo!', bg: '#F3E5F5' },
  { id: 'duck', name: 'Bebek', emoji: '🦆', soundText: 'Kwek Kwek!', speech: 'Bebek! Kwek kwek kwek!', bg: '#FFF9C4' },
  { id: 'frog', name: 'Katak', emoji: '🐸', soundText: 'Krok Krok!', speech: 'Katak! Krok krok!', bg: '#E8F5E9' },
  { id: 'dog', name: 'Anjing', emoji: '🐶', soundText: 'Guk Guk!', speech: 'Anjing! Guk guk!', bg: '#FCE4EC' }
];

const Music: React.FC = () => {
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

  const [activeTab, setActiveTab] = useState<'piano' | 'animals'>('piano');
  const [selectedSong, setSelectedSong] = useState<GuidedSong | null>(GUIDED_SONGS[0]);
  const [songStep, setSongStep] = useState<number>(0);
  const [activeKeyId, setActiveKeyId] = useState<number | null>(null);
  const [floatingNote, setFloatingNote] = useState<string>('');
  const [songCompleted, setSongCompleted] = useState<boolean>(false);
  const [isDemoPlaying, setIsDemoPlaying] = useState<boolean>(false);
  const [activeAnimalId, setActiveAnimalId] = useState<string | null>(null);
  const demoTimersRef = useRef<number[]>([]);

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
      demoTimersRef.current.forEach((t) => clearTimeout(t));
    };
  }, [currentUserId]);

  const clearDemoTimers = () => {
    demoTimersRef.current.forEach((t) => clearTimeout(t));
    demoTimersRef.current = [];
    setIsDemoPlaying(false);
  };

  const selectSong = (song: GuidedSong | null) => {
    clearDemoTimers();
    playPop();
    setSelectedSong(song);
    setSongStep(0);
    setSongCompleted(false);
  };

  const handlePlayDemo = () => {
    if (!selectedSong || isDemoPlaying) return;
    clearDemoTimers();
    setIsDemoPlaying(true);

    selectedSong.notes.forEach((keyIdx, idx) => {
      const timer = window.setTimeout(() => {
        const key = PIANO_KEYS[keyIdx];
        playPianoNote(key.freq, 0.45);
        setActiveKeyId(keyIdx);
        setFloatingNote(`🎵 ${key.label}`);
        window.setTimeout(() => setActiveKeyId(null), 260);
        if (idx === selectedSong.notes.length - 1) {
          setIsDemoPlaying(false);
        }
      }, idx * 420);
      demoTimersRef.current.push(timer);
    });
  };

  const handleKeyPress = async (key: PianoKey) => {
    if (isDemoPlaying) return;

    playPianoNote(key.freq, 0.55);
    setActiveKeyId(key.id);
    setFloatingNote(`🎶 ${key.label}!`);
    window.setTimeout(() => setActiveKeyId((curr) => (curr === key.id ? null : curr)), 220);

    // Free play mode counts toward creative mission after playing notes
    if (!selectedSong) {
      recordMissionProgress(currentUserId, 'creative', 1);
      return;
    }

    if (songCompleted) return;

    const expectedKey = selectedSong.notes[songStep];
    if (key.id === expectedKey) {
      const nextStep = songStep + 1;
      setSongStep(nextStep);

      if (nextStep >= selectedSong.notes.length) {
        setSongCompleted(true);
        recordMissionProgress(currentUserId, 'creative', 1);
        window.setTimeout(async () => {
          playWinFanfare();
          speakText(`Hore! Lagu ${selectedSong.title} selesai! Kamu hebat!`);
          const updated = await awardStars(currentUserId, stars, 5);
          setStars(updated);
        }, 300);
      }
    } else {
      playBoing();
    }
  };

  const handleAnimalTap = (animal: AnimalSound) => {
    setActiveAnimalId(animal.id);
    playAnimalTone(animal.id);
    speakText(animal.speech);
    recordMissionProgress(currentUserId, 'creative', 1);
    window.setTimeout(() => {
      setActiveAnimalId((curr) => (curr === animal.id ? null : curr));
    }, 900);
  };

  const expectedKeyIndex =
    selectedSong && !songCompleted ? selectedSong.notes[songStep] : null;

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
                  clearDemoTimers();
                  playPop();
                  router.push('/home', 'root', 'replace');
                }}
                aria-label="Kembali ke Beranda"
              >
                <IonIcon icon={arrowBackOutline} />
              </motion.button>
              <div className="brand-info-v2">
                <h1 className="music-header-title">Pulau Musik Ceria</h1>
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

      <IonContent className="music-content">
        <div className="music-page-wrapper">
          {/* Mode Switcher */}
          <div className="music-mode-tabs">
            <button
              type="button"
              className={`music-tab-btn ${activeTab === 'piano' ? 'active' : ''}`}
              onClick={() => {
                playPop();
                setActiveTab('piano');
              }}
            >
              <IonIcon icon={musicalNotesOutline} />
              <span>🎹 Piano & Lagu</span>
            </button>
            <button
              type="button"
              className={`music-tab-btn ${activeTab === 'animals' ? 'active' : ''}`}
              onClick={() => {
                clearDemoTimers();
                playPop();
                setActiveTab('animals');
              }}
            >
              <IonIcon icon={pawOutline} />
              <span>🐾 Suara Hewan</span>
            </button>
          </div>

          {activeTab === 'piano' ? (
            <div className="piano-section">
              {/* Song Picker */}
              <div className="song-picker-card">
                <div className="song-picker-top">
                  <span className="song-picker-title">✨ Pilih Mode Bermain:</span>
                  {selectedSong && (
                    <div className="song-demo-actions">
                      <motion.button
                        type="button"
                        className="demo-play-btn"
                        whileTap={{ scale: 0.92 }}
                        onClick={handlePlayDemo}
                        disabled={isDemoPlaying}
                      >
                        <IonIcon icon={playOutline} />
                        <span>{isDemoPlaying ? 'Memutar...' : 'Dengar Contoh'}</span>
                      </motion.button>
                      <motion.button
                        type="button"
                        className="demo-reset-btn"
                        whileTap={{ scale: 0.92 }}
                        onClick={() => selectSong(selectedSong)}
                        aria-label="Ulangi Lagu"
                      >
                        <IonIcon icon={refreshOutline} />
                      </motion.button>
                    </div>
                  )}
                </div>

                <div className="song-chips-row">
                  <button
                    type="button"
                    className={`song-chip ${selectedSong === null ? 'active' : ''}`}
                    onClick={() => selectSong(null)}
                  >
                    🎹 Bebas Main
                  </button>
                  {GUIDED_SONGS.map((song) => (
                    <button
                      key={song.id}
                      type="button"
                      className={`song-chip ${selectedSong?.id === song.id ? 'active' : ''}`}
                      style={selectedSong?.id === song.id ? { backgroundColor: song.color } : undefined}
                      onClick={() => selectSong(song)}
                    >
                      {song.emoji} {song.title}
                    </button>
                  ))}
                </div>

                {/* Guided Song Progress */}
                {selectedSong && (
                  <div className="song-guide-bar">
                    <div className="song-guide-info">
                      <span>
                        {songCompleted
                          ? '🎉 Hore! Lagu Selesai! (+5 ⭐)'
                          : `Tekan tuts yang menyala: ${PIANO_KEYS[selectedSong.notes[songStep]].label}`}
                      </span>
                      <span className="song-step-count">
                        {songStep}/{selectedSong.notes.length}
                      </span>
                    </div>
                    <div className="song-progress-track">
                      <div
                        className="song-progress-fill"
                        style={{
                          width: `${Math.round((songStep / selectedSong.notes.length) * 100)}%`
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Floating Note Indicator */}
              <div className="note-stage-banner">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={floatingNote || 'idle'}
                    className="note-bubble"
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.85, opacity: 0 }}
                  >
                    {floatingNote || '🎵 Sentuh tuts warna-warni di bawah!'}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Rainbow Xylophone / Piano Keys */}
              <div className="xylophone-board" role="group" aria-label="Piano Ceria">
                {PIANO_KEYS.map((key) => {
                  const isGuideTarget = expectedKeyIndex === key.id && !isDemoPlaying;
                  const isPressed = activeKeyId === key.id;
                  return (
                    <motion.button
                      key={key.id}
                      type="button"
                      className={`xylo-key ${isGuideTarget ? 'guide-glow' : ''} ${isPressed ? 'is-pressed' : ''}`}
                      style={{
                        backgroundColor: key.color,
                        minHeight: `${Math.round(160 + key.heightPct * 0.7)}px`
                      }}
                      whileTap={{ scale: 0.94, y: 5 }}
                      onClick={() => handleKeyPress(key)}
                      aria-label={`Nada ${key.label}`}
                    >
                      {isGuideTarget && (
                        <span className="guide-star-indicator">
                          <IonIcon icon={sparklesOutline} />
                        </span>
                      )}
                      <span className="xylo-screw top-screw" />
                      <div className="xylo-label-wrap">
                        <span className="xylo-solfege">{key.label}</span>
                        <span className="xylo-note">{key.noteName}</span>
                      </div>
                      <span className="xylo-screw bottom-screw" />
                    </motion.button>
                  );
                })}
              </div>

              {/* Victory Celebration Card */}
              <AnimatePresence>
                {songCompleted && selectedSong && (
                  <motion.div
                    className="music-win-banner"
                    initial={{ scale: 0.85, opacity: 0, y: 15 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                  >
                    <div className="music-win-emoji">🏆🎶</div>
                    <div className="music-win-texts">
                      <h3>Musisi Cilik Hebat!</h3>
                      <p>Kamu berhasil memainkan lagu {selectedSong.title} (+5 Bintang ⭐)</p>
                    </div>
                    <motion.button
                      type="button"
                      className="music-replay-btn"
                      whileTap={{ scale: 0.92 }}
                      onClick={() => selectSong(selectedSong)}
                    >
                      Main Lagi
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="animal-soundboard-section">
              <div className="animal-intro-card">
                <h2>🐾 Pencet Hewan & Dengar Suaranya!</h2>
                <p>Ayo tebak dan tirukan suara sahabat hewan lucu di bawah ini:</p>
              </div>

              <div className="animal-pads-grid">
                {ANIMAL_SOUNDS.map((animal) => {
                  const isTalking = activeAnimalId === animal.id;
                  return (
                    <motion.button
                      key={animal.id}
                      type="button"
                      className={`animal-pad-card ${isTalking ? 'is-talking' : ''}`}
                      style={{ backgroundColor: animal.bg }}
                      whileHover={{ y: -4 }}
                      whileTap={{ scale: 0.93 }}
                      onClick={() => handleAnimalTap(animal)}
                    >
                      <AnimatePresence>
                        {isTalking && (
                          <motion.span
                            className="animal-speech-bubble"
                            initial={{ scale: 0, y: 8 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0 }}
                          >
                            {animal.soundText}
                          </motion.span>
                        )}
                      </AnimatePresence>
                      <span className="animal-pad-emoji">{animal.emoji}</span>
                      <span className="animal-pad-name">{animal.name}</span>
                      <span className="animal-pad-cue">🔊 {animal.soundText}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </IonContent>

      <KidNavbar activeTab="games" />
    </IonPage>
  );
};

export default Music;
