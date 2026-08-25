import React from 'react';
import { AuthProvider } from './components/AuthProvider';
import { Main } from './Main';

export default function App() {
  return (
    <AuthProvider>
      <Main />
    </AuthProvider>
  );
}
