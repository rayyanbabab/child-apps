import React from 'react';
import { render, screen } from '@testing-library/react';
import { IonApp } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import Home from '../Home';

test('renders all 11 floating islands and daily missions card', () => {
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
  expect(screen.getByText(/Pulau Musik/i)).toBeDefined();
  expect(screen.getByText(/Pulau Puzzle/i)).toBeDefined();
  expect(screen.getByText(/Pulau Warna/i)).toBeDefined();
  expect(screen.getByText(/Pulau Dongeng/i)).toBeDefined();
  expect(screen.getByText(/Misi Harian/i)).toBeDefined();
});
