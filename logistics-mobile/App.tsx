import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BrandProvider, useBrand } from './src/whitelabel/BrandContext';
import { AuthProvider } from './src/context/AuthContext';
import { AppNavigator } from './src/navigation/AppNavigator';

const RootContent: React.FC = () => {
  const { isDark } = useBrand();
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'light'} />
      <AppNavigator />
    </>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <BrandProvider>
        <AuthProvider>
          <RootContent />
        </AuthProvider>
      </BrandProvider>
    </SafeAreaProvider>
  );
}
