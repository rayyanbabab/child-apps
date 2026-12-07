import React from 'react';
import { render, screen } from '@testing-library/react';
import { IonApp } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import Stories from '../Stories';

test('renders interactive storybook shelf with 4 Tadika stories', () => {
  localStorage.setItem('Tadika_currentUser', 'mock_user');
  render(
    <IonApp>
      <IonReactRouter>
        <Stories />
      </IonReactRouter>
    </IonApp>
  );
  expect(screen.getByText(/Pulau Dongeng/i)).toBeDefined();
  expect(screen.getByText(/Singa Pemberani/i)).toBeDefined();
  expect(screen.getByText(/Panda & Kue Bintang/i)).toBeDefined();
  expect(screen.getByText(/Kelinci Kecil/i)).toBeDefined();
  expect(screen.getByText(/Kucing Penjelajah Pelangi/i)).toBeDefined();
});
