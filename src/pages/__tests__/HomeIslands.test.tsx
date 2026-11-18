import React from 'react';
import { render, screen } from '@testing-library/react';
import { IonApp } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import Home from '../Home';

test('renders all 7 floating islands with title and badges', () => {
  localStorage.setItem('Tadika_currentUser', 'mock_user');
  render(
    <IonApp>
      <IonReactRouter>
        <Home />
      </IonReactRouter>
    </IonApp>
  );
  expect(screen.getByText(/Pulau Huruf/i)).toBeDefined();
  expect(screen.getByText(/Taman Angka/i)).toBeDefined();
  expect(screen.getByText(/Pulau Buah/i)).toBeDefined();
  expect(screen.getByText(/Hutan Hewan/i)).toBeDefined();
  expect(screen.getByText(/Lembah Mewarnai/i)).toBeDefined();
  expect(screen.getByText(/Karnaval Kartu/i)).toBeDefined();
  expect(screen.getByText(/Kastil Bintang/i)).toBeDefined();
});
