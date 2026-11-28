import React, { useEffect, useState } from 'react';
import {
  IonContent,
  IonPage,
  IonHeader,
  IonToolbar,
  IonIcon,
  useIonRouter
} from '@ionic/react';
import {
  star,
  lockClosedOutline,
  sparklesOutline,
  giftOutline
} from 'ionicons/icons';
import { motion } from 'framer-motion';
import { ref, onValue } from "firebase/database";
import { db } from "../firebase";
import KidNavbar from '../components/KidNavbar';
import './Home.css';

interface UserProfile {
  id: string;
  name: string;
  avatarId: string;
  avatarEmoji: string;
  avatarColor: string;
  stars: number;
}

interface IslandData {
  id: string;
  islandNumber: string;
  title: string;
  badge: string;
  badgeColor: string;
  desc: string;
  bgColor: string;
  borderColor: string;
  iconBg: string;
  iconEmoji: string;
  path: string;
  requiredStars?: number;
  previewEmojis: string[];
}

const islands: IslandData[] = [
  {
    id: 'letters',
    islandNumber: 'PULAU 1',
    title: 'Pulau Huruf A - Z',
    badge: 'BELAJAR HURUF',
    badgeColor: '#F57C00',
    desc: 'Petualangan mengenal huruf & tracing kanvas coret',
    bgColor: '#FFF9C4',
    borderColor: '#1c1c1c',
    iconBg: '#FFE082',
    iconEmoji: '🔤',
    path: '/learning/letters',
    previewEmojis: ['A', 'B', 'C']
  },
  {
    id: 'numbers',
    islandNumber: 'PULAU 2',
    title: 'Taman Angka Ceria',
    badge: 'MATEMATIKA',
    badgeColor: '#1976D2',
    desc: 'Belajar berhitung 1 sampai 20 sambil bermain',
    bgColor: '#E3F2FD',
    borderColor: '#1c1c1c',
    iconBg: '#90CAF9',
    iconEmoji: '🔢',
    path: '/learning/numbers',
    previewEmojis: ['1', '2', '3']
  },
  {
    id: 'fruits',
    islandNumber: 'PULAU 3',
    title: 'Pulau Buah Segar',
    badge: 'PENGETAHUAN',
    badgeColor: '#388E3C',
    desc: 'Cari tahu nama buah-buahan lezat & sehat',
    bgColor: '#E8F5E9',
    borderColor: '#1c1c1c',
    iconBg: '#A5D6A7',
    iconEmoji: '🍎',
    path: '/learning/fruits',
    requiredStars: 50,
    previewEmojis: ['🍎', '🍌', '🍇']
  },
  {
    id: 'animals',
    islandNumber: 'PULAU 4',
    title: 'Hutan Hewan Ceria',
    badge: 'DUNIA SATWA',
    badgeColor: '#E64A19',
    desc: 'Petualangan seru mengenal teman satwa lucu',
    bgColor: '#FFF3E0',
    borderColor: '#1c1c1c',
    iconBg: '#FFCC80',
    iconEmoji: '🦁',
    path: '/learning/animals',
    requiredStars: 100,
    previewEmojis: ['🦁', '🦒', '🐘']
  },
  {
    id: 'coloring',
    islandNumber: 'PULAU 5',
    title: 'Lembah Mewarnai',
    badge: 'KREASI BEBAS ✨',
    badgeColor: '#C2185B',
    desc: 'Kuas warna-warni, krayon lembut & stiker cap seru',
    bgColor: '#FCE4EC',
    borderColor: '#1c1c1c',
    iconBg: '#F8BBD0',
    iconEmoji: '🎨',
    path: '/coloring',
    previewEmojis: ['🎨', '🖍️', '🌸']
  },
  {
    id: 'games',
    islandNumber: 'PULAU 6',
    title: 'Karnaval Kartu Pasangan',
    badge: 'MINI GAME SERU ✨',
    badgeColor: '#7B1FA2',
    desc: 'Balik kartu 3D, cocokkan pasangan & kuis cerdas',
    bgColor: '#F3E5F5',
    borderColor: '#1c1c1c',
    iconBg: '#CE93D8',
    iconEmoji: '🃏',
    path: '/games',
    previewEmojis: ['🃏', '🎪', '⭐']
  },
  {
    id: 'stickers',
    islandNumber: 'PULAU 7',
    title: 'Kastil Bintang & Album',
    badge: 'HADIAH SPESIAL ✨',
    badgeColor: '#00796B',
    desc: 'Buka telur kejutan stiker & hias album pemandangan',
    bgColor: '#E0F2F1',
    borderColor: '#1c1c1c',
    iconBg: '#80CBC4',
    iconEmoji: '🏰',
    path: '/stickers',
    previewEmojis: ['🏰', '🎁', '🏆']
  }
];

