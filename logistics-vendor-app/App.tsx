import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { AppProviders } from './src/providers/AppContext';
import { AppNavigator } from './src/navigation/AppNavigator';
import { AnimatedSplash } from './src/components/Animations';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  return (
    <AppProviders>
      <StatusBar style="light" />
      <AppNavigator />
      {showSplash ? <AnimatedSplash onDone={() => setShowSplash(false)} /> : null}
    </AppProviders>
  );
}
