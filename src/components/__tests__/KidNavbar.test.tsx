import React from 'react';
import { render, screen } from '@testing-library/react';
import { IonApp } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import KidNavbar from '../KidNavbar';

test('renders 5 primary kid navigation items with correct labels', () => {
  render(
    <IonApp>
      <IonReactRouter>
        <KidNavbar activeTab="home" />
      </IonReactRouter>
    </IonApp>
  );
  expect(screen.getByText('Beranda')).toBeDefined();
  expect(screen.getByText('Mewarnai')).toBeDefined();
  expect(screen.getByText('Bermain')).toBeDefined();
  expect(screen.getByText('Album')).toBeDefined();
  expect(screen.getByText('Profil')).toBeDefined();
});
