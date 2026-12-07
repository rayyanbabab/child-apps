import React from 'react';
import { IonFooter, IonIcon, useIonRouter } from '@ionic/react';
import {
  homeOutline,
  colorPaletteOutline,
  gameControllerOutline,
  giftOutline,
  personOutline
} from 'ionicons/icons';
import { motion } from 'framer-motion';
import { playPop } from '../utils/soundEffects';
import './KidNavbar.css';

export type KidNavTab = 'home' | 'coloring' | 'games' | 'stickers' | 'profile';

interface KidNavbarProps {
  activeTab: KidNavTab;
}

const navItems: Array<{ tab: KidNavTab; label: string; icon: string; path: string; emoji: string }> = [
  { tab: 'home', label: 'Beranda', icon: homeOutline, path: '/home', emoji: '🏠' },
  { tab: 'coloring', label: 'Mewarnai', icon: colorPaletteOutline, path: '/coloring', emoji: '🎨' },
  { tab: 'games', label: 'Bermain', icon: gameControllerOutline, path: '/games', emoji: '🎮' },
  { tab: 'stickers', label: 'Album', icon: giftOutline, path: '/stickers', emoji: '🎁' },
  { tab: 'profile', label: 'Profil', icon: personOutline, path: '/profile', emoji: '👤' }
];

const KidNavbar: React.FC<KidNavbarProps> = ({ activeTab }) => {
  const router = useIonRouter();

  const handleNav = (path: string, tab: KidNavTab) => {
    if (tab === activeTab) return;
    playPop();
    router.push(path, 'root', 'replace');
  };

  return (
    <IonFooter className="ion-no-border kid-navbar-footer">
      <nav className="kid-nav-container">
        {navItems.map((item) => {
          const isActive = item.tab === activeTab;
          return (
            <motion.button
              key={item.tab}
              type="button"
              className={`kid-nav-item ${isActive ? 'active' : ''}`}
              whileTap={{ scale: 0.88 }}
              onClick={() => handleNav(item.path, item.tab)}
              aria-label={item.label}
            >
              <div className="kid-nav-icon-wrap">
                <IonIcon icon={item.icon} className="kid-nav-icon" />
                {isActive && (
                  <motion.div
                    className="kid-nav-active-pill"
                    layoutId="kid-nav-pill"
                    transition={{ type: 'spring', stiffness: 450, damping: 30 }}
                  />
                )}
              </div>
              <span className="kid-nav-label">{item.label}</span>
            </motion.button>
          );
        })}
      </nav>
    </IonFooter>
  );
};

export default KidNavbar;
