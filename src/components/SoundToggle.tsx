import React, { useEffect, useState } from 'react';
import { IonIcon } from '@ionic/react';
import {
  volumeHighOutline,
  volumeMuteOutline,
  musicalNotesOutline
} from 'ionicons/icons';
import { motion } from 'framer-motion';
import {
  isSfxEnabled,
  isBgmEnabled,
  toggleSfx,
  toggleBgm,
  subscribeAudioState
} from '../utils/soundEffects';
import './SoundToggle.css';

interface SoundToggleProps {
  showBgm?: boolean;
}

const SoundToggle: React.FC<SoundToggleProps> = ({ showBgm = true }) => {
  const [sfxOn, setSfxOn] = useState<boolean>(() => isSfxEnabled());
  const [bgmOn, setBgmOn] = useState<boolean>(() => isBgmEnabled());

  useEffect(() => {
    return subscribeAudioState(() => {
      setSfxOn(isSfxEnabled());
      setBgmOn(isBgmEnabled());
    });
  }, []);

  return (
    <div className="sound-toggle-group">
      {showBgm && (
        <motion.button
          type="button"
          className={`sound-pill-btn bgm-btn ${bgmOn ? 'is-on' : 'is-off'}`}
          whileTap={{ scale: 0.9 }}
          onClick={() => toggleBgm()}
          aria-label={bgmOn ? 'Matikan Musik Latar' : 'Nyalakan Musik Latar'}
          title={bgmOn ? 'Musik Latar: Aktif' : 'Musik Latar: Mati'}
        >
          <IonIcon icon={musicalNotesOutline} />
          <span className="sound-btn-label">{bgmOn ? 'Musik' : 'Mati'}</span>
        </motion.button>
      )}
      <motion.button
        type="button"
        className={`sound-pill-btn sfx-btn ${sfxOn ? 'is-on' : 'is-off'}`}
        whileTap={{ scale: 0.9 }}
        onClick={() => toggleSfx()}
        aria-label={sfxOn ? 'Matikan Efek Suara' : 'Nyalakan Efek Suara'}
        title={sfxOn ? 'Suara: Aktif' : 'Suara: Bisu'}
      >
        <IonIcon icon={sfxOn ? volumeHighOutline : volumeMuteOutline} />
      </motion.button>
    </div>
  );
};

export default SoundToggle;
