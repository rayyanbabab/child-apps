import React from 'react';
import { render, screen } from '@testing-library/react';
import { IonApp } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import Games from '../Games';

test('renders mode selector between Kartu Pasangan and Kuis Cerdas', () => {
  localStorage.setItem('Tadika_currentUser', 'mock_user');
  render(
    <IonApp>
      <IonReactRouter>
        <Games />
      </IonReactRouter>
    </IonApp>
  );
  expect(screen.getByText('Kartu Pasangan')).toBeDefined();
  expect(screen.getByText('Kuis Cerdas')).toBeDefined();
});
