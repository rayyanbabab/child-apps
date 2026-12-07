import React from 'react';
import { render, screen } from '@testing-library/react';
import { IonApp } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import ColorsShapes from '../ColorsShapes';

test('renders bilingual color cards and quiz tab', () => {
  localStorage.setItem('Tadika_currentUser', 'mock_user');
  render(
    <IonApp>
      <IonReactRouter>
        <ColorsShapes />
      </IonReactRouter>
    </IonApp>
  );
  expect(screen.getByText(/Pulau Warna & Bentuk/i)).toBeDefined();
  expect(screen.getByText(/ID \+ EN/i)).toBeDefined();
  expect(screen.getByText(/^Merah$/i)).toBeDefined();
  expect(screen.getByText(/^Red$/i)).toBeDefined();
  expect(screen.getByText(/Cari Warna/i)).toBeDefined();
});
