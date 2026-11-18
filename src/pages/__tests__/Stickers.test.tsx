import React from 'react';
import { render, screen } from '@testing-library/react';
import { IonApp } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import Stickers from '../Stickers';

test('renders mystery gift box and sticker scenery board', () => {
  localStorage.setItem('Tadika_currentUser', 'mock_user');
  render(
    <IonApp>
      <IonReactRouter>
        <Stickers />
      </IonReactRouter>
    </IonApp>
  );
  expect(screen.getByText(/Kastil Bintang/i)).toBeDefined();
  expect(screen.getAllByText(/Buka Kado/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/Album Stiker/i).length).toBeGreaterThan(0);
});