const Home: React.FC = () => {
  const router = useIonRouter();
  const currentUserId = localStorage.getItem('Tadika_currentUser');

  const [user, setUser] = useState<UserProfile>(() => {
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
      avatarId: 'singa',
      avatarEmoji: '🦁',
      avatarColor: '#64B5F6',
      stars: 0
    };
  });

  useEffect(() => {
    if (!currentUserId) {
      router.push('/profiles', 'root', 'replace');
      return;
    }

    const userRef = ref(db, "students/" + currentUserId);
    const unsub = onValue(userRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = { id: snapshot.key, ...snapshot.val() } as UserProfile;
        setUser(data);
      }
    });

    return () => unsub();
  }, [currentUserId, router]);

  const handleIslandClick = (island: IslandData) => {
    if (island.requiredStars && user.stars < island.requiredStars) {
      return;
    }
    router.push(island.path, 'forward');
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
                whileTap={{ scale: 0.92 }}
                onClick={() => router.push('/profile')}
              >
                <span className="logo-emoji">{user.avatarEmoji}</span>
              </motion.div>
              <div className="brand-info-v2">
                <h2 className="brand-name-v2">{user.name}</h2>
                <div className="status-pills-row">
                  <div className="stars-pill-v2">
                    <IonIcon icon={star} />
                    <span>{user.stars} Bintang</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="header-right">
              <motion.button
                type="button"
                className="quick-gift-btn"
                whileTap={{ scale: 0.9 }}
                onClick={() => router.push('/stickers')}
                aria-label="Album Stiker"
              >
                <IonIcon icon={giftOutline} />
              </motion.button>
            </div>
          </div>
        </IonToolbar>
      </IonHeader>

      <IonContent className="home-content">
        {/* Floating sky elements */}
        <div className="sky-cloud cloud-1">☁️</div>
        <div className="sky-cloud cloud-2">☁️</div>
        <div className="sky-sparkle sparkle-1">✨</div>
        <div className="sky-sparkle sparkle-2">⭐</div>

        <div className="home-wrapper">
          {/* Welcome Adventure Banner */}
          <motion.div
            className="welcome-card-v2"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="welcome-avatar-wrap" style={{ backgroundColor: user.avatarColor || '#64B5F6' }}>
              <span>{user.avatarEmoji}</span>
            </div>
            <div className="welcome-texts">
              <div className="welcome-greeting-row">
                <h1 className="welcome-greeting">Halo, {user.name}! 👋</h1>
                <span className="welcome-sparkle-pill">⭐ {user.stars} Bintang</span>
              </div>
              <p className="welcome-tagline">Pilih salah satu pulau di bawah untuk mulai petualangan seru!</p>
            </div>
          </motion.div>

          {/* 7 Floating World Islands */}
          <div className="floating-islands-grid">
            {islands.map((island, index) => {
              const isLocked = Boolean(island.requiredStars && user.stars < island.requiredStars);
              const lockPct = island.requiredStars 
                ? Math.min(100, Math.round((user.stars / island.requiredStars) * 100))
                : 100;

              return (
                <motion.div
                  key={island.id}
                  className={`floating-island-card ${isLocked ? 'island-locked' : 'island-unlocked'}`}
                  style={{
                    backgroundColor: island.bgColor,
                    borderColor: island.borderColor
                  }}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.08 }}
                  whileHover={!isLocked ? { scale: 1.025, y: -5 } : {}}
                  whileTap={!isLocked ? { scale: 0.96 } : {}}
                  onClick={() => handleIslandClick(island)}
                >
                  <div className="island-card-header">
                    <div className="island-tags-group">
                      <span className="island-num-badge">{island.islandNumber}</span>
                      <span
                        className="island-badge"
                        style={{ backgroundColor: island.badgeColor }}
                      >
                        {island.badge}
                      </span>
                    </div>

                    {isLocked ? (
                      <div className="island-lock-chip">
                        <IonIcon icon={lockClosedOutline} />
                        <span>Butuh {island.requiredStars} ⭐</span>
                      </div>
                    ) : (
                      <div className="island-mini-sparkle">
                        <IonIcon icon={sparklesOutline} />
                      </div>
                    )}
                  </div>

                  <div className="island-card-body">
                    <div
                      className="island-main-icon"
                      style={{ backgroundColor: island.iconBg }}
                    >
                      <span className="floating-emoji">{island.iconEmoji}</span>
                    </div>

                    <div className="island-text-group">
                      <h2 className="island-title">{island.title}</h2>
                      <p className="island-desc">{island.desc}</p>
                    </div>
                  </div>

                  <div className="island-card-footer">
                    <div className="island-preview-chips">
                      <span className="preview-label">Intip:</span>
                      {island.previewEmojis.map((emoji, i) => (
                        <span key={i} className="preview-chip">{emoji}</span>
                      ))}
                    </div>

                    {isLocked ? (
                      <div className="island-lock-progress-box">
                        <div className="lock-label-row">
                          <span className="lock-text">Terkunci 🔒</span>
                          <span className="lock-score">{user.stars}/{island.requiredStars} ⭐</span>
                        </div>
                        <div className="lock-progress-bar">
                          <div className="lock-progress-fill" style={{ width: `${lockPct}%` }} />
                        </div>
                      </div>
                    ) : (
                      <button type="button" className="island-action-btn">
                        <span>Ayo Main!</span>
                        <span className="action-arrow">➔</span>
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </IonContent>

      <KidNavbar activeTab="home" />
    </IonPage>
  );
};

export default Home;
