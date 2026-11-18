import React from 'react';
import { IonPage, IonContent } from '@ionic/react';
import KidNavbar from '../components/KidNavbar';

const Coloring: React.FC = () => {
  return (
    <IonPage>
      <IonContent>
        <div>Lembah Mewarnai</div>
      </IonContent>
      <KidNavbar activeTab="coloring" />
    </IonPage>
  );
};

export default Coloring;
