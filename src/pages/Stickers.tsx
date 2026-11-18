import React from 'react';
import { IonPage, IonContent } from '@ionic/react';
import KidNavbar from '../components/KidNavbar';

const Stickers: React.FC = () => {
  return (
    <IonPage>
      <IonContent>
        <div>Kastil Bintang & Album Stiker</div>
      </IonContent>
      <KidNavbar activeTab="stickers" />
    </IonPage>
  );
};

export default Stickers;
