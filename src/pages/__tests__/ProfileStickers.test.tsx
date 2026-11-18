import React from 'react';
import { render, screen } from '@testing-library/react';
import { IonApp } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import Profile from '../Profile';

test('renders sticker collection count badge in Profile', () => {
  localStorage.setItem('Tadika_currentUser', 'mock_user');
  render(
    <IonApp>
      <IonReactRouter>
        <Profile />
      </IonReactRouter>
    </IonApp>
  );
  expect(screen.getAllByText(/Koleksi Stiker/i).length).toBeGreaterThan(0);
});
