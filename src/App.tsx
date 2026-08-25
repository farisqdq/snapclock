import React from 'react';
import { AuthProvider } from './components/AuthProvider';
import { Main as AppRouter } from './AppRouter';

export default function App() {
  return (
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  );
}
