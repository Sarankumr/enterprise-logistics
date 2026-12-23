import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useBrand } from '../whitelabel/BrandContext';
import { useAuth } from '../context/AuthContext';

import { LoginScreen } from '../screens/auth/LoginScreen';
import { RegisterScreen } from '../screens/auth/RegisterScreen';
import { HomeScreen } from '../screens/common/HomeScreen';
import { ShipmentsScreen } from '../screens/common/ShipmentsScreen';
import { CreateShipmentScreen } from '../screens/common/CreateShipmentScreen';
import { ShipmentDetailScreen } from '../screens/common/ShipmentDetailScreen';
import { OperationsScreen } from '../screens/common/OperationsScreen';
import { DocumentsScreen } from '../screens/common/DocumentsScreen';
import { SettingsScreen } from '../screens/common/SettingsScreen';
import { VendorHubScreen } from '../screens/vendor/VendorHubScreen';
import { VendorOnboardingScreen } from '../screens/vendor/VendorOnboardingScreen';
import { VendorDispatchesScreen } from '../screens/vendor/VendorDispatchesScreen';
import { VendorSubscriptionScreen } from '../screens/vendor/VendorSubscriptionScreen';
import { VendorApprovalsScreen } from '../screens/vendor/VendorApprovalsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const MainTabs: React.FC = () => {
  const { brand, colors } = useBrand();
  const { isVendor } = useAuth();

  return (
    <Tab.Navigator
      initialRouteName={isVendor && brand.features.vendorPortal ? 'VendorTab' : 'HomeTab'}
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
        },
        tabBarIcon: ({ color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home-outline';
          if (route.name === 'HomeTab') iconName = 'home-outline';
          else if (route.name === 'ShipmentsTab') iconName = 'cube-outline';
          else if (route.name === 'VendorTab') iconName = 'business-outline';
          else if (route.name === 'OpsTab') iconName = 'layers-outline';
          else if (route.name === 'SettingsTab') iconName = 'color-palette-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeScreen} options={{ title: 'Home' }} />
      <Tab.Screen name="ShipmentsTab" component={ShipmentsScreen} options={{ title: 'Shipments' }} />
      {brand.features.vendorPortal ? (
        <Tab.Screen name="VendorTab" component={VendorHubScreen} options={{ title: 'Vendor' }} />
      ) : null}
      <Tab.Screen name="OpsTab" component={OperationsScreen} options={{ title: 'Ops' }} />
      <Tab.Screen name="SettingsTab" component={SettingsScreen} options={{ title: 'Brand' }} />
    </Tab.Navigator>
  );
};

export const AppNavigator: React.FC = () => {
  const { colors, isDark, ready: brandReady } = useBrand();
  const { isAuthenticated, loading: authLoading } = useAuth();

  if (!brandReady || authLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const navTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
    },
  };

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} />
            <Stack.Screen name="CreateShipment" component={CreateShipmentScreen} />
            <Stack.Screen name="ShipmentDetail" component={ShipmentDetailScreen} />
            <Stack.Screen name="Documents" component={DocumentsScreen} />
            <Stack.Screen name="VendorOnboarding" component={VendorOnboardingScreen} />
            <Stack.Screen name="VendorDispatches" component={VendorDispatchesScreen} />
            <Stack.Screen name="VendorSubscription" component={VendorSubscriptionScreen} />
            <Stack.Screen name="VendorApprovals" component={VendorApprovalsScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
