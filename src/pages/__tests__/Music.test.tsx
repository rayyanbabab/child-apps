import React from 'react';
import { render, screen } from '@testing-library/react';
import { IonApp } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import Music from '../Music';

test('renders piano keys, guided songs, and animal soundboard tab', () => {
  localStorage.setItem('Tadika_currentUser', 'mock_user');
  render(
    <IonApp>
      <IonReactRouter>
        <Music />
      </IonReactRouter>
    </IonApp>
  );
  expect(screen.getByText(/Pulau Musik Ceria/i)).toBeDefined();
  expect(screen.getByText(/Bintang Kecil/i)).toBeDefined();
  expect(screen.getByText(/Suara Hewan/i)).toBeDefined();
  expect(screen.getByLabelText(/^Nada Do$/i)).toBeDefined();
});
