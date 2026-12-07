import React from 'react';
import { render, screen } from '@testing-library/react';
import { IonApp } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import Puzzle from '../Puzzle';

test('renders shape matcher and picture jigsaw tabs', () => {
  localStorage.setItem('Tadika_currentUser', 'mock_user');
  render(
    <IonApp>
      <IonReactRouter>
        <Puzzle />
      </IonReactRouter>
    </IonApp>
  );
  expect(screen.getByText(/Pulau Puzzle & Bentuk/i)).toBeDefined();
  expect(screen.getByText(/Cocokkan Bentuk/i)).toBeDefined();
  expect(screen.getByText(/Puzzle Gambar/i)).toBeDefined();
  expect(screen.getByText(/Lingkaran/i)).toBeDefined();
});
