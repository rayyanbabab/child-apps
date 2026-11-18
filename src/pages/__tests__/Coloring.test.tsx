import React from 'react';
import { render, screen } from '@testing-library/react';
import { IonApp } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import Coloring from '../Coloring';

test('renders coloring canvas and palette tools', () => {
  render(
    <IonApp>
      <IonReactRouter>
        <Coloring />
      </IonReactRouter>
    </IonApp>
  );
  expect(screen.getByText(/Lembah Mewarnai/i)).toBeDefined();
  expect(screen.getByLabelText(/Warna Merah/i)).toBeDefined();
  expect(screen.getByText(/Hapus/i)).toBeDefined();
  expect(screen.getByText(/Simpan/i)).toBeDefined();
});
