import React, { useState, useEffect } from 'react';
import {
  IonContent,
  IonPage,
  IonHeader,
  IonToolbar,
  IonIcon,
  useIonRouter,
  IonModal
} from '@ionic/react';
import {
  star,
  giftOutline,
  trophyOutline,
  colorPaletteOutline,
  personOutline,
  sparklesOutline
} from 'ionicons/icons';
import { ref, onValue, update } from "firebase/database";
import { db } from "../firebase";
import { motion } from 'framer-motion';
import KidNavbar from '../components/KidNavbar';
import './Profile.css';

const Profile: React.FC = () => {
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
      name: 'Si Pintar',
      avatarEmoji: '🦁',
      avatarColor: '#FFF9C4',
      stars: 0,
      spentStars: 0,
      unlockedStickers: ['stk_lion', 'stk_apple']
    };
  });

  const [showAvatarSelector, setShowAvatarSelector] = useState(false);
  const avatars = ['🐱', '🦁', '🐶', '🐰', '🐼', '🐯', '🐨', '🐸', '🐷', '🐵', '🦊', '🦒'];

  const updateAvatar = async (emoji: string) => {
    if (currentUserId) {
      const userRef = ref(db, "students/" + currentUserId);
      await update(userRef, { avatarEmoji: emoji });
      setShowAvatarSelector(false);
    }
  };

  useEffect(() => {
    if (currentUserId) {
      const userRef = ref(db, "students/" + currentUserId);
      const unsub = onValue(userRef, (snapshot) => {
        if (snapshot.exists()) {
          setUser({ id: snapshot.key, ...snapshot.val() });
        }
      });
      return () => unsub();
    }
  }, [currentUserId]);

  const completedQuests = user?.completedQuests || [];
  const letterCount = completedQuests.filter((q: string) => q.startsWith('letters_')).length;
  const numberCount = completedQuests.filter((q: string) => q.startsWith('numbers_')).length;
  const fruitCount = completedQuests.filter((q: string) => q.startsWith('fruits_')).length;
  const animalCount = completedQuests.filter((q: string) => q.startsWith('animals_')).length;

  const level = Math.floor((user?.stars || 0) / 50) + 1;
  const unlockedStickers = user?.unlockedStickers || ['stk_lion', 'stk_apple'];
  const spendableStars = Math.max(0, (user?.stars || 0) - (user?.spentStars || 0));

  const handleLogout = () => {
    localStorage.removeItem('Tadika_currentUser');
    router.push('/profiles', 'root', 'replace');
  };

  return (
    <IonPage>
      <IonHeader className="ion-no-border app-header-v2">
        <IonToolbar className="app-toolbar-v2">
          <div className="header-container-v2">
            <h1 className="brand-name-v2">Profil Penjelajah</h1>
            <div className="status-pills-row">
              <div className="stars-pill-v2">
                <IonIcon icon={star} />
                <span>Level {level}</span>
              </div>
            </div>
          </div>
        </IonToolbar>
      </IonHeader>

      <IonContent className="profile-content">
        <div className="profile-wrapper">
          {/* Main Profile Card */}
          <motion.div
            className="main-profile-card"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <div className="avatar-section">
              <div
                className="avatar-circle"
                style={{ backgroundColor: user?.avatarColor || '#FFF9C4' }}
              >
                <span className="avatar-main-emoji">{user?.avatarEmoji || '🦁'}</span>
              </div>
              <motion.button
                type="button"
                className="edit-avatar-btn"
                whileTap={{ scale: 0.88 }}
                onClick={() => setShowAvatarSelector(true)}
                aria-label="Ubah Avatar"
              >
                <IonIcon icon={colorPaletteOutline} />
              </motion.button>
            </div>

            <h2 className="user-greeting">Halo, {user?.name || 'Si Pintar'}!</h2>
            <p className="user-motivation">
              Penjelajah hebat yang selalu ceria dan rajin belajar! ✨
            </p>

            <div className="stats-pills">
              <div className="stat-pill stars-earned">
                ⭐ {user?.stars || 0} Total Bintang
              </div>
              <div className="stat-pill stars-spendable">
                🎁 {spendableStars} Siap Belanja
              </div>
            </div>
          </motion.div>

          {/* New Feature: Koleksi Stiker Card */}
          <div className="section-group">
            <h3 className="section-title">Koleksi Stiker & Hadiah</h3>
            <motion.div
              className="sticker-profile-card"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => router.push('/stickers')}
            >
              <div className="sticker-card-left">
                <div className="sticker-box-icon">🎁</div>
                <div>
                  <h4 className="sticker-card-title">Koleksi Stiker</h4>
                  <p className="sticker-card-sub">
                    {unlockedStickers.length} Stiker Terkumpul di Album
                  </p>
                </div>
              </div>
              <div className="sticker-card-action">
                Buka Album ➔
              </div>
            </motion.div>
          </div>

          {/* Activity Progress */}
          <div className="section-group">
            <h3 className="section-title">Aktivitas Terakhir</h3>

            <div className="progress-card actionable" onClick={() => router.push('/learning/letters')}>
              <div className="progress-header">
                <span className="label">Huruf Terakhir</span>
                <span className="value-highlight">{user?.lastLetter || 'A'}</span>
              </div>
              <div className="progress-bar-bg">
                <div
                  className="progress-bar-fill yellow"
                  style={{ width: `${Math.min(100, (letterCount / 26) * 100)}%` }}
                />
              </div>
              <p className="progress-hint">{letterCount} dari 26 huruf selesai</p>
            </div>

            <div className="progress-card actionable" onClick={() => router.push('/learning/numbers')}>
              <div className="progress-header">
                <span className="label">Angka Terakhir</span>
                <span className="value-highlight">{user?.lastNumber || '1'}</span>
              </div>
              <div className="progress-bar-bg">
                <div
                  className="progress-bar-fill green"
                  style={{ width: `${Math.min(100, (numberCount / 20) * 100)}%` }}
                />
              </div>
              <p className="progress-hint">{numberCount} dari 20 angka selesai</p>
            </div>
          </div>

          {/* Switch Profile / Logout */}
          <div className="logout-section">
            <motion.button
              type="button"
              className="full-logout-btn"
              whileTap={{ scale: 0.94 }}
              onClick={handleLogout}
            >
              <IonIcon icon={personOutline} style={{ marginRight: '8px' }} />
              Ganti Teman Pintar
            </motion.button>
            <p className="logout-hint">Sampai jumpa lagi, {user?.name}!</p>
          </div>
        </div>

        {/* Avatar Selector Modal */}
        <IonModal
          isOpen={showAvatarSelector}
          onDidDismiss={() => setShowAvatarSelector(false)}
          className="avatar-modal"
          initialBreakpoint={0.5}
          breakpoints={[0, 0.5, 0.7]}
        >
          <div className="avatar-modal-content">
            <h3 className="modal-title">Pilih Teman Belajarmu</h3>
            <div className="avatar-grid-picker">
              {avatars.map((emoji, index) => (
                <motion.button
                  key={index}
                  type="button"
                  className={`avatar-option-btn ${user?.avatarEmoji === emoji ? 'selected' : ''}`}
                  whileTap={{ scale: 0.88 }}
                  onClick={() => updateAvatar(emoji)}
                >
                  <span>{emoji}</span>
                </motion.button>
              ))}
            </div>
          </div>
        </IonModal>
      </IonContent>

      <KidNavbar activeTab="profile" />
    </IonPage>
  );
};

export default Profile;
